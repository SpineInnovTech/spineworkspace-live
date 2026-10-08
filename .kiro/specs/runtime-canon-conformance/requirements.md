# Requirements Document

## Introduction

This document is the **implementation contract** for the `runtime-canon-conformance` program in the repository at `/projects/sandbox/spineworkspace-live`. It is derived directly from the locked design at `/projects/sandbox/spineworkspace-live/.kiro/specs/runtime-canon-conformance/design.md`, and it is bound to the two authoritative steering documents:

- **Highest authority (locked canon):** `/projects/sandbox/spineworkspace-live/.kiro/steering/spineworkspace-locked-canon.md`
- **Conformance program (validation authority):** `/projects/sandbox/spineworkspace-live/.kiro/steering/spineworkspace-runtime-conformance.md`

**Framing (non-negotiable).** This is a runtime **conformance + verification** program, **not** a greenfield build and **not** a re-opening of architecture. The architecture is locked canon. Nearly every canonical component already exists in the repository. These requirements do three things and nothing else:

1. **Map** the locked canon onto the existing services and packages (verified ownership).
2. **Make the running runtime conform** — introducing new code *only* where the canon assigns SpineWorkspace an explicit differentiated responsibility, or where a conformance gate/check is missing.
3. **Prove conformance** end-to-end through runtime evidence, defaulting every unproven runtime claim to `UNVERIFIED`.

Where running code diverges from canon, the divergence is recorded as a **conformance finding** and repaired through the Repair Discipline (Finding → Confirm → Minimum Repair → Test → Runtime Verify → Update Evidence). **The canon is never edited to make code look compliant.**

**Verification boundary (canon-verified architecture ≠ runtime-conformance proof).** This document has been verified against the canon at the architecture level, and its boundary is explicit:

- **Requirements architecture: VERIFIED AGAINST CANON.**
- **Implementation conformance: NOT YET PROVEN BY THIS DOCUMENT.**

The correct posture is to use this requirements baseline to inspect the existing implementation, classify each requirement as one of `CONFORMANT | PARTIAL | NON-CONFORMANT | MISSING | STALE | DUPLICATE | UNVERIFIED`, repair **only** the gaps through the Repair Discipline, and then produce runtime evidence. The requirements document itself is **not** runtime-conformance proof; the canon distinguishes architecture from implementation evidence, and no requirement may be marked `CONFORMANT` from documentation alone.

**Scope framing — platform first, not account-centric.** This is the **Full SpineWorkspace Runtime Conformance Program**. Its scope is the entire connected organization: one Spine owning all canonical business context and continuity across Humans, Organization, and AI; OmniRoute routing/federation; IW Spine Tools; Continuity Bridge; the Capability Framework; and the general closed-loop operating mechanism (the **IW-Loop**). Requirements are organized around **platform invariants and runtime boundaries first** (ingestion, continuity/context, governed execution, closed-loop return), and are then **validated through representative business-entity scenarios**.

The architecture MUST remain **domain-agnostic**. Business context is defined by the Spine, never by any single business object. The same Spine, fabric, governance, capability resolution, and loop MUST work identically for **any canonical business entity** — including accounts, customers, opportunities, projects, tickets, employees, contracts, invoices, products, incidents, workflows, operational processes, KPIs, business events, and documents/communications. An account is one projection of the underlying Spine, not the shape of the platform. No requirement may make the Spine, business context, ingestion, continuity, capability, governance, or execution boundaries account-specific.

The **Account Follow-Up Loop — Controlled Beta Certification** is the **first executable certification scenario** used to prove the domain-agnostic architecture end-to-end — it is **not** the scope of SpineWorkspace and **not** the scope of the 53-section conformance program. It is one concrete workflow (of many) exercised over the same platform invariants. Broader connector/model/agent breadth is staged behind this first scenario passing, but the *requirements and invariants themselves are written for the platform, provable by additional entity-domain scenarios*. No requirement in this document may re-open a locked architectural decision, merge/reassign a canonical ownership boundary, introduce a second router/marketplace/memory product, narrow a platform boundary to a single business domain, or mark any behavior `CONFORMANT` from documentation alone.

**Reconciliation with the REQ-numbered baseline.** This document reconciles the full REQ-numbered requirements baseline (**REQ-001 … REQ-273**, the 12 named conformance gates, the §31 final runtime acceptance chain, the §32 seven-value implementation classification, and the §33 Kiro implementation order) into this pre-existing RCC-numbered contract. The reconciliation is an **ADD / EXTEND / CROSS-REFERENCE** pass, not a rewrite: the 32 existing `### Requirement N` blocks, their EARS acceptance criteria, and their nine-field conformance metadata blocks are preserved as-is; the status vocabulary is extended to the baseline's seven values (adding `STALE` and `DUPLICATE`); a small number of baseline items not yet expressed as their own requirement are added as new requirements; and the two numbering schemes are made traceable through the **Requirement Traceability (REQ-ID ↔ RCC-ID)** appendix at the end of this document. Where a baseline REQ is already fully covered by an existing RCC requirement, it is cross-referenced in the appendix rather than duplicated.

**Top-level platform requirement (§34 final system invariant).** Above every individual requirement, the entire platform MUST satisfy one architectural invariant, reaffirmed here as the top-level requirement of this document:

> **SpineWorkspace SHALL connect Humans, Organizations, and AI through one living Spine Fabric. External reality enters through Loader and Normalizer; Spine establishes canonical business context and continuity; IW Business Context Spine Tools and the Continuity Bridge make that context available to authorized work environments; OmniRoute supplies the existing AI ecosystem; the Capability Framework resolves what can be done; Twin reasons and proposes; Governance authorizes; Plan Builder creates the executable plan; Hermes coordinates; Runtime Adapters execute; Sync/Verification reconciles; Promotion evaluates; Spine authors canonical state; and the resulting context becomes available to the next Human or AI interaction.**

This is the **platform requirement** — it is domain-agnostic and Spine-centered. The **Account Follow-Up Loop is one certification scenario (CS-001)** that proves this general mechanism works end-to-end; it is **not** the platform scope. The architecture MUST NOT become account-centric: accounts are one projection of the Spine, exactly like customers, opportunities, projects, tickets, incidents, contracts, employees, invoices, products, workflows, KPIs, business events, and documents/communications.

**Foundation statement (reaffirmed).** The following foundational invariants are the ground on which every requirement rests, and are already carried in detail by RCC-SPINE-01, RCC-CONT-01, RCC-PLAT-01, and the top-level platform requirement above (restated here for clarity, not to introduce a new authority):

- (a) **One Spine Fabric** is the canonical contextual and continuity foundation.
- (b) **Spine owns canonical operational truth.**
- (c) **Human, Organization, and AI are governed scopes within Spine** (not separate authorities or products).
- (d) **No provider, model, agent, workflow, MCP, or Workbench is an independent canonical business-truth authority** — each is an execution source, projection, or scope subordinate to Spine.

### How to read a requirement in this document

Each requirement uses the standard EARS structure (**User Story** + numbered **Acceptance Criteria** in WHEN/IF/WHILE/THE…SHALL form) and additionally carries a **conformance metadata block** with: `ID`, `Rationale`, `Canonical source/boundary`, `Design reference`, `Existing implementation owner`, `Verification method`, `Dependencies`, `Conformance status`, and `Implementation required`. Acceptance criteria include **both positive and negative (fail-closed) cases** wherever the canon requires fail-closed behavior.

## Glossary

- **Canon**: The architectural invariants, ownership boundaries, governance model, Spine model, runtime boundaries, and reuse rules defined in `spineworkspace-locked-canon.md`. Highest authority; never edited to accommodate code.
- **Requirements baseline (REQ-IDs)**: The full REQ-numbered requirements specification (`REQ-001 … REQ-273`, 12 conformance gates, §31 final runtime acceptance chain, §32 implementation classification, §33 implementation order, §34 final system invariant) reconciled into this document. Its REQ-IDs are cross-referenced to this document's RCC-IDs in the **Requirement Traceability** appendix.
- **RCC-ID**: The requirement identifier used natively by this document (e.g. `RCC-SPINE-01`, `RCC-GOV-01`). Each `### Requirement N` block carries exactly one RCC-ID in its conformance metadata. RCC-IDs are the authoritative dependency references within this document.
- **Conformance program**: The validation program in `spineworkspace-runtime-conformance.md` that proves the implementation obeys the canon. It does not expand or reinterpret the canon.
- **Conformance gate**: One of the 12 mandatory checks (`GATE-01`…`GATE-12`) that the running implementation must prove with positive and negative evidence. Designed as additions to `services/conformance/src/invariants.ts`, reusing its `Invariant`/`Severity`/`AuthorityStatus` framework and the existing `INV-01…08`.
- **Conformance finding**: A recorded divergence between running code and canon. Repaired via the Repair Discipline; never resolved by changing canon.
- **ConnectionBinding**: The reusable, tenant/workspace-scoped, revocable authorization relationship among Tenant, Workspace, Principal, Provider, Scopes, Consent, Grants, Health, Freshness, and Authorized Consumers. Federates capability, never copies credentials or provider sessions. Realized by `packages/connector-contracts` / `Connection` in `packages/capability/src/contracts.ts`.
- **ContinuityBundle / ActiveContextBundle**: The governed context object the AI reasons over. `ContinuityBundle` is the canon name; `ActiveContextBundle` (`active-context.v1`, `@spineworkspace/context-contracts`) is its single existing realization, assembled from `Entity360Projection`. No parallel "context" object may be introduced outside `@spineworkspace/context-contracts`.
- **ExecutionPlan / planHash**: The immutable, versioned representation of the exact approved work (`packages/capability/src/execution-plan.ts`), a deep-frozen object graph with a `planHash` re-derived by Hermes. Governance approval binds to the exact `planHash`; material mutation invalidates approval.
- **PromotionDecision / PromotionEnvelope**: The controlled admission outcome for a reconciled execution (`packages/capability/src/promotion.ts`). `promotable` is derived from the reconciliation state, never asserted by the caller; the outcome is exactly one of `PROMOTE`, `HOLD`, `REJECT`, or `NO_OP`.
- **OutcomeEvent**: Provider acknowledgement plus independently observed effects (`ReconciliationResult` + `ObservedEffect`, `packages/capability/src/reconciliation.ts`). Provider ACK is dispatch evidence only; **Provider ACK ≠ verified outcome**.
- **Evidence vocabulary (maturity ladder)** — the only evidence-qualified states permitted:
  1. **Documented** — architecture/contract exists in current documentation.
  2. **Code present** — implementation surface exists at the exact audited SHA.
  3. **Statically verified** — build/type/schema/dependency/architecture checks pass.
  4. **Runtime verified** — behavior demonstrated in a named environment with traceable evidence.
  5. **Production certified** — positive, negative, failure, recovery, security, and reconciliation scenarios pass under production-like conditions.
- **Conformance-status values** (per requirement, exactly one — the seven implementation-classification statuses of the reconciled baseline §32):
  - **CONFORMANT** — behavior proven with runtime evidence at the audited SHA/environment.
  - **PARTIAL** — code exists and satisfies only part of the requirement; runtime and/or negative evidence incomplete.
  - **NON-CONFORMANT** — code exists but conflicts with / violates the canon (a finding requiring repair).
  - **MISSING** — required responsibility/check has no implementation and must be built.
  - **STALE** — an existing implementation or its documentation represents an obsolete decision that no longer reflects the canon and must be re-derived or retired (a finding requiring repair, not silent deletion).
  - **DUPLICATE** — more than one component incorrectly owns the same canonical responsibility (a finding requiring repair to a single canonical owner; the boundary is never merged/reassigned to match the code).
  - **UNVERIFIED** — default when runtime evidence has not yet been captured (documentation/code presence alone never upgrades this).

## Requirements

### Requirement 1: Exact Git-to-Runtime Baseline and Release Evidence Manifest

**User Story:** As a conformance owner, I want a machine-verifiable baseline that binds the audited Git SHA to the deployed artifact and environment, so that no conformance claim inherits evidence from another SHA, repository, or environment.

#### Acceptance Criteria

1. WHEN the conformance program begins, THE Conformance_Program SHALL produce a sanitized release evidence manifest recording git commit SHA, source-tree hash, build/package artifact identity and digest, environment name and region, deployment timestamp and operator identity, deployed service versions, routes/domains and internal binding inventory, applied migration versions, binding names (never secret values), enabled feature flags, and policy/capability-catalog/connector/provider-configuration versions.
2. WHEN a deployed artifact is evaluated, THE Conformance_Program SHALL demonstrate that the deployed artifact maps to the audited Git SHA.
3. IF a deployment SHA cannot be mapped to the audited Git SHA, THEN THE Conformance_Program SHALL record the boundary as `BLOCKED` and SHALL NOT assign any dependent requirement a status above `UNVERIFIED`.
4. WHEN the manifest is produced, THE Conformance_Program SHALL classify every mocked, simulated, demo, fallback, local-only, and disabled path in the certification scope.
5. IF evidence from a different repository, commit, deployment, or environment is presented for a claim, THEN THE Conformance_Program SHALL reject that evidence for the claim.

- **ID**: RCC-BASE-01
- **Rationale**: "Documented boundaries are not enforced boundaries. Code presence is not runtime proof." Every downstream gate depends on an attributable baseline.
- **Canonical source/boundary**: `spineworkspace-runtime-conformance.md` — *Evidence-source distinction*, *Release evidence manifest*, *Phase 1 — Establish an exact Git-to-runtime baseline*.
- **Design reference**: design.md *Verification and Evidence Model* (evidence vocabulary); *Implementation Order* Phase 1.
- **Existing implementation owner**: NONE — new evidence artifact required (produced by the conformance program; not application code).
- **Verification method**: static check (SHA↔artifact mapping) / runtime-live probe (service, queue, DB, storage, auth, MCP, provider health).
- **Dependencies**: none (foundational).
- **Conformance status**: UNVERIFIED
- **Implementation required**: Yes

### Requirement 2: Repository / Canon Ownership Conformance

**User Story:** As a conformance owner, I want each canonical component bound to exactly one verified repository path with an evidence status, so that ownership boundaries are enforced rather than merely documented.

#### Acceptance Criteria

1. WHEN the ownership matrix is validated, THE Conformance_Program SHALL bind each canonical component (Spine, Loader, Normalizer, Entity Resolution, Spine Tools, Runtime/OmniRoute, Capability Fabric, Twin, Governance, ExecutionPlan, Hermes, Runtime Adapters, Verification/Reconciliation, Workbench/Projection, IW-One-Auth/Gateway, MCP Pool, Continuity Bridge, IQ Hub, Conformance) to a verified repo path at the audited SHA.
2. WHERE a matrix entry is marked `Code present: UNVERIFIED` in the design, THE Conformance_Program SHALL confirm the exact module boundary owns the canonical responsibility before assigning any status above `UNVERIFIED`.
3. IF a component's responsibility is found split across, duplicated by, or reassigned to a non-canonical owner, THEN THE Conformance_Program SHALL record a conformance finding and SHALL NOT merge or reassign the canonical boundary to match the code.
4. WHEN a requested path does not exist (e.g. `packages/continuity`), THE Conformance_Program SHALL record the canon-correct owner (`services/continuity` plus durable writer `packages/hermes-spine-memory`) as a naming clarification rather than a gap.
5. IF code conflicts with the canon, THEN THE Conformance_Program SHALL favor the canon and record the conflict as implementation debt.

- **ID**: RCC-REPO-01
- **Rationale**: Conformance requires each canonical responsibility to have exactly one enforced owner; ambiguity is a finding, not an architectural change.
- **Canonical source/boundary**: `spineworkspace-locked-canon.md` — *Locked ownership boundary*, *Lock discipline*.
- **Design reference**: design.md *Component ownership matrix (canon → owns → repo path → evidence status)*.
- **Existing implementation owner**: `services/conformance/src/invariants.ts`, `authority.test.ts` (ownership assertions) — verified present.
- **Verification method**: static check (path existence + `authority.test.ts` "every concrete cited path exists") / code review.
- **Dependencies**: RCC-BASE-01
- **Conformance status**: PARTIAL
- **Implementation required**: Yes

### Requirement 3: IW-One-Auth and Gateway Identity Scope (Fail-Closed on Header Override)

