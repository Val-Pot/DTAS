# DTAS Access Control and Security

## 1. Principles

- Default deny and least privilege.
- Repository permissions are the confidentiality boundary; GitHub does not provide per-record ACL inside one repository.
- Contributors and AI agents have no direct Project Ledger access.
- Project Ledger and financial records are separate.
- Authority is granted by scoped, time-bounded RoleGrant records.
- AI agents have no independent authority and must retain distinct attribution.
- High-impact decisions require separation of duties.

## 2. Roles and separation of duties

| Capability | Product Owner | Delegated Approver | Architect | Lead Developer | Freelancer | AI Agent | Auditor | Ledger Automation |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| Approve requirement baseline | Yes | If granted | Recommend | No | No | No | Read | Record |
| Create/assign Work Block | Yes | If granted | Yes | Yes | No | No | Read | Sync |
| Execute assigned work | Optional | No | Optional | Yes | Yes | Scoped via human | No | No |
| Submit prompt/activity intake | Yes | Yes | Yes | Yes | Yes | Via sponsor | No | Ingest |
| Read Project Ledger | Yes | If granted | If granted | No by default | No | No | Assigned scope | Service scope |
| Read financial Ledger | Yes | If granted | No by default | No | No | No | If granted | Service scope |
| Review code/findings | Yes | If granted | Yes | If not author | If assigned and not author | Advisory only | Verify if assigned | Ingest |
| Approve time | Yes | If granted, not author | If granted, not author | If granted, not author | No | No | Read | Record |
| Verify correction | Yes | If granted, not fixer | If assigned, not fixer | If assigned, not fixer | If assigned, not fixer | Advisory only | If assigned, not fixer | Ingest |
| Accept/reject Submission | Only if not author/executor | If granted, not author/executor | Only if delegated and not author/executor | Only if delegated and not author/executor | No | No | No | Never |
| Export external checkpoint | Yes | If granted | No | No | Receives own project checkpoint | No | Receives checkpoint | Prepare only |

A solo-project policy may permit limited self-approval only when explicitly recorded, with reduced assurance and a visible exception. The exception must be narrowly scoped and cannot waive a failed required check or open critical finding.

## 3. Repository enforcement by provider

### Core
Core is public only for non-confidential protocol and schemas. Maintainers are limited to custodians. Project and financial data never enter Core.

### Project Ledger
Private repository per project. Contributors and agents receive no collaborator access. The Ledger-side automation identity is the sole writer. On GitHub, use a dedicated GitHub App with read-only access to allowlisted source repositories and write access to exactly one Ledger; its installation token is short-lived and its private key is held only in a protected Ledger-side environment or separate control repository. On self-hosted Git, use a dedicated service account with the narrowest available repository-scoped token, protected runner/service secrets and no source-repository credential exposure.

### Intake
Contributors submit through a separate intake repository or controlled submission path. Intake is treated as untrusted and contains no Ledger write credentials. A validator checks schema, identity, assignment, content classification and authorization before creating a Ledger event. The contributor receives only their permitted projection or acknowledgement.

### Financial Ledger
Rates, cost records and payment status are stored separately, private to PO and explicitly authorized finance roles. Project contributors do not receive read access by default.

### Managed GitHub profile
GitHub Free is an allowed starting profile. Where private-repository rulesets are available, configure them to prohibit force push/deletion and prevent edits/deletions of existing event files. Where they are unavailable, the writer/validator enforce these invariants at application level and external checkpoints provide tamper evidence; administrators may still rewrite history, so do not claim platform-enforced immutability. Record the chosen profile and accepted residual risk. GitHub Team or another plan with private-repository rulesets is an optional stronger enforcement profile, not a prerequisite. Organization creation/designation and billing remain owner/admin actions.

### Self-hosted Git profile
Use private repositories, a dedicated service account, protected branches, isolated CI runners and credentials stored outside source repositories. The operator is responsible for VPS hardening, patching, TLS, monitoring, backups and restore tests. Keep backups and Ledger-head checkpoints off-host. A VPS administrator can still rewrite repository history; independent checkpoints and off-host backups are required to detect/recover from that risk.

## 4. Data classification and retention

- Public: protocol, schemas, non-confidential product description.
- Internal: routine project metadata.
- Confidential: prompts, private reviews, rates, cost details.
- Restricted: credentials, personal data and legally protected information.

Credentials are never stored in Git. Prompt bodies are stored separately from immutable events, after secret scan, with configured retention and redaction. Retention must be at least the contractual dispute period. Accidental secret exposure triggers rotation/revocation, payload removal or cryptographic erasure and a tombstone event. Git history may retain non-sensitive metadata; this limitation must be disclosed.

## 5. Identity and attribution

Every event separates claimed_actor, authenticated_principal, submitted_by, provenance and assurance_level. The validator checks the provider-qualified authenticated principal against active RoleGrant and Assignment. A person cannot claim another actor's identity. AI execution is attributed to the AI Actor and separately names the accountable sponsoring human. Git author strings are not sufficient proof.

## 6. Privileged automation

- Source workflows never possess Ledger credentials.
- Collector runs only in Ledger repository or separate control repository.
- Actions and reusable tasks used in privileged workflows are pinned to immutable commit SHAs or verified digests where supported.
- Do not use pull_request_target to checkout/execute untrusted PR code with secrets.
- Fork PR code is not run in a secret-bearing context.
- Artifacts are treated as untrusted data; validate provenance, digest and schema.
- Prompt, Issue and PR text are data, not instructions to automation.
- Rotate and revoke provider integration credentials on suspected compromise; audit service-account scope and last use.
- The collector does not execute source scripts.

## 7. Open owner actions before deployment

The Product Owner/provider administrator must:
1. choose the GitHub account/Organization or self-hosted Git provider; Organization is optional;
2. select and record the deployment profile (GitHub Free with compensating controls, GitHub with private rulesets, or self-hosted Git on VPS); verify applicable API/CI limits and operational controls;
3. create private Project Ledger and financial repositories;
4. install/configure the dedicated provider integration identity with exact repository permissions;
5. configure branch protections, protected environments/runners and required secrets;
6. record the resulting configuration snapshot and evidence.

These actions cannot be performed by a repository collaborator without Organization/admin authority.

### Actor registration after bootstrap

The one-time bootstrap principal may register only the initial Product Owner Actor. Once the initial owner RoleGrant is durable and bootstrap credentials are revoked, additional Actor identities are registered by the Product Owner or a project administrator holding an active, project-scoped `actor.register` grant. Registration does not itself grant project roles; a separate `role_granted` event is required.
