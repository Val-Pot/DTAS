# DTAS AR1 Remediation Register

Source review: DTAS Architecture Review 1, dated 2027-01-01. The original report is retained in the owner's ChatGPT Library at `/DTAS/Reviews/DTAS Architecture Review 1.md`.

Status key:
- **SPECIFIED** — normative/documentary defect corrected in this branch.
- **EXTERNAL** — requires provider/VPS owner/admin configuration or deployment action.
- **IMPLEMENTATION** — requires implementation and tests; not claimed complete by documentation.
- **POLICY** — requires a durable Product Owner/project policy decision.
- **EDITORIAL** — corrected in this branch.
- **SCHEMA-GAP** — one or more event-type payload schemas or their normative transition/authority/idempotency contracts remain incomplete.

## Product Owner decisions

Decisions 1–6 below were explicitly approved by the Product Owner on 2027-01-01 and are recorded here as a durable repository decision record. The corresponding Project Ledger decision event remains pending until a Project Ledger exists; this document does not claim that an event was written to a Ledger. Decisions 7–12 remain proposed targets, not approved decisions.

| # | Decision | Target decision | Remaining proof/action |
|---|---|---|---|
| 1 | Git hosting | **APPROVED 2027-01-01:** managed GitHub or self-hosted Git service on an owner-controlled VPS are both allowed profiles. GitHub Free is permitted; paid private rulesets are optional. Initial self-hosted candidates are Forgejo/Gitea; no product is selected yet. | Provider selection remains a later project/deployment action; self-hosting requires VPS hardening, isolated credentials/runners, off-host backups and restore evidence. |
| 2 | Freelancer access to Ledger | **APPROVED 2027-01-01:** no direct Ledger access; intake and authorized projections only | Implement and test in Phase 1. |
| 3 | Ledger topology | **APPROVED 2027-01-01:** one private Ledger per project; separate restricted financial Ledger | Create repositories and permissions during onboarding. |
| 4 | Acceptance authority | **APPROVED 2027-01-01:** PO accepts; written, scoped, time-bounded delegate allowed; delegate cannot accept own work | Any delegate must be named in project policy with explicit scope and term. |
| 5 | Non-waivable acceptance gates | **APPROVED 2027-01-01:** failed required check and open critical finding cannot be waived | Implement validator and tests in Phase 2/8. |
| 6 | Multiple WB per PR | **APPROVED 2027-01-01:** one WB per PR; multi-WB only as one indivisible Submission with all-or-nothing decision; no partial acceptance | Implement validator in Phase 2. |
| 7 | Human time | Self-reported human effort, approved by someone other than the author; explicit solo exception only | Specified in PROTO; approval workflow in Phase 5. |
| 8 | Rates and costs | Effective-dated RateCard; project-specific billability; financial data separate | Specified in DM/PROTO; exact billability policy must be set per project before work. |
| 9 | Prompt retention | Full prompt content retained separately from immutable event metadata, with secret scan, retention and redaction | Specified; exact retention period is project policy and must be set before collection. |
| 10 | External checkpoint | Manual Ledger-head checkpoint after every acceptance | Specified; operator procedure and actual checkpoint evidence required in pilot. |
| 11 | Evidence retention | At least the contractual dispute period | Specified; exact period must be entered in project policy before pilot. |
| 12 | Incomplete prompts | Acceptance may proceed with visible AI-usage coverage declaration: none/recorded/partial/unrecorded | Specified; coverage must be included in Submission and reports. |

## Finding status

### P0

| ID | Remediation | Status |
|---|---|---|
| AR1-01 | Ledger-side scheduled/manual pull collector, cursors, polling and reconciliation; webhooks are not required | SPECIFIED; IMPLEMENTATION |
| AR1-02 | Collector and App credentials only in Ledger/control repository; source repos have no Ledger credentials | SPECIFIED; EXTERNAL + IMPLEMENTATION |
| AR1-03 | No contributor/agent Ledger access; intake and projections; separate financial Ledger; ACL enforcement layers separated | SPECIFIED; EXTERNAL + IMPLEMENTATION |
| AR1-04 | Sole writer, immutable event files, branch rules, manual external checkpoint | SPECIFIED; EXTERNAL + IMPLEMENTATION |
| AR1-05 | Immutable events as sole source; canonical envelope, event catalogue, payload schemas, event authority/transition/idempotency contracts, JCS/SHA-256, projection versions | 49 event variants have positive Ajv fixtures; 49 aggregate mappings are parsed and checked against payload fields; GitHub Actions run #72 passed with 9 negative counterexamples and zero npm audit vulnerabilities; writer invariants remain IMPLEMENTATION |
| AR1-06 | Frozen Submission, repository/base/head/tree SHAs, Integration and tree-match rule | SPECIFIED; IMPLEMENTATION |
| AR1-07 | Explicit mandatory Acceptance gates, Exception structure and non-waivable failed required check/open critical finding | SPECIFIED; IMPLEMENTATION |
| AR1-08 | Required check tuple, App/workflow identity, head/tested/base SHA and workflow-definition SHA | SPECIFIED; IMPLEMENTATION |

### P1

