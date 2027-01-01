# DTAS Phase 0 — Paper End-to-End Scenario

**Status:** design validation scenario; not runtime evidence.  
**Protocol under test:** draft v0.2.  
**Purpose:** exercise the normative chain from an approved requirement baseline through two prompt records, a failed execution, commit traceability, a force-push gap, CI reruns, a blocking review finding, rejection/changes requested, correction and a later acceptance.

This scenario uses symbolic IDs and SHA labels. They are deliberately not presented as real Git objects, provider events or operational proof.

## 1. Actors and authority

| Actor | Role in scenario | Authority |
|---|---|---|
| PO-1 | Product Owner | Approves baseline; makes acceptance decisions; retains external checkpoint |
| LD-1 | Lead Developer | Assigned implementation and submission work; cannot accept own work |
| AI-1 | AI agent | Executes scoped prompts under LD-1 sponsorship; no independent authority |
| RV-1 | Reviewer | Opens finding and independently verifies correction |
| SYS-1 | Ledger automation | Sole Ledger writer; validates and records events |

The scenario assumes active, time-bounded RoleGrant records for the named human actors and an Assignment for LD-1 and AI-1. AI-1's scope is bounded by LD-1's grant. SYS-1 alone writes Ledger events.

## 2. Requirement and Work Block

PO-1 approves RequirementBaseline **RB-1**:
- source repository identity: `(provider, provider_instance, immutable_repository_id)`;
- source path and baseline commit: `REQ_PATH`, `REQ_SHA_0`;
- content digest: `REQ_DIGEST_1`;
- stable criteria: `C-01`, `C-02`, `C-03`;
- policy version: `PV-1`.

WorkBlock **WB-1** references RB-1 and all three criteria. Its scope, exclusions, owner, assignments and required checks are recorded before execution. Required check policy is pinned to the complete provider-qualified tuple, not a display name.

## 3. Prompt and execution ledger

| Sequence | Record | Actor fields | Outcome | Required treatment |
|---|---|---|---|---|
| 1 | Prompt P-1 | author PO-1; sender LD-1; executor AI-1 | Execution E-1 succeeds | Store payload outside immutable event history after secret scan; event stores opaque ref and salted digest |
| 2 | Prompt P-2 | author LD-1; sender LD-1; executor AI-1 | Execution E-2 fails | Failure remains a first-class execution; do not overwrite it |
| 3 | Retry of P-2 | author LD-1; sender LD-1; executor AI-1 | Execution E-3 succeeds | E-3 references E-2 as retry; preserve both outcomes |

The final Submission declares AI usage as `recorded` only if the recorded executions cover all material AI usage. If coverage is incomplete, it declares `partial` or `unrecorded`; it never infers completeness from the available records.

## 4. Commits and traceability

The implementation produces:
- `C-1`: linked to WB-1 and E-1, relation `assisted`;
- `C-2`: linked to WB-1 and E-3, relation `generated`.

Each link records `asserted_by`, provenance and assurance level. The collector independently scans the complete base..head range. A trailer is only a hint and is not accepted as proof by itself.

The first proposed Submission **S-1** freezes:
- baseline RB-1 and policy PV-1;
- repository identity;
- base SHA `BASE-1`;
- head SHA `HEAD-1`;
- tree SHA `TREE-1`;
- complete commit list [C-1, C-2];
- criterion results and evidence references;
- AI-usage declaration;
- CI and review evidence references;
- EvidenceBundle **EB-1** with a SHA-256 manifest.

## 5. Force-push and ingestion gap

After the source branch has exposed `HEAD-1`, its history is force-pushed and the current remote no longer advertises one or more captured refs.

Expected handling:
1. Collector reconciliation compares the source state with its stored cursor and last known refs.
2. It appends a Gap event; it does not silently advance the cursor as if nothing happened.
3. If an exported Git bundle for S-1 exists, its object identities and digest are retained in EB-1. The bundle preserves bytes and refs, not the trustworthiness of the source host.
4. CommitRelation records any evidenced rewrite/rebase mapping. Patch-ID similarity alone is heuristic and cannot establish identity.
5. The gap is resolved only by durable evidence and an explicit resolution event. An unresolved gap affecting the Submission range blocks Acceptance.

No source-side workflow receives Ledger credentials during this process.

## 6. CI attempts and first decision

The required CI identity is **CHK-1**, the exact tuple:
`(provider_id, provider_instance_id, repository_id, workflow_path, runner_or_app_identity, job_name)`.

| Attempt | head_sha | tested_sha | base_sha | workflow_definition_sha | Result |
|---|---|---|---|---|---|
| A-1 | HEAD-1 | TEST-1 | BASE-1 | WF-1 | failure |
| A-2 | HEAD-1 | TEST-2 | BASE-1 | WF-1 | success |

Both attempts remain visible. A-2 is eligible only if it is the latest completed attempt for the exact required tuple and the provider's merge-ref semantics prove it tested the frozen Submission head/base. A successful rerun does not erase A-1.

RV-1 opens finding **F-1**, severity `critical`, blocking=true, against S-1. This may happen independently of the CI result.

PO-1 records **CHANGES_REQUESTED** for S-1, with rationale referencing the failed CI attempt and F-1. Alternatively, PO-1 may record REJECT. Neither a green rerun nor a merged PR silently changes that decision. An open critical finding remains non-waivable.

