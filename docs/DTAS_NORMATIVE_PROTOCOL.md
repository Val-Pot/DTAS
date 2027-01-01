# DTAS Normative Accounting Protocol

**Status: draft v0.2 — remediation candidate. Not approved as Protocol v1.0.**

## 1. Purpose and normative language

This protocol defines the rules for authorizing, recording, tracing, reviewing and accepting software work by humans and AI agents. MUST, MUST NOT, SHOULD and MAY express requirement strength. This document becomes normative v1.0 only after explicit Product Owner approval and a recorded approval event.

## 2. Source of truth and event rules

1. Immutable Ledger events are the only primary source of truth. Entity files and dashboards are projections.
2. Every event MUST validate against `schemas/event.schema.json`, the event-specific authority/transition/idempotency contracts in `docs/DTAS_EVENT_CONTRACTS.md`, and the JCS/SHA-256 rules in the Data Model. `protocol_version` and `event_schema_version` are distinct.
3. Every event MUST identify claimed actor, authenticated principal, submitter, provenance and assurance level. Provider-specific identities MUST be qualified by provider and provider-instance ID; a username alone is not a globally stable identity.
4. Every aggregate transition MUST increment aggregate_version. Stale or unauthorized transitions MUST be rejected and logged.
5. Corrections MUST append a new event referencing the original through corrects_event_id or supersedes_event_id.
6. Unknown event types and invalid payloads MUST be rejected.
7. One event per file, UUIDv7 IDs, one Ledger writer, serialized writes. Event order is Ledger commit sequence plus aggregate_version.
8. The source repository is never authorized to write to a Project Ledger. Git-provider and companion-service references MUST include provider, provider-instance, immutable object ID and source revision where available.

## 3. Requirements and Work Block authorization

1. Every Work Block MUST reference an approved immutable RequirementBaseline and stable criterion IDs before work begins.
2. A baseline MUST identify repository ID, path, source commit SHA, content digest, approver and policy version.
3. Changes to requirements MUST create a new baseline and event. Affected Work Blocks move to re-baselining; work under the old baseline is not silently accepted against new criteria.
4. Every Work Block MUST state scope, exclusions, owner, assignments, acceptance criteria and required checks. Every PolicyVersion MUST carry a non-empty set of provider-qualified required-check tuples; an empty set is invalid.
5. Emergency work MUST be explicitly marked exceptional and retrospectively authorized; it MUST NOT be backdated.
6. Provider-native issue/project systems are projections. Their manual status changes do not change DTAS state.

## 4. Prompt accounting

1. A material prompt is any human or agent instruction that materially changes implementation, test, design, diagnosis, acceptance or operational behavior. Routine acknowledgements and non-substantive conversation are not material.
2. Prompt author, sender and executor MUST be separate fields. Every execution attempt, including failure, refusal, timeout and retry, MUST be recorded.
3. PromptExecution MUST capture reported model/provider, tool, start/end, outcome, retry relation, outputs and usage when available.
4. Full prompt content is stored separately from immutable event metadata, after secret scanning. Event records store opaque reference and salted digest.
5. Retention and redaction policy MUST be set before collecting prompt payloads. Redaction requires credential rotation where applicable, payload removal/cryptographic erasure and a tombstone event.
6. Submission MUST declare AI usage as none, recorded, partial or unrecorded. DTAS MUST show coverage and MUST NOT claim prompt completeness that cannot be independently verified.
7. Prompt records are evidence of instructions and attempts, not proof of completed work.

## 5. Commit and PR traceability

1. Every commit in the complete base..head range MUST be linked to at least one Work Block or a TraceabilityException with owner, disposition and due date.
2. Direct pushes to the default branch MUST be reconciled and traced.
3. Commit links MUST state relation (generated, assisted, informed, manual), asserted_by, provenance and assurance level.
4. Commit trailers DTAS-WB and DTAS-Exec are hints; the Ledger collector validates them.
5. Rebase, squash, cherry-pick, revert and merge relationships MUST be represented by CommitRelation. Patch ID is heuristic only.
6. Rewritten history MUST retain mapping to original SHAs or an exported bundle of submitted refs. New SHA values require new CI evidence.
7. A merge commit with conflict-resolution edits is an authoring change and MUST be linked to a Work Block.
8. A PR MUST belong to one Work Block in v1.0. Multiple Work Blocks may be grouped only in one indivisible Submission with one all-or-nothing acceptance decision. Partial acceptance is not supported.

## 6. Activity, time and cost

1. Activity measure and evidence basis are separate. Measures: human_effort, agent_runtime, machine_runtime, waiting, elapsed. Basis: self_reported, measured, derived.
2. Provider-derived intervals MUST NOT be represented as human_effort.
3. Human effort is self-reported and requires approval by a different authorized person. The author cannot approve their own time. A solo-project exception must be explicit and visibly lower assurance.
4. Overlapping human-effort intervals for one actor are rejected unless a documented exception is approved. Duration_seconds is authoritative when both duration and interval are present; mismatch is flagged.
5. Corrections append an adjustment that references and reverses or replaces the original record. They never overwrite the original.
6. Activity may be linked to Submission and Finding to measure initial work and rework separately.
7. Costs use effective-dated RateCards and CostRecords. Historical costs retain the rate ID and currency used at the time. Labor, AI usage, CI, fixed charges, taxes and other costs are separate categories.
8. Rates and costs are stored in a separate restricted financial repository. Billability of rejected attempts, corrections, waiting and agent runtime is project policy and MUST be declared before the work begins.
9. Disputed entries are excluded from approved totals until resolved; reports show disputed amounts separately.