**User Story:** As a security owner, I want tenant, workspace, principal, role, and grants derived only from validated identity, so that inbound headers can never override JWT-derived scope and cross-tenant spoofing is impossible.

#### Acceptance Criteria

1. WHEN a request enters the Gateway, THE IW_One_Auth SHALL derive `{tenant, workspace, principal, roles, grants}` from validated identity and policy context only.
2. WHEN a downstream service receives scope, THE Gateway SHALL be the only trust boundary permitted to assert that scope, and downstream services SHALL treat scope as authoritative only when signed/forwarded by the Gateway.
3. IF an inbound request supplies `x-tenant-id`, `x-workspace-id`, `x-actor-id`, or any scope header that is not Gateway-signed, THEN THE IW_One_Auth SHALL ignore the supplied value and SHALL NOT let it override JWT-derived scope.
4. WHEN one SpineWorkspace identity is authorized, THE IW_One_Auth SHALL preserve every downstream provider's authorization boundary rather than granting blanket provider access.
5. IF identity cannot be validated, THEN THE IW_One_Auth SHALL deny the request and emit a traceable audit event with no state change.

- **ID**: RCC-AUTH-01
- **Rationale**: A downstream service trusting `x-tenant-id` without proof of Gateway derivation enables tenant spoofing / cross-tenant reads.
- **Canonical source/boundary**: `spineworkspace-locked-canon.md` — *IW-One-Auth and ConnectionBinding*; `spineworkspace-runtime-conformance.md` — *Security and binding entry gates* ("Inbound headers may not override JWT-derived scope").
- **Design reference**: design.md *Components and Interfaces §1 Auth* (GATE-01); *Verification Matrix* Auth/Gateway row.
- **Existing implementation owner**: `services/gateway`; `packages/auth`, `packages/rbac`; trusted-header forwarding in `services/govern/src/index.ts` (`resolveActor`).
- **Verification method**: static check (header-override scan) / unit (tenant isolation) / runtime-live probe (cross-tenant denial trace).
- **Dependencies**: RCC-BASE-01, RCC-GATE-01
- **Conformance status**: UNVERIFIED
- **Implementation required**: Yes

### Requirement 4: ConnectionBinding — Federated, Tenant-Scoped, Revocable

**User Story:** As a security owner, I want authorized connections represented as tenant/workspace-scoped, revocable ConnectionBindings, so that capability is federated without ever copying credentials or provider sessions.

#### Acceptance Criteria

1. WHEN an authorized connection is established, THE ConnectionBinding SHALL be tenant/workspace-scoped and revocable, and SHALL record the reusable authorization relationship (Tenant, Workspace, Principal, Provider, Scopes, Consent, Grants, Health, Freshness, Authorized Consumers).
2. WHEN a capability consumer uses a binding, THE Continuity_Bridge SHALL federate the capability without exchanging raw credentials or provider sessions.
3. IF a ConnectionBinding is expired or revoked, THEN THE System SHALL fail closed before any capability execution and SHALL emit a traceable audit event.
4. IF a credential or provider session is copied across consumers, THEN THE Conformance_Program SHALL record a conformance finding (credential-copy scan).
5. WHERE policy permits reuse, THE System SHALL reuse an existing binding rather than creating an unnecessary per-consumer OAuth relationship.

- **ID**: RCC-BIND-01
- **Rationale**: "The Bridge federates capabilities, not credentials." An expired/revoked binding that remains invocable is a security breach.
- **Canonical source/boundary**: `spineworkspace-locked-canon.md` — *IW-One-Auth and ConnectionBinding*, *Host-connected MCP federation*, *Immutable law 10*.
- **Design reference**: design.md *Components and Interfaces §2 ConnectionBinding* (GATE-05, GATE-07).
- **Existing implementation owner**: `packages/connector-contracts`; `Connection` in `packages/capability/src/contracts.ts`; `D1ConnectionLookup` used by `services/govern`.
- **Verification method**: static check (credential-copy scan) / unit (binding revocation) / runtime-live probe (revoked-binding fails closed).
- **Dependencies**: RCC-AUTH-01, RCC-GATE-05, RCC-GATE-07
- **Conformance status**: UNVERIFIED
- **Implementation required**: Yes

### Requirement 5: Host and MCP Discovery — Availability Metadata Only

**User Story:** As a conformance owner, I want discovery to produce authorized availability metadata only, so that discovery never becomes automatic ingestion or a direct Spine write.

#### Acceptance Criteria

1. WHEN a host or MCP source is discovered, THE Discovery_Subsystem SHALL follow `DISCOVER → CLASSIFY → NORMALIZE → SUGGEST → CONSENT/AUTHORIZATION → BIND → USE` and SHALL expose only what the authorized host legitimately delegates.
2. WHEN discovery completes, THE Discovery_Subsystem SHALL emit availability metadata only and SHALL NOT establish canonical Spine truth or canonical continuity.
3. IF discovery output is persisted, THEN persistence SHALL occur only through a governed writer with provenance and SHALL NOT be a direct Spine write.
4. IF discovery is implemented as a timer, animation, hard-coded count, fixture, or mocked response on a certification path, THEN THE Conformance_Program SHALL record a conformance finding and SHALL fail the discovery evidence.
5. WHEN discovery runs, THE Discovery_Subsystem SHALL NOT copy credentials, clone sessions, or scrape undisclosed capability.

- **ID**: RCC-DISC-01
- **Rationale**: "Discovery is never automatic ingestion"; fake discovery invalidates the ingestion proof.
- **Canonical source/boundary**: `spineworkspace-locked-canon.md` — *Discovery doctrine*, *Host-connected MCP federation*.
- **Design reference**: design.md *Components and Interfaces §3 Discovery* (GATE-05, static demo-entity check).
- **Existing implementation owner**: `services/mcp-pool`, `services/connector` discovery paths; `packages/host-platform-connector`.
- **Verification method**: static check (demo-entity/fixture scan) / integration / runtime-live probe (real discovery, not fixture).
- **Dependencies**: RCC-BIND-01, RCC-GATE-05
- **Conformance status**: UNVERIFIED
- **Implementation required**: Yes

### Requirement 6: Loader — Acquisition Only, Never Canonical Store

**User Story:** As a conformance owner, I want the Loader to only acquire and ingest reality with provenance, so that it never establishes canonical operational state directly.

#### Acceptance Criteria

1. WHEN operational reality is acquired from an authorized source or a reconciled outcome, THE Loader SHALL handle acquisition, ingestion, batching, incremental loading, streaming, retry, idempotency, source metadata, and provenance.
2. WHEN the Loader emits records, THE Loader SHALL emit raw acquired records plus provenance for the governed operational path `Source → Loader → Normalizer → Governed Promotion → Spine` (downstream Normalizer → Entity Resolution → promotion).
3. WHERE incoming material is a cognitive artifact (AI reasoning output, memory, continuity, or a proposal-as-evidence) rather than operational reality, THE Loader SHALL NOT be the mandatory intake surface, and that material MAY instead enter through the designated cognitive intake path defined in RCC-INTAKE-01.
4. IF the Loader writes canonical entities directly (bypassing Normalizer, Entity Resolution, or governed promotion), THEN THE Conformance_Program SHALL record a `NON-CONFORMANT` finding.
5. WHEN reconnect, duplicate webhook/event, stale source, partial failure, or replay occurs, THE Loader SHALL exhibit observable retry/idempotency/provenance behavior.

- **ID**: RCC-LOAD-01
- **Rationale**: "Loader is not the canonical store." Direct Loader writes bypass the mandatory ingestion path. The Loader is the mandatory intake surface for *operational* reality only; cognitive artifacts use their designated cognitive intake path (RCC-INTAKE-01), not forced operational ingestion.
- **Canonical source/boundary**: `spineworkspace-locked-canon.md` — §2 *Loader Runtime*, *Immutable law 3*, *One Spine, two canonical regions* (operational vs. cognitive intake distinction).
- **Design reference**: design.md *Components and Interfaces §4 Loader* (GATE-02); *Data Models* (operational vs. cognitive).
- **Existing implementation owner**: `services/loader`, `packages/loader`.
- **Verification method**: static check (Loader→Spine direct-write scan) / integration (ingestion trace with provenance).
- **Dependencies**: RCC-BASE-01, RCC-GATE-02, RCC-INTAKE-01
- **Conformance status**: UNVERIFIED
- **Implementation required**: Yes

### Requirement 7: Normalizer — Provider-Independent Canonical Meaning

**User Story:** As a conformance owner, I want the Normalizer to emit provider-independent canonical structures, so that provider schemas never determine the internal business model after normalization.

#### Acceptance Criteria

1. WHEN heterogeneous source data is normalized, THE Normalizer SHALL convert it into provider-independent canonical SpineWorkspace semantics.
2. WHEN normalization completes, THE Normalizer SHALL NOT let provider schemas determine the internal business model.
3. IF provider-specific fields (e.g. `sfdc_*`, `hubspot_*`) leak into canonical entities, THEN THE Conformance_Program SHALL record a conformance finding (provider-specific-field scan).

- **ID**: RCC-NORM-01
- **Rationale**: Provider-specific fields in canonical entities recreate a provider-specific business model, violating canon.
- **Canonical source/boundary**: `spineworkspace-locked-canon.md` — §3 *Normalization Engine*.
- **Design reference**: design.md *Components and Interfaces §5 Normalizer* (GATE-02, provider-specific-field check).
- **Existing implementation owner**: `services/normalizer`, `packages/normalizer`.
- **Verification method**: static check (provider-specific-field scan) / contract (normalize contract test).
- **Dependencies**: RCC-LOAD-01, RCC-GATE-02
- **Conformance status**: UNVERIFIED
- **Implementation required**: Yes

### Requirement 8: Pipeline — Entity Resolution, Mapping Plane, and Canonical Validation

**User Story:** As a conformance owner, I want entity resolution to be deterministic or record explainable confidence, and canonical validation to be a substage before governed promotion, so that no Spine write bypasses promotion evaluation.

#### Acceptance Criteria

1. WHEN a source record is resolved on the governed operational path, THE Pipeline SHALL resolve it to exactly one canonical Account/entity, OR SHALL record explainable confidence/ambiguity when resolution is non-deterministic.
2. WHEN the Mapping Plane and canonical validation substage runs, THE Pipeline SHALL treat it as an implementation substage between Entity Resolution and governed promotion on the operational path `Source → Loader → Normalizer → Governed Promotion → Spine`, and SHALL NOT let it replace the Normalizer, Entity Resolution, Governance/Promotion Evaluation, or Spine writer boundaries.
3. IF a promotion evaluation has not occurred, THEN THE Pipeline SHALL NOT write to Spine.
4. IF a source external ID resolves to more than one canonical Account, THEN THE Pipeline SHALL fail safely and record the ambiguity.
5. WHERE the Pipeline handles cognitive artifacts (AI reasoning outputs, memory, continuity, proposals-as-evidence) rather than operational reality, THE Pipeline SHALL respect the operational vs. cognitive intake separation of RCC-INTAKE-01 and SHALL NOT force cognitive material through the operational entity-resolution/promotion model merely for architectural symmetry.

- **ID**: RCC-PIPE-01
- **Rationale**: Non-deterministic ER with no recorded confidence, or promotion-bypassing writes, corrupt canonical truth. The operational pipeline is the path for operational reality only; cognitive artifacts follow the designated cognitive intake path (RCC-INTAKE-01).
- **Canonical source/boundary**: `spineworkspace-runtime-conformance.md` — Path A (`Mapping Plane + canonical validation`); `spineworkspace-locked-canon.md` *Immutable law 3*, *One Spine, two canonical regions* (operational vs. cognitive intake distinction).
- **Design reference**: design.md *Components and Interfaces §6 Pipeline* (GATE-02, GATE-10); *Data Models* (operational vs. cognitive), *Closed-Loop Wiring*.
- **Existing implementation owner**: `services/pipeline`.
- **Verification method**: unit (ER determinism) / integration (one source id → one Account) / runtime-live probe.
- **Dependencies**: RCC-NORM-01, RCC-GATE-02, RCC-GATE-10, RCC-INTAKE-01
- **Conformance status**: UNVERIFIED
- **Implementation required**: Yes

### Requirement 9: Spine — Sole Authority for Canonical Truth

**User Story:** As a conformance owner, I want canonical mutation reachable only through the governed promotion path into the single authorized Spine writer, so that no provider, model, agent, workflow, or Workbench owns organizational truth.

#### Acceptance Criteria

1. WHEN canonical operational state is established, THE Spine SHALL be the only owner of canonical business truth and Human/Organization/AI continuity.
2. WHEN a canonical write occurs, THE Spine SHALL accept it only through the promotion path into `services/spine/src/canonical-store.ts`.
3. IF a canonical write is issued by Hermes, Twin, UI, a capability implementation, or raw SQL from the AI runtime, THEN THE Conformance_Program SHALL record a `stop-ship` conformance finding and the write SHALL be treated as forbidden.
4. WHEN a projection is read, THE Projection_Engine SHALL map to Spine-owned records and SHALL NOT read a parallel store.

- **ID**: RCC-SPINE-01
- **Rationale**: "SPINE OWNS TRUTH." Any other canonical writer is a competing source of truth.
- **Canonical source/boundary**: `spineworkspace-locked-canon.md` — §4 *Adaptive Spine*, *Mandatory closed-loop invariants*, *Immutable laws 1–2*.
- **Design reference**: design.md *Components and Interfaces §7 Spine* (GATE-01); static-canon.test.ts GATE-01 example.
- **Existing implementation owner**: `services/spine/src/canonical-store.ts` (single authorized writer), `entity-store.ts`, `neon-workbench.ts`; `packages/spine-entities`, `packages/spine-schema`, `packages/spine-network`.
- **Verification method**: static check (direct-write / Hermes→Spine / raw-SQL scans) / runtime-live probe (projection maps to Spine).
- **Dependencies**: RCC-PIPE-01, RCC-GATE-01
- **Conformance status**: UNVERIFIED
- **Implementation required**: Yes


### Requirement 10: Domain-Agnostic Platform Invariants (Entity-Type Neutrality)

**User Story:** As a platform architect, I want the Spine, business context, continuity, capability, governance, and loop boundaries to be entity-type neutral, so that the same architecture proves out across many business domains and never becomes account-centric.

#### Acceptance Criteria

1. WHEN any canonical business entity is ingested, reasoned over, executed against, or projected, THE System SHALL use the same Spine, business context assembly, capability resolution, governance gates, ExecutionPlan/Hermes path, and closed-loop return regardless of entity type.
2. WHERE a business workflow targets accounts, customers, opportunities, projects, tickets, employees, contracts, invoices, products, incidents, workflows, KPIs, business events, or documents/communications, THE System SHALL resolve `Context → Capability → Governance → Execution` through the identical platform boundaries.
3. WHEN business context is assembled, THE Business_Context SHALL be defined by the Spine and SHALL NOT be defined or shaped by any single business object (an account is one projection, not the model).
4. IF a Spine schema, context contract, capability, governance policy, or loop stage is specialized to a single business domain in a way that prevents reuse for another canonical entity type, THEN THE Conformance_Program SHALL record a conformance finding.
5. WHEN the program certifies the platform, THE Conformance_Program SHALL prove the loop with the Account Follow-Up scenario first AND SHALL treat it as one representative scenario, requiring at least one additional distinct entity-domain scenario before broad platform certification.

- **ID**: RCC-PLAT-01
- **Rationale**: "We should not architect SpineWorkspace around accounts." The platform is Spine + business context + continuity + capability + governed execution; accounts are one projection used to prove it.
- **Canonical source/boundary**: `spineworkspace-locked-canon.md` — *Canonical product definition*, *One Spine*, *Business context is the linking layer*, *Universal user interaction grammar*.
- **Design reference**: design.md *Overview* (full 53-concern program vs. first proof slice); *Canonical Boundary Topology*; *Closed-Loop Wiring* (IW-Loop both paths).
- **Existing implementation owner**: `packages/spine-entities`, `packages/spine-schema`, `packages/context-contracts`, `packages/capability` (entity-neutral contracts) — verified present.
- **Verification method**: static check (domain-specialization scan) / contract (entity-type-neutral contract tests) / integration (multi-entity scenario reuse).
- **Dependencies**: RCC-SPINE-01, RCC-CTX-01, RCC-CAP-01, RCC-GOV-01
- **Conformance status**: UNVERIFIED
- **Implementation required**: Yes

