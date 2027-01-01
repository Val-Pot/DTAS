# DTAS Event Contracts

**Status:** normative draft companion to Protocol v0.2.  
**Scope:** event payload, transition authority and idempotency contracts for every event in the initial catalogue.

The complete structural and payload JSON Schema is `schemas/event.schema.json`; it composes the canonical envelope schema in `schemas/event-envelope.schema.json` with one strict payload definition per event type. JSON Schema validation is necessary but not sufficient: the writer MUST also enforce the authorization, lifecycle and idempotency rules below.

## 1. Universal append and authorization rules

1. The authenticated principal MUST resolve to an active provider-qualified Actor identity. `claimed_actor_id` and `submitted_by` are separately validated and cannot override the authenticated principal.
2. The writer MUST resolve an active RoleGrant and, where applicable, Assignment for the project, aggregate, operation and event time. Scope and expiry are checked at event time.
3. An AI Actor cannot independently hold authority. Its sponsoring human is separately attributable; the AI execution cannot exceed that human's scoped grant.
4. Every aggregate event MUST use the expected current `aggregate_version + 1`. A stale version is rejected; the caller must reread and re-evaluate. The writer never silently rebases conflicting domain transitions.
5. An idempotency key is deterministic for the domain operation. Repeating the same key and same canonical payload returns the original event reference. Reusing a key with different payload is a conflict and MUST be rejected.
6. Source-observation idempotency keys include provider ID, provider-instance ID, immutable repository ID, immutable source object ID, event/action, source revision and attempt where applicable. Mutable display names, URLs and timestamps alone are never sufficient.
7. Events are immutable, one event per file. Correction, reversal, revocation and supersession append a new event referencing the original; they never edit it.
8. A schema-valid event with invalid authority, invalid state transition, stale aggregate version, unresolved ingestion gap or duplicate/conflicting idempotency key MUST be rejected.

## 2. Event-specific transition, authority and idempotency