| ID | Remediation | Status |
|---|---|---|
| AR1-09 | Immediate evidence capture, mandatory acceptance-critical digest, EvidenceBundle and retention policy | SPECIFIED; IMPLEMENTATION |
| AR1-10 | Cursor reconciliation, deterministic deduplication, gap event and force-push handling | SPECIFIED; IMPLEMENTATION |
| AR1-11 | UUIDv7, one event per file, one writer, aggregate_version and serialized retry | SPECIFIED; IMPLEMENTATION |
| AR1-12 | Requirement/RequirementBaseline, stable criteria, source commit/digest and re-baselining | SPECIFIED; IMPLEMENTATION |
| AR1-13 | Core without project data, per-project Ledger, provider-qualified immutable repository identity and versioned mapping | SPECIFIED; EXTERNAL + IMPLEMENTATION |
| AR1-14 | Claimed/authenticated/submitted identities, provenance and assurance; accountable human for agent | SPECIFIED; IMPLEMENTATION |
| AR1-15 | RoleGrant, Assignment, time bounds and separation-of-duties controls | SPECIFIED; IMPLEMENTATION |
| AR1-16 | Prompt vs PromptExecution; author/sender/executor, retries, failures and usage | SPECIFIED; IMPLEMENTATION |
| AR1-17 | Individual N:M trace links with relation, asserted_by and provenance; trailers as hints | SPECIFIED; IMPLEMENTATION |
| AR1-18 | Materiality rule, Submission AI-usage coverage declaration and no false completeness claim | SPECIFIED; IMPLEMENTATION |
| AR1-19 | Secret scan, separate prompt payload storage, salted digest and redaction tombstone | SPECIFIED; IMPLEMENTATION |
| AR1-20 | CommitRelation for rebase/squash/cherry-pick/revert/merge; new SHA requires new evidence | SPECIFIED; IMPLEMENTATION |
| AR1-21 | One WB per PR; multi-WB only one indivisible Submission; no partial acceptance | SPECIFIED; IMPLEMENTATION |
| AR1-22 | Full base..head range scan, direct-push reconciliation and TraceabilityException; unresolved commits block | SPECIFIED; IMPLEMENTATION |
| AR1-23 | Separate measure/basis/approval, overlap validation, adjustment, Submission/Finding links | SPECIFIED; IMPLEMENTATION |
| AR1-24 | Effective-dated RateCard, CostRecord and separate financial repository | SPECIFIED; POLICY + IMPLEMENTATION |
| AR1-25 | Unified Finding states, assignee, blocking, disposition, independent verifier and reopen | SPECIFIED; IMPLEMENTATION |
| AR1-26 | Full transition rules; Submission lifecycle separated from immutable Acceptance decision | SPECIFIED; IMPLEMENTATION |
| AR1-27 | ACCEPT/REJECT/CHANGES_REQUESTED/REVOKE, linear supersession and authority grant | SPECIFIED; IMPLEMENTATION |
| AR1-28 | Phase 1 includes event core, writer, collector, cursor, RoleGrant and validator; thin vertical slice precedes expansion | SPECIFIED; IMPLEMENTATION |

### P2

| ID | Remediation | Status |
|---|---|---|
| AR1-29 | Versioned metric catalogue, formulas, coverage, N:M allocation, Submission/Finding links | SPECIFIED; Phase 9 |
| AR1-30 | GitHub Issues/Projects as one-way projections; imported comments snapshotted with digest | SPECIFIED; Phase 2 |
| AR1-31 | Immutable GitHub user ID; model captured per PromptExecution | SPECIFIED; Phase 1/3 |
| AR1-32 | PolicyVersion, schema version and upcaster rules; Submission/Acceptance pin policy | SPECIFIED; Phase 1 |
| AR1-33 | Dispute/Exception lifecycle, metric treatment and import assurance level | SPECIFIED; Phase 5/8 |
| AR1-34 | Immutable version/digest pinning, no privileged untrusted checkout, artifact-as-data, prompt-injection boundary | SPECIFIED; Phase 6 |

### P3

| ID | Remediation | Status |
|---|---|---|
| AR1-35 | README now calls architecture work Phase 0; finding IDs and phase names are distinct | EDITORIAL |
| AR1-36 | No-intermediate-PR rule is project delivery discipline, not a universal product principle | EDITORIAL |

## Exit status

This branch closes the **documentation/design pass** for AR1-01…AR1-36. It does not claim operational closure of P0/P1. Before Protocol v1.0 can be approved, the selected provider/deployment profile and its controls/residual risks must be evidenced, the normative changes independently reviewed, and the Phase 0 paper scenario completed. The self-hosted profile also requires tested off-host backup/restore and operator-security evidence. Implementation-level P0/P1 controls must then be implemented and tested in the corresponding phases before Phase 1 is considered complete.

No runtime implementation, production deployment, Organization creation, plan purchase, or Protocol v1.0 approval is performed by this documentation change.


## PR #3 review remediation

The subsequent review of PR #3 identified additional gaps beyond the original AR1 register. The remediation is being tracked in `docs/DTAS_PR3_REVIEW_REMEDIATION.md`. These are not counted as newly closed merely because normative text was added: schema validation, negative fixtures and the paper end-to-end scenario must pass before the PR is considered ready.