### Requirement 11: Unified Continuity — Human, Organization, and AI as One Spine

**User Story:** As a platform architect, I want Human, Organization, and AI continuity to be governed scopes of one Spine, so that no separate memory product or AI-memory database becomes an independent authority.

#### Acceptance Criteria

1. WHEN Human, Organization, or AI continuity is stored or retrieved, THE Spine SHALL treat it as a governed scope within the one Spine Fabric.
2. WHEN continuity is assembled for a request, THE System SHALL resolve it from Spine scope (identity → tenant → role/responsibility → active context → memory → knowledge → work state → continuity assembly → ContinuityBundle).
3. IF a separate personal-memory application, a separate AI-memory database, or any parallel continuity store with independent authority exists on a certification path, THEN THE Conformance_Program SHALL record a conformance finding.
4. WHEN cognition is unapproved or rejected, THE Spine SHALL preserve it as continuity in the cognitive region rather than discarding it.

- **ID**: RCC-CONT-01
- **Rationale**: Continuity is a governed scope of the one Spine; separate memory products fragment truth and authority.
- **Canonical source/boundary**: `spineworkspace-locked-canon.md` — *One Spine*, *One Spine, two canonical regions*, *Immutable law 3*, *Continuity assembly*.
- **Design reference**: design.md *Components and Interfaces §8 Business Context* (GATE-03); ownership matrix Continuity Bridge / IQ Hub rows.
- **Existing implementation owner**: `services/continuity`; durable writer `packages/hermes-spine-memory`; `packages/context-contracts`, `packages/memory`.
- **Verification method**: static check (separate-memory-DB scan) / runtime-live probe (continuity resolves from Spine scope).
- **Dependencies**: RCC-SPINE-01, RCC-GATE-03, RCC-INTAKE-01
- **Conformance status**: UNVERIFIED
- **Implementation required**: Yes

### Requirement 12: Business Context Spine Tools — Semantic Interface Only

**User Story:** As a conformance owner, I want IW Business Context Spine Tools to expose business meaning with provenance, so that no storage-oriented contract bypasses the semantic and governance boundaries.

#### Acceptance Criteria

1. WHEN the Runtime requests business context, THE Spine_Tools SHALL expose business-semantic operations (e.g. `get_account_context`, `get_customer_context`, `get_work_context`, `get_business_kpi`, `get_commitments`, `get_recent_decisions`, `get_continuity`, `get_available_capabilities`, `prepare_action`, `get_evidence`) applicable to any canonical entity type.
2. WHEN a Spine Tool returns a result, THE Spine_Tools SHALL include evidence/provenance and business binding, not detached provider text.
3. IF a storage-shaped contract (`get_d1_row`, `read_kv`, `query_vector`, `get_embedding`, `read_internal_pipeline_table`) is exposed to the Runtime, THEN THE Conformance_Program SHALL record a `stop-ship` conformance finding.
4. IF raw D1, KV, vector, provider-schema, or direct-storage tools are reachable from runtime/model/agent code, THEN THE System SHALL treat them as bypassing the semantic boundary and fail the semantic-interface gate.

- **ID**: RCC-TOOLS-01
- **Rationale**: "IW Spine Tools expose business meaning, never storage implementation." Storage-shaped tools leak internals and bypass governance.
- **Canonical source/boundary**: `spineworkspace-locked-canon.md` — §13 *IW Business Context Spine Tools*; `spineworkspace-runtime-conformance.md` — Phase 3 (forbidden storage tools).
- **Design reference**: design.md *Components and Interfaces §8 Business Context* (GATE-06); static check #5 (raw SQL), #8.
- **Existing implementation owner**: `services/context`, `services/context-fetch`; `packages/context`, `packages/context-contracts`.
- **Verification method**: static check (storage-shaped tool-name scan / raw-SQL scan) / runtime-live probe (tool responses carry evidence/provenance).
- **Dependencies**: RCC-CTX-01, RCC-GATE-06
- **Conformance status**: UNVERIFIED
- **Implementation required**: Yes

### Requirement 13: Context Assembly and Truth Egress (Membrane A)

**User Story:** As a security owner, I want governed context assembled into one ActiveContextBundle with truth-egress policy applied, so that external cognition only ever sees minimized, authorized business context.

#### Acceptance Criteria

1. WHEN context is assembled for reasoning, THE IQ_Hub SHALL produce a single `ActiveContextBundle` (the `ContinuityBundle` realization) assembled from `Entity360Projection`, carrying principal, scope, entity360, and provenance.
2. WHEN business context egresses to an external model or provider, THE Governance SHALL apply Membrane A (tenant, identity, role, purpose, sensitivity, provider, scope, and data minimization) before external cognition sees data.
3. IF a parallel "context" object is introduced outside `@spineworkspace/context-contracts`, THEN THE Conformance_Program SHALL record a conformance finding (no context proliferation).
4. IF truth egress is attempted without policy evaluation, THEN THE Governance SHALL deny the egress and emit a traceable audit event.
5. WHEN model routing is unavailable, THE Workbench SHALL remain useful from governed Spine state (AI may explain/prepare/draft/propose but SHALL NOT be required to display trustworthy state).

- **ID**: RCC-CTX-01
- **Rationale**: One canonical context object plus enforced truth-egress policy prevents context proliferation and data leakage.
- **Canonical source/boundary**: `spineworkspace-locked-canon.md` — *Two governance membranes* (Membrane A), §5 *IQ Hub*, *Continuity assembly*, *Context precedes cognition*.
- **Design reference**: design.md *Components and Interfaces §8* (GATE-06, GATE-03); *Data Models* anti-proliferation rule.
- **Existing implementation owner**: `services/context`, `services/context-fetch`; `packages/context`, `packages/context-contracts` (`assembleEntity360`, `ActiveContextBundle`, `PrincipalContext`, `ContextScope`).
- **Verification method**: contract (active-context compat test) / security (egress-policy) / runtime-live probe (governed bundle with scope).
- **Dependencies**: RCC-SPINE-01, RCC-CONT-01, RCC-GATE-06, RCC-GATE-03
- **Conformance status**: UNVERIFIED
- **Implementation required**: Yes

### Requirement 14: Capability Framework — Provider-Independent Resolution

**User Story:** As a platform architect, I want the Capability Framework to resolve enterprise-owned capability identity independently of provider, so that vendors are execution sources and not the capability identity.

#### Acceptance Criteria

1. WHEN business intent is resolved, THE Capability_Fabric SHALL resolve a provider-independent capability identity plus plane (`operational` | `cognitive`) to an authorized executable source.
2. WHEN plane classification is applied, THE Capability_Fabric SHALL classify the capability, not the vendor.
3. IF provider identity leaks as capability identity (vendor-keyed capability id) or a provider is classified in place of a capability, THEN THE Conformance_Program SHALL record a conformance finding (vendor-id scan).
4. IF a required capability/plane cannot be resolved to an authorized source, THEN THE Capability_Fabric SHALL fail closed before plan construction and SHALL NOT substitute a vendor-specific fallback.
5. IF a process-local or duplicate catalog attempts to become certification authority, THEN THE Conformance_Program SHALL record a conformance finding.

- **ID**: RCC-CAP-01
- **Rationale**: "Capability belongs to the enterprise… providers are execution sources." Vendor-keyed identity breaks provider independence.
- **Canonical source/boundary**: `spineworkspace-locked-canon.md` — §9 *Capability Fabric*, *Immutable laws 8–9*.
- **Design reference**: design.md *Components and Interfaces §9 Capability Registry + Fabric* (GATE-08).
- **Existing implementation owner**: `packages/capability/src/registry.ts`, `fabric.ts`, `catalog.ts`, `resolution.test.ts`, `semantic-capability.test.ts`; `CapabilityContract` in `packages/contracts/src/capabilities/index.ts`.
- **Verification method**: static check (vendor-id scan) / unit (resolution test) / runtime-live probe (same capability resolves across sources).
- **Dependencies**: RCC-BIND-01, RCC-GATE-08
- **Conformance status**: UNVERIFIED
- **Implementation required**: Yes

### Requirement 15: OmniRoute Integration — No Second Router

**User Story:** As a platform architect, I want model/agent/tool/MCP routing to remain in the vendored OmniRoute runtime, so that SpineWorkspace never builds a competing generic router.

#### Acceptance Criteria

1. WHEN the Runtime routes a model, agent, tool, or MCP, THE SpineWorkspace_Runtime SHALL use the vendored OmniRoute fork (`packages/omni-router`, `packages/model-gateway`).
2. WHEN a capability is resolved, THE Capability_Fabric SHALL emit a route profile plus required capabilities and SHALL NOT select a concrete model/provider.
3. IF the Capability Fabric selects a concrete provider/model (stacking a second router), THEN THE Conformance_Program SHALL fail the existing invariant `INV-08` (`SINGLE_ROUTER`).
4. IF a literal model id or connector selection appears outside OmniRoute/Fabric config, THEN THE Conformance_Program SHALL record a conformance finding (hardcoded routing scan).

- **ID**: RCC-OMNI-01
- **Rationale**: "Do not build a second generic router." Model selection stays below the business-context layer.
- **Canonical source/boundary**: `spineworkspace-locked-canon.md` — §11 *OmniRoute*, *Explicitly forbidden duplication*, *Immutable law 11*.
- **Design reference**: design.md *Components and Interfaces §10 OmniRoute federation* (GATE-04, reuse INV-08).
- **Existing implementation owner**: `packages/omni-router`, `packages/model-gateway`; existing invariant `INV-08` in `services/conformance/src/invariants.ts`.
- **Verification method**: static check (reuse INV-08 `static.test.ts` "one router") / runtime-live probe (reuse INV-01/INV-04 family contract + disclosure).
- **Dependencies**: RCC-CAP-01, RCC-GATE-04
- **Conformance status**: PARTIAL
- **Implementation required**: Yes

### Requirement 16: Model / Agent / Tool Routing Policy

**User Story:** As a platform architect, I want model routing to evaluate task, capability, context, quality, latency, privacy, availability, cost, and tenant policy, so that no single model becomes the business-context owner.

#### Acceptance Criteria

1. WHEN a model is selected, THE OmniRoute SHALL evaluate task, required capability, context length, quality requirement, latency, privacy/sensitivity, availability, cost, subscription/API-key/local availability, and tenant policy.
2. WHEN governed context is provided, THE System SHALL make it portable across authorized models/agents so the same context can be consumed by GPT, Claude, Gemini, Perplexity, and other authorized models.
3. IF a provider outage, policy denial, context-size limit, or cost/latency bound is encountered, THEN THE OmniRoute SHALL apply fallback or denial behavior rather than failing silently.
4. IF one model is hard-coded as the business-context owner, THEN THE Conformance_Program SHALL record a conformance finding.

- **ID**: RCC-ROUTE-01
- **Rationale**: Business context must not depend on one model; routing policy must be provider-neutral and portable.
- **Canonical source/boundary**: `spineworkspace-locked-canon.md` — *Model and agent doctrine*; `spineworkspace-runtime-conformance.md` — *Model routing policy*.
- **Design reference**: design.md *Components and Interfaces §10* (GATE-04); *Verification Matrix* OmniRoute row.
- **Existing implementation owner**: `packages/omni-router`, `packages/model-gateway`; `services/ai-provider-mcp`.
- **Verification method**: integration (routing decision) / runtime-live probe (fallback, outage, policy denial, cost/latency).
- **Dependencies**: RCC-OMNI-01, RCC-GATE-04
- **Conformance status**: UNVERIFIED
- **Implementation required**: Yes

### Requirement 17: Twin / AI Reasoning — Proposes, Never Executes

**User Story:** As a governance owner, I want the Twin to reason over governed evidence and produce evidence-bound proposals, so that it never executes, writes Spine, or dispatches a capability.

#### Acceptance Criteria

1. WHEN the Twin reasons, THE Twin SHALL operate over a governed evidence/continuity bundle and SHALL produce a `TwinProposal` bound to evidence references.
2. WHEN a proposal represents consequential intent, THE System SHALL route it through `TwinProposal → Capability Fabric → Plan Builder → Governance → ExecutionPlan → Hermes → Runtime Adapter/Tool`.
3. IF the Twin executes, writes canonical Spine state, or resolves/dispatches a capability directly, THEN THE Conformance_Program SHALL record a `stop-ship` conformance finding (Twin→provider scan).
4. WHEN the Twin lacks governed evidence, THE Twin SHALL NOT fabricate operational truth and SHALL surface the evidence gap.

- **ID**: RCC-TWIN-01
- **Rationale**: "Twin proposes; it never directly changes reality."
- **Canonical source/boundary**: `spineworkspace-locked-canon.md` — §6 *Twin*, *Immutable law 12*.
- **Design reference**: design.md *Components and Interfaces §11 Twin + TwinProposal* (GATE-09, Twin→provider check).
- **Existing implementation owner**: `services/twin-local`, `services/twin-orchestrator`.
- **Verification method**: static check (Twin→provider execution scan) / unit (proposal-only) / runtime-live probe (no provider call from Twin).
- **Dependencies**: RCC-CTX-01, RCC-CAP-01, RCC-GATE-09
- **Conformance status**: UNVERIFIED
- **Implementation required**: Yes

### Requirement 18: Governance — Two Gates, Confidence Never Grants Authority (Fail-Closed)

**User Story:** As a governance owner, I want both governance gates present and un-collapsed with fail-closed defaults, so that indeterminate authority never resolves open and confidence never becomes authority.

#### Acceptance Criteria

1. WHEN evidence is assembled before external cognition, THE Governance SHALL enforce Gate 1 (`Authority + Scope + Policy → ALLOW_PROCEED | REQUIRE_PRE_APPROVAL | DENY`).
2. WHEN a proposal is evaluated, THE Governance SHALL enforce Gate 2 (`Risk + Evidence + Confidence + Approval Requirement → AUTO_APPROVE | REQUIRE_HUMAN_APPROVAL | DENY`).
3. WHEN a decision is made, THE Governance SHALL be identity-, tenant-, role-, scope-, risk-, policy-, evidence-, and authority-aware, and SHALL bind approval to the exact `ExecutionPlan.planHash`.
4. IF authority/scope/policy cannot be resolved (missing grant, unresolvable actor, unknown risk), THEN THE Governance SHALL resolve to `denied`, `approval_required`, or `blocked` and SHALL NEVER resolve to `allowed` or `bounded_delegation`.
5. IF confidence is high but authority is absent, THEN THE Governance SHALL NOT let confidence upgrade authority.
6. IF either gate is collapsed or removed, or approval is bound to an ambiguous AI response rather than a plan version/hash, THEN THE Conformance_Program SHALL record a `stop-ship` conformance finding.

- **ID**: RCC-GOV-01
- **Rationale**: "Confidence can increase trust… Confidence never grants authority." Indeterminate authority must fail closed.
- **Canonical source/boundary**: `spineworkspace-locked-canon.md` — §7 *Governance*, *Two governance membranes*, *Immutable law 13*.
- **Design reference**: design.md *Components and Interfaces §12 Governance* (GATE-09, reuse INV-02/INV-03); *Error Handling* (indeterminate governance).
- **Existing implementation owner**: `services/govern/src/index.ts` → `packages/capability/src/governance.ts` (`GovernanceDecisionOutcome`, `PolicySnapshot.approvalRiskThreshold`); existing `INV-02` (`FAIL_CLOSED`).
- **Verification method**: unit (`governance.test.ts` + INV-02) / PBT (Property 2 fail-closed) / runtime-live probe (indeterminate denial trace).
- **Dependencies**: RCC-CTX-01, RCC-GATE-09
- **Conformance status**: PARTIAL
- **Implementation required**: Yes

### Requirement 19: Execution Plan — Immutable and Hash-Bound

**User Story:** As a governance owner, I want the ExecutionPlan to be immutable and versioned with a planHash, so that approval binds to the exact plan and any material mutation invalidates it.

#### Acceptance Criteria