| Event type | Allowed transition / precondition | Authorized actor | Idempotency key |
|---|---|---|---|
| `project.registered` | Project absent → registered; one registration per project ID. | Product Owner | project ID + registration |
| `project.repository_linked` | Add a new provider-qualified repository mapping; immutable identity cannot be silently reassigned. | Product Owner / authorized project admin | project ID + provider instance + repository ID + role + effective event |
| `project.policy_changed` | Current policy → new immutable PolicyVersion; previous version must match. | Product Owner | project ID + new policy version ID |
| `role_granted` | Absent/revoked grant → active grant with bounded scope and term. | Product Owner or authorized grant administrator | grant ID |
| `role_revoked` | Active grant → revoked; reason required. | Product Owner or authorized grant administrator | grant ID + revoke operation |
| `assignment.created` | No active equivalent assignment → active assignment. | Product Owner / authorized lead | assignment ID |
| `assignment.changed` | Active assignment → new scoped version; cannot expand beyond grantor authority. | Product Owner / authorized lead | assignment ID + assignment version |
| `requirement.baseline_approved` | Draft baseline → approved immutable baseline; payload carries `requirement_id` for aggregate identity and `baseline_id` for immutable version identity; source commit and digest required. | Product Owner / delegated requirement approver | requirement ID + baseline ID + content digest |
| `requirement.changed` | Current baseline → successor baseline; payload carries `requirement_id`; affected Work Blocks require re-baselining. | Product Owner / delegated requirement approver | requirement ID + new baseline ID |
| `work_block.created` | Work Block absent → DRAFT; approved baseline and stable criteria required. | Product Owner / authorized lead | Work Block ID |
| `work_block.transitioned` | Only transitions listed in DTAS_LIFECYCLES; state and expected version must match. | Role authorized for the specific transition | Work Block ID + aggregate version |
| `work_block.cancelled` | Non-terminal Work Block → CANCELLED; reason required. | Product Owner / scoped delegate | Work Block ID + cancel operation |
| `prompt.created` | New prompt bound to exactly one Work Block; content is secret-scanned before acceptance. | Authenticated prompt author/sender or authorized intake service | prompt ID + salted content digest |
| `prompt.execution_started` | Registered prompt → new execution attempt; retry is a new execution. | Authenticated executor / authorized agent runtime | execution ID |
| `prompt.execution_finished` | Started execution → one terminal outcome; a terminal attempt cannot be overwritten. | Authenticated executor / authorized agent runtime | execution ID + finish |
| `prompt.content_redacted` | Existing prompt payload → redaction tombstone; erase/remove payload and retain safe audit metadata. | Product Owner / privacy-authorized operator | prompt ID + redaction operation |
| `activity.recorded` | New activity entry with evidence refs. `human_effort` basis is `self_reported` or `measured`, never `derived`; a derived value cannot be approved as human effort. | The reporting actor or authorized measurement service | activity ID |
| `activity.approved` | Submitted human_effort → approved; approver differs from author unless explicit solo exception. | Authorized non-author approver | activity ID + approval |
| `activity.rejected` | Submitted activity → rejected; reason required. | Authorized non-author approver | activity ID + rejection |
| `activity.disputed` | Recorded/approved entry → disputed; disputed amount excluded from approved totals. | Affected actor / Product Owner / authorized auditor | dispute ID + activity ID |
| `activity.adjusted` | Append replacement/reversal referencing original activity; original remains immutable. | Original author or authorized finance/time administrator; approval rules still apply | new activity ID + original activity ID |
| `commit.observed` | Previously unseen source commit → observed; source object identity and revision retained. | Ledger collector | provider instance + repository ID + commit SHA |
| `commit.linked` | Observed commit → explicit Work Block relation; `execution_id` is required for generated/assisted work and may be omitted or null only for manual work. Provider instance and repository identity are mandatory. | Assigned contributor or authorized lead; collector validates, does not invent attribution | provider instance + repository ID + commit SHA + Work Block ID + relation + execution ID/null |
| `commit.relation_recorded` | Add immutable source→target commit relation; both commits must be known or explicitly imported. | Authenticated author / authorized reviewer | repository ID + source SHA + target SHA + relation |
| `traceability.exception_recorded` | Unlinked commit → owned exception with due date and disposition. | Product Owner / authorized lead | exception ID |
| `submission.frozen` | Eligible Work Block(s) → immutable Submission; unique membership pins aggregate version, baseline and criteria. No `criterion_results` property is permitted in the freeze payload; criterion outcomes are separate post-review `criterion.assessed` events. PR/MR scope is validated against observed PR metadata. | Assigned submitter; validator enforces completeness | submission ID |
| `submission.integrated` | Accepted Submission → separately recorded integration; integrated tree must match accepted tree. | Ledger collector / authorized verifier | Submission ID + provider instance + repository ID + integrated SHA |
| `actor.registered` | Register an immutable provider-qualified actor identity. Initial owner registration is the only Actor registration during bootstrap; after the initial owner RoleGrant is durable, additional Actors may be registered by an active Product Owner or project administrator with `actor.register` authority. | Bootstrap principal for initial owner; thereafter Product Owner / project administrator with scoped `actor.register` authority. | provider instance + provider subject ID |
| `pull_request.observed` | Observe immutable PR/MR identity and bind it to exactly one Work Block; duplicate or multi-WB mapping is rejected. | Ledger collector | provider instance + repository ID + PR ID + source revision |
| `evidence_bundle.created` | Freeze a non-empty set of evidence refs/digests for a Submission; later changes require a new bundle. | Ledger evidence service / authorized verifier | EvidenceBundle ID + digest |
| `policy_version.created` | Create immutable policy with at least one required CI check tuple; empty required-check set is invalid. | Product Owner | PolicyVersion ID + content digest |
| `submission.review_started` | FROZEN → UNDER_REVIEW after frozen membership and EvidenceBundle validation. | Independent authorized reviewer / validator | Submission ID + review-start sequence |
| `criterion.assessed` | Record one criterion result after review starts; assessor must not be author or executor of the assessed work. | Independent authorized reviewer | Submission ID + Work Block ID + criterion ID + assessment sequence |
| `submission.withdrawn` | Frozen but undecided Submission → withdrawn; reason required; no prior evidence is erased. | Submission author or Product Owner | Submission ID + withdraw operation |
| `ci.attempt_observed` | New provider CI attempt → observed; exact tuple `(provider_id, provider_instance_id, repository_id, workflow_path, runner_or_app_identity, job_name)`, attempt and SHAs retained. The tuple must match the PolicyVersion tuple field-for-field. | Ledger collector | provider instance + repository ID + run ID + attempt + workflow path + runner/app identity + job name |
| `ci.evidence_captured` | Observed CI attempt → evidence captured with digest; capture is immutable. | Ledger collector / evidence service | evidence ID + digest |
| `finding.opened` | Finding absent → OPEN; severity, blocking, affected Work Block/Submission and description required. | Authorized reviewer / Product Owner | finding ID |
| `finding.assigned` | Open finding → assigned/reassigned; assignee must have scoped access. | Product Owner / authorized review lead | finding ID + assignment version |
| `finding.transitioned` | Only transitions listed in DTAS_LIFECYCLES; fixer cannot self-verify correction. | Assignee for work transitions; independent authorized verifier for VERIFIED; PO/reviewer for REOPENED | finding ID + aggregate version |
| `finding.dispositioned` | Severity is resolved from immutable `finding.opened`; the disposition payload cannot supply or downgrade severity. Every disposition requires an independent authorized reviewer who is not the finding author, submitter, executor or commit author for the affected work, plus non-empty evidence. `ACCEPTED_RISK` is prohibited for Critical. Any Critical disposition, including `OBSOLETE`, requires separate Product Owner approval by an active PO grant; reviewer and PO actor IDs must differ. The PO approver must also be independent of the affected work. A single PO is sufficient because the second approval is by that PO, not by a second PO. | Independent authorized reviewer plus Product Owner for Critical; Product Owner / scoped independent reviewer for non-Critical dispositions | finding ID + disposition version + approval actor IDs |
| `acceptance.decided` | Frozen, eligible Submission → ACCEPT / REJECT / CHANGES_REQUESTED; all gates checked atomically. | Product Owner or valid scoped delegate, never an author/executor of included work | Submission ID + decision sequence |
| `acceptance.revoked` | Existing acceptance → revoked; reason and authority required; does not erase original decision. | Product Owner / scoped delegate with revoke authority | Acceptance ID + revoke operation |
| `acceptance.superseded` | Exactly one successor decision supersedes predecessor; branching successor chains are rejected. | Product Owner / scoped delegate | predecessor Acceptance ID + successor Acceptance ID |
| `ingestion.cursor_advanced` | Advance only after every discovered object in the interval is validated and durably recorded. | Sole Ledger writer | provider instance + immutable repository ID + stream + new cursor |
| `ingestion.gap_detected` | Missing/unreconstructable source range → explicit unresolved Gap; affected acceptance is blocked. | Ledger collector | provider instance + immutable repository ID + stream + gap range + source revision |
| `exception.recorded` | Record a policy exception with violation, risk, authority, expiry/follow-up; cannot waive non-waivable gates. | Authority explicitly named by the policy for that exception class | exception ID |
| `dispute.opened` | Undisputed subject → disputed; evidence and claimant required. | Affected actor / Product Owner / authorized auditor | dispute ID |
| `dispute.decided` | Open dispute → decided; decision and reviewer required. | Authorized independent reviewer / Product Owner | dispute ID + decision version |
| `checkpoint.exported` | Current Ledger head → externally retained checkpoint; export after each Acceptance. | Ledger automation prepares; Product Owner/operator distributes and retains | checkpoint ID + Ledger head SHA |

