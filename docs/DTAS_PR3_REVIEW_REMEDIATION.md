# PR #3 Review Remediation

**Status:** normative/schema changes and the automated schema suite are present. GitHub Actions run #11 passed on the preceding schema revision; a final schema tightening and matching test-fixture update were committed afterward and have not yet been rerun. Writer-only invariants and the operational paper scenario remain unimplemented/unverified; PR #3 must remain unmerged until the remaining review conditions are satisfied.

This record addresses the independent review findings supplied for PR #3. It distinguishes schema-enforced rules from writer-enforced rules. No runtime writer is claimed to exist.

## P0 — mandatory closure

1. **Prompt-to-commit traceability.** `prompt.created` requires `work_block_id`. `commit.linked` requires an `execution_id` field; it is a non-empty ID for generated/assisted work; for manual work it may be omitted or null. Writer validation must verify that execution's prompt belongs to the same Work Block.
2. **Critical finding disposition.** `ACCEPTED_RISK` is prohibited for Critical findings. `NOT_A_BUG` and `DUPLICATE` require independent reviewer authority, evidence and rationale; a Critical disposition additionally requires a second independent Product Owner approval. Neither disposition may be used to hide an unresolved Critical finding without a documented independent determination.
3. **Non-empty CI gate.** Every immutable PolicyVersion requires at least one required-check tuple: provider ID, provider-instance ID, immutable repository ID, check name and workflow identity. The acceptance gate uses the union of PolicyVersion and stricter project/repository required checks. Missing, skipped, cancelled, neutral, stale or SHA-mismatched results fail.
4. **Independent criterion assessment.** `submission.frozen` cannot contain criterion outcomes. After `submission.review_started`, an independent reviewer records exactly one `criterion.assessed` event per stable criterion, with evidence. The submitter, prompt author, executor and commit author are ineligible to assess their own work.
5. **Bootstrap.** The first event is a one-time `project.registered` authorized by a control-plane bootstrap grant. It is followed by `actor.registered` for the Product Owner and the initial `role_granted`. Ordinary events are forbidden until the grant is durable; the bootstrap credential is then revoked. Bootstrap is single-use, scoped, time-limited and audited.

## P1 — contract closure

- Add `pull_request.observed`, `evidence_bundle.created`, `policy_version.created`, `submission.review_started`, `criterion.assessed` and `actor.registered` to the event catalogue and schema.
- `pull_request.observed` binds one immutable PR/MR to exactly one Work Block. Submission validation checks all PR/MR mappings and rejects multi-WB PRs.
- `exception.recorded` must carry `subject_type`, `subject_id`, `exception_type`, `effect` and a bounded authority/expiry. It cannot waive failed required CI or open Critical findings.
- `activity.recorded` requires non-empty `evidence_refs`. `human_effort` cannot use basis `derived`.
- Envelope requires `idempotency_key`; uniqueness is enforced per project. Same key/same canonical payload is replay; same key/different payload is conflict.
- Each event type has one normative aggregate_type/aggregate_id mapping. Writer rejects mismatches and stale aggregate versions.
- Commit identity includes provider ID, provider instance ID, immutable repository ID and SHA. Relation vocabulary is exactly `rebased_to`, `squashed_into`, `cherry_picked_from`, `reverted_by`, `merged_into`.

## P2 — reproducibility

- Draft protocol version is pinned to `0.2`; event schema version is pinned to `1.0.0`.
- SHA fields use 40–64 lowercase hexadecimal characters; timestamps use RFC 3339 date-time and validator format assertion is enabled.
- Membership objects are unique; writer additionally rejects duplicate Work Block IDs even if non-identical membership objects bypass JSON Schema's object-level uniqueness.
- The automated schema suite under `tests/schema` passed in GitHub Actions run #11 (`2 valid and 10 invalid cases`) before the final removal of submitter-owned `criterion_results` from the freeze schema; rerun is required for the latest head.

## Paper end-to-end scenario

| Step | Event / action | Expected result |
|---|---|---|
| 1 | Bootstrap grant authorizes `project.registered` | Accepted once; no RoleGrant prerequisite for this one event only |
| 2 | `actor.registered` for Product Owner | Accepted with provider-qualified immutable identity |
| 3 | Initial `role_granted` | Accepted; bootstrap credential revoked |
| 4 | `policy_version.created` with one or more required-check tuples | Accepted; empty list rejected |
| 5 | Work Block and RequirementBaseline created/approved; contributor assigned | Accepted under active grant |
| 6 | `prompt.created` includes Work Block ID; execution starts and finishes | Accepted; PromptExecution is traceable to Work Block |
| 7 | `commit.observed` then `commit.linked` | Link includes execution ID for AI-assisted commit; manual commit uses explicit null |
| 8 | `pull_request.observed` | Accepted only with one Work Block mapping |
| 9 | CI attempts observed and evidence bundle frozen | Every policy-required tuple has matching successful evidence |
| 10 | `submission.frozen` | Membership and SHAs freeze; no criterion result is accepted from submitter |
| 11 | `submission.review_started` then independent `criterion.assessed` events | Every stable criterion gets one evidence-backed assessment |
| 12 | Critical finding marked non-blocking or ACCEPTED_RISK attempted | Acceptance blocked; ACCEPTED_RISK rejected by schema/writer |
| 13 | Independent NOT_A_BUG/DUPLICATE review with evidence and second PO approval | Finding may close only after the independent disposition contract is met |
| 14 | Acceptance gate evaluation | Requires non-empty required checks, exact SHA evidence, all criteria, no open Critical, no unresolved traceability gap |
| 15 | `acceptance.decided: ACCEPT` and external checkpoint | Accepted only if every gate passes; checkpoint follows |

## Validation boundary

JSON Schema can reject malformed payloads and structural omissions. It cannot by itself prove identity, authority, event ordering, unique membership by selected property, PR-to-Work-Block one-to-one mappings, independence of assessors, current policy, successful CI provenance or atomic acceptance. These remain mandatory writer invariants and must receive runtime tests when the writer is implemented.