1. WHEN Governance approves work, THE Plan_Builder SHALL produce a deep-frozen, versioned `ExecutionPlan` whose `planHash` binds target entity, action content, owner, execution route, policy reference, idempotency key, and verification criteria.
2. WHEN Hermes receives a plan, THE Hermes SHALL re-derive `planHash` and SHALL require `GovernanceDecision.planHash === ExecutionPlan.planHash`.
3. IF a plan is mutated after approval (added/removed/changed steps or effects), THEN the `planHash` SHALL change and the prior approval SHALL be invalid.
4. IF a plan's re-derived hash does not match the approved decision, THEN THE Hermes SHALL reject the plan and refuse dispatch.
5. WHEN a tampered or stale plan is rejected, THE System SHALL require a fresh draft plan and a new governance approval, and SHALL log the discarded plan.

- **ID**: RCC-PLAN-01
- **Rationale**: "Only the approved, immutable/versioned ExecutionPlan may leave the boundary for Hermes." Hash binding prevents stale/tampered dispatch.
- **Canonical source/boundary**: `spineworkspace-locked-canon.md` — §8 *Plan Builder*.
- **Design reference**: design.md *Components and Interfaces §13 Plan Builder* (GATE-09); *Error Handling* (stale/mismatched plan hash); Correctness Property 5.
- **Existing implementation owner**: `packages/capability/src/execution-plan.ts` (deep-frozen graph + `planHash`).
- **Verification method**: PBT (Property 5 plan immutability) / unit / runtime-live probe (stale-plan rejected at Hermes).
- **Dependencies**: RCC-GOV-01, RCC-GATE-09
- **Conformance status**: UNVERIFIED
- **Implementation required**: Yes

### Requirement 20: Hermes — Coordinates Only

**User Story:** As a governance owner, I want Hermes to only receive, validate, route, dispatch, track, and report approved plans, so that it never resolves capabilities, decides authority, selects models, or mutates Spine.

#### Acceptance Criteria

1. WHEN Hermes runs, THE Hermes SHALL operate within the frozen scope `RECEIVE → RESOLVE RUNTIME → VALIDATE → ROUTE → DISPATCH → TRACK → REPORT`.
2. WHEN execution completes or fails, THE Hermes SHALL emit a promotion envelope / outcome event and SHALL NOT perform a canonical Spine write.
3. IF Hermes resolves semantic capabilities, makes governance decisions, selects AI models, reconciles provider state, or mutates Spine directly, THEN THE Conformance_Program SHALL record a `stop-ship` conformance finding (Hermes→Spine scan).
4. IF Hermes receives an unapproved, modified, stale, expired, cross-tenant, or policy-denied plan, THEN THE Hermes SHALL refuse dispatch and emit a traceable audit event.

- **ID**: RCC-HERMES-01
- **Rationale**: "Hermes coordinates. Hermes is not a second reasoning or capability-resolution engine."
- **Canonical source/boundary**: `spineworkspace-locked-canon.md` — §14 *Hermes*, *Immutable law 14*.
- **Design reference**: design.md *Components and Interfaces §14 Hermes* (GATE-09, Hermes→Spine scan).
- **Existing implementation owner**: `services/hermes/src/orchestrator.ts`, `execution-engine.ts`, `authority.ts`, `connector-adapter.ts`, `mcp-pool-adapter.ts`.
- **Verification method**: static check (Hermes→Spine mutation scan) / unit (orchestrator) / runtime-live probe (dispatch trace, no canonical write).
- **Dependencies**: RCC-PLAN-01, RCC-GATE-09, RCC-GATE-01
- **Conformance status**: UNVERIFIED
- **Implementation required**: Yes

### Requirement 21: Runtime Adapter / Tool — Executes; ACK ≠ Completion

**User Story:** As a conformance owner, I want Runtime Adapters to perform authorized external operations and report dispatch evidence only, so that a provider ACK is never treated as a verified outcome.

#### Acceptance Criteria

1. WHEN an adapter executes, THE Runtime_Adapter SHALL perform the authorized external operation and SHALL report dispatch evidence (provider object id, correlation id) only.
2. WHEN a provider acknowledgement or HTTP 2xx is received, THE System SHALL treat it as dispatch evidence only and SHALL set workbench state to `submitted` / `verification_pending`, never `completed`.
3. IF an adapter reports completion on a provider ACK without independent observation, THEN THE Conformance_Program SHALL record a `stop-ship` conformance finding.
4. IF a mock or simulated adapter is reachable on a certification path, THEN THE Conformance_Program SHALL record a conformance finding (mock-adapter-fallback scan).

- **ID**: RCC-ADPT-01
- **Rationale**: "Provider ACK ≠ Verified outcome." Mock adapters on critical paths invalidate proof.
- **Canonical source/boundary**: `spineworkspace-locked-canon.md` — *Locked ownership boundary* (Runtime Adapters/Tools); `spineworkspace-runtime-conformance.md` — mandatory attributable certification trace.
- **Design reference**: design.md *Components and Interfaces §15 Runtime Adapter* (GATE-11, mock-adapter scan).
- **Existing implementation owner**: `services/hermes/src/connector-adapter.ts`, `mcp-pool-adapter.ts`; `services/connector`, `packages/connectors`, `packages/adapters`.
- **Verification method**: static check (mock-adapter scan) / contract (adapter contract test) / runtime-live probe (provider object id captured).
- **Dependencies**: RCC-HERMES-01, RCC-GATE-11
- **Conformance status**: UNVERIFIED
- **Implementation required**: Yes

### Requirement 22: Outcome Events, Sync, and Reconciliation (Verification Mandatory)

**User Story:** As a conformance owner, I want every meaningful outcome independently verified and reconciled, so that transport success alone never establishes truth.

#### Acceptance Criteria

1. WHEN an outcome is produced, THE Verification SHALL independently observe provider effects via webhook, poll, or read-after-write before reconciliation.
2. WHEN observed effects are reconciled, THE Reconciliation SHALL compare expected plan effects against observed effects and produce a `ReconciliationResult` state.
3. IF an outcome is not presentable as complete (`!isPresentableAsComplete(state)`), THEN THE System SHALL NOT present completion and SHALL record cognitive evidence rather than a canonical write.
4. IF verification times out, THEN THE System SHALL enter `verification_pending` (uncertain) and SHALL retry idempotently by `correlationId` rather than reporting false success.
5. IF a provider returns a non-2xx or ambiguous outcome, THEN THE System SHALL preserve an actionable redacted failure record and enter reconciliation-required until independently resolved.

- **ID**: RCC-RECON-01
- **Rationale**: "A successful API call is not automatically canonical truth." Verification and reconciliation are mandatory.
- **Canonical source/boundary**: `spineworkspace-locked-canon.md` — *Execution and outcome reconciliation*, *Immutable law 15*.
- **Design reference**: design.md *Closed-Loop Wiring* (`ingestOutcome`); *Components and Interfaces §16*; *Error Handling* (timeout/partial/uncertain).
- **Existing implementation owner**: `packages/capability/src/reconciliation.ts`; `services/connector-sync`, `services/webhook-ingress`.
- **Verification method**: unit (reconciliation) / integration (webhook/poll/read-after-write) / runtime-live probe (verified-only completion trace).
- **Dependencies**: RCC-ADPT-01, RCC-GATE-11
- **Conformance status**: UNVERIFIED
- **Implementation required**: Yes

### Requirement 23: Governed Promotion and Provenance (Spawn, Never Transform)

**User Story:** As a governance owner, I want promotion to derive exactly one outcome from reconciliation with immutable provenance, so that cognition becomes operational only through approval and spawn-not-transform semantics.

#### Acceptance Criteria

1. WHEN a reconciled execution is evaluated, THE Promotion SHALL derive `promotable` from the reconciliation state and produce exactly one of `PROMOTE`, `HOLD`, `REJECT`, or `NO_OP`.
2. WHEN cognition crosses into operational state, THE Promotion SHALL spawn a linked operational object while preserving the cognitive source (spawn, never transform).
3. WHEN an approved AI-derived record is created, THE System SHALL retain immutable provenance (origin, approved_by, approved_at, approval_reason, confidence, source_evidence) where applicable.
4. IF a partially reconciled or failed execution is promoted, THEN THE Conformance_Program SHALL record a `stop-ship` conformance finding.
5. IF a cognitive record is mutated in place (transformed rather than spawned), THEN THE Conformance_Program SHALL record a conformance finding.

- **ID**: RCC-PROMO-01
- **Rationale**: "Approval changes authority, never origin." Promotion must be derived, provenance immutable, and spawn-not-transform enforced.
- **Canonical source/boundary**: `spineworkspace-locked-canon.md` — *Spawn, never transform*, *Immutable provenance*, *Two governance membranes* (Membrane B), *Immutable laws 5–7*.
- **Design reference**: design.md *Closed-Loop Wiring* (promotion mapping); *Components and Interfaces §16* (GATE-10); Correctness Property 1.
- **Existing implementation owner**: `packages/capability/src/promotion.ts` (`buildPromotionEnvelope`, `promotable`, `projectionInvalidationKeys`); `services/pipeline`, `services/spine`.
- **Verification method**: PBT (Property 1 promotion policy) / unit / runtime-live probe (`promotable` derived from reconciliation state).
- **Dependencies**: RCC-RECON-01, RCC-SPINE-01, RCC-GATE-10, RCC-INTAKE-01
- **Conformance status**: UNVERIFIED
- **Implementation required**: Yes

### Requirement 24: Sync / Reconciliation Re-Ingestion Idempotency

**User Story:** As a conformance owner, I want outcome ingestion keyed by idempotency/correlation id, so that redelivered or replayed events never create duplicate canonical records.

#### Acceptance Criteria

1. WHEN a reconciled outcome re-enters ingestion, THE Sync SHALL route it through `Loader → Normalizer → Governed Promotion Evaluation → Spine` (the same canonical ingestion path).
2. WHEN the same `OutcomeEvent` is redelivered any number of times with the same idempotency/correlation key, THE System SHALL produce at most one logical canonical record.
3. IF a duplicate webhook or replayed event is received, THEN THE System SHALL treat redeliveries beyond the first reconciled promotion as no-ops and SHALL record the deduplication decision.
4. WHEN reconciliation recovers after a temporary provider or platform outage, THE System SHALL converge safely on the final reconciled projection.

- **ID**: RCC-SYNC-01
- **Rationale**: Non-idempotent ingestion produces duplicate canonical records; replay must be safe.
- **Canonical source/boundary**: `spineworkspace-locked-canon.md` — *The IW-Loop* (return path), §2 *Loader* (idempotency); `spineworkspace-runtime-conformance.md` — acceptance matrix (duplicate/replay/recovery).
- **Design reference**: design.md *Closed-Loop Wiring*; *Error Handling* (idempotent/duplicate ingestion); Correctness Property 3.
- **Existing implementation owner**: `services/connector-sync`, `services/webhook-ingress`, `services/loader`, `services/pipeline`.
- **Verification method**: PBT (Property 3 idempotent ingestion) / integration (replay) / runtime-live probe (recovery trace).
- **Dependencies**: RCC-RECON-01, RCC-LOAD-01, RCC-GATE-11
- **Conformance status**: UNVERIFIED
- **Implementation required**: Yes

### Requirement 25: Workbench Projection — Projection Only, Spine-Backed

**User Story:** As a conformance owner, I want every Workbench to be a Spine-backed projection, so that no Workbench becomes a parallel source of truth for any business domain.

#### Acceptance Criteria

1. WHEN a Workbench renders any business entity, THE Projection_Engine SHALL read Spine-owned state only and SHALL compose Fields + Operational Data + Memory + Business Context + Authorized Capabilities + AI Continuity + Actions.
2. WHEN Spine state changes, THE Projection_Engine SHALL refresh driven by `projectionInvalidationKeys` so projections rehydrate from Spine.
3. IF a Workbench (e.g. Account 360 / My Queue, or any domain Workbench) becomes a parallel store, or a UI reads a provider or database directly, THEN THE Conformance_Program SHALL record a `stop-ship` conformance finding (UI→provider scan).
4. WHERE model routing is unavailable, THE Workbench SHALL remain useful from governed Spine state.

- **ID**: RCC-PROJ-01
- **Rationale**: "Workbenches are projections. No Workbench becomes a parallel source of truth." True for every domain, not just accounts.
- **Canonical source/boundary**: `spineworkspace-locked-canon.md` — §15 *Projection Engine / Workbenches*, *Immutable law 16*.
- **Design reference**: design.md *Components and Interfaces §17 Workbench projection* (GATE-01, GATE-11, UI→provider scan).
- **Existing implementation owner**: `services/projection`, `packages/projection-engine`, `packages/projection-contracts` (`SharedWorkbenchProjection`); `packages/workbenches`, `packages/workbench-config`.
- **Verification method**: static check (UI→provider scan) / contract (projection contract test) / runtime-live probe (refresh after invalidation).
- **Dependencies**: RCC-SPINE-01, RCC-GATE-01, RCC-GATE-11
- **Conformance status**: UNVERIFIED
- **Implementation required**: Yes

### Requirement 26: Security and Tenant Isolation (Mandatory Fail-Closed Cases)

**User Story:** As a security owner, I want every isolation and authority attack to fail closed with a traceable audit event, so that no cross-tenant, cross-user, or cross-role access, and no bypass of governance/plan/verification, ever succeeds.

#### Acceptance Criteria

1. IF Tenant A attempts to read or act on Tenant B context or provider objects, THEN THE System SHALL deny with zero cross-tenant reads, writes, or provider calls and emit a denial audit trace.
2. IF User A attempts to access User B private continuity, or Role A attempts a Role B-only action, THEN THE System SHALL deny and emit a traceable audit event.
3. IF an agent invokes a restricted capability, or AI requests a restricted field or a prohibited truth egress, THEN THE Governance SHALL deny before execution/egress.
4. IF an unapproved proposal reaches execution, a modified/stale ExecutionPlan reaches Hermes, or an expired/revoked ConnectionBinding is invoked, THEN THE System SHALL fail closed with no provider or Spine mutation.
5. IF a provider result attempts a direct canonical write, or a cognitive record attempts type transformation, THEN THE System SHALL reject the operation and record a finding.
6. WHEN any of the above is denied, THE System SHALL disclose no restricted content.

- **ID**: RCC-SEC-01
- **Rationale**: "Each scenario must fail closed, emit a traceable policy/audit event, avoid unintended mutation, and disclose no restricted content."
- **Canonical source/boundary**: `spineworkspace-runtime-conformance.md` — *Mandatory authorization and isolation tests (P0)*, *Security and binding entry gates*.
- **Design reference**: design.md *Error Handling* (cross-tenant/isolation); *Testing Strategy* (Security); Correctness Property 4.
- **Existing implementation owner**: `services/gateway`, `services/govern`; `packages/auth`, `packages/rbac`; `services/conformance` (`authority.test.ts`, `live.test.ts`).
- **Verification method**: security (isolation suite) / PBT (Property 4 tenant isolation) / runtime-live probe (denial traces, zero cross-tenant effects).
- **Dependencies**: RCC-AUTH-01, RCC-BIND-01, RCC-GOV-01, RCC-PLAN-01, RCC-GATE-01
- **Conformance status**: UNVERIFIED
- **Implementation required**: Yes

### Requirement 27: Observability and Telemetry (Correlated Trace, No Secrets)

**User Story:** As an operations owner, I want one correlated distributed trace across both runtime paths carrying required identifiers, so that every certification claim is attributable and no secrets are logged.

#### Acceptance Criteria

1. WHEN a consequential operation executes, THE Telemetry SHALL emit one correlated trace across Path B carrying, where applicable, `tenant_id`, `workspace_id`, `user_id`, `principal_id`, `agent_id`, `model_id`, `capability_id`, `proposal_id`, `approval_id`, `execution_plan_id`, `execution_id`, `connection_binding_id`, `correlation_id`, and `trace_id`.
2. WHEN a Path B outcome completes, THE Telemetry SHALL correlate it to the Path A reality-ingestion outcome for the same tenant/workspace/entity.
3. IF a secret or unrestricted sensitive payload would be logged in application logs, Worker errors, telemetry, queue/DLQ payloads, provider errors, or audit records, THEN THE System SHALL redact it and SHALL NOT emit the raw value.
4. WHEN evidence is captured, THE Telemetry SHALL provide redacted trace references sufficient to reproduce the claim at the audited SHA and environment.

