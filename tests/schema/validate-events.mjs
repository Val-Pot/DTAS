import fs from "node:fs";
import Ajv2020 from "ajv/dist/2020.js";
import addFormats from "ajv-formats";

const envelope = JSON.parse(fs.readFileSync("schemas/event-envelope.schema.json", "utf8"));
const schema = JSON.parse(fs.readFileSync("schemas/event.schema.json", "utf8"));
const ajv = new Ajv2020({ allErrors: true, strict: false, validateFormats: true });
addFormats(ajv, { mode: "full" });
ajv.addSchema(envelope);
const variants = schema.allOf.find((x) => Array.isArray(x.oneOf)).oneOf;
if (variants.length !== 49) throw new Error("Expected 49 event variants, found " + variants.length);
if (new Set(variants.map((x) => x.properties.event_type.const)).size !== 49) throw new Error("Duplicate event type variants");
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
  payload: { name: "Example", owner_actor_id: "ACTOR-1", ledger_repository_id: "repo-1", timezone: "UTC", policy_version_id: "POLICY-1" }
};

function expectValid(name, event) {
  if (!validate(event)) throw new Error(name + " should be valid: " + JSON.stringify(validate.errors));
}
function expectInvalid(name, event) {
  if (validate(event)) throw new Error(name + " unexpectedly validated");
}

expectValid("valid project bootstrap event", structuredClone(base));

const badProtocol = structuredClone(base); badProtocol.protocol_version = "9.9";
expectInvalid("unsupported protocol version", badProtocol);

const badDate = structuredClone(base); badDate.occurred_at = "yesterday";
expectInvalid("invalid date-time", badDate);

const promptMissingWorkBlock = structuredClone(base);
promptMissingWorkBlock.event_type = "prompt.created";
promptMissingWorkBlock.payload = { prompt_id: "P1", author_actor_id: "A1", sender_actor_id: "A1", materiality: "material", content_ref: "ref", salted_digest: "a".repeat(64) };
expectInvalid("prompt without work_block_id", promptMissingWorkBlock);

const criticalRisk = structuredClone(base);
criticalRisk.event_type = "finding.dispositioned";
criticalRisk.payload = { finding_id: "F1", disposition: "ACCEPTED_RISK", reason: "risk", approved_by: "PO", policy_version_id: "POLICY-1", severity: "critical" };
expectInvalid("critical ACCEPTED_RISK", criticalRisk);

const emptyChecks = structuredClone(base);
emptyChecks.event_type = "policy_version.created";
emptyChecks.payload = { policy_version_id: "POLICY-2", version: "2", content_digest: "a".repeat(64), effective_at: "2027-01-01T09:00:00Z", required_checks: [] };
expectInvalid("empty required checks", emptyChecks);

const derivedHuman = structuredClone(base);
derivedHuman.event_type = "activity.recorded";
derivedHuman.payload = { activity_id: "ACT-1", actor_id: "A1", work_block_id: "WB-1", measure: "human_effort", basis: "derived", duration_seconds: 300, recorded_at: "2027-01-01T09:00:00Z", evidence_refs: ["evidence://1"] };
expectInvalid("derived human effort", derivedHuman);

const malformedSha = structuredClone(base);
malformedSha.event_type = "commit.observed";
malformedSha.payload = { provider_id: "github", provider_instance_id: "github.com", repository_id: "repo-1", commit_sha: "x", parent_shas: [], observed_ref: "refs/heads/main" };
expectInvalid("malformed commit SHA", malformedSha);

const duplicateMembership = structuredClone(base);
duplicateMembership.event_type = "submission.frozen";
const membership = { work_block_id: "WB-1", work_block_aggregate_version: 1, requirement_baseline_id: "RB-1", criterion_ids: ["C1"], membership_digest: "b".repeat(64) };
duplicateMembership.payload = { submission_id: "S1", indivisible: false, policy_version_id: "POLICY-1", ai_usage: "none", repository_snapshots: [{ repository_id: "repo-1", base_sha: "a".repeat(40), head_sha: "b".repeat(40), tree_sha: "c".repeat(40), commit_shas: ["b".repeat(40)], work_block_ids: ["WB-1"] }], criterion_results: [], evidence_bundle_id: "EB-1", work_block_memberships: [membership, structuredClone(membership)] };
expectInvalid("duplicate membership object", duplicateMembership);

const manualCommit = structuredClone(base);
manualCommit.event_type = "commit.linked";
manualCommit.payload = { provider_id: "github", provider_instance_id: "github.com", repository_id: "repo-1", commit_sha: "a".repeat(40), work_block_id: "WB-1", relation: "manual", asserted_by: "A1",  };
expectValid("manual commit without execution ID", manualCommit);

const generatedWithoutExecution = structuredClone(manualCommit);
generatedWithoutExecution.payload.relation = "generated";
expectInvalid("generated commit link without execution_id", generatedWithoutExecution);

const submitterCriterion = structuredClone(duplicateMembership);
submitterCriterion.payload.work_block_memberships = [membership];
submitterCriterion.payload.criterion_results = [{ criterion_id: "C1", result: "pass", evidence_refs: ["evidence://1"], work_block_id: "WB-1" }];
expectInvalid("submitter-supplied criterion result", submitterCriterion);

console.log("DTAS schema validation: 2 valid and 10 invalid cases passed.");
