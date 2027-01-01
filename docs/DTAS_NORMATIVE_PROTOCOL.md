# DTAS Normative Accounting Protocol (draft v0.1)

**Status: proposed; requires Product Owner approval. Not yet an implementation contract.**

## 1. Purpose

Define minimum rules for recording development work by humans and AI agents so that each accepted result can be traced to its requirements, prompts, actors, code changes, checks, reviews and corrections.

## 2. Normative language

The terms MUST, MUST NOT, SHOULD and MAY express requirement strength. This document is a draft until explicitly approved and versioned as normative.

## 3. Work authorization

1. Work MUST be associated with an existing Work Block before it is counted as authorized project work.
2. A Work Block MUST have an identified owner, scope, exclusions and testable acceptance criteria.
3. The requirement baseline MUST be versioned before implementation starts.
4. Scope or acceptance-criteria changes MUST create a new requirement version and an auditable change event.
5. Emergency work performed before registration MUST be marked exceptional and retrospectively authorized; it MUST NOT be silently backdated.

## 4. Prompt accounting

1. Each material prompt/request MUST have a unique Prompt ID.
2. Prompt records MUST identify sender, recipient/executor, Work Block and time.
3. Human and AI actors MUST be distinct.
4. Material prompt content SHOULD be retained in the project-controlled ledger. If retention is prohibited, retain digest, metadata and reason.
5. Prompt output, failure, refusal, retry and supersession SHOULD be recorded.
6. A prompt is not proof that the requested work was completed.

## 5. Code traceability

1. Each in-scope commit MUST link to one or more Work Blocks.
2. Where a commit resulted from an identifiable prompt, it SHOULD link to the Prompt ID.
3. PRs MUST state Work Block IDs and summarize included changes.
4. Unlinked commits MUST be reported as traceability exceptions.
5. Git author/committer fields MUST NOT alone be treated as conclusive proof of the human or agent who operated the tool.
6. Force-pushes and rebases MUST preserve mapping to replaced commits where traceability is required.

## 6. Activity and time

1. Human work time MUST be distinguished from machine runtime and elapsed calendar time.
2. Start/end timestamps MUST NOT be interpreted as actual work duration without an explicit time basis.
3. Self-reported, approved and machine-measured time MUST be separately identified.
4. Every manual time entry MUST identify actor, Work Block, activity type, duration and source.
5. Corrections MUST preserve the original entry and record an adjustment event.
6. Rate, currency, billability and approval policy MUST be defined per project before cost metrics are treated as authoritative.

## 7. CI evidence

1. Every CI evidence record MUST identify repository, workflow/run, attempt and exact head SHA.
2. A successful result for an earlier SHA MUST NOT be used as proof for a later SHA.
3. Required checks MUST be defined by the Work Block or project policy.
4. Failed, cancelled, skipped and timed-out checks MUST remain visible.
5. Expiring logs/artifacts MUST be summarized with stable metadata and digest in the Project Ledger before expiry where they are acceptance-critical.

## 8. Review and correction

1. Each actionable review finding MUST have a stable Finding ID.
2. Severity, owner, status and affected Work Block MUST be recorded.
3. A finding may be marked resolved only with a correction reference or an explicitly documented disposition (not-a-bug, accepted-risk, duplicate, obsolete).
4. Resolution MUST be verified against the corrected code and relevant checks.
5. Reopening a finding MUST preserve its previous resolution history.

## 9. Acceptance

1. Acceptance MUST be an explicit decision by the Product Owner or formally delegated authority.
2. Merge, deployment, green CI or reviewer approval MUST NOT automatically imply acceptance.
3. Acceptance MUST identify the frozen requirement version and exact accepted commit SHA(s).
4. Required CI evidence and review findings MUST be evaluated.
5. Exceptions MUST be explicit, justified and attributable to the decision maker.
6. Rejection and request-for-changes MUST be recorded as decisions, not erased by later acceptance.
7. A later change to accepted code MUST NOT mutate the historical acceptance record.

## 10. Ledger integrity

1. Published events MUST be append-only.
2. Corrections MUST be represented by new events referencing the superseded record.
3. Event timestamps MUST distinguish occurrence time from recording time.
4. Ingestion MUST be idempotent and deduplicate provider retries.
5. Schema versions MUST be explicit.
6. The system MUST preserve provenance and distinguish observed, self-reported, approved and inferred facts.
7. Git protection SHOULD prohibit force pushes and deletion on ledger default branches and restrict bypass rights.

## 11. Metrics integrity

1. Metrics MUST be derived from primary ledger records.
2. Missing data MUST be represented as unknown, not zero.
3. Human effort, agent effort, machine runtime and elapsed time MUST be reported separately.
4. Cost calculations MUST identify rate source, currency, period and included effort categories.
5. Productivity comparisons MUST disclose scope and quality/acceptance outcomes; raw commit counts are not productivity measures.

## 12. Disputes and exceptions

Every disputed time entry, attribution, evidence gap or acceptance exception MUST be recorded with the claim, claimant, reviewer, decision and supporting evidence. The original record remains available.

## 13. Approval

This draft becomes normative only after explicit Product Owner approval, assignment of a protocol version and a recorded approval event.