## 7. CI Evidence

1. Required check identity is exactly (provider_id, provider_instance_id, repository_id, workflow_path, runner_or_app_identity, job_name). PolicyVersion and each `ci.attempt_observed` event use these same six fields; `check_name` and `workflow_identity` are not alternate identifiers. For non-GitHub CI, workflow_path and runner_or_app_identity map to immutable pipeline/configuration identity.
2. Each attempt MUST record run ID, attempt, head_sha, tested_sha, base_sha where applicable, workflow_definition_sha, conclusion and capture time.
3. For pull-request events, tested_sha may be a synthetic merge commit and MUST NOT be confused with head_sha; provider-specific merge-ref semantics are recorded explicitly.
4. A required check passes only when the latest completed attempt for the exact required tuple has successful conclusion and is bound to the frozen Submission. For a push event, tested_sha MUST equal head_sha. For a pull-request event, a provider-generated merge commit may be used only when the recorded head_sha equals the Submission head_sha and base_sha equals the frozen Submission base_sha. Failed, cancelled, skipped, timed-out and earlier rerun attempts remain visible.
5. A change to workflow definitions in a Submission requires separate review. Privileged reusable workflows SHOULD be pinned by full SHA.
6. Fork/untrusted PR code MUST NOT execute in a context with Ledger write credentials or other secrets.
7. Acceptance-critical evidence metadata and reports MUST be captured immediately after completion. Digest is mandatory. Evidence Bundle is frozen with the Submission. A workflow-definition change in the Submission must be separately reviewed; the workflow_definition_sha is retained for every attempt.
8. Evidence retention MUST be no shorter than the contractual dispute period. The system distinguishes source verified, snapshot captured and source expired.

## 8. Review and correction

1. Every actionable finding has severity, blocking flag, assignee, affected Submission/WB and stable ID.
2. Statuses are OPEN, IN_PROGRESS, RESOLVED_PENDING_VERIFICATION, VERIFIED, REOPENED, CLOSED_BY_DISPOSITION.
3. Dispositions are NOT_A_BUG, DUPLICATE, OBSOLETE, ACCEPTED_RISK. Each requires reason, approver, policy version and, where relevant, expiry.
4. The person who fixes a finding MUST NOT verify their own correction. A solo-project exception must be explicitly configured and disclosed.
5. GitHub conversation resolution is only a source signal; it does not change DTAS finding status.
6. High or critical accepted-risk dispositions require Product Owner approval. Reopen preserves the prior history.
7. Correction links connect Finding → correction commit → Submission → verifier → CI evidence.

## 9. Submission and Acceptance

1. A Submission is a frozen snapshot of one or more Work Blocks. For every included Work Block it pins the Work Block aggregate version, RequirementBaseline and stable criterion IDs, together with the policy version, repository base/head/tree SHAs, complete commit range, evidence, findings and AI-usage declaration. Criterion outcomes are recorded only after `submission.review_started` through independent `criterion.assessed` events.
2. Every PR/MR MUST be scoped to exactly one Work Block. A Submission MAY contain multiple Work Blocks only when it is explicitly marked indivisible and one all-or-nothing decision covers all included Work Blocks. Partial acceptance, selective exclusion or independent acceptance of a member Work Block is prohibited. The complete membership set is frozen before review.
3. Acceptance MUST refer to a specific Submission. An unstructured list of accepted SHAs is insufficient.
4. Mandatory acceptance gates:
   - all checks in the non-empty union of PolicyVersion and stricter project/repository required-check tuples succeeded for the exact Submission SHA and exact provider-instance/repository/check/workflow identity; missing or skipped checks fail;
   - no open blocking finding remains, and no open critical finding remains regardless of its blocking flag;
   - every stable criterion has an independent `criterion.assessed` result and evidence after review starts; every failed criterion blocks acceptance unless a permitted Exception explicitly applies;
   - requirement baseline and policy version are current;
   - every commit in base..head is traced or covered by a valid TraceabilityException;
   - evidence bundle is frozen and its acceptance-critical digests verify.