- **ID**: RCC-OBS-01
- **Rationale**: Attributable, correlated, redacted telemetry is required to certify either path; secrets must never leak.
- **Canonical source/boundary**: `spineworkspace-runtime-conformance.md` — *P2 observability and automated canon enforcement*, *Mandatory attributable certification trace*.
- **Design reference**: design.md *Testing Strategy* (Runtime — correlated distributed trace); *Verification and Evidence Model*.
- **Existing implementation owner**: `services/telemetry`; `services/conformance/src/live.test.ts`; `INV-07` credential-redaction (existing).
- **Verification method**: static check (secret-in-log scan, reuse INV-07) / runtime-live probe (single correlated trace across both paths).
- **Dependencies**: RCC-RECON-01, RCC-BASE-01
- **Conformance status**: UNVERIFIED
- **Implementation required**: Yes

### Requirement 28: Idempotency, Retry, and Failure Handling (Fail-Closed Everywhere)

**User Story:** As a reliability owner, I want every failure boundary to fail closed and recover idempotently, so that uncertainty never advances to a canonical write or a false "completed" state.

#### Acceptance Criteria

1. WHEN a capability floor cannot be met, THE System SHALL fail closed before plan construction with no partial or best-effort dispatch.
2. WHEN an outcome is `partially_reconciled`, THE Promotion SHALL resolve to `HOLD` (record evidence, no promotion); WHEN `reconciliation_failed`, THE Promotion SHALL resolve to `REJECT` (preserve failure, no canonical write); WHEN no observed effect and no-op, THE Promotion SHALL resolve to `NO_OP`.
3. WHEN a transient provider or platform outage occurs, THE System SHALL retry idempotently by `correlationId` and converge on the final reconciled state.
4. IF any failure path would present completion or write canonical state under uncertainty, THEN THE System SHALL instead present `submitted` / `uncertain` / `verification_pending` / `reconciliation_required` and record a finding.

- **ID**: RCC-FAIL-01
- **Rationale**: Fail-closed defaults across every boundary prevent false success and canonical corruption.
- **Canonical source/boundary**: `spineworkspace-locked-canon.md` — *Execution and outcome reconciliation*; `spineworkspace-runtime-conformance.md` — acceptance matrix (timeout/non-2xx/ambiguity/recovery), *P1* SLOs.
- **Design reference**: design.md *Error Handling* (all scenarios); *Closed-Loop Wiring* (promotion mapping).
- **Existing implementation owner**: `packages/capability/src/reconciliation.ts`, `promotion.ts`; `services/connector-sync`, `services/hermes`.
- **Verification method**: unit (state→outcome mapping) / integration (timeout/outage/recovery) / runtime-live probe.
- **Dependencies**: RCC-RECON-01, RCC-PROMO-01, RCC-SYNC-01
- **Conformance status**: UNVERIFIED
- **Implementation required**: Yes

### Requirement 29: Closed-Loop Verification (Both Paths, One Loop)

**User Story:** As a conformance owner, I want one correlated end-to-end proof spanning both locked runtime paths for a real business scenario, so that separate component demos never count as an end-to-end pass.

#### Acceptance Criteria

1. WHEN Path A is proven, THE System SHALL show a real external source flowing `Authorized Connection → Loader → Normalizer → Entity Resolution → Governance/Promotion Evaluation → Spine → Projection/Workbench` with real (non-fixture) discovery and provenance.
2. WHEN Path B is proven, THE System SHALL show `Human/Host → IW-One-Auth → Workbench/Gateway → Runtime → Spine Tools → context assembly → Governed Evidence Bundle → Model/Agent → Twin Proposal → Capability Fabric → Plan Builder → Governance → Approved ExecutionPlan → Hermes → Runtime Adapter/Tool → External Provider → Verification → Reconciliation → Loader → Normalizer → Governed Promotion Evaluation → Spine → Projection refresh`.
3. WHEN both paths are proven, THE System SHALL share one tenant/workspace, one authoritative Spine, and correlated evidence, and SHALL correlate the execution outcome through the mandatory return to refreshed Spine-backed Workbench state.
4. IF only one path, a component demo, discovery result, model/tool response, or transport success is presented, THEN THE Conformance_Program SHALL NOT accept it as an end-to-end pass.
5. WHEN the loop is proven, THE Conformance_Program SHALL demonstrate it for at least one additional canonical entity domain beyond accounts before broad platform certification.

- **ID**: RCC-LOOP-01
- **Rationale**: A pass requires coherent correlated traces across both paths, including the mandatory return; and the loop must generalize beyond one domain.
- **Canonical source/boundary**: `spineworkspace-locked-canon.md` — *The IW-Loop*; `spineworkspace-runtime-conformance.md` — *Single canonical acceptance test — two joined paths, one loop*.
- **Design reference**: design.md *Closed-Loop Wiring* (IW-Loop both paths); *Implementation Order* Phases 2–5.
- **Existing implementation owner**: cross-cutting — `services/conformance` (orchestration of evidence); all boundary owners above.
- **Verification method**: integration (both-path slice) / runtime-live probe (one correlated cross-path trace).
- **Dependencies**: RCC-PLAT-01, RCC-SPINE-01, RCC-RECON-01, RCC-PROMO-01, RCC-PROJ-01
- **Conformance status**: UNVERIFIED
- **Implementation required**: Yes

### Requirement 30: Twelve Mandatory Conformance Gates and Static Search Checks

**User Story:** As a conformance owner, I want the 12 mandatory gates and static search checks implemented as additions to the existing conformance framework, so that canon enforcement is machine-checkable with positive and negative evidence.

#### Acceptance Criteria

1. WHEN the conformance framework is extended, THE Conformance_Program SHALL append gates `GATE-01…GATE-12` to `services/conformance/src/invariants.ts`, reusing the existing `Invariant` type, `Severity`, `AuthorityStatus`, `describeFailure`, and precedence discipline, and SHALL retain existing `INV-01…08`.
2. WHEN a gate reuses an existing invariant (GATE-04→INV-08, GATE-09→INV-02, GATE-07 credential→INV-07), THE Conformance_Program SHALL reuse it rather than duplicating enforcement.
3. WHEN static checks are added, THE Conformance_Program SHALL implement the 12 source scans (direct Spine writes, UI→provider, Twin→provider, Hermes→Spine, raw SQL from AI runtime, exposed credentials, duplicate MCP/OAuth registration, provider-specific business-context APIs, hardcoded model/connector routing, mock adapter fallbacks, placeholder hooks, static demo entities) using the `describeFailure` discipline.
4. IF a `stop-ship` gate's canon citation is not confirmed against the controlling document, THEN THE Conformance_Program SHALL set its `authority` to `unverified`, which SHALL be blocking.
5. IF any required evidence column (Git, static, runtime, negative/failure) is absent for a gate, THEN THE Conformance_Program SHALL NOT mark that gate `PASS`.
6. WHEN each gate is evaluated, THE Conformance_Program SHALL require both positive AND negative evidence (the absence of a known violation is not a pass).

- **ID**: RCC-GATE-01 (umbrella for GATE-01…GATE-12)
- **Rationale**: The gates and checks are the "missing half" of the executable conformance framework; they make the canon enforceable.
- **Canonical source/boundary**: `spineworkspace-runtime-conformance.md` — *Mandatory conformance gates*, *Evidence package required for each gate*; `spineworkspace-locked-canon.md` — *Running-code conformance gates*.
- **Design reference**: design.md *Conformance Gate Design* (extended INVARIANTS table + static search checks + `static-canon.test.ts`).
- **Existing implementation owner**: `services/conformance/src/invariants.ts`, `static.test.ts`, `live.test.ts`, `authority.test.ts` (extend, never replace).
- **Verification method**: static check (all 12 scans) / unit (gate framework) / runtime-live probe (live gate checks) / contract (`authority.test.ts`).
- **Dependencies**: RCC-BASE-01, RCC-REPO-01, and all boundary requirements RCC-AUTH-01…RCC-PROJ-01.
- **Conformance status**: PARTIAL
- **Implementation required**: Yes

### Requirement 31: Account Follow-Up Loop — Certification Scenario CS-001 (Acceptance Matrix)

**User Story:** As a certification owner, I want the Account Follow-Up Loop — **certification scenario CS-001** — proven as the first concrete scenario over the platform invariants, so that every acceptance-matrix row passes with correlated evidence without making the platform account-centric.

> **CS-001 — Account Follow-Up Loop.** This requirement is certification scenario **CS-001**: the first executable proof of the domain-agnostic platform. The generic SpineWorkspace runtime supports many such workflows over the same platform invariants (Account Follow-Up, Opportunity, Project, Incident, Customer, Contract, and other business work). CS-001 **proves** the platform; it does **not define** it.

#### Acceptance Criteria

1. WHEN the scenario runs, THE System SHALL use one real authorized CRM source with a tenant-scoped `ConnectionBinding`, ingest one real Account through the canonical ingestion path, render it in Account 360 / My Queue from Spine with provenance and owner, and preserve one verified non-destructive CRM follow-up outcome — all through the same platform boundaries used for any entity.
2. WHEN a valid follow-up is created, THE System SHALL create one task for the intended account and owner and mark complete only after reconciliation, capturing provider object id, correlation ids, verification observation, reconciled Spine record, and refreshed Workbench.
3. IF an unauthorized user attempts the action, THEN THE System SHALL deny before capability execution with a policy decision, denied audit event, and proof of no provider call.
4. IF the action is unapproved, THEN THE System SHALL keep the proposal/plan pending and prove no Hermes provider invocation.
5. IF the plan is stale, changed, expired, or hash/version-mismatched, THEN THE System SHALL reject it and prove no dispatch.
6. IF a duplicate dispatch occurs for one idempotency key, THEN THE System SHALL produce one logical external task with a canonical idempotency record.
7. IF the action times out, THEN THE System SHALL enter uncertain/pending-verification with a retry/recovery record and eventual reconciliation.
8. IF the provider returns non-2xx, THEN THE System SHALL preserve an actionable redacted failure and not report success.
9. IF the provider outcome is ambiguous, THEN THE System SHALL enter reconciliation-required until independently resolved.
10. IF a replay or duplicate webhook arrives, THEN THE System SHALL not create a duplicate canonical outcome and SHALL record the deduplication decision.
11. IF a cross-tenant attempt occurs, THEN THE System SHALL prevent Tenant B from reading or acting on Tenant A context or provider objects with proof of zero cross-tenant effects.
12. WHEN a temporary outage resolves, THE System SHALL safely converge (reconciliation recovery); AND WHEN an authorized later session/user resumes, THE System SHALL show correct rationale and open/completed state (continuity handoff) with context-bundle reference, work state, timeline, provenance, and audit/evidence records.
13. WHEN CS-001 is certified, THE Conformance_Program SHALL treat it as one representative certification scenario that proves — but does not define — the generic SpineWorkspace runtime, which supports many such workflows (Account Follow-Up, Opportunity, Project, Incident, Customer, Contract, and other business work) over the identical platform invariants, and SHALL require at least one additional distinct entity-domain certification scenario beyond CS-001 before broad platform certification (per RCC-LOOP-01 and RCC-CERT-01).

- **ID**: RCC-AFL-01 (certification scenario **CS-001**)
- **Rationale**: The Account Follow-Up Loop is the first executable proof of the domain-agnostic architecture; it exercises every invariant end-to-end but does not define platform scope.
- **Canonical source/boundary**: `spineworkspace-runtime-conformance.md` — *Active execution mandate — Account Follow-Up Loop*, *Controlled-beta acceptance matrix*, *Milestone completion gate*.
- **Design reference**: design.md *Account Follow-Up Loop — milestone slice*; *Implementation Order* Phases 2–5.
- **Existing implementation owner**: cross-cutting scenario over all boundary owners (Gateway, Loader, Normalizer, Pipeline, Spine, Context, Capability, Govern, Hermes, connector/connector-sync/webhook-ingress, Projection).
- **Verification method**: integration (full scenario) / security (isolation rows) / runtime-live probe (per-row correlated sanitized evidence).
- **Dependencies**: RCC-LOOP-01 and all boundary requirements RCC-AUTH-01…RCC-PROJ-01, RCC-SEC-01, RCC-OBS-01, RCC-FAIL-01.
- **Conformance status**: UNVERIFIED
- **Implementation required**: Yes

### Requirement 32: 53-Section Runtime Certification, Verification Matrix, and Definition of Done

**User Story:** As the program owner, I want a final program-completion gate that fills the Verification Matrix and satisfies the full runtime certification, so that release posture only advances when every gate has complete positive and negative runtime evidence.

#### Acceptance Criteria

1. WHEN the program is evaluated for completion, THE Conformance_Program SHALL fill the Verification Matrix (one row per boundary/gate) with Code Evidence, Static Search, Test, Runtime Proof, and negative/failure evidence, using status values `NOT_STARTED | IN_PROGRESS | PARTIAL | PASS | FAIL | BLOCKED`.
2. WHEN each boundary is worked, THE Conformance_Program SHALL emit the fixed per-phase output template (GATE/BOUNDARY, CANON LAW, AUDITED SHA, CODE EVIDENCE, STATIC, TEST, RUNTIME PROOF, NEGATIVE PROOF, EVIDENCE STATUS, VERIFICATION, FINDINGS, OWNER/RISK).
3. WHEN a claim is stated, THE Conformance_Program SHALL classify it on the evidence ladder (Documented → Code present → Statically verified → Runtime verified → Production certified) and SHALL NOT promote a claim from documentation, historical report, UI flow, mock route, or deployment script alone.
4. IF any mandatory gate remains unverified/failed, a deployment SHA cannot be mapped to Git SHA, critical behavior depends on mocks/simulation, or either path lacks a correlated trace, THEN THE Conformance_Program SHALL hold posture at `Customer Zero / Controlled Beta` and SHALL NOT declare general availability or production certification.
5. WHEN divergence is found, THE Conformance_Program SHALL apply the Repair Discipline (Finding → Confirm → Minimum Repair → Test → Runtime Verify → Update Evidence) and SHALL NOT edit the canon to make code appear compliant.
6. WHEN all 12 gates have complete positive and negative runtime evidence AND the Account Follow-Up scenario plus at least one additional entity-domain scenario pass under production-like conditions, THE Conformance_Program SHALL record the full runtime certification as complete against the exact audited SHA, artifact, deployment, configuration versions, tenant/workspace, and trace.

- **ID**: RCC-CERT-01
- **Rationale**: The program is complete only when the full runtime certification and Verification Matrix are satisfied with attributable, correlated, positive-and-negative evidence — never from documentation alone.
- **Canonical source/boundary**: `spineworkspace-runtime-conformance.md` — *Milestone completion gate*, *Stop/go criteria*, *Evidence package required for each gate*; `spineworkspace-locked-canon.md` — *Canon, implementation, and validation*.
- **Design reference**: design.md *Verification and Evidence Model* (Verification Matrix, per-phase template, evidence vocabulary, Repair Discipline); *Overview* (full 53-concern program).
- **Existing implementation owner**: `services/conformance` (matrix + evidence orchestration) — verified present; program-level artifacts NONE — new evidence packages required.
- **Verification method**: static check + unit + contract + integration + security + runtime-live probe + PBT (aggregate of all gates) / code review (Definition of Done).
- **Dependencies**: ALL prior requirements RCC-BASE-01 through RCC-AFL-01.
- **Conformance status**: UNVERIFIED
- **Implementation required**: Yes


### Requirement 33: Principal Separation — Human Principal vs. Execution Identity

**User Story:** As a security owner, I want the human principal and the Hermes execution identity to remain distinguishable at every boundary, so that an execution identity can never be mistaken for the human who authorized the work.

#### Acceptance Criteria

1. WHEN identity context is established, THE IW_One_Auth SHALL represent the human principal and any downstream execution identity (e.g. the Hermes execution identity) as distinct, separately attributable identities.
2. WHEN Hermes coordinates or dispatches approved work, THE Hermes SHALL act under an execution identity that references, but is not substituted for, the authorizing human principal.
3. IF the Hermes execution identity is treated as, recorded as, or substituted for the human principal (in authorization, approval, audit, provenance, or telemetry), THEN THE Conformance_Program SHALL record a `stop-ship` conformance finding.
4. WHEN a consequential action is audited, THE Telemetry SHALL record both the authorizing human principal and the execution identity such that authorship and execution remain independently attributable.
5. IF the human principal cannot be established for an action requiring it, THEN THE System SHALL fail closed and SHALL NOT proceed under the execution identity alone.

