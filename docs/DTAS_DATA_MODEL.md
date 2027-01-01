# DTAS Data Model

## 1. Source-of-truth rule

Only immutable events are primary. Project, Actor, WorkBlock, Prompt, Activity, CommitLink, Submission, Finding, CI and Acceptance are projections computed from events. Mutable status fields are never edited as authoritative facts. Every projection carries `aggregate_version`, `projection_version` and the event IDs from which it was derived.

An event correction is a new event containing `corrects_event_id` or `supersedes_event_id`; old events are retained except for the controlled redaction process in §12. Projection rebuilds must be deterministic for a fixed event set and policy version.

## 2. Canonical event envelope

Every event MUST conform to the following envelope (additional fields are forbidden unless introduced by a schema version):

```json
{
  "event_id": "01941f3a-7b2c-7a11-9c22-123456789abc",
  "idempotency_key": "project:PROJECT-001:register",
  "event_type": "work_block.created",
  "event_schema_version": "1.0.0",
  "protocol_version": "0.2",
  "project_id": "PROJECT-001",
  "aggregate_type": "work_block",
  "aggregate_id": "WB-000001",
  "aggregate_version": 1,
  "occurred_at": "2027-01-01T09:00:00Z",
  "recorded_at": "2027-01-01T09:00:02Z",
  "claimed_actor_id": "ACTOR-001",
  "authenticated_principal": {"provider": "github", "provider_instance_id": "github.com", "kind": "user", "id": "12345"},
  "submitted_by": "ACTOR-001",
  "provenance": "observed",
  "assurance_level": "provider_authenticated",
  "source": {"system": "github", "provider_instance_id": "github.com", "repository_id": "123456", "object_id": "98765", "revision": "sha"},
  "related_event_ids": [],
  "corrects_event_id": null,
  "supersedes_event_id": null,
  "payload": {}
}
```

The canonical serialization is RFC 8785 JSON Canonicalization Scheme (JCS), UTF-8, no BOM. Event payload digest is SHA-256 over canonical bytes. The event file is immutable; Git commit SHA is the durable repository-level identity. No event hash chain is required in v1.0 because the external Git head checkpoint is the tamper-evidence control.

Required provenance values: `observed`, `self_reported`, `approved`, `inferred`, `imported`. Required assurance levels: `provider_authenticated`, `human_attested`, `machine_observed`, `unverified`. Provenance and assurance are separate dimensions.

## 3. Event catalogue

Event types are stable versioned identifiers; domain prefixes are used where applicable. The initial catalogue includes:
- project/bootstrap: `project.registered`, `project.repository_linked`, `project.policy_changed`, `actor.registered`, `role_granted`, `role_revoked`;
- access: `role_granted`, `role_revoked`, `assignment.created`, `assignment.changed`;
- requirements: `requirement.baseline_approved`, `requirement.changed`;
- work: `work_block.created`, `work_block.transitioned`, `work_block.cancelled`;
- prompt: `prompt.created`, `prompt.execution_started`, `prompt.execution_finished`, `prompt.content_redacted`;
- activity: `activity.recorded`, `activity.approved`, `activity.rejected`, `activity.disputed`, `activity.adjusted`;
- traceability: `commit.observed`, `commit.linked`, `commit.relation_recorded`, `traceability.exception_recorded`;
- submission/PR/evidence/policy: `pull_request.observed`, `submission.frozen`, `submission.review_started`, `submission.integrated`, `submission.withdrawn`, `evidence_bundle.created`, `policy_version.created`;
- CI: `ci.attempt_observed`, `ci.evidence_captured`;
- review: `finding.opened`, `finding.assigned`, `finding.transitioned`, `finding.dispositioned`, `criterion.assessed`;
- acceptance: `acceptance.decided`, `acceptance.revoked`, `acceptance.superseded`;
- controls: `ingestion.cursor_advanced`, `ingestion.gap_detected`, `exception.recorded`, `dispute.opened`, `dispute.decided`, `checkpoint.exported`.

