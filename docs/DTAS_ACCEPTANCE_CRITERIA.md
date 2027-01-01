# DTAS Phase 0 Acceptance Criteria

Phase 0 is accepted only when all mandatory criteria are satisfied.

## A. Architecture
- [ ] DTAS is independent of CLM and other individual projects.
- [ ] GitHub-native architecture and repository boundaries are documented.
- [ ] Storage, automation, integration and retention limitations are documented.
- [ ] No VPS or external database is required for the initial stage.

## B. Data model
- [ ] Project, Actor, Work Block, Prompt, Activity, Commit, PR, CI Evidence, Review Finding and Acceptance entities are defined.
- [ ] Stable identifiers and cross-entity relationships are defined.
- [ ] Event envelope and schema versioning are specified.
- [ ] Human, AI, automation and machine runtime attribution are distinct.

## C. Accounting protocol
- [ ] Authorization and requirement baselines are defined.
- [ ] Prompt and output recording rules are defined.
- [ ] Commit/PR traceability rules are defined.
- [ ] Time basis, approval, correction and dispute rules are defined.
- [ ] CI evidence is tied to exact commit SHA and attempt.
- [ ] Review finding resolution and verification are distinct.
- [ ] Acceptance is an explicit decision and records exact accepted version/SHA.

## D. Security
- [ ] Roles and capabilities are documented.
- [ ] Project isolation and data classification are documented.
- [ ] Automation follows least privilege.
- [ ] Threats, administrative residual risks and evidence integrity limits are documented.

## E. Delivery plan
- [ ] Implementation phases are ordered and independently acceptable.
- [ ] Every phase has deliverables and exit criteria.
- [ ] End-to-end pilot is defined.
- [ ] No implementation begins before protocol approval.

## F. Approval record
- [ ] Product Owner has reviewed the documents.
- [ ] Open policy decisions are resolved or explicitly deferred.
- [ ] Normative protocol version is approved.
- [ ] Approval event is recorded.

A checked box is not evidence by itself. Each criterion must be supported by a document section, test, configuration or explicit approval record as appropriate.