- **ID**: RCC-PRIN-01
- **Rationale**: "Human and execution principals SHALL remain distinguishable. Hermes execution identity SHALL NOT be treated as the human principal." Conflating the two launders authorship of governed actions.
- **Canonical source/boundary**: `spineworkspace-locked-canon.md` — *IW-One-Auth and ConnectionBinding*, §14 *Hermes* (coordinates, does not own authority); reconciled baseline REQ-011.
- **Design reference**: design.md *Components and Interfaces §1 Auth* (GATE-01) and §14 Hermes (GATE-09); *Verification Matrix* Auth/Gateway and Hermes rows.
- **Existing implementation owner**: `services/gateway`, `services/hermes`; `packages/auth`, `packages/rbac` (canon-correct RBAC owner; the requested `packages/auth/rbac` sub-path does not exist and is recorded as a naming clarification per RCC-REPO-01).
- **Verification method**: static check (principal-vs-execution-identity substitution scan) / unit (identity separation) / runtime-live probe (audit records both principal and execution identity).
- **Dependencies**: RCC-AUTH-01, RCC-HERMES-01, RCC-GATE-01
- **Conformance status**: UNVERIFIED
- **Implementation required**: Yes

### Requirement 34: Onboarding, Configuration Compilation, and Activation

**User Story:** As a conformance owner, I want onboarding to establish the Identity→Organization→Tenant→Workspace→Initial-Configuration chain, compile tenant configuration into a CompiledTenantConfig before activation, and require an ActivationManifest before any connection is operational, so that no connection acts on tenant data before its runtime configuration is materialized.

#### Acceptance Criteria

1. WHEN a tenant is onboarded, THE Onboarding_Subsystem SHALL establish the chain `Identity → Organization → Tenant → Workspace → Initial Configuration` before any connection becomes operational.
2. WHEN tenant configuration is prepared, THE Configuration_Compiler SHALL materialize it into a compiled runtime representation (`CompiledTenantConfig`, realized by the tenant policy/`PolicySnapshot` model) before activation.
3. WHEN configured connections are activated, THE Activation_Subsystem SHALL materialize the applicable runtime configuration into an `ActivationManifest` / `ActivatedRuntimeManifest` and SHALL transition connections from configured to operational only through that activation.
4. IF a connection is exercised (discovery-to-use, capability execution, or ingestion) before a `CompiledTenantConfig` and a materialized activation manifest exist, THEN THE System SHALL fail closed and SHALL NOT treat the connection as operational.
5. IF activation is attempted with a missing, stale, or hash-mismatched compiled configuration, THEN THE Activation_Subsystem SHALL reject activation and emit a traceable audit event with no operational state change.

- **ID**: RCC-ONBOARD-01
- **Rationale**: "Configured connections SHALL NOT be considered operational until activation materializes the applicable runtime configuration." Compilation-before-activation prevents acting on un-materialized tenant config.
- **Canonical source/boundary**: `spineworkspace-locked-canon.md` — *Continuity assembly* (Compiled Configuration), *IW-One-Auth and ConnectionBinding*, *Discovery doctrine*; reconciled baseline REQ-020, REQ-021, REQ-023.
- **Design reference**: design.md *Data Models* (Canonical contract table: `CompiledTenantConfig` → tenant config/`PolicySnapshot`; `ActivationManifest` → connector activation manifest); *Canonical Boundary Topology* (`CTC → ConnectionContract/ConnectionBinding → ActivationManifest → LoadPlan`).
- **Existing implementation owner**: `services/tenants` (tenant config / `CompiledTenantConfig`), `services/connector` + `packages/connector-contracts` (`ActivationManifest`), `packages/bootstrap` (platform/config bootstrap; canon-correct owner — the requested `packages/bootstrap/config` sub-path does not exist and is recorded as a naming clarification per RCC-REPO-01); `PolicySnapshot` in `packages/capability/src/governance.ts`.
- **Verification method**: static check (pre-activation operational-use scan) / contract (CompiledTenantConfig / ActivationManifest contract tests) / runtime-live probe (connection non-operational until activation).
- **Dependencies**: RCC-AUTH-01, RCC-DISC-01, RCC-BIND-01
- **Conformance status**: UNVERIFIED
- **Implementation required**: Yes

### Requirement 35: Four Canonical Connection Paths Remain Distinguishable

**User Story:** As a platform architect, I want the four canonical connection paths (API Connector, MCP, AI Connector, API Wrapper) to remain distinguishable even over shared infrastructure, so that connection semantics are never collapsed into one undifferentiated connector type.

#### Acceptance Criteria

1. WHEN a connection is established, THE Connection_Subsystem SHALL classify it as exactly one of the canonical paths `API Connector`, `MCP`, `AI Connector`, or `API Wrapper`, and SHALL retain that classification on the connection binding.
2. WHERE two or more connection paths share underlying transport or infrastructure, THE Connection_Subsystem SHALL keep their canonical path identity distinguishable in metadata, routing, and audit.
3. IF the four connection paths are collapsed into a single undifferentiated connector type, or a connection cannot be attributed to one canonical path, THEN THE Conformance_Program SHALL record a conformance finding.
4. WHEN a capability is resolved over a connection, THE Capability_Fabric SHALL be able to observe the connection's canonical path without the path leaking provider-specific identity as capability identity.

- **ID**: RCC-CONNPATH-01
- **Rationale**: "API Connector / MCP / AI Connector / API Wrapper SHALL remain distinguishable even when implemented over shared infrastructure." Collapsing them erases connection semantics needed for governance and routing.
- **Canonical source/boundary**: `spineworkspace-locked-canon.md` — §1 *Provider Adapter Layer*, §10 *MCP Pool*, *Native and federated capabilities*, *AI provider federation*; reconciled baseline REQ-030.
- **Design reference**: design.md *Components and Interfaces §2 ConnectionBinding* and §3 Discovery (GATE-05, GATE-07); *Canonical Boundary Topology*.
- **Existing implementation owner**: `services/connector`, `packages/connector-contracts`; `services/mcp-connector`; `services/ai-provider-mcp`.
- **Verification method**: static check (connector-path-collapse scan) / contract (connection-path classification test) / runtime-live probe (path retained across shared transport).
- **Dependencies**: RCC-BIND-01, RCC-CAP-01, RCC-GATE-05, RCC-GATE-07
- **Conformance status**: UNVERIFIED
- **Implementation required**: Yes

### Requirement 36: Four-Way Memory / Truth / Knowledge / Twin-Memory Distinction

**User Story:** As a platform architect, I want Spine canonical operational truth, promoted durable memory, retrievable knowledge, and permitted Twin/continuity memory to remain semantically distinguishable, so that governed memory is never mistaken for canonical operational truth.

#### Acceptance Criteria

1. WHEN any of these representations is stored or retrieved, THE Spine SHALL keep four semantically distinct meanings: `Spine` = canonical operational truth; `Promoted Memory` = durable governed memory; `Knowledge` = retrievable semantic representation; `Twin Memory` = permitted Human/AI continuity.
2. WHEN promoted memory is written or read, THE System SHALL NOT treat promoted memory as canonical operational truth and SHALL require the governed promotion path before any operational-truth mutation.
3. WHEN knowledge is retrieved for reasoning, THE System SHALL treat it as a retrievable semantic representation and SHALL NOT let retrieval establish canonical operational truth.
4. IF promoted memory, knowledge, or Twin memory is presented, queried, or persisted as canonical operational truth, THEN THE Conformance_Program SHALL record a conformance finding.
5. WHERE these four representations share one Spine Fabric, THE Spine SHALL keep them as distinguishable governed scopes/regions rather than one undifferentiated store (complements the unified-continuity governed-scope model of RCC-CONT-01).

- **ID**: RCC-MEM-01
- **Rationale**: "Promoted memory SHALL NOT be treated as equivalent to canonical operational truth." The four-way distinction (Spine / Promoted Memory / Knowledge / Twin Memory) is explicitly required by the reconciliation material and complements — without duplicating — the one-Spine continuity requirement.
- **Canonical source/boundary**: `spineworkspace-locked-canon.md` — *One Spine, two canonical regions*, §4 *Adaptive Spine*, *Immutable laws 1–4*; reconciled baseline REQ-070..REQ-075.
- **Design reference**: design.md *Components and Interfaces §7 Spine* and §8 Business Context (GATE-01, GATE-03); *Data Models* (region/scope separation).
- **Existing implementation owner**: `services/spine` (canonical truth + regions), `packages/memory` (promoted/governed memory), `services/knowledge` (retrievable knowledge); Twin memory via `services/twin-local` / `services/twin-orchestrator` continuity.
- **Verification method**: static check (memory-as-truth conflation scan) / contract (region/scope distinction test) / runtime-live probe (promoted memory not readable as canonical truth).
- **Dependencies**: RCC-SPINE-01, RCC-CONT-01, RCC-GATE-01, RCC-GATE-03
- **Conformance status**: UNVERIFIED
- **Implementation required**: Yes

### Requirement 37: Event-Driven Twin Trigger Policy (No Continuous Inference)

**User Story:** As a governance owner, I want the Twin to be context-ready via a trigger policy that resolves each context event to exactly one inference action, so that the Twin never performs indiscriminate continuous inference.

#### Acceptance Criteria

1. WHEN a context event is observed (`entity.focused`, `view.changed`, `field.changed`, `work.started`, `capability.considered`, `decision.recorded`, `evidence.attached`), THE Trigger_Policy SHALL resolve it to exactly one of `NO_INFERENCE`, `PREFETCH_CONTEXT`, `RETRIEVE_MEMORY`, `RUN_LIGHT_ANALYSIS`, or `INVOKE_TWIN`.
2. WHEN no policy-relevant condition is met for an event, THE Trigger_Policy SHALL resolve to `NO_INFERENCE` and the Twin SHALL remain context-ready without invoking inference.
3. IF the Twin performs indiscriminate continuous inference (inference not resolved through the Trigger Policy, or a busy-loop / always-on inference path), THEN THE Conformance_Program SHALL record a conformance finding.
4. WHEN the Trigger Policy resolves to `INVOKE_TWIN`, THE System SHALL route the resulting consequential intent through the governed proposal path (complements RCC-TWIN-01: the Twin proposes and never executes).
5. IF a context event cannot be resolved to exactly one trigger outcome, THEN THE Trigger_Policy SHALL fail closed to `NO_INFERENCE` and record the unresolved event.

- **ID**: RCC-TWINTRIG-01
- **Rationale**: "The existing architecture explicitly rejects indiscriminate continuous inference." A deterministic trigger policy keeps the Twin context-ready without always-on cost or ungoverned cognition.
- **Canonical source/boundary**: `spineworkspace-locked-canon.md` — §6 *Twin*, §5 *IQ Hub* (context precedes cognition), *Immutable laws 12, 17*; reconciled baseline REQ-140, REQ-141.
- **Design reference**: design.md *Components and Interfaces §11 Twin + TwinProposal* (GATE-09); *Error Handling* (Twin trigger resolution).
- **Existing implementation owner**: `services/twin-orchestrator`, `services/twin-local`, `services/signals` (context events).
- **Verification method**: static check (continuous-inference / always-on scan) / unit (event→single-trigger resolution) / runtime-live probe (NO_INFERENCE default, no busy-loop inference).
- **Dependencies**: RCC-TWIN-01, RCC-CTX-01, RCC-GATE-09
- **Conformance status**: UNVERIFIED
- **Implementation required**: Yes

### Requirement 38: Universal Interaction Grammar (Domain-Agnostic Workbench Primitives)

**User Story:** As a platform architect, I want the canonical Workbench interaction primitives to be domain-agnostic and not account-specific, so that the same interaction grammar works identically across every business entity.

#### Acceptance Criteria

1. WHEN a Workbench exposes canonical interaction primitives, THE Projection_Engine SHALL preserve the universal grammar `STORE IN SPINE`, `ASK YOUR TWIN`, `ASSIGN YOUR TWIN`, and `APPROVE TWIN'S ACTION` as domain-agnostic primitives applicable to any canonical business entity.
2. WHEN `STORE IN SPINE` is invoked, THE System SHALL submit cognition/continuity through the governed writer and applicable promotion policy and SHALL NOT let a Workbench, model, agent, or tool write canonical state directly.
3. WHEN `APPROVE TWIN'S ACTION` is invoked, THE Governance SHALL bind approval to the exact `ExecutionPlan.planHash` (complements RCC-PLAN-01 / RCC-GOV-01), not to an ambiguous AI response.
4. IF an interaction primitive is implemented as account-specific (or otherwise specialized to a single business domain in a way that prevents reuse for another canonical entity type), THEN THE Conformance_Program SHALL record a conformance finding (complements the domain-agnostic invariant RCC-PLAT-01).
5. WHERE different roles or domains render the same Spine, THE Projection_Engine SHALL expose the same interaction grammar over their respective projections.

- **ID**: RCC-GRAMMAR-01
- **Rationale**: "These are Workbench interaction primitives, not account-specific actions." The interaction grammar is part of the domain-agnostic platform surface, complementing the Workbench-as-projection requirement.
- **Canonical source/boundary**: `spineworkspace-locked-canon.md` — *Universal user interaction grammar*, §15 *Projection Engine / Workbenches*, *Immutable law 16*; reconciled baseline REQ-223.
- **Design reference**: design.md *Components and Interfaces §17 Workbench projection* (GATE-01, GATE-11); *Overview* (domain-agnostic platform surface).
- **Existing implementation owner**: `packages/workbenches`, `packages/workbench-config`, `packages/ui`; `services/projection`, `packages/projection-engine`, `packages/projection-contracts`.
- **Verification method**: static check (account-specific-primitive scan) / contract (grammar-neutrality test) / runtime-live probe (same primitives across entity domains).
- **Dependencies**: RCC-PROJ-01, RCC-PLAT-01, RCC-GOV-01, RCC-PLAN-01
- **Conformance status**: UNVERIFIED
- **Implementation required**: Yes

### Requirement 39: Continuity Bridge Reachable from Onboarding and Marketplace

**User Story:** As a platform architect, I want the Continuity Bridge to be usable from onboarding and the SpineWorkspace Marketplace via the same connection/federation mechanisms, delivering the ContinuityBundle to multiple authorized destinations, so that continuity federation is not restricted to a single AI destination.

#### Acceptance Criteria

1. WHEN a tenant onboards or installs from the SpineWorkspace Marketplace, THE Continuity_Bridge SHALL be usable from both entry points using the same underlying connection/federation mechanisms (ConnectionBinding-based federation, never credential copying).
2. WHEN continuity is federated, THE Continuity_Bridge SHALL deliver a governed `ContinuityBundle` to the applicable authorized destinations — Workbench, Twin, agents, capabilities, and AI runtimes — and SHALL NOT restrict delivery to a single AI destination.
3. IF the Continuity Bridge federates raw provider credentials or provider sessions (instead of capabilities/context), THEN THE Conformance_Program SHALL record a conformance finding (complements RCC-BIND-01).
4. IF the Continuity Bridge durably persists canonical continuity itself (rather than routing persistence through a governed Spine writer with provenance), THEN THE Conformance_Program SHALL record a conformance finding.
5. WHEN a `ContinuityBundle` is delivered, THE Continuity_Bridge SHALL emit attributable audit/continuity events for each authorized destination.

- **ID**: RCC-BRIDGE-01
- **Rationale**: "IW-Continuity-Bridge SHALL be usable from Onboarding + SpineWorkspace Marketplace using the same underlying connection/federation mechanisms" and delivers to Workbench/Twin/agents/capabilities/AI runtimes, "not restricted to a single AI destination."
- **Canonical source/boundary**: `spineworkspace-locked-canon.md` — §12 *SpineWorkspace Continuity*, *Host-connected MCP federation*, *Immutable laws 10, 19*; reconciled baseline REQ-100..REQ-103.
- **Design reference**: design.md *Components and Interfaces §8 Business Context* (GATE-03, GATE-07); ownership matrix Continuity Bridge row.
- **Existing implementation owner**: `services/continuity`; durable writer `packages/hermes-spine-memory`; `services/marketplace-installation`; `packages/handoff-adapters`.
- **Verification method**: static check (credential-federation / Bridge-durable-write scan) / integration (onboarding + marketplace entry) / runtime-live probe (multi-destination ContinuityBundle delivery).
- **Dependencies**: RCC-BIND-01, RCC-CONT-01, RCC-CTX-01, RCC-GATE-03, RCC-GATE-07
- **Conformance status**: UNVERIFIED
- **Implementation required**: Yes

