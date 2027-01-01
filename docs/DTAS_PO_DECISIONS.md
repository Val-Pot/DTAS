# DTAS Product Owner Decision Record

**Record date:** 2027-01-01  
**Authority:** Product Owner  
**Scope:** Architecture Review 1 decisions 1–6  
**Status:** Approved; repository-recorded; corresponding Project Ledger event pending.

The Product Owner explicitly approved decisions 1–6 in the DTAS project conversation on 2027-01-01. This record preserves the decision in the Core repository. It does not assert that a Project Ledger event exists: that event must be appended when the project Ledger and its authorized writer are available.

| # | Approved decision | Constraints and implementation consequence |
|---|---|---|
| 1 | Managed GitHub and self-hosted Git on an owner-controlled VPS are both permitted. | GitHub Free is allowed; paid private rulesets are optional. Forgejo and Gitea remain candidates; neither is selected. Record provider and provider-instance per project. |
| 2 | Freelancers and AI agents have no direct access to a Project Ledger. | They use controlled intake and receive only authorized projections. |
| 3 | One private Ledger per project; financial records are separate. | Financial Ledger access is limited to PO and explicitly authorized finance roles. |
| 4 | Product Owner is the acceptance authority. | Delegation must be written, scoped and time-bounded. A delegate cannot accept their own authored or executed work. |
| 5 | A failed required CI check and an open critical finding are non-waivable. | No exception or delegated authority may bypass either gate. |
| 6 | Each PR/MR is scoped to exactly one Work Block. | A frozen Submission may group multiple Work Blocks only as an indivisible all-or-nothing unit. Partial acceptance is prohibited. |

## Explicitly not approved by this record

Decisions 7–12 from Architecture Review 1 remain proposed and require separate Product Owner approval. This record does not select a concrete Git provider, create repositories, configure rulesets, deploy a VPS, implement an adapter or collector, or approve Protocol v1.0.

## Required follow-through

1. Add a corresponding immutable decision event to the Project Ledger when it exists.
2. Include this record's content digest and the approval authority reference in that event.
3. Keep Protocol v0.2 in draft status until all Phase 0 criteria and all required decisions are evidenced and Protocol v1.0 is explicitly approved.
