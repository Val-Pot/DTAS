# DTAS Architecture

## 1. Goals and constraints

DTAS is an independent, Git-native governance and traceability system for software development performed by humans and AI agents. It is not coupled to CLM or any individual project. GitHub is the first integration target; a self-hosted Git service on an owner-controlled VPS is also an intended deployment profile.

Initial constraints:
- Git is the durable source of truth for normative documents and Ledger events.
- GitHub is the first supported managed provider; self-hosted Git (initial candidates: Forgejo or Gitea) on an owner-controlled VPS is an alternative profile.
- The Git provider, CI runner, automation runtime and identity provider are infrastructure adapters, not part of the normative event model.
- No external database is required for the initial design; a VPS is required only for the self-hosted profile.
- No implementation or Protocol v1.0 approval is implied by this document.
- Project confidentiality boundaries must be enforced by repository permissions, not by UI conventions.

## 2. Logical architecture

### 2.1 Core repository
The Core repository contains protocol documents, JSON Schemas, reference validators, reusable workflows, migration/upcaster specifications, and operator documentation. It contains no client/project registry, actor roster, prompt content, rates, cost records, or project activity.

### 2.2 Project control and Ledger
Each project has a private Ledger repository. It contains that project's registry, actors, assignments, requirement baselines, append-only events, projections, evidence bundles, and acceptance records. One Ledger is used per project for v1.0. Financial records are held in a separate private financial Ledger/repository with access limited to PO and finance-authorized roles.

Freelancers and AI agents do not receive direct Ledger access. They submit structured intake records through an intake repository or controlled submission mechanism. Intake is untrusted input and is validated by the Ledger collector. Only authorized projections are returned to contributors.

### 2.3 Source repositories
Source repositories contain product code and provider-native development work. They never contain Ledger credentials or secrets that can write to a Ledger. Source-side workflows cannot write to a Project Ledger. Collector credentials exist only in the protected Ledger/control environment, never in source repositories.

### 2.4 Collector and writer
The collector runs only inside the Ledger/control trust boundary. Its deployment, workflow definition, dispatch permissions and credentials are controlled by Ledger administrators, not by source-repository contributors or source-repository maintainers. A source-side event may wake a poller only through a non-authoritative signal; it cannot select executable code, credentials, source ranges or Ledger write destinations.
- scheduled polling and manual dispatch are the normative v1.0 ingestion mechanisms;
- it reads allowlisted source repositories through a provider-specific read-only integration credential;
- it validates source identities and event data;
- it writes through the sole Ledger writer identity;
- it stores cursors and performs periodic reconciliation;
- it never executes source code, prompt text, issue text, or PR text.

On GitHub, the adapter uses a dedicated GitHub App and protected Actions environment. On a self-hosted profile, the adapter uses a narrowly scoped service account/token and a protected runner or control service, with credentials kept outside source repositories. Webhooks, if available, are wake-up hints only; polling remains the completeness mechanism. Provider-specific issue/project events are hints, not authoritative state.

## 3. Repository topology and identity

Canonical topology for v1.0:
1. one Core repository;
2. one private Ledger repository per project;
3. one or more source repositories per project;
4. a separate private financial repository for rates and costs where financial confidentiality differs.

A project may map to multiple source repositories. Repository identity is `(provider_id, provider_instance_id, immutable_repository_id)`; provider-specific node IDs are retained when available. Owner/name and URL are mutable display/routing attributes. Repository mapping changes are versioned events. A rename or transfer does not change repository identity.

The project registry and actor roster live inside the relevant private Project Ledger. Core contains schemas only. No shared registry may disclose unrelated projects or actors to project contributors.

Deployment profiles:
- **Managed GitHub:** GitHub Free is an allowed starting profile; GitHub Team or another plan with private-repository rulesets is an optional stronger enforcement profile.
- **Self-hosted Git:** Forgejo or Gitea on an owner-controlled VPS, with private repositories, restricted service accounts, protected branches and an independently retained Ledger-head checkpoint. VPS hardening, backups, updates, TLS, monitoring and recovery become owner/operator responsibilities.

Neither profile is an architectural dependency. The selected provider and provider-instance identity are recorded per project. Creating/designating an Organization, VPS provisioning and billing are external Product Owner/admin actions.

## 4. Provider adapter boundary