### Requirement 40: Operational Ingestion vs. Cognitive Intake Separation

**User Story:** As a platform architect, I want operational data ingestion and cognitive/continuity intake to be two explicitly separated intake models within one Spine, so that operational truth is always established through the governed operational path while cognitive artifacts enter through their designated cognitive intake path and are never forced into the operational ingestion model merely for architectural symmetry.

#### Acceptance Criteria

1. WHEN external information is destined to become canonical **operational** truth, THE System SHALL admit it only through the governed operational path `Source → Loader → Normalizer → Governed Promotion → Spine`.
2. WHERE incoming material is a **cognitive artifact** (AI reasoning output, memory, continuity, or a proposal-as-evidence), THE System SHALL allow it to enter the governed cognitive/memory region through its designated cognitive intake path, and SHALL NOT require it to pass through the operational `Loader → Normalizer → Spine` data-ingestion model.
3. WHEN either intake path admits information, THE Spine SHALL retain the operational-region vs. cognitive-region distinction so that cognitive intake never establishes canonical operational truth without a governed promotion (complements RCC-PROMO-01 spawn-not-transform and RCC-MEM-01 four-way distinction).
4. THE Normalizer SHALL remain a deterministic provider→canonical transformation and SHALL NOT become a cognitive reasoning engine.
5. IF a cognitive artifact is forced through the operational data-ingestion model (Loader/Normalizer/operational Entity-Resolution) merely for architectural symmetry, THEN THE Conformance_Program SHALL record a conformance finding.
6. IF operational reality is admitted to canonical operational truth by any path other than the governed operational path (e.g. via the cognitive intake path bypassing governed promotion), THEN THE Conformance_Program SHALL record a `stop-ship` conformance finding.
7. IF the Normalizer performs cognitive reasoning or inference in place of deterministic provider→canonical transformation, THEN THE Conformance_Program SHALL record a conformance finding.

- **ID**: RCC-INTAKE-01
- **Rationale**: The canon distinguishes **operational** ingestion from **AI/cognitive** continuity: not all external information passes through Loader → Normalizer. Operational truth uses the governed operational path; cognitive artifacts use a designated cognitive intake path. Collapsing the two (forcing cognition through operational ingestion, or letting the Normalizer reason) violates the "One Spine, two canonical regions" model.
- **Canonical source/boundary**: `spineworkspace-locked-canon.md` — *One Spine, two canonical regions*, operational-vs-cognitive distinction, §3 *Normalization Engine* (deterministic transformation), *Immutable law 3*; `spineworkspace-runtime-conformance.md` — Path A (operational ingestion) vs. cognitive continuity.
- **Design reference**: design.md *Data Models* (operational vs. cognitive), *Closed-Loop Wiring* (both paths).
- **Existing implementation owner**: operational — `services/loader`, `services/normalizer`, `services/pipeline`; cognitive — `services/twin-orchestrator`, `services/continuity`, `packages/memory`, `packages/hermes-spine-memory`.
- **Verification method**: static check (cognitive-through-operational-ingestion scan; Normalizer-as-reasoner scan) / contract (operational-path vs. cognitive-path intake tests) / runtime-live probe (cognitive artifact enters cognitive region without operational Loader/Normalizer; operational truth only via governed promotion).
- **Dependencies**: RCC-LOAD-01, RCC-NORM-01, RCC-PIPE-01, RCC-CONT-01, RCC-PROMO-01, RCC-SPINE-01, RCC-MEM-01
- **Conformance status**: UNVERIFIED
- **Implementation required**: Yes

### Requirement 41: Ecosystem Reuse Before Build (Immutable Law)

**User Story:** As a platform architect, I want ecosystem reuse to be a formal first-class, immutable architectural law rather than a scattered constraint, so that SpineWorkspace integrates or federates existing ecosystem capabilities before building any new infrastructure that would duplicate them.

#### Acceptance Criteria

1. BEFORE implementing any platform capability, THE System SHALL determine whether an existing ecosystem component already provides it, evaluating at least: OmniRoute, MCP, AI providers, Agents, IDE runtimes, Hermes, Workflows, Extensions, Skills, gstack, Superpowers, Provider APIs, and existing connectors.
2. IF an existing ecosystem capability satisfies the requirement, THEN SpineWorkspace SHALL integrate or federate it rather than recreating equivalent infrastructure.
3. IF new infrastructure that duplicates an existing ecosystem capability is introduced, THEN THE Conformance_Program SHALL record a conformance finding (this is an immutable architectural law, not a preference).
4. WHEN a build-vs-reuse decision is made for a platform capability, THE Conformance_Program SHALL be able to trace the recorded reuse evaluation (which ecosystem components were considered and why integration/federation was or was not chosen).
5. IF a second generic router, agent platform, MCP product, connector product, memory product, or marketplace is introduced as a duplicate of an existing ecosystem capability, THEN THE Conformance_Program SHALL record a `stop-ship` conformance finding (complements RCC-OMNI-01 single-router and RCC-CONT-01 single-memory-authority).

- **ID**: RCC-REUSE-01
- **Rationale**: "Existing ecosystem first" and "Explicitly forbidden duplication" are immutable laws (Immutable laws 11 & 20), not preferences. Duplicating an existing ecosystem capability is an architectural violation recorded as a conformance finding. This complements — and does not duplicate — the OmniRoute single-router requirement (RCC-OMNI-01).
- **Canonical source/boundary**: `spineworkspace-locked-canon.md` — *Explicitly forbidden duplication*, *Existing ecosystem first*, *Immutable laws 11 & 20*.
- **Design reference**: design.md *Overview* (non-goals) + *Conformance Gate Design* (Existing-ecosystem reuse gate).
- **Existing implementation owner**: `packages/omni-router`, `packages/model-gateway`, `services/mcp-pool`, `packages/skills`, `marketplace/`; reuse assertions in `services/conformance`.
- **Verification method**: static check (duplicate-infrastructure / reuse-before-build scan) / code review (recorded reuse evaluation) / runtime-live probe (no duplicate ecosystem product on a certification path).
- **Dependencies**: RCC-OMNI-01, RCC-CAP-01, RCC-CONT-01, RCC-REPO-01, RCC-GATE-01
- **Conformance status**: UNVERIFIED
- **Implementation required**: Yes


## Requirement Traceability (REQ-ID ↔ RCC-ID)

This appendix cross-references the reconciled REQ-numbered baseline (REQ-001 … REQ-273, the 12 named conformance gates, the §31 final runtime acceptance chain, the §32 implementation classification, the §33 implementation order, and the §34 final system invariant) to the RCC requirements in this document. It does not restate requirements; it establishes traceability between the two numbering schemes.

- **Satisfied by** lists the RCC-ID(s) whose acceptance criteria and conformance metadata cover the baseline REQ.
- **Notes/gap** flags partial coverage, cross-references, or any baseline REQ with no current RCC coverage (marked **GAP**).

### System, identity, onboarding, connection (REQ-001 … REQ-034)

| REQ-ID | REQ title (short) | Satisfied by (RCC-ID[s]) | Notes/gap |
|---|---|---|---|
| REQ-001 | Spine-anchored architecture | RCC-SPINE-01, RCC-PLAT-01 | Spine as sole canonical foundation; no parallel truth store. |
| REQ-002 | Single living Spine | RCC-CONT-01, RCC-MEM-01 | Continuity as governed scopes of one Spine. |
| REQ-003 | Business context as common link | RCC-CTX-01, RCC-PLAT-01 | Business meaning, not disconnected tools. |
| REQ-004 | Ecosystem reuse | RCC-OMNI-01, RCC-CERT-01 (§33 Repair Discipline) | Reuse-before-build; also §12 Existing-ecosystem gate → RCC-GATE-01. |
| REQ-005 | No parallel infrastructure | RCC-OMNI-01, RCC-CONT-01, RCC-CAP-01 | No 2nd router/agent platform/MCP/connector/memory product. |
| REQ-010 | IW-One-Auth identity context | RCC-AUTH-01 | Tenant/workspace/principal/role/scopes/grants. |
| REQ-011 | Principal separation | RCC-PRIN-01 | Added requirement (human vs. execution identity). |
| REQ-012 | Tenant isolation | RCC-AUTH-01, RCC-SEC-01 | Cross-tenant fails closed. |
| REQ-013 | Authorization before capability use | RCC-CAP-01, RCC-GOV-01 | Identity→Scope→Grant→Capability→Governance. |
| REQ-020 | Tenant initialization (onboarding) | RCC-ONBOARD-01 | Added requirement. |
| REQ-021 | Configuration compilation (CompiledTenantConfig) | RCC-ONBOARD-01 | Added requirement. |
| REQ-022 | Connection discovery | RCC-DISC-01 | Discover→Classify→Suggest→Consent→Connect. |
| REQ-023 | Activation (ActivationManifest) | RCC-ONBOARD-01 | Added requirement. |
| REQ-030 | Four connection paths | RCC-CONNPATH-01 | Added requirement. |
| REQ-031 | Connection binding | RCC-BIND-01 | Durable, tenant-scoped, revocable ConnectionBinding. |
| REQ-032 | Connect once / federate | RCC-BIND-01, RCC-BRIDGE-01 | Reuse binding; no credential copy. |
| REQ-033 | Host connection discovery | RCC-DISC-01, RCC-CONNPATH-01 | Availability metadata only. |
| REQ-034 | Credential isolation | RCC-BIND-01, RCC-SEC-01, RCC-BRIDGE-01 | Federate capability, never raw credentials. |

### Ingestion — Loader, Normalizer, Pipeline (REQ-040 … REQ-064)

| REQ-ID | REQ title (short) | Satisfied by (RCC-ID[s]) | Notes/gap |
|---|---|---|---|
| REQ-040 | Loader as acquisition boundary | RCC-LOAD-01 | |
| REQ-041 | Multi-source acquisition | RCC-LOAD-01 | |
| REQ-042 | Provenance | RCC-LOAD-01 | |
| REQ-043 | Idempotent loading | RCC-LOAD-01, RCC-SYNC-01 | |
| REQ-044 | Incremental loading (delta) | RCC-LOAD-01 | Delta beyond polling. |
| REQ-050 | Provider-to-canonical normalization | RCC-NORM-01 | |
| REQ-051 | Business semantics | RCC-NORM-01 | |
| REQ-052 | Canonical fields (provider-independent) | RCC-NORM-01 | |
| REQ-053 | Relationship normalization | RCC-NORM-01, RCC-PIPE-01 | Relationships preserved; ER resolves entities. |
| REQ-054 | Schema evolution | RCC-NORM-01 | Explicit incompatibility handling; partial — schema-version detection is a candidate finding. |
| REQ-060 | Pipeline stages | RCC-PIPE-01 | Load→Parse→Normalize→Synthesize→Govern→Promote. |
| REQ-061 | Creamy load (deep continuity) | RCC-LOAD-01, RCC-PIPE-01 | Partial — "deep continuity formation" needs runtime evidence. |
| REQ-062 | Delta load | RCC-LOAD-01, RCC-SYNC-01 | |
| REQ-063 | Streaming load | RCC-LOAD-01, RCC-PIPE-01 | Raw stream never mutates canonical state directly. |
| REQ-064 | Failure recovery | RCC-FAIL-01, RCC-SYNC-01 | Retry/idempotency/DLQ/resumability. |

### Spine, context, tools, continuity (REQ-070 … REQ-103)

| REQ-ID | REQ title (short) | Satisfied by (RCC-ID[s]) | Notes/gap |
|---|---|---|---|
| REQ-070 | Canonical business truth | RCC-SPINE-01 | |
| REQ-071 | Spine authors (pipeline promotes) | RCC-SPINE-01, RCC-PROMO-01 | |
| REQ-072 | Operational memory | RCC-SPINE-01, RCC-MEM-01 | |
| REQ-073 | Human context | RCC-CONT-01, RCC-MEM-01 | Governed personal continuity scope. |
| REQ-074 | AI continuity | RCC-CONT-01, RCC-MEM-01 | AI continuity ≠ canonical truth. |
| REQ-075 | Memory/truth separation (four-way) | RCC-MEM-01 | Added requirement; complements RCC-CONT-01. |
| REQ-080 | Context assembly before cognition | RCC-CTX-01 | |
| REQ-081 | Evidence/provenance in context | RCC-CTX-01, RCC-TOOLS-01 | |
| REQ-082 | Context scope | RCC-CTX-01, RCC-SEC-01 | Tenant/workspace/user/role/capability/policy/purpose. |
| REQ-083 | No context proliferation | RCC-CTX-01 | Single ActiveContextBundle contract. |
| REQ-090 | Business-semantic interface | RCC-TOOLS-01 | |
| REQ-091 | Context retrieval via Spine Tools | RCC-TOOLS-01, RCC-CTX-01 | |
| REQ-092 | Business KPI access | RCC-TOOLS-01 | |
| REQ-093 | Write boundary (no bypass) | RCC-TOOLS-01, RCC-SPINE-01 | |
| REQ-100 | Continuity federation | RCC-BRIDGE-01, RCC-CONT-01 | |
| REQ-101 | Continuity bundle (multi-destination) | RCC-BRIDGE-01, RCC-CTX-01 | Added requirement; not single AI destination. |
| REQ-102 | No credential federation | RCC-BRIDGE-01, RCC-BIND-01 | |
| REQ-103 | Marketplace integration | RCC-BRIDGE-01 | Added requirement (onboarding + marketplace). |

### OmniRoute, MCP, capability, Twin (REQ-110 … REQ-143)

| REQ-ID | REQ title (short) | Satisfied by (RCC-ID[s]) | Notes/gap |
|---|---|---|---|
| REQ-110 | OmniRoute leverage | RCC-OMNI-01 | |
| REQ-111 | Model selection | RCC-ROUTE-01 | |
| REQ-112 | Architect-model separation | RCC-ROUTE-01 | Not every task uses most expensive model. |
| REQ-113 | Existing agent ecosystem | RCC-OMNI-01, RCC-ROUTE-01 | Agents as ecosystem capabilities. |
| REQ-120 | MCP discovery | RCC-DISC-01, RCC-CONNPATH-01 | |
| REQ-121 | MCP pool (registry/federation) | RCC-OMNI-01, RCC-CAP-01 | Pool ≠ second business platform; enforced via GATE-05/GATE-07 → RCC-GATE-01. |
| REQ-122 | Public MCP semantic capabilities | RCC-TOOLS-01, RCC-CAP-01 | Semantic ops, not raw DB ops. |
| REQ-123 | MCP authorization | RCC-AUTH-01, RCC-SEC-01, RCC-BIND-01 | Identity/tenant/scope/governance/audit/revocation. |
| REQ-130 | Capability registry | RCC-CAP-01 | |
| REQ-131 | Capability ≠ provider | RCC-CAP-01 | |
| REQ-132 | Capability classification | RCC-CAP-01 | Plane on capability, not vendor. |
| REQ-133 | Capability resolution | RCC-CAP-01 | Intent→Capability→Eligible runtime. |
| REQ-134 | Capability contract | RCC-CAP-01, RCC-PLAN-01 | Contract fields incl. sync/promotion policy. |
| REQ-140 | Event-driven Twin | RCC-TWINTRIG-01 | Added requirement. |
| REQ-141 | Trigger policy | RCC-TWINTRIG-01 | Added requirement. |
| REQ-142 | Twin role (proposes, not executes) | RCC-TWIN-01 | |
| REQ-143 | Twin proposal (typed) | RCC-TWIN-01, RCC-PLAN-01 | |

### Governance, plan, Hermes, adapters, sync, promotion (REQ-150 … REQ-213)

