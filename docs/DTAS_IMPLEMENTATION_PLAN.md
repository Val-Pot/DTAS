# DTAS Implementation Plan

**Status: proposed plan; implementation is gated on protocol approval.**

## Phase 0 — Normative foundation
Deliverables: approved architecture, data model, event envelope, lifecycle protocol, ACL, accounting/time policy, evidence policy, acceptance rules, pilot plan.
Exit: Product Owner approves protocol version 1.0. No runtime code in this phase.

## Phase 1 — Core and Project Registry
Deliverables: project/actor registry schemas, repository mapping, policy configuration, validation tooling, project onboarding documentation, tests and end-to-end project registration scenario.
Acceptance: projects can be registered and isolated without external DB/VPS.

## Phase 2 — Work Blocks
Deliverables: Work Block schema, lifecycle commands, GitHub Issue/Projects mapping, authorization and transition checks, audit events, tests and docs.
Acceptance: create, baseline, assign, block, submit, request changes, cancel and close a Work Block with full audit trail.

## Phase 3 — Prompt Ledger
Deliverables: prompt capture format, actor attribution, content/digest policy, retry/supersession, privacy controls, tests and docs.
Acceptance: human and AI prompts/results are separately attributable and linked to Work Blocks.

## Phase 4 — Commit Traceability
Deliverables: commit/PR link records, commit association validation, unlinked-commit report, correction/rebase mapping, tests and docs.
Acceptance: every in-scope commit and PR is traceable or explicitly excepted.

## Phase 5 — Activity Ledger
Deliverables: time-entry commands, time basis taxonomy, approval/dispute/adjustment workflow, rate/currency configuration, tests and docs.
Acceptance: reports distinguish human approved effort, self-reported effort, agent effort, machine runtime and elapsed time.

## Phase 6 — CI Evidence
Deliverables: Actions collector, idempotent ingestion, SHA-bound evidence schema, retention handling, report/digest capture, tests and docs.
Acceptance: reruns and failures remain distinct; evidence for another SHA cannot satisfy the current submission.

## Phase 7 — Review Ledger
Deliverables: finding registry, severity/status, correction links, verification flow, disposition rules, tests and docs.
Acceptance: every actionable finding has a verified correction or explicit approved disposition.

## Phase 8 — Acceptance
Deliverables: acceptance command/process, authority checks, immutable decision records, exception handling, tests and docs.
Acceptance: Product Owner can accept/reject a submission with exact requirement version, SHA and evidence references.

## Phase 9 — Metrics
Deliverables: deterministic projections, effort/cost/quality reports, missing-data handling, tests and documentation.
Acceptance: metrics are reproducible from ledger records and disclose assumptions.

## Phase 10 — End-to-End Pilot
Deliverables: one real Work Block completed through all stages, operator guide, audit report and lessons learned.
Acceptance: a third party can reconstruct the chain from requirement to final acceptance using stored evidence.

## Delivery discipline

Each phase is a complete functional block. Before implementation, reconcile scope against the approved protocol and existing contracts. Each block includes model, commands, ACL, tests, documentation and end-to-end scenarios. Do not open PRs for partial blocks.

## Explicit non-goals for initial release

- Dedicated VPS or external database.
- Replacing GitHub as code hosting.
- Full time tracking surveillance or inferred keystroke/activity monitoring.
- Treating commit count or AI token count as productivity.
- Automatic acceptance based solely on CI or merge.
- Mandatory integration with any specific project domain or product.