The canonical catalogue contains 49 event types. The canonical envelope structure is defined in `schemas/event-envelope.schema.json`; the combined `schemas/event.schema.json` validates the envelope plus a strict payload schema for each of the 49 initial event types. `docs/DTAS_EVENT_CONTRACTS.md` defines each event's allowed transition/precondition, authorized actor, deterministic idempotency key and the cursor protocol. The JSON Schema alone does not establish actor authority or lifecycle validity; the writer MUST enforce both contracts. Unknown event types are rejected, not ignored. Schema and projection rules are versioned.

## 4. Entities

### Project and repository
`Project(project_id, name, ledger_repository_id, owner_actor_id, status, policy_version_id, timezone)`.
`RepositoryLink(project_id, provider_id, provider_instance_id, immutable_repository_id, provider_node_id?, role, valid_from_event_id, valid_to_event_id?)`.
Provider ID, provider-instance ID and immutable repository ID are canonical; provider node ID is retained when available. Owner/name and URL are mutable labels.

### Actor, RoleGrant and Assignment
`Actor(actor_id, kind, display_name, provider_identity_refs[], display_name_snapshot?, agent_role?, active)`. Provider identity refs contain provider_id, provider_instance_id and immutable principal ID; logins/usernames are display snapshots.
A human's immutable provider-qualified principal ID is identity; login/username is a display snapshot. An AI agent is a distinct actor. Model/provider/version is recorded per PromptExecution, not as mutable identity.
`RoleGrant(grant_id, actor_id, role, scope_type, scope_id, granted_by, valid_from, valid_until?, revoked_at?, authority_event_id)`.
`Assignment(assignment_id, work_block_id, actor_id, role, assigned_by, valid_from, valid_until?, status)`.
Authority is checked against the grant active at event time.

### Requirement and RequirementBaseline
`Requirement(requirement_id, title, description, status)`.
`RequirementBaseline(baseline_id, project_id, source_repository_id, source_path, source_commit_sha, content_digest, approved_by, approved_at, policy_version_id)`.
`RequirementCriterion(criterion_id, baseline_id, requirement_id, text, verification_method)`.
A baseline is immutable. WorkBlock references baseline ID and stable criterion IDs. A changed baseline requires a new version and explicit re-consent/re-baselining of affected Work Blocks before further work is treated as authorized.

### WorkBlock
`WorkBlock(work_block_id, project_id, baseline_id, requirement_ids[], criterion_ids[], title, scope, exclusions, priority, risk, status_projection, aggregate_version)`.
Status is computed from events and Submission/Acceptance history; it is not edited directly.

### Prompt and PromptExecution
`Prompt(prompt_id, author_actor_id, sender_actor_id, work_block_id, content_ref?, salted_digest?, content_status, created_event_id)`. Every Prompt is bound to exactly one Work Block at creation. `commit.linked.execution_id` links a commit to its PromptExecution; it may be omitted or null only for explicitly manual work. Prompt author and intake sender are distinct identities; PromptExecution separately records the sender and executor for each run.
`PromptExecution(execution_id, prompt_id, sender_actor_id, executor_actor_id, model_id_as_reported?, tool_id?, started_at, finished_at?, outcome, retry_of_execution_id?, output_refs[], usage?, provenance)`.
Outcomes: `success`, `partial`, `failed`, `refused`, `timed_out`, `unknown`. Failed and retried executions are first-class records. Prompt author, sender and executor are distinct roles.

### Activity and cost
`ActivityEntry(activity_id, actor_id, work_block_id, submission_id?, finding_id?, measure, basis, started_at?, ended_at?, duration_seconds, approval_status, approved_by?, source_event_id)`.
Measure: `human_effort`, `agent_runtime`, `machine_runtime`, `waiting`, `elapsed`. Basis: `self_reported`, `measured`, `derived`. Approval is separate: `pending`, `approved`, `rejected`, `disputed`, `adjusted`.
Provider-derived intervals never create human_effort. If interval and duration are both present, duration_seconds is authoritative and the interval is contextual; mismatch is a validation warning. Overlapping human_effort entries for the same actor are rejected unless an approved exception explains the overlap. Adjustments reference and replace or reverse the original entry.

