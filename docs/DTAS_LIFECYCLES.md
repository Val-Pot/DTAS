# DTAS Lifecycle Definitions

## 1. Work Block

Proposed states:
`DRAFT → READY → ASSIGNED → IN_PROGRESS → SUBMITTED → UNDER_REVIEW → ACCEPTED`

Alternative transitions:
- `CHANGES_REQUESTED → IN_PROGRESS`
- `REJECTED` (terminal for that submission/version; a new attempt may be opened)
- `CANCELLED` (with reason)
- `BLOCKED` (may be entered from active states and exited to prior active state)

Rules:
- READY requires versioned scope and acceptance criteria.
- IN_PROGRESS requires an assignment.
- SUBMITTED requires implementation references and a self-check declaration.
- ACCEPTED requires an AcceptanceRecord.
- A Work Block may have multiple submissions; preserve each submission's evidence.

## 2. Prompt

Proposed states:
`DRAFT → SUBMITTED → RESPONDED`

Outcomes: `SUCCESS, PARTIAL, FAILED, REFUSED, TIMED_OUT, UNKNOWN`.
A prompt may be `SUPERSEDED` or `RETRIED`, but the original record remains.

## 3. Activity entry

Proposed states:
`RECORDED → SUBMITTED_FOR_APPROVAL → APPROVED`
or `REJECTED, DISPUTED, ADJUSTED`.

Machine runtime is recorded separately and normally does not require human timesheet approval. Approval policy is project-specific.

## 4. Pull request and CI

PR lifecycle is sourced from GitHub and mirrored, not redefined. CI attempts are individually recorded. A rerun creates a new attempt record; it does not overwrite the prior failed attempt.

## 5. Review finding

`OPEN → IN_PROGRESS → RESOLVED_PENDING_VERIFICATION → VERIFIED`

Other dispositions:
- `ACCEPTED_RISK`
- `NOT_A_BUG`
- `DUPLICATE`
- `OBSOLETE`

A finding may be reopened. Resolution and verification are separate concepts.

## 6. Acceptance

`DRAFT → SUBMITTED → UNDER_REVIEW → ACCEPTED`

Alternative outcomes:
- `CHANGES_REQUESTED`
- `REJECTED`
- `WITHDRAWN`

Acceptance records are immutable historical decisions. A later acceptance supersedes but does not overwrite an earlier decision.

## 7. State transition controls

Every transition records:
- entity ID and previous state;
- new state;
- actor and authority;
- timestamp;
- reason;
- required evidence references;
- protocol/schema version.

Transitions that fail authorization or preconditions MUST be rejected and logged as security-relevant events.
