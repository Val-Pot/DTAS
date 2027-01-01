# DTAS — Development Traceability & Acceptance System

DTAS is a GitHub-native, project-independent system for governing and tracing software development performed by people and AI agents.

## Purpose

DTAS records an auditable chain:

**Technical specification → Prompt → Human/AI work → Commits → Pull request → CI evidence → Review → Corrections → Acceptance**

GitHub is the initial infrastructure. Git repositories hold normative documents and structured ledgers; Issues and Projects manage work; Actions and checks provide automation and evidence. The initial system requires no VPS or external database.

## Status

**Phase 1 — architecture and normative design.** No implementation code is authorized until the data model and accounting protocol are approved by the Product Owner.

## Normative documents

- [Architecture](docs/DTAS_ARCHITECTURE.md)
- [Data model](docs/DTAS_DATA_MODEL.md)
- [Normative protocol](docs/DTAS_NORMATIVE_PROTOCOL.md)
- [Lifecycle definitions](docs/DTAS_LIFECYCLES.md)
- [Access control](docs/DTAS_ACL.md)
- [Implementation plan](docs/DTAS_IMPLEMENTATION_PLAN.md)
- [Acceptance criteria](docs/DTAS_ACCEPTANCE_CRITERIA.md)

## Core principles

1. A Work Block is the primary unit of planned and accepted work.
2. Every recorded event has a stable DTAS identifier and source.
3. Prompt, actor, commit, PR, CI run, review finding, correction and acceptance are explicitly linked.
4. Human and AI activity are attributed separately.
5. Elapsed time is not represented as worked time.
6. CI evidence is bound to immutable commit SHA values.
7. Merge is not acceptance; acceptance is an explicit Product Owner decision.
8. Published ledger events are append-only. Corrections are new events.
9. Requirements and their changes are versioned.
10. No intermediate PRs for partial functional blocks.

## Initial implementation boundary

The first stage produces and approves the architecture, data model, event protocol, ACL and implementation plan. It does not build a runtime, deploy infrastructure, or connect to external Core/Auth systems.

## Roles

- Product Owner — owns product requirements, budget and final acceptance.
- Architect — owns architecture and technical acceptance criteria.
- Lead Developer — coordinates delivery and assigns work.
- Freelancer — performs assigned work.
- AI Agent — performs explicitly attributed work under an authorized human/project context.
- Auditor — reads and verifies evidence.
- DTAS Automation — records and validates machine-observable events.

## Repository conventions

Normative documents live in `docs/`. Changes to normative rules require explicit review and approval by the Product Owner. Project-specific ledgers are kept separate from this core repository to preserve project isolation.
