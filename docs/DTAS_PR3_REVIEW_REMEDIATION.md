# PR #3 Review Remediation

**Status:** schema, contract and fixture remediation is present on branch HEAD `49120026044c4e48ac5b84c4f58ee3094c55700f`. GitHub Actions run #81 passed: 49 positive event fixtures, 49 aggregate mappings, 9 negative counterexamples, `npm ci`, and `npm audit` with zero vulnerabilities. This validation-status edit changes documentation only; it does not change schema or test inputs. This PR does not implement a runtime writer, collector, provider adapter or operational ACL enforcement. All writer-only invariants below remain unimplemented until a writer exists and receives runtime tests. This remediation-status update does not alter schemas, fixtures or executable code.

## P0 closure requirements

1. **Prompt-to-commit traceability.** `prompt.created` requires `work_block_id`. `commit.linked` requires `execution_id` for generated/assisted work and permits omission/null only for manual work. Writer validation verifies that the execution's prompt belongs to the same Work Block.
2. **Critical finding disposition.** Severity is read from immutable `finding.opened`, never accepted from `finding.dispositioned`. Every disposition requires independent reviewer approval and non-empty evidence. `ACCEPTED_RISK` is prohibited for Critical. Any Critical disposition, including `OBSOLETE`, requires two distinct approvals: an independent reviewer and the Product Owner. A single PO is sufficient; the reviewer and PO are the two approvers.
3. **Required CI checks.** PolicyVersion and `ci.attempt_observed` use the same tuple: `provider_id`, `provider_instance_id`, `repository_id`, `workflow_path`, `runner_or_app_identity`, `job_name`. Every attempt must match a required tuple field-for-field.
4. **Independent criterion assessment.** `submission.frozen` contains no criterion outcomes. Assessments are appended after `submission.review_started` by an independent reviewer with evidence.
5. **Actor registration.** Bootstrap permits initial Product Owner Actor registration only. After the initial owner RoleGrant is durable, additional Actors may be registered by the Product Owner or a project administrator with scoped `actor.register` authority.
6. **Requirement aggregate identity.** Both requirement event payloads carry `requirement_id`, matching the exhaustive aggregate mapping.

## P1 consistency

- Protocol, Data Model and Event Contracts use identical required-check identity fields.
- Critical disposition severity is authoritative only from `finding.opened`; the disposition payload cannot downgrade it.
- Data Model no longer says that Submission freeze contains criterion results.
- Repository snapshots, CommitRelation and `traceability.exception_recorded` retain provider-instance identity.
- Commit relation vocabulary matches the canonical event contract.

## P2 reproducibility

- Schema tests include a positive event for every one of the 49 variants.
- Tests parse the exhaustive aggregate mapping table, require exact 49-event coverage, and verify every referenced payload field exists in the event schema.
- GitHub Actions are pinned to full commit SHAs. Dependencies are locked in `package-lock.json`; CI uses `npm ci` and `npm audit`.
- Remediation status and CI statements must reflect the latest tested commit, not an earlier run.

## Validation boundary

JSON Schema validates structure and approval fields. It cannot prove that a disposition's severity matches the original `finding.opened`, that the reviewer and Product Owner are distinct authorized actors, that Actor registration follows bootstrap, or that a CI attempt corresponds to an active PolicyVersion. Those are writer invariants and require runtime tests when the writer exists.
