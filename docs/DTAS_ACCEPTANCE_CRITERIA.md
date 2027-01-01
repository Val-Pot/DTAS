# DTAS Phase 0 Acceptance Criteria

Phase 0 is accepted only when all mandatory criteria below have durable evidence. A checked box alone is not evidence.

## A. Architecture and platform

- [ ] Core contains schemas and code, not project registry, actor roster, prompt payloads or financial data.
- [ ] One private Ledger per project; financial records are separate.
- [ ] Contributor/agent intake and authorized projections are documented.
- [ ] Ledger-side pull collector, schedule/manual dispatch, cursor and reconciliation are specified.
- [ ] No source-side workflow has Ledger credentials or write permission.
- [ ] Provider/deployment profile is recorded and its repository, identity, review, CI, API and automation capabilities/limits are verified by an administrator.
- [ ] Sole-writer permissions and application-level mutation/deletion rejection are evidenced for the selected provider.
- [ ] If private-repository rulesets are unavailable, compensating controls and administrator-rewrite residual risk are explicitly documented; if available, configured rulesets are evidenced.
- [ ] External Ledger-head checkpoint and export/restore procedure are defined.

## B. Event and data model

- [ ] Immutable events are the only source of truth; projections are reproducible.
- [ ] Canonical envelope, UUIDv7 ID, aggregate_version, event catalogue, strict payload schema for every event type, and event authority/transition/idempotency contracts are defined.
- [ ] JCS canonicalization and SHA-256 digest are specified.
- [ ] Provenance, authenticated principal and assurance level are separate.
- [ ] Requirement, RequirementBaseline and stable criterion IDs are defined.
- [ ] RoleGrant and Assignment are scoped, time-bounded and checked at event time.
- [ ] PromptExecution, CommitRelation, Submission, Integration, EvidenceBundle, Exception, TraceabilityException, Dispute, RateCard, CostRecord, IngestionCursor and Gap are defined.
- [ ] Activity-to-Submission/Finding and CI-to-Submission relations are defined.
- [ ] PolicyVersion and projection/upcaster versioning are defined.

## C. Accounting protocol

- [ ] Material prompt criteria and AI usage coverage declaration are defined.
- [ ] Failed, refused, timed-out and retried executions are recorded.
- [ ] Complete base..head commit range and direct pushes are checked.
- [ ] PR-to-WB and multi-WB all-or-nothing Submission rules are explicit.
- [ ] Time measure, basis, approval, overlap, correction and dispute rules are explicit.
- [ ] RateCard/CostRecord and billability policy are explicit.
- [ ] Finding statuses, dispositions, assignment and independent verification are explicit.
- [ ] Submission is frozen; every included Work Block and its baseline/criteria are pinned; every PR/MR maps to exactly one Work Block; multi-Work-Block Submission is explicitly indivisible and all-or-nothing; Acceptance refers to exact repository, base/head/tree SHA and evidence.
- [ ] Required checks, blocking findings, all open critical findings, criteria and traceability are mandatory gates.
- [ ] Failed required check and open critical finding are non-waivable.
- [ ] Silence, merge and deployment are not acceptance.
- [ ] Revocation and linear supersession rules are explicit.

## D. Security and integrity

- [ ] Contributors and AI agents have no direct Ledger access.
- [ ] Sole writer and provider-specific App/service-account permission boundary are defined.
- [ ] Source repositories contain no Ledger credentials.
- [ ] Privileged workflows/tasks are pinned to immutable versions or digests where supported and do not execute untrusted PR code with secrets.
- [ ] Prompt payload secret scan, separate storage, retention and redaction are defined.
- [ ] Writer/validator reject event-file mutation/deletion. Where private-repository rulesets are available, branch rules enforce this too; otherwise the administrator-rewrite limitation is disclosed and independently checkpointed.
- [ ] Manual external checkpoint after every acceptance is defined.
- [ ] Residual administrator/collusion risk is disclosed.

## E. Delivery plan

- [ ] Phase 1 includes event core, writer, pull collector, cursor, gap detection, RoleGrant and validator.
- [ ] Thin end-to-end WorkBlock → Submission → CI → Review → Acceptance slice precedes ledger expansion.
- [ ] Every phase has deliverables and testable exit criteria.
- [ ] One paper scenario covers two prompts, failed execution, force push, CI rerun, finding, rejection and re-acceptance.
- [ ] P0 and P1 findings are closed with evidence; P2 are assigned to their relevant phases.
- [ ] The JSON Schema validation workflow runs on every PR and passes positive and negative event fixtures with date-time format assertion enabled.
- [ ] The event catalogue count, schema variant count and event-contract table count match exactly.
- [ ] Project delivery discipline is not misrepresented as a universal product rule.

## F. Approval record

- [ ] Product Owner decisions 1–6 are recorded as approved; decisions 7–12 each have an explicit approved, deferred or rejected outcome recorded before Protocol v1.0 approval. No target recommendation is treated as an approval by default.
- [ ] Provider/repository configuration and the selected deployment profile are verified by an authorized administrator; a paid plan is not required.
- [ ] For self-hosted Git, VPS hardening, isolated runner/service credentials, off-host backups and a successful restore test are evidenced.
- [ ] All P0/P1 remediation has been independently reviewed.
- [ ] Product Owner approves exact protocol digest as v1.0.
- [ ] Approval event is recorded in the Project Ledger and externally checkpointed.

Phase 1 implementation is prohibited until all sections A–F are evidenced and approval is recorded.