`RateCard(rate_id, actor_or_role, measure, amount, currency, valid_from, valid_until?, approved_by, policy_version_id)`.
`CostRecord(cost_id, work_block_id, submission_id?, finding_id?, cost_type, amount, currency, rate_id?, source_ref, incurred_at, payment_status)`.
Cost types: `labor`, `ai_usage`, `ci`, `fixed`, `tax`, `other`. Rates are effective-dated and historical records retain the rate_id used. Financial records live in the separate financial repository. Payment and billability rules are project policy.

### Commit, PR and traceability
`CommitLink(link_id, repository_id, commit_sha, actor_id?, work_block_id, prompt_execution_id?, relation, asserted_by, provenance, assurance_level)`.
Relation: `generated`, `assisted`, `informed`, `manual`.
Links are N:M through individual link records, not parallel flat arrays. Commit trailers `DTAS-WB` and `DTAS-Exec` are hints and are verified by collector.
`CommitRelation(relation_id, provider_id, provider_instance_id, repository_id, from_sha, to_sha, relation_type, asserted_by, provenance)`.
Relation types: `rebased_to`, `squashed_into`, `cherry_picked_from`, `reverted_by`, `merged_into`. Patch ID is an optional heuristic, never proof. Evidence is never transferred to a new SHA.
`ReviewRequestRef(provider_id, provider_instance_id, repository_id, object_id, number_or_key?, head_sha, base_sha, state, merged_at?, merge_sha?, work_block_id)`. This covers PR/MR equivalents without making a provider-specific number globally unique.
A PR belongs to one Work Block in v1.0. Several Work Blocks may share a frozen Submission only when they have one indivisible decision and no partial acceptance.

### Submission and Integration
`Submission(submission_id, indivisible, created_by, created_at, policy_version_id, ai_usage, status_projection)`. The included Work Block IDs are derived from immutable SubmissionWorkBlock membership records, not maintained as a second authoritative list. Submission status is derived from immutable freeze/review/withdrawal/decision events; it is not directly mutable.
`SubmissionWorkBlock(submission_id, work_block_id, work_block_aggregate_version, requirement_baseline_id, criterion_ids[], membership_digest)`. This immutable membership record pins the complete member set and each Work Block's authorization baseline at freeze time. The `indivisible` flag MUST be true whenever the membership set contains more than one Work Block; it MUST be false for a single-Work-Block Submission unless a project policy explicitly chooses to mark it indivisible.
A Submission contains one or more Work Blocks. For each included Work Block, an immutable SubmissionWorkBlock membership record pins its Work Block aggregate version, RequirementBaseline ID and stable criterion IDs; the Submission freezes the complete membership set. Criterion outcomes are not part of the Submission freeze. A Submission with one Work Block is the default. Multiple Work Blocks are permitted only when the Submission is explicitly marked indivisible and has one all-or-nothing Acceptance decision; partial acceptance is prohibited.
Per repository snapshot: `provider_id, provider_instance_id, repository_id, base_sha, head_sha, tree_sha, commit_shas[]`. Each repository snapshot is associated with the included Work Block(s) whose changes it contains. Every PR/MR remains scoped to exactly one Work Block. Submission also references evidence bundle, CI evidence, findings and traceability exceptions. Criterion outcomes are not supplied in `submission.frozen`; they are appended later as independent `criterion.assessed` events after review begins.
AI usage declaration: `none`, `recorded`, `partial`, `unrecorded`. Coverage is explicit; DTAS does not claim completeness that it cannot verify.
`Integration(integration_id, submission_id, repository_id, integrated_sha, integrated_tree_sha, integrated_at, verified_by, tree_match)`.
Acceptance applies to a frozen Submission, not an arbitrary list of commit SHAs. If integrated tree differs from the accepted tree, new verification and a new decision are required.

