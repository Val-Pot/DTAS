# DTAS Implementation Plan

**Status: remediation plan; no Phase 1 implementation authorization until Phase 0 exit is evidenced and Protocol v1.0 is approved.**

## Phase 0 — Architecture and normative foundation

Deliverables:
- approved provider/deployment profile: managed GitHub or self-hosted Git service on VPS; for GitHub, Free with compensating controls is permitted and paid rulesets are optional; for self-hosting, VPS hardening, off-host backup and restore evidence are required;
- canonical event envelope and strict payload JSON Schema for every event type, event authority/transition/idempotency contracts, JCS/SHA-256 and projection versioning;
- single Ledger writer, pull collector, cursor and reconciliation design;
- RoleGrant, Assignment and enforceable ACL;
- RequirementBaseline, Submission, Integration and EvidenceBundle;
- complete lifecycle transition tables;
- acceptance gates, exception/dispute, time, cost, prompt-retention and evidence-retention policies;
- all P0/P1 normative/design findings closed and independently reviewed; external/provider-specific and runtime controls are evidenced before the corresponding deployment or pilot exit, not claimed from documentation alone;
- one paper end-to-end scenario;
- recorded Product Owner approval of Protocol v1.0.

Exit: all Phase 0 acceptance criteria pass and the Product Owner records approval against the protocol digest. No runtime implementation before this exit.

## Phase 1 — Event Core and Ledger Controls

Deliverables: schema validator, event catalogue, deterministic projection/upcaster framework, UUIDv7 event IDs, aggregate_version concurrency checks, sole writer, provider adapter contract and first provider adapter, protected branch policy, pull collector, IngestionCursor, gap detection, RoleGrant/Assignment validation, external checkpoint procedure, tests, operator docs and end-to-end registration/ingestion scenario.

Acceptance: concurrent/stale transitions are rejected; source repository cannot write Ledger; provider adapter resumes from cursor and reconciles missed events; the writer rejects event-file mutation/deletion; where supported, repository rules enforce those restrictions; the deployment profile accurately states its administrative rewrite risk; independent checkpoints detect rewritten heads; self-hosted profile passes backup/restore and service-isolation tests.

## Phase 2 — Thin Work-to-Acceptance vertical slice

Deliverables: RequirementBaseline, WorkBlock, CommitLink, Submission, CI Evidence, ReviewFinding and Acceptance commands; exact SHA/tree verification; required-check policy; no-open-blocking-finding and no-open-critical-finding gates; traceability exception handling; tests and operator documentation.

Acceptance: a Work Block is baselined, assigned, implemented, submitted, checked, reviewed, changed/re-submitted and accepted/rejected against one frozen Submission. Every required check is successful for the exact Submission, no open blocking or critical finding remains, and all included Work Blocks in a grouped Submission receive one all-or-nothing decision. No partial acceptance.

## Phase 3 — Prompt Ledger

Deliverables: Prompt and PromptExecution, intake validation, model/tool/usage capture, retries/failures, AI usage coverage declaration, secret scan, payload storage/redaction and retention controls.

Acceptance: prompt author/sender/executor are distinct; unsuccessful attempts are retained; sensitive payload is separated from event history.

## Phase 4 — Complete Commit Traceability

Deliverables: full base..head range validation, direct-push reconciliation, CommitRelation, rebase/squash/cherry-pick mapping, commit trailer validation and traceability exceptions.

Acceptance: every in-scope commit is linked or covered by a valid exception; rewritten SHAs require new evidence.

## Phase 5 — Activity and Cost Ledger

Deliverables: activity measures/bases, self-report and independent approval, overlap checks, disputes/adjustments, effective-dated RateCards, restricted CostRecords and cost reports.

Acceptance: approved human effort, agent runtime, machine runtime, waiting and elapsed time remain separate; disputed entries are excluded from approved totals; historical rates do not recalculate.

## Phase 6 — CI Evidence Hardening

Deliverables: exact required-check tuple, workflow definition identity, tested/head/base SHA distinction, attempt history, evidence capture and EvidenceBundle retention.

Acceptance: only the latest completed successful attempt for the exact required identity and SHA satisfies the gate; expired source is distinguishable from captured evidence.

## Phase 7 — Review Ledger

Deliverables: Finding assignment, blocking severity, dispositions, correction relations, independent verification, reopen and imported GitHub review threads.

Acceptance: no finding is closed solely by GitHub UI; every actionable finding has verified correction or authorized disposition.

## Phase 8 — Acceptance and Integration

Deliverables: immutable decisions, authority checks, non-waivable gates, exceptions, revocation/supersession chain, Integration tree verification and external checkpoints.

Acceptance: exact Submission accepted or rejected with complete evidence; changed integrated tree requires a new decision.

## Phase 9 — Metrics

Deliverables: versioned metric catalogue, formulas, allocation rules, coverage, unknown handling, rework and cost attribution.

Acceptance: two projections over the same event set and policy version produce identical results and disclose incomplete coverage.

## Phase 10 — End-to-End Pilot

Deliverables: one real Work Block, operator guide, restore test, evidence bundle and independent reconstruction report.

Acceptance: a third party can reconstruct requirement → prompt → execution → commit → CI → finding → correction → Submission → Acceptance, with all gaps visible.

## Delivery discipline

Each phase is one complete functional block including model, commands, ACL, tests, documentation and end-to-end scenarios. No PR for a partial block. This is a project delivery policy, not a universal DTAS product requirement.

## Explicit non-goals

No external database, mandatory external Core/Auth API, automatic IDE capture, surveillance-based time inference, or automatic acceptance based solely on CI/merge. A self-hosted Git service is an allowed deployment profile, but VPS operations and its companion CI/task services are not supplied automatically by DTAS.
