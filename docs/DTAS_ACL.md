# DTAS Access Control and Security

## 1. Principles

- Least privilege and default deny.
- Separate project confidentiality boundaries.
- Separate identity from role assignment.
- AI agents receive no implicit authority from their sponsoring human.
- High-impact actions require explicit authority and auditable attribution.
- Secrets and sensitive prompt content must not be exposed through public source repositories.

## 2. Roles and capabilities

| Capability | Product Owner | Architect | Lead Developer | Freelancer | AI Agent | Auditor | Automation |
|---|---:|---:|---:|---:|---:|---:|---:|
| Create/edit project requirements | Yes | Propose | Propose | No | No | Read | Validate |
| Approve requirement baseline | Yes | Recommend | No | No | No | Read | Record |
| Create/assign Work Blocks | Yes | Yes | Yes | No | No | Read | Sync |
| Execute assigned work | Optional | Optional | Yes | Yes | Scoped | No | No |
| Register prompts/activity | Yes | Yes | Yes | Own entries | Own events via sponsor | Read | Ingest |
| Submit PR | Yes | Yes | Yes | Scoped | Via authorized workflow | No | No |
| Review code/findings | Yes | Yes | Yes | If authorized | Only if explicitly authorized | Read | Ingest |
| Approve Acceptance | Yes or delegate | Only if delegated | Only if delegated | No | No | No | Never |
| Read audit ledger | Yes | Yes | Project scope | Own/authorized scope | Minimum required | Assigned scope | Service scope |

The table is a baseline. Project-specific role grants must be explicit and time-bounded where practical.

## 3. GitHub implementation

- Core repo: maintainers limited to product/architecture custodians.
- Project Ledger: private repository, separate from source repository where confidentiality requires it.
- Freelancer: source repo access and only the Project Ledger material needed for assigned work.
- AI agent: operates through the freelancer's explicitly authorized environment; do not share personal tokens.
- Actions: use minimal GITHUB_TOKEN permissions, pin third-party actions to full commit SHAs where feasible, protect environments and secrets.
- Rulesets: protect default branch, require PR/review for normative files, restrict force-push/deletion and bypass.
- Branch protection does not prevent an owner/admin from changing settings; administrative actions remain a residual risk.

## 4. Data classification

Suggested classes:
- Public: public project description and public protocol.
- Internal: routine work metadata.
- Confidential: prompts, source-sensitive review content, rates and cost details.
- Restricted: credentials, personal data requiring special handling, contractual or legally protected information.

Credentials MUST NOT be stored in Git. Avoid storing unnecessary personal data. Define retention and deletion policy before collecting sensitive data.

## 5. Attribution

GitHub login, commit author string and AI model label are metadata, not cryptographic proof of who performed an action. High-assurance attribution may later require verified signatures, authenticated agent identity and signed event attestations.

## 6. Threats and mitigations

| Threat | Mitigation |
|---|---|
| Unauthorized ledger edit | Protected branches, review, restricted bypass |
| Duplicate webhook delivery | Idempotency keys and deduplication |
| Forged attribution | Explicit actor records, verified identity, signatures where needed |
| Prompt/data leakage | Private ledger, least privilege, data classification |
| Malicious repository content | Treat all input as untrusted; safe parsers and no shell interpolation |
| Expiring CI evidence | Persist metadata/digests and critical reports |
| Admin rewriting history | External signed checkpoints in a later phase |
| Excessive token permissions | GitHub App and minimal repository permissions |

## 7. Open policy decisions

Product Owner must approve: project role delegation, data retention, time approval, rate visibility, prompt confidentiality, audit access and whether signed checkpoints are required.