## 3. Acceptance gate evaluation

The writer MUST evaluate all gates against the exact frozen Submission in one serialized decision operation. Required checks are the union of the immutable PolicyVersion required-check set and any stricter project/repository baseline; this set MUST be non-empty. Each required check tuple is `{provider_id, provider_instance_id, repository_id, workflow_path, runner_or_app_identity, job_name}`; PolicyVersion and `ci.attempt_observed` use these exact same fields. A successful result must match every tuple member and the exact tested/head/base SHA semantics. Missing, skipped, cancelled, neutral, timed-out or stale results do not pass.

The writer MUST evaluate:

- latest completed attempt for every required check tuple is successful and bound to the exact Submission head/base semantics;
- no open blocking finding remains;
- no open critical finding remains, even if incorrectly marked non-blocking; Critical findings can never be closed through `ACCEPTED_RISK`; `NOT_A_BUG` and `DUPLICATE` require independent review and evidence;
- every stable criterion has exactly one `criterion.assessed` event after `submission.review_started`, authored by an independent reviewer; submitter-provided criterion outcomes are rejected; failed criteria block unless a permitted non-critical Exception applies;
- RequirementBaseline and PolicyVersion remain current;
- every commit in the complete base..head range is linked or covered by a valid TraceabilityException;
- EvidenceBundle is frozen and every acceptance-critical digest verifies;
- each included Work Block has exactly one unique SubmissionWorkBlock membership record; the frozen membership set contains no duplicate Work Block IDs;
- every criterion result references a criterion pinned by that same Work Block's membership record; all required criteria have exactly one result and evidence;
- all Work Blocks in a multi-Work-Block Submission are accepted or rejected together;
- the decision-maker has current authority and is not the author/executor of any included work.

