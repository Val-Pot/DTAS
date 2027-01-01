# DTAS Architecture

## 1. Goals and constraints

DTAS is an independent governance and traceability system for development involving freelancers and AI agents. It must work across unrelated projects and must not depend on CLM.

Initial constraints:
- GitHub is the primary infrastructure.
- Git is the durable source for normative documents and ledger records.
- GitHub Issues and Projects V2 manage work.
- GitHub Actions automates collection and validation.
- No dedicated VPS or external database in the first stage.
- No implementation before approval of the model and accounting protocol.

## 2. Logical architecture

### 2.1 Governance layer
Contains project registry, Work Block definitions, requirement baselines, assignments, lifecycle state and acceptance decisions. GitHub Issues/Projects may provide operational views, but normative state transitions are governed by DTAS protocol.

### 2.2 Ledger layer
Contains append-only structured records:
- Prompt Ledger
- Activity Ledger
- Commit Traceability
- CI Evidence
- Review Ledger
- Acceptance events

Each record has a stable DTAS ID, schema version, timestamp, actor, source and links to related records.

### 2.3 Execution/evidence layer
GitHub repositories, commits, PRs, reviews, Actions workflow runs, check suites, check runs and artifacts provide source events and evidence. Evidence is always bound to repository identity and commit SHA where applicable.

## 3. Repository topology

Recommended topology:
- DTAS Core repository: normative protocol, schemas, reference automation and documentation.
- One private Project Ledger repository per managed project: project-specific prompts, activity records, evidence indexes and acceptance records.
- Project source repository: source code, commits, PRs and CI execution.

The separation prevents one project's freelancers from receiving access to another project's confidential records. The current DTAS repository is the Core repository. Project Ledger repositories are created only when a pilot project is selected.

## 4. GitHub mapping

| DTAS concept | GitHub primitive |
|---|---|
| Project | Repository plus Project V2 configuration |
| Work Block | Issue, optionally grouped in Project V2 |
| Assignment | Issue assignees and DTAS assignment record |
| Prompt | Structured ledger record, not an Issue comment by default |
| Commit | Git commit SHA |
| PR | Pull request |
| CI Evidence | Workflow run, check run, artifact and DTAS evidence record |
| Review finding | Review thread/comment plus DTAS finding record |
| Acceptance | Explicit DTAS acceptance event |
| Automation | GitHub Actions and least-privilege GitHub App/token |

GitHub objects are references and operational surfaces; DTAS identifiers and rules remain portable.

## 5. Event ingestion

Preferred future flow:
1. GitHub webhook or scheduled Action observes an event.
2. Collector validates repository allowlist and event identity.
3. Collector maps the source event to a DTAS event.
4. Event is appended to the relevant Project Ledger.
5. Validator checks schema, references and lifecycle constraints.
6. Derived views and metrics are rebuilt from ledger records.

Webhook delivery is at-least-once in practice. Ingestion must be idempotent using provider + delivery/event identity and a deterministic deduplication key. Never assume exactly-once delivery.

## 6. Storage and durability

Normative records use versioned JSON (or JSONL where append-oriented) and Markdown for human-readable policy. Git history provides reviewable change history. Large binary artifacts should not be copied into Git by default; store stable artifact metadata, digest, source URL and retention information. Because GitHub Actions artifacts and logs have retention limits, critical evidence must be summarized and checksummed into the Project Ledger before expiration.

Git history is not immutable against repository administrators. Protect default branches with rulesets, restrict bypass, require review for normative changes, and optionally export signed periodic ledger snapshots in a later phase.

## 7. Security boundaries

- Separate repositories by project confidentiality boundary.
- Use least-privilege GitHub Apps or narrowly scoped tokens for automation.
- Do not expose prompt content, personal data, cost data or private review records to source-repo contributors unless authorized.
- Treat webhook payloads and issue/PR text as untrusted input.
- Never execute prompt text or repository content as shell commands without explicit safe handling.
- Secrets are stored in GitHub Actions secrets/environments, never in Git.

## 8. Design decisions deferred

The following require protocol approval before implementation:
- canonical JSON schemas and versioning policy;
- exact event envelope and hash-chain format;
- whether Project Ledger is one repo per project or one repo per confidentiality group;
- manual vs automated prompt capture integrations;
- time-entry approval and dispute rules;
- currency, rate and cost calculation rules;
- acceptance authority delegation;
- retention and export policy.