The normative DTAS model uses provider-neutral repository, commit, review, check and identity references. Each provider adapter maps its native objects into these contracts. GitHub uses PR/Issues/Actions; a self-hosted profile may use Forgejo/Gitea pull requests, an external issue tracker and a CI system such as Woodpecker CI or another compatible runner. A plain Git remote supplies commits and refs only; it does not by itself supply review, task management, CI or authenticated actor identity.

The adapter MUST preserve immutable provider object IDs, exact repository/commit SHA values, workflow/run identity, authenticated principal, source revision, provenance and assurance. Missing provider capabilities MUST be declared as gaps and must not be silently represented as verified evidence.

## 5. GitHub mapping (provider-specific example)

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

## 6. Pull ingestion and reconciliation

A Ledger-side workflow polls each configured source repository on schedule and on manual dispatch. It persists an IngestionCursor per source and event family. The cursor advances only after all discovered source objects have been validated and durably recorded. Each cursor is scoped to a provider instance, immutable repository ID and event family; it stores provider pagination/source revision state, last successful reconciliation time and a monotonic cursor version.

The collector:
1. reads the current cursor and last observed source state;
2. fetches commits, PRs, reviews, check suites/runs, workflow metadata and relevant issue metadata;
3. normalizes objects using immutable provider IDs and repository IDs;
4. computes deterministic deduplication keys from provider, repository ID, object ID, event/action, and immutable source revision;
5. appends new events through the sole writer and verifies durable commit before acknowledging the page;
6. advances the cursor only when every discovered object is durably recorded or represented by an explicit Gap;
7. performs periodic full reconciliation independent of webhook delivery and cursor progress over configured commit ranges, direct pushes, PR/MR state, reviews, all required CI attempts and workflow-definition changes;
8. emits `ingestion.gap_detected` when an expected object cannot be reconstructed or a cursor gap is found;
9. retains failed poll attempts and retry state. Failed writes never advance the cursor; replay uses deterministic idempotency keys.

Scheduled automation is not assumed to run at an exact time. Manual dispatch is available for recovery. The collector processes all outstanding source changes after the cursor, not only the event that woke it. Force-push is prohibited on pilot working branches; if a source history rewrite is observed, the collector records a gap/rewrite event and requires explicit reconciliation.

## 7. Ledger storage and integrity

The event log is authoritative and append-only. One event is stored in one immutable file, named by canonical event ID, under a date/partition directory. JSONL append files are not used as the authoritative event store because concurrent writes and conflict resolution are ambiguous.

A single writer serializes all writes. IDs are UUIDv7; short human-readable numbers are display labels only. Event order is the committed Ledger sequence and aggregate_version, not occurred_at. A non-fast-forward write is retried only after fetching and validating the new head; conflicting lifecycle transitions are rejected rather than silently rebased.

Where the selected provider supports protected-branch/ruleset enforcement, configure rules to prohibit force-push and deletion, constrain writes to the designated writer, and reject modifications/deletions of existing event files. Where those controls are unavailable, the same invariants MUST be enforced by the writer and validator, while acknowledging that a provider administrator may rewrite repository history. In that profile, describe the Ledger as logically append-only and externally tamper-evident, not platform-enforced immutable. Record the selected profile and residual risk before pilot use.

After each acceptance, the Ledger head commit SHA is manually exported to the PO, contributor and designated auditor through a channel outside the Ledger repository. The recipients retain the checkpoint. A checkpoint detects later rewrite only if at least one recipient retains an independent copy. This does not protect against collusion or simultaneous loss of all copies.

Regular Ledger export and a tested restore procedure are required before pilot acceptance.

## 8. Security boundaries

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

## 9. Deployment and operational responsibilities

For the self-hosted profile, the operator MUST document and test: VPS access control, OS/security updates, firewall, TLS, service account scope, runner isolation, secret storage, backup frequency, off-host backup retention, restore procedure, monitoring, disk capacity and incident response. Ledger checkpoints and at least one backup copy MUST be held outside the VPS. A single VPS without independent backups is a single point of failure and does not satisfy the Ledger recovery requirement.

Provider adapter acceptance MUST verify repository identity, commit/ref retrieval, PR/MR or equivalent review metadata, CI evidence identity, authentication, pagination/reconciliation, rate limits, webhook/polling behavior and deletion/force-push detection. Unsupported capabilities are explicit deployment limitations.

## 10. Deferred implementation choices

The following are not prerequisites for the initial architecture: external database, webhook receiver, automatic IDE prompt capture, per-event cryptographic signatures, advanced dashboards, or patch-id based automatic commit matching. They may be introduced only through a versioned policy decision.
