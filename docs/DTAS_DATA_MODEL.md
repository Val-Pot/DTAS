# DTAS Data Model (proposed)

## 1. Identity model

All DTAS entities have stable IDs independent of GitHub numbering. IDs are opaque and unique within DTAS, for example `WB-000123`, `PROMPT-000045`, `EVENT-000987`. Production format should include project namespace or globally unique IDs to avoid collisions.

Every record includes:
- `id`: stable DTAS identifier;
- `schema_version`;
- `project_id`;
- `created_at`: UTC RFC 3339 timestamp;
- `actor_id` and `actor_type`;
- `source`: human, GitHub, Action, imported;
- `related_ids`;
- `recorded_at` and, where relevant, `occurred_at`.

## 2. Core entities

### Project
`project_id, name, source_repositories[], ledger_repository, owner_id, status, policy_version, currency, timezone, access_policy`.

### Actor
`actor_id, kind(human|ai_agent|automation), display_name, github_login?, organization?, model_provider?, model_name?, sponsoring_human_id?, active`.

An AI agent is a distinct actor. Its actions must not be attributed to the sponsoring human as if the human performed them.

### WorkBlock
`work_block_id, project_id, title, specification_ref, specification_version, scope, exclusions, acceptance_criteria[], risk, priority, assigned_actor_ids[], lead_id, status, parent_id?, github_issue_ref?, created_at, baseline_at`.

### PromptRecord
`prompt_id, work_block_id, actor_id, sender_actor_id, recipient_actor_id, model/provider?, submitted_at, content_ref, content_digest, input_refs[], output_ref?, outcome, attempt_no, supersedes_prompt_id?`.

Prompt content may be confidential. Store it in the Project Ledger with access control; if content is not retained, retain a digest and explicit reason. A digest proves identity of supplied bytes, not truth or completeness.

### ActivityEntry
`activity_id, work_block_id, actor_id, activity_type, started_at?, ended_at?, duration_seconds?, time_basis, description, source, approval_status, approved_by?, evidence_refs[]`.

Time basis distinguishes self-reported human time, approved human time, machine runtime and derived elapsed time. Derived elapsed time is never silently treated as worked time.

### CommitLink
`commit_link_id, project_id, repository_id, commit_sha, author_actor_id?, committer_actor_id?, responsible_actor_id?, work_block_ids[], prompt_ids[], pr_refs[], change_class, linked_at, link_source`.

Git author/committer metadata is evidence but not sufficient proof of the actual operator. Attribution may require explicit signed or authenticated records.

### PullRequestRef
`provider, repository_id, number, url, head_sha, base_ref, state, merged_at?, merge_commit_sha?, work_block_ids[]`.

### CIEvidence
`ci_evidence_id, provider, repository_id, workflow_id, run_id, attempt, event, head_sha, check_name, conclusion, started_at, completed_at, report_refs[], artifact_refs[], captured_at, digest?`.

A CI result applies to the exact SHA and execution attempt. A branch-level green badge is not sufficient evidence for a different SHA.

### ReviewFinding
`finding_id, work_block_id, pr_ref, review_ref, author_actor_id, category, severity, description, file_path?, line_range?, status, opened_at, resolved_at?, resolution_commit_shas[], verification_refs[]`.

### AcceptanceRecord
`acceptance_id, work_block_id, specification_version, accepted_commit_shas[], pr_refs[], ci_evidence_ids[], finding_ids[], decision, decision_maker_id, decided_at, rationale, exceptions[], supersedes_acceptance_id?`.

## 3. Relationships

- Project 1:N Work Blocks.
- Work Block 1:N Prompt Records, Activity Entries, Commit Links, CI Evidence, Review Findings and Acceptance Records.
- Prompt N:M Commit through explicit links.
- Commit N:M Work Block and PR.
- PR 1:N CI runs and Review Findings.
- Review Finding N:M correction commits.
- Acceptance references a frozen requirement version and exact accepted code SHAs.

## 4. Event envelope

Proposed common envelope:

```json
{
  "event_id": "EVENT-000001",
  "event_type": "work_block.created",
  "schema_version": "1.0",
  "project_id": "PROJECT-001",
  "occurred_at": "2027-01-01T09:00:00Z",
  "recorded_at": "2027-01-01T09:00:02Z",
  "actor": {"actor_id": "ACTOR-001", "kind": "human"},
  "source": {"system": "dtas", "ref": null},
  "subject": {"type": "work_block", "id": "WB-000001"},
  "related_ids": [],
  "payload": {},
  "previous_event_digest": null,
  "event_digest": "..."
}
```

The exact canonicalization and digest algorithm are not yet normative. Hash chaining is tamper-evidence, not protection against an administrator rewriting the entire chain. External signed checkpoints may be considered later.

## 5. Derived views

Metrics and dashboards are projections derived from primary records. They must be reproducible and must never replace source evidence. Corrections to source records are append-only events; derived views may be rebuilt.