5. A failing required check and an open critical finding are non-waivable in v1.0. They cannot be bypassed by Exception.
6. Other exceptions require violation, risk, authorizing person, expiry where relevant, follow-up Work Block and effect on acceptance/metrics.
7. Silence, merge, deployment, green badge or review-thread resolution MUST NOT imply acceptance.
8. Acceptance decisions are immutable one-time events with outcomes ACCEPT, REJECT or CHANGES_REQUESTED. Revocation is a separate `acceptance.revoked` event with reason and authority; supersession is a separate event that links one successor decision to its predecessor. A later decision is linked to its predecessor by a separate `acceptance.superseded` event; the supersession relation forms a linear chain and two successor decisions from one predecessor are rejected.
9. Integration after acceptance is recorded separately. Integrated tree must match accepted tree. If it differs, acceptance does not transfer; new verification and decision are required.
10. Authority grant and policy version are captured with the decision. Delegation is written, scoped, time-bounded and cannot authorize acceptance of work the delegate authored or executed. The same separation-of-duties rule applies to the Product Owner; any explicitly approved solo-project exception must be separately recorded and visibly lower assurance, and can never waive a failed required check or open critical finding.

## 10. Access control and Ledger integrity

1. Contributors and AI agents MUST NOT have direct read or write access to the Project Ledger. They submit through intake and receive authorized projections only.
2. The only writer is the protected Ledger-side automation identity. It has read-only access to configured source repositories and write access to one Ledger repository.
3. No Ledger credentials may exist in source repositories or source-side Actions.
4. Where supported, private-repository branch rules/rulesets MUST prohibit force-push and deletion and reject edits/deletions of existing event files. On plans without private-repository rulesets, the sole writer and validator MUST reject mutation/deletion attempts and external checkpoints MUST be retained after every Acceptance. The deployment record MUST disclose that administrators may still rewrite repository history; this profile provides logical append-only behavior and tamper evidence, not platform-enforced immutability. A plan upgrade is optional and does not alter the protocol.
5. A manual external Ledger-head checkpoint MUST be issued after each Acceptance and retained by PO, contributor and auditor.
6. Append-only is a technical control plus external tamper-evidence, not an absolute guarantee against administrator collusion.
7. RoleGrant and Assignment are time-bounded and checked at event time. AI authority never exceeds the scoped human/project grant and does not replace accountable human attribution.
8. Privileged automation actions and reusable tasks are pinned to immutable versions or digests where supported. Untrusted PR code and artifacts are never executed or trusted in a secret-bearing context.

## 11. Metrics

1. Metrics are versioned deterministic projections. Each metric states formula, numerator, denominator, scope, N:M allocation rule, coverage and unknown handling.
2. Missing data is unknown, not zero. Incomplete prompt coverage is visible.
3. Human effort, agent runtime, machine runtime, waiting and elapsed time remain separate.
4. Cost reports disclose rate card, currency, effective date and included categories.
5. Commit counts and token counts are not standalone productivity measures.

## 12. Exceptions, disputes, import and recovery

1. Exception and Dispute are explicit stateful records. Disputed time or cost is excluded from approved totals until decision.
2. Imported records include source, original date, importer and reduced assurance level.
3. Emergency work has an explicit retrospective authorization deadline.
4. Ledger exports and restore tests are required before pilot acceptance.
5. Ingestion gaps are explicit events and block Acceptance when they affect the Submission range.

## 13. Approval

Protocol v1.0 requires:
- closure and evidence for all P0 and P1 findings;
- Product Owner decisions recorded in a durable decision event;
- successful paper end-to-end scenario;
- all Phase 0 acceptance criteria evidenced;
- explicit approval by Product Owner with protocol digest and version.

This draft v0.2 is not itself an approval.


## 14. Bootstrap and event integrity addendum

The first event is a narrowly authorized `project.registered` bootstrap event, not an ordinary RoleGrant-authorized write. It is followed by immutable `actor.registered` for the Product Owner and the initial owner `role_granted`. The bootstrap grant is single-use, time-limited, independently audited and revoked after the initial grant. No other domain event is accepted before that sequence completes. Afterward, additional Actors may be registered by the Product Owner or project administrator holding active scoped `actor.register` authority.

Every envelope contains a unique `idempotency_key`; the writer enforces uniqueness per project and rejects key reuse with a different canonical payload. Event type determines exactly one aggregate_type/aggregate_id mapping; caller-supplied mismatches are rejected. Provider-observed commit and PR events always include provider_id, provider_instance_id and immutable repository_id.

A prompt is bound to one Work Block. A commit link references a PromptExecution when generated or assisted by that execution; `execution_id: null` is permitted only for a manual commit. PR/MR observations bind each PR to exactly one Work Block. EvidenceBundle and PolicyVersion are immutable events. Criterion assessments occur only after review starts and must be authored by an independent reviewer.

Critical finding disposition is constrained using severity from the original immutable `finding.opened` event, never from the disposition request. `ACCEPTED_RISK` is prohibited for Critical. Every disposition carries approval from an authorized reviewer who is not the finding author, submitter, executor or commit author for the affected work, plus evidence; any Critical disposition, including `OBSOLETE`, additionally requires separate Product Owner approval by an active PO grant and an actor different from the reviewer and affected-work participants. One Product Owner is sufficient: the reviewer and Product Owner are the two distinct approvers. These dispositions cannot be used to bypass an open-Critical acceptance gate.

Human effort cannot use basis `derived`. Every activity record includes evidence references. Event schemas validate date-time formats with format assertion enabled by the required validator configuration. Protocol version is pinned to `0.2` for this draft.
