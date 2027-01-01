# DTAS — Development Traceability & Acceptance System

DTAS is a Git-native, project-independent system for governing and tracing software development performed by people and AI agents. GitHub is the first supported integration target; a self-hosted Git service on the owner's VPS is an alternative deployment profile.

## Purpose

DTAS records an auditable chain:

**Requirements → Prompt → Human/AI execution → Commits → Submission → CI evidence → Review → Corrections → Acceptance → Integration**

Git repositories hold normative documents and structured ledgers. DTAS supports two infrastructure profiles: managed GitHub, or a self-hosted Git service on an owner-controlled VPS (for example Forgejo or Gitea). A Git service alone does not provide the complete workflow: PR/MR review, issue/project tracking, CI and automation must be supplied by the selected platform or companion services. The event model and accounting protocol remain provider-neutral.

## Status

**Phase 0 — architecture and normative remediation.** Protocol v1.0 is not approved. Runtime implementation is not authorized until all P0/P1 review findings are closed, Phase 0 acceptance criteria are evidenced, and the Product Owner records approval of the exact protocol digest.

## Normative documents

- [Architecture](docs/DTAS_ARCHITECTURE.md)
- [Data model](docs/DTAS_DATA_MODEL.md)
- [Normative protocol](docs/DTAS_NORMATIVE_PROTOCOL.md)
- [Lifecycle definitions](docs/DTAS_LIFECYCLES.md)
- [Access control](docs/DTAS_ACL.md)
- [Implementation plan](docs/DTAS_IMPLEMENTATION_PLAN.md)
- [Acceptance criteria](docs/DTAS_ACCEPTANCE_CRITERIA.md)
- [Review remediation register](docs/reviews/DTAS_AR1_REMEDIATION.md)
- [Product Owner decision record](docs/DTAS_PO_DECISIONS.md)
- [Canonical event envelope schema](schemas/event-envelope.schema.json)
- [Complete event and payload schema](schemas/event.schema.json)
- [Event authority, transition and idempotency contracts](docs/DTAS_EVENT_CONTRACTS.md)
- [PR #3 review remediation and paper scenario](docs/DTAS_PR3_REVIEW_REMEDIATION.md)

## Core principles

1. Work Block is the primary unit of planned work.
2. Immutable events are the source of truth; entities and metrics are projections.
3. Requirements, submissions, prompts, actors, commits, CI, findings and acceptance are explicitly linked.
4. Human and AI activity are separately attributed.
5. Elapsed time is never silently represented as worked time.
6. CI evidence is bound to exact repository, workflow, attempt and SHA identity.
7. Merge is not acceptance; acceptance is an explicit Product Owner decision.
8. Corrections append events; they do not rewrite prior facts.
9. Contributors do not receive direct access to confidential Project Ledgers.
10. Project-specific delivery policies are not universal DTAS product rules.

## Roles

- Product Owner — owns requirements, budget, policy decisions and final acceptance.
- Architect — owns architecture and technical criteria.
- Lead Developer — coordinates delivery and assignments.
- Freelancer — performs assigned work.
- AI Agent — performs explicitly attributed work under a scoped human/project context.
- Auditor — verifies assigned evidence.
- Ledger Automation — validates and records machine-observable events.

## Repository conventions

Core contains protocol, schemas, reference automation and documentation only. Each project has a private Ledger repository. Financial data is separate where its confidentiality boundary differs. Source-control and CI integrations are provider adapters; the chosen deployment profile and its trust boundary are recorded per project. Normative changes require explicit Product Owner review and approval.