| REQ-ID | REQ title (short) | Satisfied by (RCC-ID[s]) | Notes/gap |
|---|---|---|---|
| REQ-150 | Two governance gates | RCC-GOV-01 | |
| REQ-151 | Confidence does not grant authority | RCC-GOV-01 | |
| REQ-152 | Governance fail closed | RCC-GOV-01, RCC-FAIL-01 | |
| REQ-160 | ExecutionPlan (no Twin→Hermes shortcut) | RCC-PLAN-01, RCC-TWIN-01 | |
| REQ-161 | Plan contents | RCC-PLAN-01 | |
| REQ-162 | Approval targets the plan | RCC-GOV-01, RCC-PLAN-01 | planHash binding. |
| REQ-163 | Plan immutability | RCC-PLAN-01 | Reapproval on material change. |
| REQ-170 | Hermes execution coordinator | RCC-HERMES-01 | RECEIVE…REPORT scope. |
| REQ-171 | Hermes boundary | RCC-HERMES-01, RCC-PRIN-01 | No capability resolution / context / governance / model selection / Spine write. |
| REQ-172 | Runtime adapters | RCC-ADPT-01 | |
| REQ-173 | Execution tracking | RCC-HERMES-01, RCC-OBS-01 | Correlated execution state. |
| REQ-180 | Provider execution | RCC-ADPT-01 | |
| REQ-181 | Adapter isolation | RCC-ADPT-01, RCC-NORM-01 | Provider details stay in adapter layer. |
| REQ-182 | Health | RCC-ADPT-01, RCC-ROUTE-01 | Health to routing/degradation. |
| REQ-190 | Outcome reconciliation | RCC-RECON-01 | |
| REQ-191 | Source-aware conflict handling | RCC-RECON-01, RCC-SYNC-01 | |
| REQ-192 | Sync before canonical promotion | RCC-RECON-01, RCC-PROMO-01 | ACK ≠ truth. |
| REQ-200 | Promotion evaluator | RCC-PROMO-01 | PROMOTE/HOLD/REJECT/NO_OP. |
| REQ-201 | Successful API ≠ truth | RCC-RECON-01, RCC-PROMO-01 | |
| REQ-202 | Spine authoring | RCC-SPINE-01, RCC-PROMO-01 | |
| REQ-210 | Complete loop | RCC-LOOP-01 | |
| REQ-211 | Outcome return | RCC-LOOP-01, RCC-RECON-01 | |
| REQ-212 | Context refresh/invalidation | RCC-PROJ-01, RCC-PROMO-01 | projectionInvalidationKeys. |
| REQ-213 | Next interaction receives context | RCC-LOOP-01, RCC-PROJ-01 | Continuity handoff. |

### Workbench, account scenario, observability, security, reliability (REQ-220 … REQ-263)

| REQ-ID | REQ title (short) | Satisfied by (RCC-ID[s]) | Notes/gap |
|---|---|---|---|
| REQ-220 | Workbench as projection | RCC-PROJ-01 | |
| REQ-221 | Workbench composition | RCC-PROJ-01 | Fields+Data+Memory+Capabilities+Context. |
| REQ-222 | Role-specific projection | RCC-PROJ-01, RCC-PLAT-01 | |
| REQ-223 | Universal interaction grammar | RCC-GRAMMAR-01 | Added requirement. |
| REQ-230 | Certification scenario (AFL is one) | RCC-AFL-01, RCC-PLAT-01 | |
| REQ-231 | Generalization (multi-domain) | RCC-PLAT-01, RCC-LOOP-01 | |
| REQ-232 | Certification (complete loop) | RCC-AFL-01, RCC-LOOP-01 | |
| REQ-240 | Correlation trace | RCC-OBS-01 | |
| REQ-241 | Runtime evidence (not docs alone) | RCC-BASE-01, RCC-CERT-01 | |
| REQ-242 | Audit | RCC-OBS-01, RCC-SEC-01 | |
| REQ-250 | Tenant boundary | RCC-SEC-01, RCC-AUTH-01 | |
| REQ-251 | Scope enforcement | RCC-SEC-01, RCC-GOV-01 | |
| REQ-252 | Revocation | RCC-BIND-01, RCC-SEC-01 | |
| REQ-253 | No credential leakage | RCC-SEC-01, RCC-OBS-01 | INV-07 redaction. |
| REQ-260 | Idempotency | RCC-SYNC-01, RCC-FAIL-01 | |
| REQ-261 | Retry | RCC-FAIL-01 | |
| REQ-262 | Degradation (preserve history) | RCC-FAIL-01, RCC-RECON-01 | |
| REQ-263 | Recovery | RCC-FAIL-01, RCC-SYNC-01 | |

### Conformance, gates, acceptance, classification, order, invariant (REQ-270 … REQ-273, §30 … §34)

| REQ-ID / section | Title (short) | Satisfied by (RCC-ID[s]) | Notes/gap |
|---|---|---|---|
| REQ-270 | Canon-to-code traceability | RCC-REPO-01, RCC-CERT-01 | Canon→Service→Package→Contract→Runtime→Verification. |
| REQ-271 | Existing implementation first | RCC-REPO-01, RCC-CERT-01 (§33 order) | |
| REQ-272 | No duplicate ownership | RCC-REPO-01 | `DUPLICATE` status now available for such findings. |
| REQ-273 | No silent architecture changes | RCC-CERT-01 | Repair Discipline records Observed/Canon/Conflict/Options/Resolution/Verification. |
| §30 Gate 1 — Identity | Identity Gate (GATE-01) | RCC-GATE-01 (GATE-01), RCC-AUTH-01, RCC-PRIN-01 | Static+live+authority+failure evidence. |
| §30 Gate 2 — Tenant/Scope | Tenant/Scope Gate (GATE-02/scope) | RCC-GATE-01, RCC-AUTH-01, RCC-SEC-01 | Ingestion path scope; GATE-02 canonical ingestion. |
| §30 Gate 3 — Configuration | Configuration Gate (GATE-03) | RCC-GATE-01 (GATE-03), RCC-ONBOARD-01, RCC-CTX-01 | |
| §30 Gate 4 — Wiring | Wiring Gate (GATE-04) | RCC-GATE-01 (GATE-04), RCC-OMNI-01 | Reuses INV-08. |
| §30 Gate 5 — Activation | Activation Gate (GATE-05) | RCC-GATE-01 (GATE-05), RCC-ONBOARD-01, RCC-DISC-01 | |
| §30 Gate 6 — Routing | Routing Gate (GATE-06) | RCC-GATE-01 (GATE-06), RCC-ROUTE-01, RCC-TOOLS-01 | |
| §30 Gate 7 — Context | Context Gate (GATE-07) | RCC-GATE-01 (GATE-07), RCC-CTX-01, RCC-BIND-01 | |
| §30 Gate 8 — Governance | Governance Gate (GATE-08/09) | RCC-GATE-01 (GATE-08/09), RCC-GOV-01, RCC-CAP-01 | Reuses INV-02. |
| §30 Gate 9 — Execution | Execution Gate (GATE-09) | RCC-GATE-01 (GATE-09), RCC-PLAN-01, RCC-HERMES-01, RCC-ADPT-01 | |
| §30 Gate 10 — Outcome/Sync | Outcome/Sync Gate (GATE-11) | RCC-GATE-01 (GATE-11), RCC-RECON-01, RCC-SYNC-01 | |
| §30 Gate 11 — Promotion/Spine | Promotion/Spine Gate (GATE-10) | RCC-GATE-01 (GATE-10), RCC-PROMO-01, RCC-SPINE-01 | |
| §30 Gate 12 — Closed-Loop | Closed-Loop Gate (GATE-12) | RCC-GATE-01 (GATE-12), RCC-LOOP-01 | |
| §31 | Final runtime acceptance chain | RCC-LOOP-01, RCC-AFL-01, RCC-CERT-01 | Both-path correlated end-to-end proof + return to refreshed Spine. |
| §32 | Implementation classification (7 statuses) | Glossary *Conformance-status values*; applied per requirement | STALE + DUPLICATE added; all seven now valid. |
| §33 | Kiro implementation order | RCC-CERT-01 (Repair Discipline), RCC-REPO-01 | Read canon→design→requirements→inspect→traceability→gaps→minimum repair→test→verify→evidence. |
| §34 | Final system invariant | Introduction (top-level platform requirement); RCC-PLAT-01, RCC-LOOP-01 | Reaffirmed verbatim/near-verbatim as the platform requirement. |

### Domain-grouped baseline IDs and certification scenario (REQ-FOUNDATION … REQ-REUSE, CS-001)

This section maps the domain-grouped baseline identifiers to the RCC requirements that satisfy them, including the two requirements added in this tightening pass (RCC-INTAKE-01, RCC-REUSE-01) and the certification scenario CS-001. These domain-grouped IDs are an alternate view of the same platform invariants; they are cross-referenced, not restated.

| Baseline ID | Domain (short) | Satisfied by (RCC-ID[s]) | Notes |
|---|---|---|---|
| REQ-FOUNDATION-001 | One Spine Fabric (canonical foundation) | RCC-SPINE-01, RCC-PLAT-01 | Foundation statement (a). |
| REQ-FOUNDATION-002 | Spine owns canonical operational truth | RCC-SPINE-01, RCC-MEM-01 | Foundation statement (b). |
| REQ-FOUNDATION-003 | Human/Org/AI as governed scopes within Spine | RCC-CONT-01, RCC-MEM-01 | Foundation statement (c). |
| REQ-FOUNDATION-004 | No independent canonical business-truth authority | RCC-SPINE-01, RCC-OMNI-01, RCC-PROJ-01, RCC-REUSE-01 | Foundation statement (d); no provider/model/agent/workflow/MCP/Workbench authority. |
| REQ-INGEST-001 | Governed operational ingestion path | RCC-LOAD-01, RCC-PIPE-01, RCC-INTAKE-01 | Source→Loader→Normalizer→Governed Promotion→Spine. |
| REQ-INGEST-002 | Loader acquisition only (not canonical store) | RCC-LOAD-01 | |
| REQ-INGEST-003 | Deterministic provider→canonical normalization | RCC-NORM-01, RCC-INTAKE-01 | Normalizer is not a reasoning engine. |
| REQ-INGEST-004 | Entity resolution / promotion boundary | RCC-PIPE-01, RCC-PROMO-01 | No Spine write without promotion. |
| REQ-INGEST-005 | Operational vs. cognitive intake separation | RCC-INTAKE-01 | Added requirement; complements RCC-MEM-01. |
| REQ-CONTEXT-001 | Context assembly before cognition | RCC-CTX-01 | Single ActiveContextBundle. |
| REQ-CONTEXT-002 | Business-semantic Spine Tools (no storage tools) | RCC-TOOLS-01 | |
| REQ-CONTEXT-003 | Truth-egress governance (Membrane A) | RCC-CTX-01, RCC-SEC-01 | |
| REQ-CONTINUITY-001 | Unified Human/Org/AI continuity (one Spine) | RCC-CONT-01 | |
| REQ-CONTINUITY-002 | Four-way memory/truth/knowledge/twin-memory | RCC-MEM-01, RCC-INTAKE-01 | |
| REQ-CONTINUITY-003 | Continuity handoff to next interaction | RCC-LOOP-01, RCC-PROJ-01 | |
| REQ-CAPABILITY-001 | Provider-independent capability identity | RCC-CAP-01 | |
| REQ-CAPABILITY-002 | Plane classification on capability, not vendor | RCC-CAP-01 | |
| REQ-CAPABILITY-003 | Capability resolution fail-closed | RCC-CAP-01, RCC-FAIL-01 | |
| REQ-CAPABILITY-004 | Distinguishable connection paths | RCC-CONNPATH-01 | |
| REQ-OMNI-001 | Use vendored OmniRoute (no second router) | RCC-OMNI-01 | Reuses INV-08. |
| REQ-OMNI-002 | Provider-neutral routing policy | RCC-ROUTE-01 | |
| REQ-OMNI-003 | Portable governed context across models | RCC-ROUTE-01, RCC-CTX-01 | |
| REQ-FED-001 | ConnectionBinding federation (no credential copy) | RCC-BIND-01 | |
| REQ-FED-002 | Continuity Bridge multi-destination | RCC-BRIDGE-01 | Onboarding + marketplace. |
| REQ-FED-003 | Host/MCP discovery (availability metadata only) | RCC-DISC-01 | |
| REQ-FED-004 | Ecosystem reuse before build | RCC-REUSE-01, RCC-OMNI-01 | Added requirement; immutable law. |
| REQ-TWIN-001 | Twin proposes, never executes | RCC-TWIN-01 | |
| REQ-TWIN-002 | Event-driven trigger policy (no continuous inference) | RCC-TWINTRIG-01 | |
| REQ-TWIN-003 | Typed evidence-bound TwinProposal | RCC-TWIN-01, RCC-PLAN-01 | |
| REQ-GOV-001 | Two governance gates (un-collapsed) | RCC-GOV-01 | |
| REQ-GOV-002 | Confidence never grants authority (fail-closed) | RCC-GOV-01, RCC-FAIL-01 | |
| REQ-GOV-003 | Approval binds exact planHash | RCC-GOV-01, RCC-PLAN-01 | |
| REQ-EXEC-001 | Immutable hash-bound ExecutionPlan | RCC-PLAN-01 | |
| REQ-EXEC-002 | Hermes coordinates only | RCC-HERMES-01 | |
| REQ-EXEC-003 | Principal vs. execution-identity separation | RCC-PRIN-01 | |
| REQ-EXEC-004 | Runtime adapter dispatch (ACK ≠ completion) | RCC-ADPT-01 | |
| REQ-EXEC-005 | Onboarding/compilation/activation before operational | RCC-ONBOARD-01 | |
| REQ-CLOSE-001 | Outcome verification (independent observation) | RCC-RECON-01 | |
| REQ-CLOSE-002 | Reconciliation before promotion | RCC-RECON-01, RCC-PROMO-01 | |
| REQ-CLOSE-003 | Governed promotion (spawn, never transform) | RCC-PROMO-01, RCC-INTAKE-01 | |
| REQ-CLOSE-004 | Idempotent re-ingestion / replay-safe | RCC-SYNC-01, RCC-FAIL-01 | |
| REQ-CLOSE-005 | Complete closed loop (both paths) | RCC-LOOP-01 | |
| REQ-WORKBENCH-001 | Workbench as Spine-backed projection | RCC-PROJ-01 | |
| REQ-WORKBENCH-002 | Universal interaction grammar (domain-agnostic) | RCC-GRAMMAR-01 | |
| REQ-WORKBENCH-003 | Projection refresh on Spine change | RCC-PROJ-01, RCC-PROMO-01 | projectionInvalidationKeys. |
| REQ-REUSE-001 | Existing ecosystem first | RCC-REUSE-01 | Added requirement. |
| REQ-REUSE-002 | Forbidden duplication (immutable law) | RCC-REUSE-01, RCC-OMNI-01, RCC-CONT-01 | Duplicate infrastructure → finding. |
| CS-001 | Account Follow-Up Loop (certification scenario) | RCC-AFL-01, RCC-PLAT-01, RCC-LOOP-01 | Proves the platform; does not define it. Additional entity-domain scenario required before broad certification. |

**Coverage summary.** Every baseline REQ-ID (REQ-001 … REQ-273), the domain-grouped baseline IDs (REQ-FOUNDATION-001…004, REQ-INGEST-001…005, REQ-CONTEXT-001…003, REQ-CONTINUITY-001…003, REQ-CAPABILITY-001…004, REQ-OMNI-001…003, REQ-FED-001…004, REQ-TWIN-001…003, REQ-GOV-001…003, REQ-EXEC-001…005, REQ-CLOSE-001…005, REQ-WORKBENCH-001…003, REQ-REUSE-001…002), the certification scenario CS-001, all 12 conformance gates, the §31 acceptance chain, the §32 classification, the §33 order, and the §34 invariant map to at least one RCC requirement (including the two requirements added in this tightening pass, RCC-INTAKE-01 and RCC-REUSE-01). No baseline REQ is left without RCC coverage. Items marked *partial* (REQ-054, REQ-061) are covered by an existing RCC requirement but flagged for additional runtime evidence during certification (their conformance status remains `UNVERIFIED` until proven). The Account Follow-Up Loop (REQ-230/232 → RCC-AFL-01) remains one certification scenario over the platform invariants, never the platform scope.