A failed required check or open critical finding is non-waivable. No exception, solo-project policy or delegated authority can bypass either gate.

## 4. Collector cursor protocol

1. Read the last committed cursor and provider instance/repository identity.
2. Fetch a bounded page/range using stable provider pagination tokens or source revisions.
3. Normalize source objects and derive deterministic source idempotency keys.
4. Validate source identity, schema, immutable refs and provenance.
5. Append all newly observed event records through the sole writer.
6. Verify every discovered object in the page/range is either durably recorded or explicitly represented by a gap.
7. Only then append `ingestion.cursor_advanced` with previous/new cursor and discovered/recorded counts.
8. Periodically perform a full reconciliation independent of webhook delivery and cursor advancement. Reconcile current PR/MR state, all required CI attempts, direct pushes, force-push/rewrite signals and source objects within the configured retention window.
9. If a source object has disappeared or cannot be reconstructed, append `ingestion.gap_detected`; do not silently skip it. If the gap touches a Submission range or acceptance-critical evidence, Acceptance is blocked until resolved or the affected Submission is replaced.
10. A failed writer commit does not advance the cursor. Retry replays the same idempotency keys and must not duplicate events.

## 5. Versioning

Every event variant in the initial combined schema pins `event_schema_version: "1.0.0"`. A breaking payload change requires a new major schema version and an explicit upcaster for projections. Existing event files are never rewritten. Protocol version and event schema version are distinct: Protocol v0.2 events MUST carry `protocol_version: "0.2"` until a separately approved protocol version takes effect.


## 6. Bootstrap, aggregate identity and idempotency

### 6.1 First-event bootstrap

A project is bootstrapped in this order:

1. An authenticated bootstrap principal creates `project.registered`. This is the only pre-Actor event and is authorized by a one-time bootstrap credential/control-plane grant, not by a project RoleGrant that cannot yet exist.
2. `actor.registered` records the Product Owner's provider-qualified immutable identity. The bootstrap principal and registered Actor must be linked in provenance; they need not be the same identity.
3. A bootstrap-only authority grant is consumed to append the Product Owner's initial `role_granted` event.
4. Only after that grant is durable may ordinary events be written. The bootstrap credential is then revoked. Replays are idempotent and cannot create a second project, owner Actor or initial grant.

The bootstrap grant is project-scoped, single-use, time-limited, recorded in the deployment/control-plane audit, and cannot authorize Work Blocks, acceptance, or general administration. The Ledger writer MUST reject every other event before the initial owner grant exists.

### 6.2 Envelope idempotency and aggregate mapping

Every event envelope MUST contain a non-empty `idempotency_key`. The writer stores a unique index over `(project_id, idempotency_key)`; same key/same canonical payload returns the original event, same key/different payload is rejected.

Each event type MUST map to exactly one aggregate type and aggregate ID. This mapping is normative and enforced by the writer, not inferred from caller input. The schema test parses the exhaustive table and verifies exact event coverage and that every referenced payload field exists in the event-specific schema. Examples:

- project lifecycle → `project / project_id`;
- Actor registration → `actor / payload.actor_id`;
- RoleGrant → `role_grant / payload.grant_id`;
- Prompt and PromptExecution → `prompt / payload.prompt_id` and `prompt_execution / payload.execution_id`;
- Commit observation/link/relation → `commit / provider_instance_id:repository_id:commit_sha`;
- Pull request observation → `pull_request / provider_instance_id:repository_id:pull_request_id`;
- Submission lifecycle and criterion assessment → `submission / payload.submission_id`;
- PolicyVersion → `policy_version / payload.policy_version_id`;
- EvidenceBundle → `evidence_bundle / payload.evidence_bundle_id`;
- Finding → `finding / payload.finding_id`;
- Activity → `activity / payload.activity_id`;
- Acceptance → `acceptance / payload.acceptance_id`;
- ingestion cursor/gap → provider-qualified cursor/gap identities.

