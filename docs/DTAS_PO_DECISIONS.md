# DTAS Product Owner Decision Record

**Record date:** 2027-01-01  
**Authority:** Product Owner  
**Scope:** Architecture Review 1 decisions 1–12  
**Status:** Approved; repository-recorded; corresponding Project Ledger event pending.

The Product Owner explicitly approved decisions 1–6 and 7–12 in the DTAS project conversation on 2027-01-01. This record preserves the decisions in the Core repository. It does not assert that a Project Ledger event exists: that event must be appended when the project Ledger and its authorized writer are available.

| # | Approved decision | Constraints and implementation consequence |
|---|---|---|
| 1 | Managed GitHub and self-hosted Git on an owner-controlled VPS are both permitted. | GitHub Free is allowed; paid private rulesets are optional. Forgejo and Gitea remain candidates; neither is selected. Record provider and provider-instance per project. |
| 2 | Freelancers and AI agents have no direct access to a Project Ledger. | They use controlled intake and receive only authorized projections. |
| 3 | One private Ledger per project; financial records are separate. | Financial Ledger access is limited to PO and explicitly authorized finance roles. |
| 4 | Product Owner is the acceptance authority. | Delegation must be written, scoped and time-bounded. A delegate cannot accept their own authored or executed work. |
| 5 | A failed required CI check and an open critical finding are non-waivable. | No exception or delegated authority may bypass either gate. |
| 6 | Each PR/MR is scoped to exactly one Work Block. | A frozen Submission may group multiple Work Blocks only as an indivisible all-or-nothing unit. Partial acceptance is prohibited. |
| 7 | Human effort is self-reported and requires approval by a different authorized person; machine and AI time are measured separately. | Human effort, agent runtime, machine runtime, waiting and elapsed time remain distinct measures. Self-approval is prohibited. A solo-project exception must be explicit and visibly lower assurance. Overlapping human-effort intervals are rejected unless a documented exception is approved. |
| 8 | Costs use a complete, category-separated, effective-dated RateCard and CostRecord model. | Labor, AI usage, CI, fixed charges, taxes and other costs are separate categories. Historical costs retain the rate ID and currency effective at the time. Billability of rejected attempts, corrections, waiting and agent runtime is declared in project policy before work begins. Financial records remain in a separate restricted repository. |
| 9 | Full prompt content is stored separately from immutable event metadata. | Event records store an opaque reference and salted digest. Prompt payloads are secret-scanned before storage. Retention and redaction rules are set before collection; redaction includes credential rotation where applicable, payload removal or cryptographic erasure, and a tombstone event. Prompt author, sender and executor remain distinct. |
| 10 | A manual external Ledger-head checkpoint is made after every Acceptance. | The checkpoint is stored outside the Ledger and retained by Product Owner, contributor and auditor. It records the Ledger head/digest so later rewriting can be detected. |
| 11 | Evidence is retained for no less than the applicable contractual dispute period. | Acceptance-critical evidence metadata and digests are retained. The system distinguishes source verified, snapshot captured and source expired. Event history is not deleted merely because source payload retention expires. |
| 12 | Acceptance may proceed with incomplete prompt history if the incompleteness is explicitly disclosed. | Every Submission declares AI usage as none, recorded, partial or unrecorded. Reports visibly show coverage and must not claim completeness that cannot be independently verified. |

## Explicitly not approved by this record

This record does not select a concrete Git provider, create repositories, configure rulesets, deploy a VPS, implement an adapter or collector, or approve Protocol v1.0. Approval of decisions 1–12 is not approval of the normative protocol as a whole.

## Required follow-through

1. Add a corresponding immutable decision event to the Project Ledger when it exists.
2. Include this record's content digest and the approval authority reference in that event.
3. Keep Protocol v0.2 in draft status until all Phase 0 criteria are evidenced, all required decisions are recorded, and Protocol v1.0 is explicitly approved.