### CI evidence and bundle
`CIEvidence(evidence_id, provider_id, provider_instance_id, repository_id, workflow_path, runner_or_app_identity, job_name, run_id, attempt, event, head_sha, tested_sha, base_sha?, workflow_definition_sha, conclusion, started_at, completed_at, captured_at, source_status, report_refs[], digest)`. For non-GitHub CI, workflow_path and runner_or_app_identity identify the immutable pipeline/configuration and runner identity.
Required-check policy key is exactly (provider_id, provider_instance_id, repository_id, workflow_path, runner_or_app_identity, job_name); PolicyVersion and `ci.attempt_observed` use identical field names. For pull_request events, head_sha and tested_sha are stored separately; the tested merge commit is not silently substituted for the submitted head. The latest completed attempt is the decision input; earlier attempts remain visible.
`EvidenceBundle(bundle_id, submission_id, created_at, item_refs[], sha256_manifest_ref, retention_policy_id)`. Acceptance-critical digests are mandatory.

### Review Finding and Acceptance
`ReviewFinding(finding_id, work_block_id, submission_id?, pr_ref, review_ref, author_actor_id, assignee_actor_id?, severity, blocking, status, disposition?, opened_at)`.
Disposition includes reason, approver, expiry and policy version. Verifier must differ from fixer, except the explicit solo-project policy. Provider review-thread resolution alone does not change finding status.
`Acceptance(acceptance_id, submission_id, decision, decision_maker_id, authority_grant_id, policy_version_id, decided_at, rationale, exception_ids[])`. Decision is `ACCEPT`, `REJECT` or `CHANGES_REQUESTED`; revocation and supersession are separate events and never rewrite the original decision.
Acceptance is an immutable one-time decision. Revocation and supersession are separate events.

### Exceptions, disputes and ingestion
`Exception(exception_id, type, subject_ref, violation, risk, authorized_by, expires_at?, follow_up_work_block_id?, effect)`.
`TraceabilityException(exception_id, provider_id, provider_instance_id, repository_id, commit_sha, disposition, owner_actor_id, due_at, decision_event_id)`.
`Dispute(dispute_id, subject_ref, claimant, claim, evidence_refs[], status, reviewer, decision, decided_at)`.
`IngestionCursor(provider_id, provider_instance_id, immutable_repository_id, stream, cursor_value, last_reconciled_at, version, source_revision?)`; `Gap(gap_id, provider_id, provider_instance_id, immutable_repository_id, stream, affected_range, reason, detected_at, resolution_event_id?)`. Cursor and Gap identities are provider-qualified; repository owner/name and URL are not identity keys.

### PolicyVersion
`PolicyVersion(policy_version_id, policy_digest, effective_at, approved_by, approval_event_id, required_checks[], supersedes_policy_version_id?)`. Each required-check tuple is exactly `(provider_id, provider_instance_id, repository_id, workflow_path, runner_or_app_identity, job_name)` and uses the same field names as `CIEvidence`.
A Submission and Acceptance retain the exact policy version used. Old events are read through explicit versioned upcasters; source events are never rewritten.

## 5. Relationships and cardinality

- Project 1:N RepositoryLink, WorkBlock, Actor and PolicyVersion.
- RequirementBaseline N:M Requirement and RequirementCriterion; WorkBlock N:M requirements/criteria.
- WorkBlock N:M Submission through immutable SubmissionWorkBlock membership records; a Work Block may participate in multiple Submissions over time, while each Submission freezes its complete Work Block membership set.
- WorkBlock 1:N Prompt, ActivityEntry and ReviewFinding.
- Prompt 1:N PromptExecution; PromptExecution N:M CommitLink.
- Commit N:M WorkBlock and PromptExecution through CommitLink.
- Submission 1:N repository snapshots, CIEvidence, findings, CriterionAssessment projections and EvidenceBundle. CriterionAssessment records are sourced from independent `criterion.assessed` events after review starts.
- ActivityEntry may reference one Submission and one Finding.
- CostRecord may reference WorkBlock, Submission and Finding.
- ReviewFinding 1:N correction CommitLinks; verifier and fixer are distinct identities.
- Acceptance 1:1 frozen Submission decision; supersession chain is linear.

