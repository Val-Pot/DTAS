# DTAS Lifecycle Definitions

All lifecycle state is derived from immutable events. Direct edits to status fields are not authoritative.

## 1. Work Block and Submission

Work Block projection states:
`DRAFT → READY → ASSIGNED → IN_PROGRESS → SUBMITTED → UNDER_REVIEW → ACCEPTED`.

Alternative states: `BLOCKED`, `CHANGES_REQUESTED`, `REJECTED`, `CANCELLED`, `CLOSED`, `REBASELINING`.

- DRAFT → READY: PO/authorized lead; approved RequirementBaseline, scope, exclusions and stable criteria required.
- READY → ASSIGNED: authorized lead; active Assignment and RoleGrant required.
- ASSIGNED → IN_PROGRESS: assigned actor; assignment active.
- IN_PROGRESS → SUBMITTED: assigned actor; frozen Submission, complete commit range, AI-usage declaration and self-check required.
- SUBMITTED → UNDER_REVIEW: validator; required metadata and evidence bundle present.
- UNDER_REVIEW → CHANGES_REQUESTED: PO/authorized reviewer; findings or failed criteria identified.
- CHANGES_REQUESTED → IN_PROGRESS: assigned actor; new work attempt.
- UNDER_REVIEW → REJECTED: PO/authorized reviewer; reason required.
- UNDER_REVIEW → ACCEPTED: only derived when an ACCEPT Acceptance decision exists and all gates pass.
- Active state → BLOCKED: authorized actor; blocker and reason required. BLOCKED → prior active state: authorized actor; blocker resolved.
- Any non-terminal state → CANCELLED: PO/authorized delegate; reason required.
- READY/ASSIGNED/IN_PROGRESS/SUBMITTED/UNDER_REVIEW → REBASELINING: requirement baseline changed; new consent and criteria snapshot required.
- ACCEPTED → CLOSED: Product Owner/authorized lead; post-acceptance administrative close with reason required.
- REJECTED/CANCELLED/CLOSED are terminal for that attempt. A new attempt uses a new Submission or Work Block version; historical state is preserved.

Submission projection states:
`FROZEN → UNDER_REVIEW → DECISION_PENDING → DECIDED`.
Alternative terminal state: `WITHDRAWN`, allowed only before an Acceptance decision.
- FROZEN → UNDER_REVIEW: validator confirms the frozen membership, baseline, criteria, source SHAs and evidence bundle.
- UNDER_REVIEW → DECISION_PENDING: required review and criterion results are complete; the Acceptance gate evaluator may run.
- FROZEN/UNDER_REVIEW/DECISION_PENDING → WITHDRAWN: Submission author or Product Owner; reason required; no Acceptance decision exists.
- DECISION_PENDING → DECIDED: one immutable Acceptance decision event is appended. ACCEPT, REJECT and CHANGES_REQUESTED are decision outcomes, not mutable Submission states.
- A correction after REJECT or CHANGES_REQUESTED requires a new Submission; the prior Submission and decision remain immutable.
- Integration is a separate record after ACCEPT and does not mutate the Submission or Acceptance.

A Work Block may participate in multiple Submissions over time. A single Submission may contain multiple Work Blocks only as a frozen, indivisible group with one all-or-nothing decision; membership cannot be changed after freeze. Its current state is a projection from events and the latest valid decision, never a manually edited status.

## 2. Prompt and PromptExecution

Prompt content lifecycle: `DRAFT → REGISTERED → REDACTED` (`prompt.created` records REGISTERED; redaction is a separate tombstone event and the original event remains).
PromptExecution outcomes: `SUCCESS`, `PARTIAL`, `FAILED`, `REFUSED`, `TIMED_OUT`, `UNKNOWN`.
Every execution attempt is recorded. Retry creates a new execution with retry_of_execution_id; it does not mutate the prior attempt. Supersession is a relation/event, not a terminal state that erases history.

## 3. Activity

Approval lifecycle: `PENDING_APPROVAL → APPROVED`; alternative outcomes `REJECTED`, `DISPUTED`, `ADJUSTED`. `activity.recorded` creates the entry in PENDING_APPROVAL; no separate submit-for-approval event is required.
- Author records an entry.
- A different authorized actor approves or rejects human_effort.
- A dispute suspends inclusion in approved totals until decided.
- Adjustment references original entry and states replace/reverse semantics.
- Machine and agent runtime remain distinct and follow project policy; they are never silently converted into human effort.

## 4. Pull request and CI

PR state is mirrored from GitHub as source metadata. A PR is scoped to one Work Block for v1.0. Every CI attempt is an independent event with exact run, attempt, workflow identity, head/tested/base SHAs and workflow-definition SHA. Rerun does not overwrite prior attempt.

## 5. Review Finding

States:
`OPEN → IN_PROGRESS → RESOLVED_PENDING_VERIFICATION → VERIFIED`.
Other terminal dispositions: `CLOSED_BY_DISPOSITION` with reason `NOT_A_BUG`, `DUPLICATE`, `OBSOLETE` or `ACCEPTED_RISK`.
- OPEN → IN_PROGRESS: assignee or authorized lead.
- IN_PROGRESS → RESOLVED_PENDING_VERIFICATION: fixer supplies correction commit and evidence.
- RESOLVED_PENDING_VERIFICATION → VERIFIED: a different authorized verifier checks corrected code and relevant CI.
- Any closed state → REOPENED: PO or authorized reviewer with reason; prior history retained.
- REOPENED → IN_PROGRESS: assignee or authorized lead; new correction attempt begins.
- ACCEPTED_RISK for high/critical severity requires PO approval and expiry/follow-up where relevant.
GitHub conversation resolution alone never changes DTAS finding state.

## 6. Acceptance

Acceptance is an immutable one-time decision, not a mutable workflow entity:
`ACCEPT`, `REJECT`, `CHANGES_REQUESTED`. Revocation is a separate `acceptance.revoked` event, not a decision outcome.
A decision records exact Submission, the complete frozen Work Block membership set, actor, authority grant, policy version, rationale, exceptions and timestamp. For a multi-Work-Block Submission, the decision applies to all members as one indivisible unit. No DRAFT/SUBMITTED state exists on the immutable decision record; review workflow belongs to Submission.

A decision may be superseded only by one successor. Two successor decisions from one predecessor are rejected. Revocation requires reason and authority. A later code change creates a new Submission; it does not inherit acceptance. Integration is separately recorded and must match the accepted tree.

## 7. RoleGrant, Assignment and transition enforcement

RoleGrant states are `ACTIVE`, `EXPIRED`, `REVOKED`; Assignment states are `ACTIVE`, `ENDED`, `REVOKED`. Both are event-derived and time-bounded.

Every transition event stores aggregate ID/version, from/to, actor, authenticated principal, authority grant, timestamp, reason, evidence refs and protocol version. Validator checks active role and scope at event time. Unauthorized or invalid transitions are rejected and logged as security events.

Separation-of-duties defaults:
- author cannot approve own human time;
- fixer cannot verify own finding correction;
- Product Owner or delegate cannot accept a Submission containing work they authored or executed;
- delegate cannot accept work they authored or executed.
Any solo-project exception is explicit, scoped and visibly lower assurance. AI review is advisory and cannot replace mandatory human review.
