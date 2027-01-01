# DTAS Architecture

## 1. Goals and constraints

DTAS is an independent, GitHub-native governance and traceability system for software development performed by humans and AI agents. It is not coupled to CLM or any individual project.

Initial constraints:
- GitHub is the control plane and durable storage.
- Git is the source of truth for normative documents and ledger events.
- GitHub Actions provides scheduled and manually requested automation.
- No VPS, webhook receiver, or external database is required.
- No implementation or protocol-v1.0 approval is implied by this document.
- Project confidentiality boundaries must be enforced by repository permissions, not by UI conventions.

## 2. Logical architecture

### 2.1 Core repository
The Core repository contains protocol documents, JSON Schemas, reference validators, reusable workflows, migration/upcaster specifications, and operator documentation. It contains no client/project registry, actor roster, prompt content, rates, cost records, or project activity.

### 2.2 Project control and Ledger
Each project has a private Ledger repository. It contains that project's registry, actors, assignments, requirement baselines, append-only events, projections, evidence bundles, and acceptance records. One Ledger is used per project for v1.0. Financial records are held in a separate private financial Ledger/repository with access limited to PO and finance-authorized roles.

Freelancers and AI agents do not receive direct Ledger access. They submit structured intake records through an intake repository or controlled submission mechanism. Intake is untrusted input and is validated by the Ledger collector. Only authorized projections are returned to contributors.

### 2.3 Source repositories
Source repositories contain product code and ordinary GitHub work. They never contain Ledger credentials or secrets that can write to a Ledger. Source-side workflows cannot write to a Project Ledger. Collector credentials exist only in the Ledger repository's protected Actions environment or a separate control repository.

### 2.4 Collector and writer
The collector runs in the Ledger repository:
- scheduled polling and manual dispatch are the normative v1.0 ingestion mechanisms;
- it reads allowlisted source repositories using a dedicated GitHub App with read-only permissions;
- it validates source identities and event data;
- it writes through the sole Ledger writer workflow/App identity;
- it stores cursors and performs periodic reconciliation;
- it never executes source code, prompt text, issue text, or PR text.

GitHub webhooks are not required in v1.0. If introduced later, they are only wake-up hints; polling remains the completeness mechanism. Projects V2 events are also hints, not authoritative state.

## 3. Repository topology and identity

Canonical topology for v1.0:
1. one Core repository;
2. one private Ledger repository per project;
3. one or more source repositories per project;
4. a separate private financial repository for rates and costs where financial confidentiality differs.

A project may map to multiple source repositories. Every repository is identified by immutable numeric GitHub repository ID and node ID; owner/name and URL are mutable display/routing attributes. Repository mapping changes are versioned events. A rename or transfer does not change repository identity.

The project registry and actor roster live inside the relevant private Project Ledger. Core contains schemas only. No shared registry may disclose unrelated projects or actors to project contributors.

The deployment model is GitHub-plan-neutral. GitHub Free is an allowed starting profile; GitHub Team or another plan with private-repository rulesets is an optional stronger enforcement profile, not an architectural dependency. Creating/designating an Organization and configuring billing are external Product Owner/admin actions and are not performed by this change.

## 4. GitHub mapping

| DTAS concept | GitHub primitive |
|---|---|
| Requirement baseline | immutable source repository commit + DTAS baseline event |
| Work Block | Issue projection; Ledger event is authoritative |
| Assignment | DTAS Assignment and RoleGrant; Issue assignee is a projection |
| Prompt and execution | intake + private Ledger records |
| Commit | repository ID + commit SHA |
| Submission | immutable DTAS snapshot across repositories |
| PR | GitHub PR reference, constrained by WB policy |
| CI evidence | exact workflow/run/attempt and SHA metadata |
| Finding | DTAS finding; GitHub thread is a source reference |
| Acceptance | immutable DTAS decision event |
| Automation | Ledger-side GitHub App and Actions |

GitHub Issues and Projects are operational projections only. Manual status changes do not alter normative state.

## 5. Pull ingestion and reconciliation

A Ledger-side workflow polls each configured source repository on schedule and on manual dispatch. It persists an IngestionCursor per source and event family. The cursor advances only after all discovered source objects have been validated and durably recorded.

The collector:
1. reads the current cursor and last observed source state;
2. fetches commits, PRs, reviews, check suites/runs, workflow metadata and relevant issue metadata;
3. normalizes objects using immutable provider IDs and repository IDs;
4. computes deterministic deduplication keys from provider, repository ID, object ID, event/action, and immutable source revision;
5. appends new events;
6. performs periodic full reconciliation over configured ranges and current PR/check state;
7. emits `ingestion.gap_detected` when an expected object cannot be reconstructed or a cursor gap is found;
8. retains failed poll attempts and retry state.

Scheduled Actions are not assumed to run at an exact time. Manual dispatch is available for recovery. The collector processes all outstanding source changes after the cursor, not only the event that woke it. Force-push is prohibited on pilot working branches; if a source history rewrite is observed, the collector records a gap/rewrite event and requires explicit reconciliation.

## 6. Ledger storage and integrity

The event log is authoritative and append-only. One event is stored in one immutable file, named by canonical event ID, under a date/partition directory. JSONL append files are not used as the authoritative event store because concurrent writes and conflict resolution are ambiguous.

A single writer serializes all writes. IDs are UUIDv7; short human-readable numbers are display labels only. Event order is the committed Ledger sequence and aggregate_version, not occurred_at. A non-fast-forward write is retried only after fetching and validating the new head; conflicting lifecycle transitions are rejected rather than silently rebased.

Where the selected GitHub plan supports private-repository rulesets, configure rules to prohibit force-push and deletion, constrain writes to the designated writer, and reject modifications/deletions of existing event files. On a plan without private-repository rulesets, the same invariants MUST be enforced by the writer and validator, while acknowledging that GitHub does not prevent an administrator from rewriting repository history. In that profile, describe the Ledger as logically append-only and externally tamper-evident, not platform-enforced immutable. Record the selected profile and residual risk before pilot use. A stronger plan may be adopted later without changing the event model.

After each acceptance, the Ledger head commit SHA is manually exported to the PO, contributor and designated auditor through a channel outside the Ledger repository. The recipients retain the checkpoint. A checkpoint detects later rewrite only if at least one recipient retains an independent copy. This does not protect against collusion or simultaneous loss of all copies.

Regular Ledger export and a tested restore procedure are required before pilot acceptance.

## 7. Security boundaries

- No Ledger write credential exists in a source repository.
- Collector App has read-only access to allowlisted source repositories and write access to exactly one Ledger repository.
- App private key is stored only in a protected Ledger-side environment; installation tokens are short-lived and narrowly scoped.
- Only the collector/writer identity writes event files.
- Contributors use intake; they do not clone the Ledger.
- Prompt content and financial records are not included in contributor projections unless explicitly authorized.
- All intake, PR, Issue, prompt, artifact and workflow data is untrusted data, never executable instructions.
- Privileged workflows are pinned to full action commit SHAs. They do not execute code from fork/untrusted PRs in a secret-bearing context.
- `pull_request_target` must not checkout or execute PR head code while privileged secrets or write tokens are available.
- CI artifacts are data, not trusted code or attestations.
- Credentials are scanned before prompt payload is accepted; secrets are never committed to Git.

## 8. Deferred implementation choices

The following are not prerequisites for the initial architecture: external database, VPS, webhook receiver, automatic IDE prompt capture, per-event cryptographic signatures, advanced dashboards, or patch-id based automatic commit matching. They may be introduced only through a versioned policy decision.