## 6. Canonical ordering and concurrency

Event IDs are UUIDv7. Event ordering is established by the Ledger commit sequence and per-aggregate aggregate_version. The writer checks expected aggregate_version before append. Concurrent transitions with stale versions fail and require reread/re-evaluation. One event per file, named by canonical event ID under a date/partition directory; one writer; no parallel JSONL appends. Existing event files are never updated, renamed or deleted by normal operations. A correction is a new event that references the prior event.

## 7. Retention and redaction

Prompt bodies are stored separately from immutable event metadata in a removable or encrypted payload store. Event files contain only opaque content_ref and salted digest. Secret scanning runs before intake acceptance. On accidental secret/PII ingestion: revoke/rotate the secret, remove or cryptographically erase the payload, append a redaction tombstone, preserve non-sensitive audit metadata and record the limits of what remains in Git history. Retention duration is configured per project and must be at least the contractual dispute period. A project cannot start collecting sensitive prompt payloads until that period is set.

## 8. Projections and metrics

All metrics are deterministic projections with a versioned formula, numerator, denominator, data-coverage statement and N:M allocation rule. Missing data is unknown, never zero. Activity-to-Submission and Activity-to-Finding links support rework cost attribution. Metrics never replace source events or evidence.


## 9. Imported source snapshots and metric definitions

### SourceSnapshot
`SourceSnapshot(snapshot_id, provider_id, provider_instance_id, immutable_repository_id, object_type, immutable_object_id, source_revision, captured_at, content_ref, content_digest, visibility_class, source_url)` stores a bounded snapshot of imported Issue/PR/review-comment text when the source may later be edited or deleted. Snapshot payload follows the same classification, secret-scan, retention and redaction rules as prompt payloads. Provider issue/project changes are projections/hints only; a snapshot does not make them normative state.

### MetricDefinition
`MetricDefinition(metric_id, version, formula, numerator_definition, denominator_definition, scope, allocation_rule, coverage_rule, unknown_rule, effective_from, approved_by, policy_version_id)` defines a reproducible metric. A MetricResult references metric_id/version, event-set head SHA, projection version, calculated value, numerator, denominator, coverage and unknown count. No metric is authoritative without a pinned definition and coverage disclosure.

### Exported source refs
A Submission retains a durable reference bundle for all source SHAs in its base..head range, including commit objects and required relation metadata. If source refs may become unreachable after force-push, the bundle is exported as a Git bundle or equivalent immutable archive, with SHA-256 manifest stored in the EvidenceBundle. The bundle preserves bytes/identity, not an assertion that the original source repository remains trustworthy.


### Bootstrap and review entities

`Actor(actor_id, actor_kind, provider_id, provider_instance_id, provider_subject_id, display_name)` is registered by immutable `actor.registered`. The only event allowed before Actor/RoleGrant resolution is the one-time `project.registered` bootstrap event, authorized by a scoped control-plane bootstrap grant. It is followed by owner Actor registration and the initial owner RoleGrant; ordinary writes are forbidden until the grant is durable. Afterward, the Product Owner or project administrator with scoped `actor.register` authority may register additional Actors.

`PullRequest(provider_id, provider_instance_id, repository_id, pull_request_id, work_block_id, head_sha, base_sha)` is observed by `pull_request.observed`. Every PR/MR maps to exactly one Work Block; duplicate or multi-Work-Block mappings are rejected.

`PolicyVersion(policy_version_id, version, content_digest, effective_at, required_checks[])` is immutable. `required_checks` is a non-empty set of exact `(provider_id, provider_instance_id, repository_id, workflow_path, runner_or_app_identity, job_name)` tuples.

`EvidenceBundle(evidence_bundle_id, submission_id, items[], digest)` is immutable and non-empty. `submission.review_started` binds the Submission to its frozen EvidenceBundle.

`CriterionAssessment(submission_id, work_block_id, criterion_id, result, assessed_by, evidence_refs[], rationale)` is appended only after review starts by an independent reviewer. Submitters cannot pre-fill assessment results in `submission.frozen`.