The writer rejects an event whose envelope aggregate identity does not match this mapping. Aggregate version increments independently per mapped aggregate. Source-observation idempotency keys include provider ID, provider instance, immutable repository ID, immutable source object ID, action/revision and attempt where applicable.

### 6.3 Provider-qualified commit identity

Every commit event MUST identify `provider_id`, `provider_instance_id`, and immutable `repository_id`. `traceability.exception_recorded` also carries provider ID and provider-instance ID so repository identity is unambiguous. Commit identity is the tuple `(provider_id, provider_instance_id, repository_id, commit_sha)`. Commit relation vocabulary is exactly `rebased_to`, `squashed_into`, `cherry_picked_from`, `reverted_by`, `merged_into`; legacy aliases are rejected.



## 7. Exhaustive event-to-aggregate mapping

The writer MUST derive and verify the envelope aggregate identity using this complete table. No event may choose an arbitrary aggregate type or ID.

| Event type(s) | aggregate_type | aggregate_id |
|---|---|---|
| `project.registered`, `project.repository_linked`, `project.policy_changed` | `project` | `project_id` |
| `actor.registered` | `actor` | `payload.actor_id` |
| `role_granted`, `role_revoked` | `role_grant` | `payload.grant_id` |
| `assignment.created`, `assignment.changed` | `assignment` | `payload.assignment_id` |
| `requirement.baseline_approved`, `requirement.changed` | `requirement` | `payload.requirement_id` |
| `work_block.created`, `work_block.transitioned`, `work_block.cancelled` | `work_block` | `payload.work_block_id` |
| `prompt.created`, `prompt.content_redacted` | `prompt` | `payload.prompt_id` |
| `prompt.execution_started`, `prompt.execution_finished` | `prompt_execution` | `payload.execution_id` |
| `activity.recorded`, `activity.approved`, `activity.rejected`, `activity.disputed`, `activity.adjusted` | `activity` | `payload.activity_id` |
| `commit.observed`, `commit.linked` | `commit` | `provider_instance_id:repository_id:commit_sha` |
| `commit.relation_recorded` | `commit` | `provider_instance_id:repository_id:source_commit_sha` |
| `traceability.exception_recorded` | `traceability_exception` | `payload.exception_id` |
| `pull_request.observed` | `pull_request` | `provider_instance_id:repository_id:pull_request_id` |
| `submission.frozen`, `submission.review_started`, `submission.withdrawn` | `submission` | `payload.submission_id` |
| `submission.integrated` | `integration` | `payload.submission_id:payload.repository_id:payload.integrated_sha` |
| `evidence_bundle.created` | `evidence_bundle` | `payload.evidence_bundle_id` |
| `policy_version.created` | `policy_version` | `payload.policy_version_id` |
| `criterion.assessed` | `submission` | `payload.submission_id` |
| `ci.attempt_observed` | `ci_attempt` | `provider_instance_id:repository_id:run_id:attempt:job_name` |
| `ci.evidence_captured` | `ci_evidence` | `payload.evidence_id` |
| `finding.opened`, `finding.assigned`, `finding.transitioned`, `finding.dispositioned` | `finding` | `payload.finding_id` |
| `acceptance.decided` | `acceptance` | `payload.acceptance_id` |
| `acceptance.revoked`, `acceptance.superseded` | `acceptance` | `payload.acceptance_id` |
| `ingestion.cursor_advanced` | `ingestion_cursor` | `provider_instance_id:immutable_repository_id:stream` |
| `ingestion.gap_detected` | `ingestion_gap` | `payload.gap_id` |
| `exception.recorded` | `exception` | `payload.exception_id` |
| `dispute.opened`, `dispute.decided` | `dispute` | `payload.dispute_id` |
| `checkpoint.exported` | `checkpoint` | `payload.checkpoint_id` |

All compound IDs use a canonical unambiguous encoding (length-prefixed UTF-8 components, not delimiter concatenation). This mapping is part of the protocol contract and MUST have one positive and one negative writer test per event family.