## 7. Correction and independent verification

LD-1 produces correction commit **C-3**, linked to WB-1 and the correction activity. C-3 is not treated as part of S-1: it changes the head/tree and requires a new Submission and fresh evidence.

RV-1 verifies the correction and appends a finding transition to VERIFIED. LD-1 cannot verify their own correction. If verification fails, F-1 remains open or is reopened with history preserved.

The new Submission **S-2** freezes:
- base SHA `BASE-2`, head SHA `HEAD-2`, tree SHA `TREE-2`;
- the complete base..head commit range, including C-3 and all other in-scope commits;
- current baseline/policy references, or an explicit re-baseline if the requirement changed;
- criterion results, resolved finding and verifier reference;
- fresh CI evidence for HEAD-2 and its exact base;
- fresh EvidenceBundle **EB-2** and manifest digest;
- accurate AI-usage coverage declaration.

No evidence from S-1 is silently transferred to S-2 where SHA binding has changed.

## 8. Acceptance and external checkpoint

PO-1 evaluates S-2. Acceptance is permitted only if all of the following are true:
- every criterion has a passing result and evidence;
- latest required checks pass for the exact required tuple and S-2 SHA binding;
- no open blocking finding remains;
- all commits in the complete base..head range are traced or covered by valid TraceabilityException;
- no unresolved ingestion gap affects the range;
- baseline and policy versions are current;
- EB-2 manifest digest verifies and acceptance-critical evidence is retained;
- PO-1 has an active authority grant and is not accepting their own work under a prohibited self-approval rule.

PO-1 appends an immutable **ACCEPT** decision referencing S-2, the authority grant, policy version and rationale. SYS-1 records it as sole writer. PO-1 then creates an external Ledger-head checkpoint and distributes the checkpoint reference to the required recipients. The checkpoint is outside the Ledger repository's administrative trust boundary.

Integration is recorded separately. If the integrated tree differs from TREE-2, the Acceptance does not transfer; a new verification and decision are required.

## 9. Expected event sequence

The exact event names are bound to the event catalogue/schema version in force. Conceptual sequence:

1. requirement.baseline_approved
2. role_grant.issued / assignment.created
3. work_block.created
4. prompt.recorded
5. prompt_execution.completed (E-1)
6. prompt.recorded
7. prompt_execution.failed (E-2)
8. prompt_execution.retried_and_completed (E-3)
9. commit.linked (C-1, C-2)
10. submission.frozen (S-1)
11. ci_evidence.captured (A-1, A-2)
12. gap.detected and, only after proof, gap.resolved
13. review_finding.opened (F-1)
14. acceptance.decided (CHANGES_REQUESTED or REJECT for S-1)
15. commit.linked (C-3)
16. review_finding.verified
17. submission.frozen (S-2)
18. ci_evidence.captured for S-2
19. evidence_bundle.frozen (EB-2)
20. acceptance.decided (ACCEPT for S-2)
21. checkpoint.exported
22. integration.recorded after tree verification

Each event has a unique UUIDv7 ID, canonical envelope, schema version, actor/provenance fields and aggregate_version. The Ledger commit sequence establishes global event order.

## 10. Negative assertions

The scenario fails if any of the following occurs:
- a source workflow or contributor writes directly to the Project Ledger;
- E-2 is deleted or hidden after E-3 succeeds;
- a commit in base..head is unlinked without a valid exception;
- a force-push gap is silently ignored or cursor advances past it without reconciliation;
- a CI success for a different head/base/workflow identity satisfies the gate;
- A-1 is overwritten by A-2;
- an open critical finding is waived;
- the author/fixer verifies their own correction outside an explicit lower-assurance solo policy;
- merge, deployment, silence or a green badge is treated as Acceptance;
- S-1 evidence is reused for S-2 despite changed SHA binding;
- an Acceptance lacks a durable external checkpoint.

## 11. Phase 0 review checklist

| Check | Expected result | Evidence required to mark passed |
|---|---|---|
| Authority and separation of duties | All actors authorized at event time; AI scoped by sponsor | RoleGrant/Assignment examples and transition evaluation |
| Prompt completeness | Failure and retry preserved; coverage disclosed | Prompt/Execution records and coverage declaration |
| Commit traceability | Complete range linked or exceptioned | Range scan result and CommitLink set |
| Force-push recovery | Gap explicit; evidence preserved | Cursor reconciliation trace, bundle digest and gap resolution |
| CI binding | Latest completed exact attempt governs | Both attempt records and exact tuple/SHA comparison |
| Finding lifecycle | Correction independently verified | Finding transition history and verifier identity |
| Acceptance gates | S-1 not accepted; S-2 accepted only after all gates | Gate evaluation for both Submissions |
| Checkpoint | External head checkpoint exists after Acceptance | Checkpoint artifact/reference and custody record |
| Provider neutrality | Same logical events survive provider-specific references | Adapter mapping review; no provider-specific IDs used as global identity |

## 12. Scenario conclusion

This is a **paper design test**, not proof of implementation or live provider behavior. The scenario is considered passed only after an independent reviewer checks every transition against the normative protocol and records any ambiguity as a defect. Phase 0 cannot exit while a blocking ambiguity remains, while required PO decisions are unrecorded, or while selected-provider capability and operational evidence are absent.

