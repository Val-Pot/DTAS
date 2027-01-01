import fs from "node:fs";
import Ajv2020 from "ajv/dist/2020.js";
import addFormats from "ajv-formats";

const envelope = JSON.parse(fs.readFileSync("schemas/event-envelope.schema.json", "utf8"));
const schema = JSON.parse(fs.readFileSync("schemas/event.schema.json", "utf8"));
const contracts = fs.readFileSync("docs/DTAS_EVENT_CONTRACTS.md", "utf8");
const ajv = new Ajv2020({ allErrors: true, strict: false, validateFormats: true });
addFormats(ajv, { mode: "full" });
ajv.addSchema(envelope);
const variants = schema.allOf.find((x) => Array.isArray(x.oneOf)).oneOf;
if (variants.length !== 49) throw new Error("Expected 49 event variants, found " + variants.length);
const eventTypes = variants.map((x) => x.properties.event_type.const);
if (new Set(eventTypes).size !== 49) throw new Error("Duplicate event type variants");
const validate = ajv.compile(schema);
const base = {
  event_id: "01941f3a-7b2c-7a11-9c22-123456789abc",
  idempotency_key: "project:PROJECT-001:register",
  event_type: "project.registered",
  event_schema_version: "1.0.0",
  protocol_version: "0.2",
  project_id: "PROJECT-001",
  aggregate_type: "project",
  aggregate_id: "PROJECT-001",
  aggregate_version: 1,
  occurred_at: "2027-01-01T09:00:00Z",
  recorded_at: "2027-01-01T09:00:02Z",
  claimed_actor_id: "BOOTSTRAP",
  authenticated_principal: { provider: "github", provider_instance_id: "github.com", kind: "user", id: "12345" },
  submitted_by: "BOOTSTRAP",
  provenance: "observed",
  assurance_level: "provider_authenticated",
  source: null,
  related_event_ids: [],
  corrects_event_id: null,
  supersedes_event_id: null,
  payload: {}
};
function sample(s, depth = 0) {
  if (depth > 12) throw new Error("Schema sample recursion limit");
  if (s.$ref) return sample(schema.$defs[s.$ref.replace(/^#\/\$defs\//, "")], depth + 1);
  if (s.const !== undefined) return structuredClone(s.const);
  if (s.enum) return structuredClone(s.enum[0]);
  if (s.allOf) {
    const out = {};
    let merged = false;
    for (const part of s.allOf) { if (part.if || part.then || part.else) continue; Object.assign(out, sample(part, depth + 1)); merged = true; }
    if (merged) return out;
  }
  if (s.oneOf) return sample(s.oneOf[0], depth + 1);
  if (s.anyOf) return sample(s.anyOf[0], depth + 1);
  if (s.type === "object" || s.properties) {
    const out = {};
    for (const [key, child] of Object.entries(s.properties || {})) out[key] = sample(child, depth + 1);
    while (Object.keys(out).length < (s.minProperties || 0)) out["sample_property_" + Object.keys(out).length] = "sample";
    return out;
  }
  if (s.type === "array") return Array.from({ length: s.minItems || 0 }, () => sample(s.items || {}, depth + 1));
  if (Array.isArray(s.type)) {
    const chosen = s.type.includes("object") ? "object" : s.type.includes("string") ? "string" : s.type[0];
    return sample({ ...s, type: chosen }, depth + 1);
  }
  if (s.type === "integer" || s.type === "number") return s.minimum ?? 1;
  if (s.type === "boolean") return true;
  if (s.type === "null") return null;
  if (s.format === "date-time") return "2027-01-01T09:00:00Z";
  if (s.pattern?.includes("7[0-9a-fA-F]")) return "01941f3a-7b2c-7a11-9c22-123456789abc";
  if (s.pattern?.includes("a-f")) return "a".repeat(s.pattern.includes("{64}") ? 64 : 40);
  return "sample";
}
function expectValid(name, event) {
  if (!validate(event)) throw new Error(name + " should be valid: " + JSON.stringify(validate.errors));
}
function expectInvalid(name, event) {
  if (validate(event)) throw new Error(name + " unexpectedly validated");
}
for (const variant of variants) {
  const event = structuredClone(base);
  event.event_type = variant.properties.event_type.const;
  const defName = variant.properties.payload.$ref.replace(/^#\/\$defs\//, "");
  event.payload = sample(schema.$defs[defName]);
  if (event.event_type === "commit.linked") {
    event.payload.relation = "manual";
    delete event.payload.execution_id;
  }
  if (event.event_type === "finding.dispositioned") {
    event.payload.disposition = "NOT_A_BUG";
    event.payload.product_owner_approval = { actor_id: "PO1", approved_at: "2027-01-01T09:00:00Z" };
  }
  if (event.event_type === "submission.frozen") event.payload.indivisible = false;
  expectValid("valid " + event.event_type, event);
}
const mappingStart = contracts.indexOf("## 7. Exhaustive event-to-aggregate mapping");
if (mappingStart < 0) throw new Error("Missing exhaustive aggregate mapping section");
const mapping = new Map();
for (const line of contracts.slice(mappingStart).split("\n")) {
  if (!line.startsWith("|") || line.includes("Event type(s)") || line.startsWith("|---")) continue;
  const cells = line.split("|").map((x) => x.trim());
  if (cells.length < 5) continue;
  const types = [...cells[1].matchAll(/`([a-z][a-z0-9_.]+)`/g)].map((m) => m[1]);
  const aggregateType = cells[2].replaceAll("`", "").trim();
  const aggregateId = cells[3].replaceAll("`", "").trim();
  for (const type of types) {
    if (mapping.has(type)) throw new Error("Duplicate aggregate mapping for " + type);
    mapping.set(type, { aggregateType, aggregateId });
  }
}
if (mapping.size !== 49) throw new Error("Expected 49 aggregate mappings, found " + mapping.size);
for (const type of eventTypes) {
  const spec = mapping.get(type);
  if (!spec) throw new Error("Missing aggregate mapping for " + type);
  const { aggregateType, aggregateId } = spec;
  if (!["project","actor","role_grant","assignment","requirement","work_block","prompt","prompt_execution","activity","commit","traceability_exception","pull_request","submission","integration","evidence_bundle","policy_version","ci_attempt","ci_evidence","finding","acceptance","ingestion_cursor","ingestion_gap","exception","dispute","checkpoint"].includes(aggregateType)) throw new Error("Unknown aggregate_type for " + type + ": " + aggregateType);
  const variant = variants.find((x) => x.properties.event_type.const === type);
  const defName = variant.properties.payload.$ref.replace(/^#\/\$defs\//, "");
  const mappingEvent = structuredClone(base);
  mappingEvent.event_type = type;
  mappingEvent.payload = sample(schema.$defs[defName]);
  const props = schema.$defs[defName].properties || {};
  if (aggregateId.includes(":")) {
    for (const field of aggregateId.split(":")) {
      if (field.startsWith("payload.") && !props[field.slice(8)]) throw new Error(type + " mapping references missing " + field);
      if (!field.startsWith("payload.") && !props[field]) throw new Error(type + " mapping references missing payload." + field);
    }
  } else if (aggregateId.startsWith("payload.")) {
    const field = aggregateId.slice(8);
    if (!props[field]) throw new Error(type + " mapping references missing payload." + field);
  } else if (aggregateId === "project_id") {
    if (!envelope.properties.project_id) throw new Error("Envelope is missing project_id");
  } else throw new Error("Unrecognized aggregate mapping expression for " + type + ": " + aggregateId);
  const parts = aggregateId.includes(":") ? aggregateId.split(":") : [aggregateId];
  const values = parts.map((part) => part.startsWith("payload.") ? mappingEvent.payload[part.slice(8)] : part === "project_id" ? mappingEvent.project_id : mappingEvent.payload[part]);
  if (values.some((value) => value === undefined || value === null)) throw new Error(type + " aggregate mapping cannot resolve all components");
  const resolved = parts.length === 1 ? String(values[0]) : values.map((value) => { const v = String(value); return Buffer.byteLength(v, "utf8") + ":" + v; }).join("");
  mappingEvent.aggregate_type = aggregateType;
  mappingEvent.aggregate_id = resolved;
  if (mappingEvent.aggregate_type !== aggregateType || mappingEvent.aggregate_id !== resolved) throw new Error(type + " aggregate identity resolution failed");
}
const emptyChecks = structuredClone(base);
emptyChecks.event_type = "policy_version.created";
emptyChecks.payload = { policy_version_id: "POLICY-2", version: "2", content_digest: "a".repeat(64), effective_at: "2027-01-01T09:00:00Z", required_checks: [] };
expectInvalid("empty required checks", emptyChecks);
const missingRequirementId = structuredClone(base);
missingRequirementId.event_type = "requirement.baseline_approved";
missingRequirementId.payload = { baseline_id: "RB1", requirement_ids: ["R1"], source_repository_id: "repo-1", source_path: "spec.md", source_commit_sha: "a".repeat(40), content_digest: "b".repeat(64), criterion_ids: ["C1"], approved_by: "PO1", approved_at: "2027-01-01T09:00:00Z" };
expectInvalid("requirement baseline without aggregate requirement_id", missingRequirementId);
const missingProviderInstance = structuredClone(base);
missingProviderInstance.event_type = "traceability.exception_recorded";
missingProviderInstance.payload = { exception_id: "TE1", repository_id: "repo-1", commit_sha: "a".repeat(40), disposition: "owned", owner_actor_id: "A1", due_at: "2027-01-01T09:00:00Z", reason: "review" };
expectInvalid("traceability exception without provider instance", missingProviderInstance);
const promptMissingWorkBlock = structuredClone(base);
promptMissingWorkBlock.event_type = "prompt.created";
promptMissingWorkBlock.payload = { prompt_id: "P1", author_actor_id: "A1", sender_actor_id: "A1", materiality: "material", content_ref: "ref", salted_digest: "a".repeat(64) };
expectInvalid("prompt without work_block_id", promptMissingWorkBlock);
const submitterCriterion = structuredClone(base);
submitterCriterion.event_type = "submission.frozen";
submitterCriterion.payload = { submission_id: "S1", indivisible: false, policy_version_id: "POLICY-1", ai_usage: "none", repository_snapshots: [{ provider_id:"github",provider_instance_id:"github.com",repository_id:"repo-1",base_sha:"a".repeat(40),head_sha:"b".repeat(40),tree_sha:"c".repeat(40),commit_shas:["b".repeat(40)],work_block_ids:["WB-1"] }], evidence_bundle_id:"EB-1", work_block_memberships:[{work_block_id:"WB-1",work_block_aggregate_version:1,requirement_baseline_id:"RB-1",criterion_ids:["C1"],membership_digest:"d".repeat(64)}], criterion_results:[] };
expectInvalid("submitter-supplied criterion results", submitterCriterion);
const dispositionMissingEvidence = structuredClone(base);
dispositionMissingEvidence.event_type = "finding.dispositioned";
dispositionMissingEvidence.payload = { finding_id:"F1", disposition:"OBSOLETE", reason:"obsolete", reviewer_approval:{actor_id:"R1",approved_at:"2027-01-01T09:00:00Z"}, policy_version_id:"POLICY-1", product_owner_approval:null };
expectInvalid("finding disposition without evidence", dispositionMissingEvidence);
const dispositionMissingSecondApprovalField = structuredClone(base);
dispositionMissingSecondApprovalField.event_type = "finding.dispositioned";
dispositionMissingSecondApprovalField.payload = { finding_id:"F1", disposition:"OBSOLETE", reason:"obsolete", reviewer_approval:{actor_id:"R1",approved_at:"2027-01-01T09:00:00Z"}, evidence_refs:["evidence://1"], policy_version_id:"POLICY-1" };
expectInvalid("finding disposition without Product Owner approval field", dispositionMissingSecondApprovalField);
const legacyChecksTuple = structuredClone(base);
legacyChecksTuple.event_type = "policy_version.created";
legacyChecksTuple.payload = { policy_version_id:"POLICY-2", version:"2", content_digest:"a".repeat(64), effective_at:"2027-01-01T09:00:00Z", required_checks:[{provider_id:"github",provider_instance_id:"github.com",repository_id:"repo-1",check_name:"ci",workflow_identity:"ci.yml"}] };
expectInvalid("legacy check_name/workflow_identity tuple", legacyChecksTuple);
const dispositionWithCallerSeverity = structuredClone(base);
dispositionWithCallerSeverity.event_type = "finding.dispositioned";
dispositionWithCallerSeverity.payload = { finding_id:"F1", disposition:"ACCEPTED_RISK", reason:"risk", reviewer_approval:{actor_id:"R1",approved_at:"2027-01-01T09:00:00Z"}, evidence_refs:["evidence://1"], policy_version_id:"POLICY-1", product_owner_approval:null, severity:"low" };
expectInvalid("disposition cannot supply severity", dispositionWithCallerSeverity);
console.log("DTAS schema validation: 49 valid event fixtures, 49 aggregate mappings, and 9 negative counterexamples passed.");
