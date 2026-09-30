# Design Document: Runtime Canon Conformance

> **Framing.** This is **not** a greenfield build. It is a runtime **conformance + verification** effort against a **locked canon**. Nearly every canonical component already exists in `spineworkspace-live`. This design maps the canon onto existing services and packages, specifies how to make the running runtime *conform*, and specifies how to *prove* conformance end to end. New code is introduced **only** where the canon assigns SpineWorkspace an explicit responsibility (a differentiated component) or where a conformance gate / check is missing. Where code diverges from canon, the divergence is recorded as a **conformance finding** and repaired through the Repair Discipline — the canon is never edited to make code look compliant.

## Overview

### Conformance objective

Turn the frozen SpineWorkspace architecture into a **continuously verified runtime**. The canon (`.kiro/steering/spineworkspace-locked-canon.md`) is the authoritative source of truth; the conformance program (`.kiro/steering/spineworkspace-runtime-conformance.md`) is the validation program that proves the implementation obeys it. This design serves **both**:

1. The full 53-concern conformance program (all 12 mandatory gates, every boundary, both runtime paths).
2. Its **first proof slice** — the active milestone **"Account Follow-Up Loop — Controlled Beta Certification"** — which narrows the generic two-path acceptance test to one customer outcome without weakening either locked path.

**The first implementation target is the Account Follow-Up Loop.** Everything else is scoped, staged, and gated behind that loop passing.

### Doctrine (verbatim)

> **"SpineWorkspace is a Spine-anchored Organizational Continuity Operating System that connects Humans, Organizations, and AI through one living business context."**
> — `.kiro/steering/spineworkspace-locked-canon.md`, *Canonical product definition*

> **"Architecture completeness is not production readiness. Documented boundaries are not enforced boundaries. Code presence is not runtime proof."**
> — `.kiro/steering/spineworkspace-runtime-conformance.md`, *Purpose*

> **"SpineWorkspace does not compete with the connected AI/tool ecosystem by rebuilding it. It provides the Spine, business context, continuity, governance, and federation layer that makes the existing ecosystem operate as one connected organizational environment."**
> — `.kiro/steering/spineworkspace-locked-canon.md`, *Governing implementation principle*

### What this design produces

- A **boundary topology + ownership matrix** that binds each canonical component to a verified repo path.
- A **canonical contract chain** that maps the canon's contract names onto the *existing* types (no parallel context objects).
- A **per-boundary conformance design** (canonical law, existing code location, conformance risk, contract to enforce).
- A **closed-loop wiring** design with low-level pseudocode for `OutcomeEvent → Sync → Promotion → Spine → continuity`.
- **12 mandatory conformance gates** designed as additions to the existing `services/conformance/src/invariants.ts` framework (never a replacement), plus the static conformance search checks.
- A **verification / evidence model** (Verification Matrix + evidence vocabulary + per-phase output template).
- A **testing strategy** and **correctness properties** for property-based testing.

### Non-goals (explicitly forbidden duplication)

Per `spineworkspace-locked-canon.md`, *Explicitly forbidden duplication*, this design **must not** propose, and any code that does is a conformance finding:

- **No second model router** — model/provider selection stays in the vendored OmniRoute runtime (`packages/omni-router`, `packages/model-gateway`).
- **No second generic MCP ecosystem** — MCP Pool federates metadata only.
- **No second agent marketplace / AI IDE / generic workflow engine.**
- **No separate personal-memory application or AI-memory database** — continuity is a governed scope of the one Spine.
- **No duplicate connector systems / connector-per-Workbench architecture.**
- **No provider-specific business-context layer**, and **no raw provider-session sharing.**

This program adds **verification and enforcement code**, not new product surfaces. Its only "new build" is the missing half of the conformance framework: the gates and checks that make the canon executable.

## Architecture

This section presents the locked boundary map: the canonical topology, the fixed contract chain, and the closed-loop wiring. All three are folded here as H3 subsections; the diagrams are the authoritative architectural view against which conformance is proven.

### Canonical Boundary Topology

The canon defines one Spine, one owned Runtime (vendored OmniRoute fork), and one human Workbench, joined by two governance membranes and two runtime paths. The topology below is the **locked** boundary map; it is not to be expanded.

```mermaid
graph TD
    subgraph HUMAN["Human runtime"]
        WB["Workbench / AI Workspace<br/>projection only"]
        AUTH["IW-One-Auth + Gateway<br/>identity, tenant, scope"]
    end

    subgraph INGEST["Path A — reality ingestion"]
        SRC["External Source"]
        CONN["Authorized Connection<br/>ConnectionBinding"]
        LOAD["Loader"]
        NORM["Normalizer"]
        ER["Entity Resolution"]
    end

    subgraph RUNTIME["SpineWorkspace Runtime (owned vendored OmniRoute fork)"]
        OMNI["Model / Agent / MCP routing"]
        TOOLS["IW Business Context Spine Tools"]
        FABRIC["Capability Fabric"]
        MCPP["MCP Pool<br/>metadata only"]
        BRIDGE["Continuity Bridge<br/>federation only"]
    end

    subgraph COGNITION["Cognition + governed execution"]
        IQ["IQ Hub / context assembly"]
        TWIN["Twin — proposes, never executes"]
        PLAN["Plan Builder / Draft ExecutionPlan"]
        GOV["Governance<br/>Gate 1 + Gate 2"]
        HERMES["Hermes — coordinates only"]
        ADAPT["Runtime Adapter / Tool — executes"]
    end

    SPINE["SPINE FABRIC<br/>owns truth + continuity"]
    PROV["External Provider / System"]
    VERIFY["Verification"]
    RECON["Reconciliation"]
    PROMO["Governed Promotion Evaluation"]
    PROJ["Projection Engine"]

    SRC --> CONN --> LOAD --> NORM --> ER --> PROMO
    PROMO --> SPINE --> PROJ --> WB
    WB --> AUTH --> OMNI --> TOOLS --> IQ
    IQ -->|Governed Evidence Bundle| OMNI --> TWIN --> FABRIC
    FABRIC --> PLAN --> GOV --> HERMES --> ADAPT --> PROV
    PROV --> VERIFY --> RECON --> LOAD
    TOOLS -.reads.-> SPINE
    MCPP -.metadata.-> FABRIC
    BRIDGE -.federated capability.-> FABRIC
```

**Mandatory closed-loop invariants (verbatim):**

> **"Models do not own truth. Agents do not own truth. MCPs do not own truth. OmniRoute does not own truth. Workbench does not own truth. SPINE OWNS TRUTH."**
> — `spineworkspace-locked-canon.md`, *Mandatory closed-loop invariants*

### Component ownership matrix (canon → owns → repo path → evidence status)

The canon's *Locked ownership boundary* table is reproduced with two added columns: the **verified repo path** and the **evidence status** at the audited SHA. Paths marked **UNVERIFIED** could not be confirmed as owning the exact canonical responsibility from listing/reading alone and are recorded as conformance findings to confirm during Phase 1 baseline.

| Canonical component | Owns | Must not own | Existing repo path | Evidence status |
|---|---|---|---|---|
| **Spine** | Authoritative business truth; Human/Org/AI continuity | Execution, routing, projection authority | `services/spine/src/canonical-store.ts`, `entity-store.ts`, `neon-workbench.ts`, `schema.sql.ts`; `packages/spine-entities`, `packages/spine-schema`, `packages/spine-network` | Code present |
| **Loader** | Acquisition/ingestion of reality + reconciled outcomes | Canonical store | `services/loader`; `packages/loader` | Code present |
| **Normalizer** | Provider-independent canonical meaning | Internal business model post-normalization by provider schema | `services/normalizer`; `packages/normalizer` | Code present |
| **Entity Resolution / Mapping Plane** | Resolve source records to one canonical entity | Governed promotion, Spine write | `services/pipeline` (mapping + validation substage) | Code present: UNVERIFIED (exact ER module boundary to confirm) |
| **Spine Tools** | Governed semantic interface Runtime↔Spine | Storage details, truth authority | `services/context`, `services/context-fetch` (semantic context boundary) | Code present: UNVERIFIED (tool surface names to confirm against canon list) |
| **SpineWorkspace Runtime / OmniRoute** | Model/agent/MCP/tool/capability routing substrate | Truth authority | `packages/omni-router`, `packages/model-gateway` | Code present |
| **Capability Fabric** | Resolve enterprise capability identity → executable source | Truth, execution, authority | `packages/capability/src/fabric.ts`, `resolution.test.ts`, `registry.ts` | Code present |
| **Twin** | Reason over governed evidence; produce proposals | Truth, storage, authorization, execution | `services/twin-local`, `services/twin-orchestrator` | Code present |
| **Governance** | Authority, policy, approval, promotion decisions | Reasoning, execution, capability resolution | `services/govern/src/index.ts` → `packages/capability/src/governance.ts` | Code present |
| **ExecutionPlan** | Immutable/versioned representation of approved work | Mutation after approval | `packages/capability/src/execution-plan.ts` | Code present |
| **Hermes** | Coordinate approved execution (RECEIVE→…→REPORT) | Semantic resolution, governance, Spine mutation, model selection | `services/hermes/src/orchestrator.ts`, `execution-engine.ts`, `authority.ts`, `connector-adapter.ts` | Code present |
| **Runtime Adapters / Tools** | Perform authorized external operations | Authority decisions | `services/hermes/src/connector-adapter.ts`, `mcp-pool-adapter.ts`; `services/connector`, `packages/connectors`, `packages/adapters` | Code present |
| **Verification / Reconciliation** | Establish what actually happened; emit outcome for re-ingestion | Truth authority | `packages/capability/src/reconciliation.ts`; `services/connector-sync`, `services/webhook-ingress` | Code present |
| **Workbench / Projection** | Human-facing projection | Truth authority, parallel store | `services/projection`, `packages/projection-engine`, `packages/projection-contracts`; `packages/workbenches`, `packages/workbench-config` | Code present |
| **IW-One-Auth / Gateway** | Identity, tenant, role, scope, grants | Downstream provider authority | `services/gateway`; `packages/auth`, `packages/rbac` | Code present |
| **MCP Pool** | MCP registration/manifest/health/routing metadata | Organizational DB, capability resolution | `services/mcp-pool` | Code present |
| **Continuity Bridge** | Runtime federation of capabilities/context/continuity | Durable canonical continuity, credentials | `services/continuity`; `packages/hermes-spine-memory` (durable continuity writer) | Code present: UNVERIFIED (Bridge vs. durable-writer split to confirm) |
| **IQ Hub** | Assemble governed Evidence Bundle for reasoning | Truth authority | `services/context`, `services/context-fetch`; `packages/context`, `packages/context-contracts` | Code present: UNVERIFIED (IQ assembly module to confirm) |
| **Conformance (validation)** | Machine-checkable canon enforcement | — (validation only; new gates land here) | `services/conformance/src/invariants.ts`, `static.test.ts`, `live.test.ts`, `authority.test.ts` | Code present |

> **Note on requested-but-absent paths.** The task named a `packages/continuity` — no such package exists at the audited SHA. Continuity is owned by `services/continuity` plus the durable writer `packages/hermes-spine-memory`, which is canon-correct (continuity is a governed scope of the one Spine, not a separate product). This is recorded as a naming clarification, not a gap.


### Canonical Contract Chain

The canon flows one intent through a fixed chain of contracts. The rule is **no context proliferation**: existing type names (`ActiveContextBundle`, `Entity360Projection`, `SharedWorkbenchProjection`, `ExecutionPlan`, `GovernanceDecision`, `ReconciliationResult`, `PromotionEnvelope`) are the *canonical* contracts — the design maps canon names **onto** them and forbids inventing parallel objects. The full canonical-contract → existing-type mapping and TypeScript signatures live in the **Data Models** section below; this subsection shows only the chain topology.

```mermaid
graph LR
    CTC["CompiledTenantConfig"] --> CB["ConnectionContract /<br/>ConnectionBinding"]
    CB --> AM["ActivationManifest"] --> LP["LoadPlan"]
    LP --> CE["CanonicalEntity /<br/>CanonicalField"]
    CE --> SC["SpineContext"] --> WC["WorkbenchComposition"]
    WC --> CBN["ContinuityBundle"] --> TP["TwinProposal"]
    TP --> CI["CapabilityInvocation"] --> GD["GovernanceDecision"]
    GD --> EP["ExecutionPlan"] --> OE["OutcomeEvent"]
    OE --> SM["SyncMutation"] --> PD["PromotionDecision"]
    PD --> SS["Canonical Spine State"]
    SS -.re-enters continuity.-> SC
```

The chain resolves onto existing types (no parallel objects). The full canonical-contract → existing-type mapping table and the TypeScript signatures for each contract are specified in the **Data Models** section.

### Closed-Loop Wiring

This subsection wires the two runtime paths into one loop and shows the low-level return-path wiring against the existing contracts.

#### The IW-Loop (both paths, one loop)

```mermaid
graph TD
    subgraph A["PATH A — reality ingestion"]
        A1["External Source"] --> A2["Authorized Connection"] --> A3["Loader"] --> A4["Normalizer"] --> A5["Entity Resolution"] --> A6["Governance / Promotion Evaluation"] --> A7["SPINE"] --> A8["Projection / Workbench"]
    end
    subgraph B["PATH B — cognition, execution, return"]
        B1["Human / Host → IW-One-Auth → Workbench / Gateway"] --> B2["Runtime (OmniRoute fork)"] --> B3["Spine Tools → context assembly"] --> B4["Governed Evidence Bundle"] --> B5["Model / Agent"] --> B6["Twin Proposal"] --> B7["Capability Fabric"] --> B8["Plan Builder / Draft ExecutionPlan"] --> B9["Governance approves exact plan version"] --> B10["Approved Immutable ExecutionPlan"] --> B11["Hermes"] --> B12["Runtime Adapter / Tool"] --> B13["External Provider"]
        B13 --> B14["Verification"] --> B15["Reconciliation"] --> B16["Loader"] --> B17["Normalizer"] --> B18["Governed Promotion Evaluation"] --> B19["SPINE"] --> B20["Projection refresh"]
    end
    A7 -. same authoritative Spine .-> B19
```

#### Account Follow-Up Loop — milestone slice

The first proof narrows the loop to one CRM follow-up outcome (`spineworkspace-runtime-conformance.md`, *Active execution mandate*). Path A ingests one real Account; Path B proposes, approves, dispatches one non-destructive CRM follow-up task, then verifies and returns.

```mermaid
sequenceDiagram
    participant CRM as Real CRM
    participant Loader as Loader/Normalizer/Pipeline
    participant Spine as Spine
    participant WB as Account 360 / My Queue
    participant Twin as Twin
    participant Fabric as Capability Fabric
    participant Gov as Governance
    participant Hermes as Hermes
    participant Adapter as Runtime Adapter

    CRM->>Loader: ingest account (Path A)
    Loader->>Spine: governed promotion → canonical Account
    Spine->>WB: projection hydrate (provenance + owner)
    WB->>Twin: operator asks for follow-up (Path B)
    Twin->>Fabric: TwinProposal (evidence-backed)
    Fabric->>Gov: Draft ExecutionPlan (planHash)
    Gov->>Hermes: Approved immutable plan (hash bound)
    Hermes->>Adapter: dispatch follow-up task
    Adapter->>CRM: create task (non-destructive)
    CRM-->>Hermes: provider ACK (dispatch evidence only)
    Hermes->>Loader: OutcomeEvent → verify (webhook/poll/read-after-write)
    Loader->>Spine: reconcile → PromotionDecision → canonical outcome
    Spine->>WB: refresh — task shows completed only after reconciliation
```

#### Low-level wiring: OutcomeEvent → Sync → Promotion → Spine → continuity

Pseudocode for the return path, wiring the **existing** `reconciliation.ts` + `promotion.ts` contracts into `services/connector-sync` / `services/pipeline` / `services/spine`. This adds *wiring and enforcement*, not new context objects.

```typescript
// return-path.ts — closed-loop wiring (conformance target; extends existing contracts)
import type { ExecutionPlan } from "@spineworkspace/capability"; // execution-plan.ts
import {
  reconcile,                 // reconciliation.ts (existing)
  isPresentableAsComplete,   // reconciliation.ts (existing)
  buildPromotionEnvelope,    // promotion.ts (existing)
  projectionInvalidationKeys // promotion.ts (existing)
} from "@spineworkspace/capability";

// OutcomeEvent = provider ACK + independently observed effects. ACK alone is NOT completion.
async function ingestOutcome(evt: OutcomeEvent, plan: ExecutionPlan, decision: GovernanceDecision) {
  // GATE-11: verification is mandatory. Observe provider reality (webhook/poll/read-after-write).
  const observed = await observeProviderEffects(evt);              // services/connector-sync / webhook-ingress

  // SyncMutation: reconcile expected (plan.effects) against observed. HTTP 2xx != truth.
  const reconciliation = reconcile({
    executionId: evt.executionId, plan, observedEffects: observed, providerError: evt.error,
  });

  // GATE-11: never present completion before reconciled/promoted.
  if (!isPresentableAsComplete(reconciliation.state)) {
    return markWorkbench(evt, "verification_pending"); // honest state, per canon
  }

  // PromotionDecision: promotable is derived, never asserted by the caller.
  const envelope = buildPromotionEnvelope({
    plan, decision, reconciliation, executionId: evt.executionId, approvedBy: decision.approvedBy,
  });

  // GATE-10 + GATE-01: canonical write ONLY through the governed promotion path into canonical-store.
  if (envelope.promotable) {
    await pipeline.promote(envelope);        // services/pipeline → services/spine/canonical-store.ts
  } else {
    await spine.recordCognitiveEvidence(envelope); // HOLD/REJECT/NO_OP stays cognitive; provenance preserved
  }

  // Re-enter continuity: invalidate projections so Account 360 / My Queue rehydrate from Spine.
  for (const key of projectionInvalidationKeys(envelope)) await projection.invalidate(key);
  return markWorkbench(evt, envelope.promotable ? "completed" : "reconciliation_required");
}
```

Promotion policy resolves to exactly one canonical outcome, mapped onto the existing lifecycle:

```text
reconciled | promoted        → PROMOTE
partially_reconciled         → HOLD (record evidence, do not promote)
reconciliation_failed        → REJECT (preserve failure, no canonical write)
no observed effect + no-op   → NO_OP
```

## Components and Interfaces

Each subsection follows the same shape: **Canonical law** (verbatim), **Existing code location**, **Conformance risk**, **Contract to enforce**. The gate id (e.g. GATE-09) refers to the extended INVARIANTS table below.

### 1. Auth — IW-One-Auth + Gateway

- **Canonical law:** *"One SpineWorkspace identity plus authorized provider bindings, capability grants, and policy creates one governed access experience while preserving every downstream provider's authorization boundary."* (`spineworkspace-locked-canon.md`, *IW-One-Auth and ConnectionBinding*). Entry gate: *"Inbound headers may not override JWT-derived scope."* (`spineworkspace-runtime-conformance.md`, *Security and binding entry gates*).
- **Existing code:** `services/gateway`; `packages/auth`, `packages/rbac`. Trusted-header forwarding confirmed in `services/govern/src/index.ts` (`resolveActor` reads `x-tenant-id` / `x-workspace-id` / `x-actor-id`; *"a browser can never assert its own tenant"*).
- **Conformance risk:** a downstream service trusting `x-tenant-id` without proof the Gateway derived it from a validated session → tenant spoofing / cross-tenant read.
- **Contract to enforce:** `{tenant, workspace, principal, roles, grants}` derive from validated identity only; inbound scope headers are ignored unless signed/forwarded by the Gateway trust boundary. (**GATE-01 tenant isolation, static + live.**)

### 2. ConnectionBinding — authorized connection

- **Canonical law:** *"A `ConnectionBinding` represents the reusable authorization relationship…"* / *"This is capability federation, not credential copying."* (`spineworkspace-locked-canon.md`, *IW-One-Auth and ConnectionBinding*; *Host-connected MCP federation*).
- **Existing code:** `packages/connector-contracts`; `Connection` type in `packages/capability/src/contracts.ts`; `D1ConnectionLookup` used by `services/govern`.
- **Conformance risk:** credential/session copying across consumers; expired/revoked binding still invocable.
- **Contract to enforce:** binding is tenant/workspace-scoped and revocable; expired/revoked binding fails closed before execution. (**GATE-05 federated connectivity; GATE-07 bridge boundary.**)

### 3. Discovery

- **Canonical law:** *"Discovery is never automatic ingestion."* Correct order `DISCOVER → CLASSIFY → NORMALIZE → SUGGEST → CONSENT/AUTHORIZATION → BIND → USE`. (`spineworkspace-locked-canon.md`, *Discovery doctrine*).
- **Existing code:** `services/mcp-pool`, `services/connector` discovery paths; host discovery in `packages/host-platform-connector`.
- **Conformance risk:** discovery that writes canonical Spine state or fakes a count/fixture (`spineworkspace-runtime-conformance.md`, Phase 2: *"Discovery is real, not a timer, animation, hard-coded count, fixture…"*).
- **Contract to enforce:** discovery output is *availability metadata* only; persistence requires a governed writer with provenance; never a direct Spine write. (**GATE-05; static demo-entity check.**)

### 4. Loader

- **Canonical law:** *"Loader handles acquisition, ingestion, batching, incremental loading, streaming, retry, idempotency, source metadata, and provenance. Loader is not the canonical store."* (`spineworkspace-locked-canon.md`, §2 *Loader Runtime*).
- **Existing code:** `services/loader`, `packages/loader`.
- **Conformance risk:** Loader writing canonical entities directly, bypassing Normalizer → ER → promotion.
- **Contract to enforce:** Loader emits raw acquired records + provenance; it never establishes canonical operational state. (**GATE-02 canonical ingestion.**)

### 5. Normalizer

- **Canonical law:** *"Provider schemas must not determine the internal business model after normalization."* (`spineworkspace-locked-canon.md`, §3 *Normalization Engine*).
- **Existing code:** `services/normalizer`, `packages/normalizer`.
- **Conformance risk:** provider-specific fields leaking into canonical entities (e.g. `sfdc_*`, `hubspot_*`).
- **Contract to enforce:** output is provider-independent; provider-specific canonical fields are a finding. (**GATE-02; static provider-specific-field check.**)

### 6. Pipeline (Entity Resolution + Mapping Plane + canonical validation)

- **Canonical law:** *"`Mapping Plane + canonical validation` is an implementation substage between entity resolution and governed promotion; it never replaces the canonical Normalizer, Entity Resolution, Governance / Promotion Evaluation, or Spine writer boundaries."* (`spineworkspace-runtime-conformance.md`, Path A).
- **Existing code:** `services/pipeline`.
- **Conformance risk:** pipeline promoting to Spine without a governed promotion evaluation; non-deterministic entity resolution with no recorded confidence.
- **Contract to enforce:** ER is deterministic or records explainable confidence/ambiguity; promotion evaluation is mandatory before any Spine write. (**GATE-02, GATE-10.**)

### 7. Spine (+ Spine authoring rule)

- **Canonical law:** *"No provider, AI model, agent, workflow, or Workbench owns canonical organizational truth. Adaptive Spine owns it."* (`spineworkspace-locked-canon.md`, §4). Authoring rule: only governed Spine writers, after promotion evaluation, establish canonical state.
- **Existing code:** `services/spine/src/canonical-store.ts` (the single authorized writer), `entity-store.ts`, `neon-workbench.ts`.
- **Conformance risk:** direct Spine writes from Hermes, Twin, UI, capability implementations, or raw SQL from the AI runtime.
- **Contract to enforce:** canonical mutation is reachable **only** through the promotion path into `canonical-store.ts`; every other writer is a finding. (**GATE-01 Spine authority; static direct-write / Hermes→Spine / raw-SQL checks.**)

### 8. Business Context (Context Frame → Assembly → ContinuityBundle)

- **Canonical law:** *"The AI receives the governed bundle and need not know how it was physically assembled."* (`spineworkspace-locked-canon.md`, *Continuity assembly*). Spine Tools *"must not expose storage-oriented contracts"* (`spineworkspace-runtime-conformance.md`, Phase 3).
- **Existing code:** `services/context`, `services/context-fetch`; `packages/context`, `packages/context-contracts` (`assembleEntity360`, `ActiveContextBundle`, `PrincipalContext`, `ContextScope`).
- **Conformance risk:** a parallel context object; storage-shaped tools (`get_d1_row`, `read_kv`, `query_vector`); truth egress without policy.
- **Contract to enforce:** the assembled bundle **is** `ActiveContextBundle`; egress applies tenant/identity/role/purpose/sensitivity/minimization (Membrane A) before external cognition. (**GATE-06 semantic interface; GATE-03 unified continuity.**)

### 9. Capability Registry + Fabric

- **Canonical law:** *"The enterprise/Spine registry owns canonical capability identity. Providers are execution sources."* / *"Classify the capability, not the vendor."* (`spineworkspace-locked-canon.md`, §9; *Immutable architectural laws* 8–9).
- **Existing code:** `packages/capability/src/registry.ts`, `fabric.ts`, `catalog.ts`, `semantic-capability.test.ts`; `CapabilityContract` in `packages/contracts/src/capabilities/index.ts`.
- **Conformance risk:** provider identity leaking as capability identity; plane classification attached to a vendor rather than a capability; a process-local duplicate catalog becoming certification authority.
- **Contract to enforce:** capability identity + plane (operational|cognitive) are provider-independent; Fabric resolves identity→source. (**GATE-08 provider-independent capabilities.**)

### 10. OmniRoute federation

- **Canonical law:** *"Spine owns business reality. OmniRoute supplies the AI ecosystem that operates against it."* / *"Do not build a second generic router."* (`spineworkspace-locked-canon.md`, §11).
- **Existing code:** `packages/omni-router`, `packages/model-gateway`. Existing invariant `INV-08` (`SINGLE_ROUTER`) already guards this in `services/conformance/src/invariants.ts`.
- **Conformance risk:** Capability Fabric selecting a concrete provider/model (stacking a second router) — the exact failure `INV-08` and `static.test.ts` "INV-08 · one router" test enforce.
- **Contract to enforce:** Fabric emits a **route profile** + required capabilities (`ROUTE_PROFILES`); OmniRoute selects the concrete model. (**GATE-04 OmniRoute reuse — reuse existing INV-08.**)

### 11. Twin + TwinProposal

- **Canonical law:** *"Twin proposes; it never directly changes reality."* (`spineworkspace-locked-canon.md`, §6; *Immutable law* 12).
- **Existing code:** `services/twin-local`, `services/twin-orchestrator`.
- **Conformance risk:** Twin executing, writing Spine, or resolving/dispatching a capability directly.
- **Contract to enforce:** Twin output is a proposal record bound to evidence; consequential intent must enter `TwinProposal → Capability Fabric → Plan Builder → Governance → …`. (**GATE-09 execution responsibility; static Twin→provider execution check.**)

### 12. Governance — two gates

- **Canonical law:** Gate 1 (pre-proposal) `Authority + Scope + Policy → ALLOW_PROCEED | REQUIRE_PRE_APPROVAL | DENY`; Gate 2 (post-proposal) `Risk + Evidence + Confidence + Approval → AUTO_APPROVE | REQUIRE_HUMAN_APPROVAL | DENY`; *"Confidence never grants authority."* (`spineworkspace-locked-canon.md`, §7).
- **Existing code:** `services/govern/src/index.ts` → `packages/capability/src/governance.ts` (`GovernanceDecisionOutcome = allowed | denied | approval_required | bounded_delegation | blocked`; `PolicySnapshot.approvalRiskThreshold`). Existing invariant `INV-02` (`FAIL_CLOSED`) already enforces indeterminate → fail closed.
- **Conformance risk:** confidence upgrading authority; indeterminate resolving open; approval bound to an AI response rather than a plan version/hash.
- **Contract to enforce:** both gates present and un-collapsed; approval binds to exact `ExecutionPlan.planHash`; indeterminate/unknown fails closed. (**GATE-09; reuse INV-02, INV-03.**)

### 13. Plan Builder

- **Canonical law:** *"Governance approves the exact draft plan version; only the approved, immutable/versioned `ExecutionPlan` may leave the boundary for Hermes."* / *"No shorthand may omit the draft-plan boundary."* (`spineworkspace-locked-canon.md`, §8).
- **Existing code:** `packages/capability/src/execution-plan.ts` (deep-frozen object graph + `planHash` re-derived by Hermes).
- **Conformance risk:** mutating a plan after approval; Hermes accepting a plan whose hash does not match the approved decision.
- **Contract to enforce:** plan is immutable; `GovernanceDecision.planHash === ExecutionPlan.planHash`; material mutation invalidates approval. (**GATE-09; correctness property PBT-plan-immutability.**)

### 14. Hermes

- **Canonical law:** *"Hermes does not resolve semantic capabilities, assemble continuity, make governance decisions, select AI models, mutate Spine directly, reconcile provider state, or own AI reasoning."* Scope frozen `RECEIVE → RESOLVE RUNTIME → VALIDATE → ROUTE → DISPATCH → TRACK → REPORT`. (`spineworkspace-locked-canon.md`, §14).
- **Existing code:** `services/hermes/src/orchestrator.ts`, `execution-engine.ts`, `authority.ts` (reads the authority record govern produced), `connector-adapter.ts`, `mcp-pool-adapter.ts`.
- **Conformance risk:** Hermes writing Spine, choosing models, resolving capabilities, or dispatching an unapproved/stale plan.
- **Contract to enforce:** Hermes receives only authorized plans, re-derives `planHash`, dispatches, tracks, reports; it emits a promotion **envelope**, never a canonical write. (**GATE-09; static Hermes→Spine mutation check.**)

### 15. Runtime Adapter / Tool

- **Canonical law:** *"Runtime Adapters/tools perform actual authorized external operations."* / *"Provider ACK ≠ Verified outcome."* (`spineworkspace-locked-canon.md`, *Locked ownership boundary*; `spineworkspace-runtime-conformance.md`, mandatory trace).
- **Existing code:** `services/hermes/src/connector-adapter.ts`, `mcp-pool-adapter.ts`; `services/connector`, `packages/connectors`, `packages/adapters`.
- **Conformance risk:** treating a 2xx / provider ACK as completion; mock adapter fallback on a critical path.
- **Contract to enforce:** adapter reports dispatch evidence (provider object id, correlation id) only; completion requires reconciliation. (**GATE-11 closed loop; static mock-adapter-fallback check.**)

### 16. Outcome / Sync / Promotion

- **Canonical law:** *"A successful API call is not automatically canonical truth. Promotion considers … producing exactly one of: PROMOTE / HOLD / REJECT / NO_OP."* (`spineworkspace-locked-canon.md`, *Execution and outcome reconciliation*).
- **Existing code:** `packages/capability/src/reconciliation.ts` (`ExecutionLifecycleState`, `isPresentableAsComplete`), `promotion.ts` (`buildPromotionEnvelope`, `promotable`, `projectionInvalidationKeys`); `services/connector-sync`, `services/webhook-ingress`, `services/pipeline`, `services/loader`.
- **Conformance risk:** promoting a partially reconciled/failed execution; non-idempotent outcome ingestion producing duplicate canonical records.
- **Contract to enforce:** `promotable = isPresentableAsComplete(state)`; outcome ingestion keyed by idempotency/correlation. (**GATE-10, GATE-11; PBT promotion policy + idempotent ingestion.**)

### 17. Workbench projection

- **Canonical law:** *"Every Workbench uses the same Spine. Only the projection changes… A Workbench is never a source of truth or a separate domain database."* (`spineworkspace-locked-canon.md`, §15; *Immutable law* 16). Milestone rule: base Workbench must be useful from Spine state when model routing is unavailable.
- **Existing code:** `services/projection`, `packages/projection-engine`, `packages/projection-contracts` (`SharedWorkbenchProjection`), `packages/workbenches`.
- **Conformance risk:** Account 360 / My Queue becoming a parallel store; UI reading a provider or DB directly.
- **Contract to enforce:** projection reads Spine-owned state only; refresh is driven by `projectionInvalidationKeys`. (**GATE-01, GATE-11; static UI→provider execution check.**)


## Data Models

The canonical contracts are **not** new types — each canon name maps onto an existing frozen type. This section makes that binding explicit: the mapping table, then TypeScript signatures for the canonical contract chain that reference the existing types they realize. Introducing a parallel object outside these packages is a conformance finding (**GATE-06 / GATE-03**).

### Canonical contract → existing type mapping

| Canonical contract | Existing type (do not duplicate) | Location |
|---|---|---|
| CompiledTenantConfig | tenant config / policy snapshot | `services/tenants`; `PolicySnapshot` in `packages/capability/src/governance.ts` |
| ConnectionContract | `ConnectionBinding` (reusable auth relationship) | `packages/connector-contracts`; `Connection` in `packages/capability/src/contracts.ts` |
| ActivationManifest | connector activation manifest | `services/connector`, `packages/connector-contracts` |
| LoadPlan | Loader ingestion plan | `services/loader`, `packages/loader` |
| CanonicalEntity / CanonicalField | canonical entity model | `packages/spine-entities`, `packages/spine-schema`; `ProjectedEntity` (projection view) in `packages/contracts/src/projections/index.ts` |
| SpineContext | `EntityContext`, `Entity360Projection` | `packages/context-contracts/src/entity-context.ts`, `entity360-formation.ts` |
| WorkbenchComposition | `SharedWorkbenchProjection` | `packages/contracts/src/projections/index.ts` |
| ContinuityBundle | `ActiveContextBundle` | `@spineworkspace/context-contracts` (`ACTIVE_CONTEXT_CONTRACT_VERSION = "active-context.v1"`), re-exported by `packages/contracts` |
| TwinProposal | Twin proposal record | `services/twin-orchestrator`, `services/twin-local` |
| CapabilityInvocation | `ResolvedCapability` → resolved route | `packages/capability/src/fabric.ts`, `resolution.test.ts`; `ResolvedCapability` in `packages/contracts/src/projections/index.ts` and `packages/capability/src/contracts.ts` |
| GovernanceDecision | `GovernanceDecision` | `packages/capability/src/governance.ts` |
| ExecutionPlan | `ExecutionPlan` (deep-frozen + `planHash`) | `packages/capability/src/execution-plan.ts` |
| OutcomeEvent | `ReconciliationResult` + `ObservedEffect` | `packages/capability/src/reconciliation.ts` |
| SyncMutation | reconciliation → Loader re-ingestion | `services/connector-sync`, `services/webhook-ingress`, `services/loader` |
| PromotionDecision | `PromotionEnvelope` (`promotable`), promotion outcome | `packages/capability/src/promotion.ts` |
| Canonical Spine State | canonical store | `services/spine/src/canonical-store.ts` |

> **Anti-proliferation rule.** `AssembledContext` / `ActiveContext` / `Entity360` / `ActiveContextBundle` are the *same* canonical `ContinuityBundle` concept realized as `ActiveContextBundle` (assembled from `Entity360Projection`). Any new "context" object introduced outside `@spineworkspace/context-contracts` is a conformance finding (**GATE-06 / GATE-03**).

### Canonical contract type signatures

The signatures below are the shapes the conformance contract tests assert against. They alias existing types rather than redefine them; field lists are illustrative of the frozen contracts, not a new schema.

```typescript
// All canonical contracts alias existing frozen types — no parallel definitions.

// CompiledTenantConfig → PolicySnapshot (packages/capability/src/governance.ts)
type CompiledTenantConfig = PolicySnapshot; // tenant policy + approvalRiskThreshold + grants

// ConnectionContract → ConnectionBinding / Connection (packages/connector-contracts, capability/contracts.ts)
interface ConnectionBinding {
  bindingId: string;
  tenantId: string;
  workspaceId: string;
  provider: string;
  scopes: string[];
  status: "active" | "expired" | "revoked"; // non-active fails closed before execution
}

// ActiveContextBundle / ContinuityBundle → @spineworkspace/context-contracts (active-context.v1)
interface ActiveContextBundle {
  contractVersion: "active-context.v1";
  principal: PrincipalContext;
  scope: ContextScope;             // tenant / workspace / purpose / sensitivity
  entity360: Entity360Projection;  // assembled, not storage-shaped
  provenance: EvidenceProvenance[];
}
type ContinuityBundle = ActiveContextBundle; // same concept, one realization

// TwinProposal → Twin proposal record (services/twin-*) — proposes, never executes
interface TwinProposal {
  proposalId: string;
  evidenceRefs: string[];          // bound to governed evidence bundle
  proposedIntent: string;
  // no execution authority, no Spine write, no capability dispatch
}

// CapabilityInvocation / ResolvedCapability → capability/fabric.ts, contracts.ts
interface ResolvedCapability {
  capabilityId: string;            // provider-independent identity
  plane: "operational" | "cognitive";
  routeProfile: string;            // Fabric emits a profile; OmniRoute picks the model
}

// GovernanceDecision → packages/capability/src/governance.ts
interface GovernanceDecision {
  decision: "allowed" | "denied" | "approval_required" | "bounded_delegation" | "blocked";
  planHash: string;                // binds approval to the exact ExecutionPlan version
  approvedBy?: string;
}

// ExecutionPlan → packages/capability/src/execution-plan.ts (deep-frozen)
interface ExecutionPlan {
  readonly planHash: string;       // re-derived by Hermes; mutation invalidates approval
  readonly steps: ReadonlyArray<PlanStep>;
  readonly effects: ReadonlyArray<ExpectedEffect>;
}

// OutcomeEvent / ReconciliationResult → packages/capability/src/reconciliation.ts
interface OutcomeEvent {
  executionId: string;
  correlationId: string;           // idempotency key for re-ingestion
  providerAck?: unknown;           // ACK is dispatch evidence only, NOT completion
  error?: ProviderError;
}
interface ReconciliationResult {
  executionId: string;
  state: ExecutionLifecycleState;  // isPresentableAsComplete(state) gates promotion
  observedEffects: ObservedEffect[];
}

// SyncMutation → reconciliation feeding Loader re-ingestion (services/connector-sync)
interface SyncMutation {
  correlationId: string;
  observedEffects: ObservedEffect[];
}

// PromotionDecision / PromotionEnvelope → packages/capability/src/promotion.ts
interface PromotionEnvelope {
  promotable: boolean;             // derived from reconciliation state, never asserted
  outcome: "PROMOTE" | "HOLD" | "REJECT" | "NO_OP";
  projectionInvalidationKeys: string[];
}

// CanonicalEntity / CanonicalField → packages/spine-entities, spine-schema
interface CanonicalEntity {
  entityId: string;                // one source id resolves to exactly one canonical entity
  type: string;                    // provider-independent canonical type
  fields: Record<string, CanonicalField>;
  provenance: EvidenceProvenance[];
}
```

## Error Handling

Every failure boundary in the canon is **fail-closed**: uncertainty, indeterminacy, or unverified success must never advance to a canonical write or a "completed" projection. This maps directly to the conformance runtime test category and the closed-loop invariants. Each scenario below names its condition, response, and recovery.

### Indeterminate governance decision

- **Condition:** Gate 1 or Gate 2 cannot resolve authority/scope/policy (missing grant, unresolvable actor, unknown risk).
- **Response:** Decision resolves to `denied` / `approval_required` / `blocked` — never `allowed` or `bounded_delegation`. Confidence never upgrades authority. (**GATE-09, reuse INV-02 fail-closed.**)
- **Recovery:** Emit a traceable audit event; route to human approval where policy allows; no proposal proceeds to a plan.

### Unmet capability floor

- **Condition:** A required capability/plane cannot be resolved to an authorized executable source, or the resolved route lacks a required capability.
- **Response:** Fail closed before plan construction; no partial or best-effort dispatch. (**GATE-08.**)
- **Recovery:** Surface the missing capability as a finding; do not substitute a vendor-specific fallback.

### Provider ACK is not completion

- **Condition:** Adapter receives a provider ACK / HTTP 2xx but effects are not independently observed.
- **Response:** Treat ACK as dispatch evidence only; workbench state stays `verification_pending`. Completion is never set on ACK. (**GATE-11.**)
- **Recovery:** Verification (webhook / poll / read-after-write) must observe effects before reconciliation.

### Timeout / partial / uncertain outcome states

- **Condition:** Verification times out, or reconciliation yields `partially_reconciled`, or effects are ambiguous.
- **Response:** `partially_reconciled → HOLD` (record evidence, no promotion); `reconciliation_failed → REJECT` (preserve failure, no canonical write); timeout stays `verification_pending`. No path presents completion. (**GATE-10, GATE-11.**)
- **Recovery:** Retry verification idempotently by `correlationId`; escalate persistent uncertainty as a finding.

### Reconciliation-required

- **Condition:** Outcome cannot be presented as complete (`!isPresentableAsComplete(state)`).
- **Response:** Workbench shows `reconciliation_required`; cognitive evidence is recorded via `spine.recordCognitiveEvidence`, never a canonical write. (**GATE-10, GATE-01.**)
- **Recovery:** Re-enter the loop through Loader → Normalizer → Promotion once effects are observed.

### Stale / mismatched plan hash

- **Condition:** Hermes re-derives a `planHash` that does not equal the approved `GovernanceDecision.planHash`, or a plan is mutated after approval.
- **Response:** Hermes rejects the plan; dispatch is refused. Approval binds to the exact immutable plan version. (**GATE-09.**)
- **Recovery:** Require a fresh draft plan and a new governance approval; the tampered plan is discarded and logged.

### Idempotent / duplicate outcome ingestion

- **Condition:** The same `OutcomeEvent` is redelivered (webhook retries, replays).
- **Response:** Ingestion keyed by idempotency/correlation id yields at most one logical canonical record. (**GATE-11.**)
- **Recovery:** Redeliveries are no-ops beyond the first reconciled promotion; audit records the dedup.

### Cross-tenant / isolation failure

- **Condition:** A request from tenant A references tenant B's entity/binding/provider object, or an inbound header attempts to override JWT-derived scope.
- **Response:** Deny with zero cross-tenant reads, writes, or provider calls; inbound scope headers are ignored unless Gateway-signed. (**GATE-01.**)
- **Recovery:** Emit an isolation-denial audit trace; no state change occurs.

## Conformance Gate Design

The 12 mandatory gates (`spineworkspace-runtime-conformance.md`, *Mandatory conformance gates*) are designed as **additions** to `services/conformance/src/invariants.ts`, reusing its `Invariant` type, `Severity` (`stop-ship` | `material`), `AuthorityStatus` (`verified` | `unverified`), `describeFailure`, and precedence discipline. Existing `INV-01…08` are retained; the new gates get ids `GATE-01…12` and are appended to the `INVARIANTS` record. Several gates **reuse** an existing invariant (noted).

> Authority discipline (from `invariants.ts`): a `stop-ship` gate whose canon citation is not yet confirmed against the controlling document must be `authority: "unverified"`, which is **blocking** — a provenance gap must not become an authorization bypass. New gates below cite the steering canon; their `authority` starts `verified` against the two steering documents and is re-confirmed against `docs/canonical/` during Phase 1 (per `authority.test.ts` "every concrete cited path exists").

### Extended INVARIANTS table

| id | statement | canon quote (source) | authority | severity | static check | live check |
|---|---|---|---|---|---|---|
| **GATE-01** Spine authority | Canonical business context is owned only by Spine; no other component is a competing source of truth. | *"SPINE OWNS TRUTH."* (locked-canon, *Mandatory closed-loop invariants*) | verified | stop-ship | search: canonical writes outside `services/spine/canonical-store.ts` | probe: projection reads map to Spine records |
| **GATE-02** Canonical ingestion | Operational state follows `Source→Connection→Loader→Normalizer→ER→Governance/Promotion→Spine→Projection`; no stage/writer bypassed. | locked-canon, *Immutable law 3* | verified | stop-ship | search: Loader/Normalizer direct Spine writes | trace: ingestion stages present with provenance |
| **GATE-03** Unified continuity | Human/Org/AI continuity are governed scopes of one Spine, not separate memory products. | locked-canon, *Immutable law 3 / One Spine* | verified | stop-ship | search: separate memory DB / parallel context object | probe: continuity resolves from Spine scope |
| **GATE-04** OmniRoute reuse | Existing model/agent/MCP routing is reused; Fabric emits a route profile, not a concrete model. | locked-canon, §11 | verified | stop-ship | **reuse INV-08** (`SINGLE_ROUTER`, existing) | **reuse INV-01/INV-04** (family contract, disclosure) |
| **GATE-05** Federated connectivity | MCP Pool federates only MCP metadata/manifests/health/routing; Fabric owns enterprise capability resolution. | conformance-program, gate 5 | verified | stop-ship | search: MCP Pool writing org data / duplicate OAuth registration | probe: MCP Pool exposes metadata only |
| **GATE-06** Semantic Spine interface | Spine Tools expose business meaning, never storage internals. | conformance-program, Phase 3 (forbidden `get_d1_row`, `read_kv`, `query_vector`) | verified | stop-ship | search: storage-shaped tool names exposed to runtime | probe: tool responses carry evidence/provenance |
| **GATE-07** Continuity Bridge boundary | Bridge exchanges context/capabilities/continuity but never owns/durably preserves it or exchanges credentials. | locked-canon, §12 (*"The Bridge federates capabilities, not credentials."*) | verified | stop-ship | search: raw credential/session exchange in Bridge | probe: Bridge holds no durable canonical continuity |
| **GATE-08** Provider-independent capabilities | Enterprise capability identity + plane are independent of provider source. | locked-canon, *Immutable laws 8–9* | verified | stop-ship | search: provider-specific business-context API / vendor-keyed capability id | probe: same capability resolves across sources |
| **GATE-09** Execution responsibility | Twin proposes, Fabric resolves, Plan Builder drafts, Governance authorizes the exact plan version, Hermes coordinates, Adapters execute. | locked-canon, *Immutable laws 12–14*; §14 | verified | stop-ship | search: Twin→provider, UI→provider, Hermes semantic resolution | **reuse INV-02** (fail closed) + trace: `planHash` bound at approval |
| **GATE-10** Governed promotion & provenance | Promotion uses approval + immutable provenance + spawn-not-transform; outcome ∈ {PROMOTE,HOLD,REJECT,NO_OP}. | locked-canon, *Immutable laws 5–7*; *Execution and outcome reconciliation* | verified | stop-ship | search: cognitive record mutated in place (transform not spawn) | trace: `promotable` derived from reconciliation state |
| **GATE-11** Closed outcome loop | Every meaningful outcome follows `Provider→Verification→Reconciliation→Loader→Normalizer→Promotion→Spine→Projection`; transport success ≠ truth. | locked-canon, *Immutable law 15* | verified | stop-ship | search: completion set on provider ACK / 2xx | trace: `submitted`→`completed` only after reconciliation |
| **GATE-12** Existing ecosystem first | Usable models/agents/MCPs/workflows/provider APIs are reused or federated, not rebuilt. | locked-canon, *Immutable law 20*; non-goals | verified | material | search: second router / marketplace / memory product / connector-per-workbench | review: build/reuse boundary honored |

### Static conformance search checks

These implement the `describeFailure`-style source scans, added alongside `static.test.ts`. Each is `stop-ship` unless noted, and maps to the gate in parentheses.

1. **Direct Spine writes outside authorized services** (GATE-01) — canonical mutation reachable only from `services/spine/canonical-store.ts` via the promotion path.
2. **UI → provider execution** (GATE-09) — no Workbench/UI package issues a consequential provider call directly.
3. **Twin → provider execution** (GATE-09) — `services/twin-*` never dispatches/executes; it only proposes.
4. **Hermes → Spine mutation** (GATE-09/GATE-01) — `services/hermes/**` emits promotion envelopes, never canonical writes.
5. **Raw SQL from AI runtime** (GATE-06) — no raw `SELECT/INSERT/UPDATE` against canonical stores from runtime/model/agent code.
6. **Exposed provider credentials** (GATE-07) — **reuse INV-07** (`CREDENTIAL_REDACTION`); extend the source scan to Bridge/adapter payloads.
7. **Duplicate MCP / OAuth registration** (GATE-05) — one canonical registration per source; no per-consumer OAuth duplication.
8. **Provider-specific business-context APIs** (GATE-08) — no `get<Vendor>Context` / provider-keyed context endpoints.
9. **Hardcoded model / connector routing** (GATE-04/GATE-12) — no literal model ids or connector selection outside OmniRoute/Fabric config.
10. **Mock adapter fallbacks** (GATE-11) — no mock/simulated adapter reachable on a certification path (material→stop-ship on certification branch).
11. **Placeholder hooks** (GATE-11/GATE-12) — no `TODO`/`throw new Error("not implemented")` on the loop critical path.
12. **Static demo entities** (GATE-02) — no fixture/hardcoded Account or queue item substituting for Spine-backed projection.

```typescript
// static-canon.test.ts — additive; same describeFailure discipline as static.test.ts
it("GATE-01 · no canonical write outside the Spine writer", () => {
  const offenders = grepRepo(/\.(insert|update|upsert)\s*\(\s*['"`]canonical_/i, {
    exclude: ["services/spine/src/canonical-store.ts", "**/*.test.ts"],
  });
  expect(offenders, describeFailure("SPINE_AUTHORITY",
    `${offenders.length} canonical write(s) bypass services/spine/canonical-store.ts`)).toEqual([]);
});
```

## Verification and Evidence Model

### Evidence vocabulary (verbatim ladder)

Only these evidence-qualified states are used (`spineworkspace-runtime-conformance.md`, *Claim and maturity vocabulary*):

1. **Documented** — architecture/contract exists in current documentation.
2. **Code present** — implementation surface exists at the exact audited SHA.
3. **Statically verified** — build/type/schema/dependency/architecture checks pass.
4. **Runtime verified** — behavior demonstrated in a named environment with traceable evidence.
5. **Production certified** — positive, negative, failure, recovery, security, reconciliation scenarios pass under production-like conditions.

> No claim inherits deployment evidence from another SHA, artifact, repository, environment, or historical report. Until the canonical acceptance test passes, posture stays **Customer Zero / Controlled Beta**.

### Verification Matrix

Status values: `NOT_STARTED` / `IN_PROGRESS` / `PARTIAL` / `PASS` / `FAIL` / `BLOCKED`. Initial statuses reflect *code present but not yet runtime-verified* at the audited SHA — none may be `PASS` until every evidence column is filled for the named environment.

| Boundary | Canonical Law | Code Evidence | Static Search | Test | Runtime Proof | Status |
|---|---|---|---|---|---|---|
| Auth / Gateway | Headers never override JWT scope | `services/gateway`, `packages/auth`, `services/govern` resolveActor | header-override scan | tenant-isolation unit | cross-tenant denial trace | NOT_STARTED |
| ConnectionBinding | Federate, not copy credentials | `packages/connector-contracts`, `capability/contracts.ts` | credential-copy scan | binding revocation test | revoked-binding fails closed | NOT_STARTED |
| Loader/Normalizer | Provider-independent, no direct Spine write | `services/loader`, `services/normalizer` | GATE-02 scans | normalize contract test | ingestion trace w/ provenance | NOT_STARTED |
| Pipeline/ER | Deterministic or recorded confidence | `services/pipeline` | — | ER determinism test | one source id → one Account | NOT_STARTED |
| Spine | Spine owns truth | `services/spine/canonical-store.ts` | GATE-01 direct-write scan | writer-boundary test | projection maps to Spine | NOT_STARTED |
| Context/ContinuityBundle | One `ActiveContextBundle`, semantic tools | `packages/context-contracts`, `services/context*` | GATE-06 storage-tool scan | active-context compat test | governed bundle w/ scope | NOT_STARTED |
| Capability Fabric | Provider-independent identity | `packages/capability/src/fabric.ts`, `registry.ts` | GATE-08 vendor-id scan | resolution test | cross-source resolution | NOT_STARTED |
| OmniRoute | Route profile, not model | `packages/omni-router` | **INV-08** (existing) | static INV-08 (existing) | **INV-01/04** live (existing) | PARTIAL |
| Twin | Proposes, never executes | `services/twin-*` | GATE-09 Twin→provider scan | proposal-only test | no provider call from Twin | NOT_STARTED |
| Governance (2 gates) | Confidence ≠ authority; fail closed | `packages/capability/src/governance.ts` | — | governance.ts tests (existing) + INV-02 | indeterminate denial trace | PARTIAL |
| ExecutionPlan | Immutable + hash-bound | `packages/capability/src/execution-plan.ts` | plan-mutation scan | plan immutability PBT | stale-plan rejected at Hermes | NOT_STARTED |
| Hermes | Coordinates, never mutates Spine | `services/hermes/src/*` | GATE-09 Hermes→Spine scan | orchestrator test | dispatch trace, no canonical write | NOT_STARTED |
| Adapter | Executes; ACK ≠ complete | `services/hermes/connector-adapter.ts`, `services/connector` | mock-adapter scan | adapter contract test | provider object id captured | NOT_STARTED |
| Reconciliation/Promotion | 2xx ≠ truth; {PROMOTE,HOLD,REJECT,NO_OP} | `packages/capability/src/reconciliation.ts`, `promotion.ts` | completion-on-ACK scan | reconciliation tests (existing) + PBT | verified-only completion trace | NOT_STARTED |
| Projection/Workbench | Projection only, Spine-backed | `services/projection`, `packages/projection-engine` | UI→provider scan | projection contract test | refresh after invalidation | NOT_STARTED |

### Per-phase Kiro output template

Every conformance phase emits this fixed structure (per `spineworkspace-runtime-conformance.md`, *Evidence package required for each gate* + *Stop/go criteria*). Kiro produces it for each boundary/gate it works:

```text
GATE / BOUNDARY: <id + name>
CANON LAW:       "<verbatim quote>" — <source doc §clause>
AUDITED SHA:     <git sha> | source-tree hash: <hash> | env: <named env>
CODE EVIDENCE:   <repo paths at that SHA>
STATIC:          <check id> → PASS | FAIL (<detail>)
TEST:            <test id / command> → <pass/fail counts, skipped classification>
RUNTIME PROOF:   <correlation/trace ids, redacted> in <env>
NEGATIVE PROOF:  <denial/failure/isolation case> → fail-closed evidence
EVIDENCE STATUS: Documented | Code present | Statically verified | Runtime verified | Production certified
VERIFICATION:    NOT_STARTED | IN_PROGRESS | PARTIAL | PASS | FAIL | BLOCKED
FINDINGS:        <conformance findings + Repair Discipline state>
OWNER / RISK:    <named owner> | <unresolved risk>
```

### Repair Discipline

Where running code diverges from canon, the canon is **not** edited. Each divergence is a finding repaired as: **Finding → Confirm → Minimum Repair → Test → Runtime Verify → Update Evidence.** A canon violation is implementation debt or a release blocker, never an implicit architectural change (`spineworkspace-runtime-conformance.md`, *P2*).


## Testing Strategy

Testing maps the conformance program's five categories (`spineworkspace-runtime-conformance.md`, mandatory authorization/isolation + phase evidence) onto the **existing vitest setup** and the `services/conformance` service. The conformance service is the home for canon-enforcement tests; boundary services keep their own unit/contract tests.

**Property Test Library:** `fast-check` (TypeScript/vitest) for the correctness properties below.

### Unit
- Per-boundary logic in each package/service (e.g. `packages/capability/src/governance.test.ts`, `reconciliation.test.ts`, `execution-plan` immutability). Extend, do not replace.
- New unit tests for the wiring in `return-path.ts` (state → PROMOTE/HOLD/REJECT/NO_OP mapping).

### Contract
- Frozen-contract conformance in `packages/contracts` (`active-context-compat.test.ts` pattern) — assert `ActiveContextBundle`, `SharedWorkbenchProjection`, `ExecutionPlan`, `GovernanceDecision`, `ReconciliationResult`, `PromotionEnvelope` shapes are stable and provider-independent.
- `authority.test.ts` (existing meta-invariant) — every new gate citation resolves to a real controlling document; no archived source backs a stop-ship gate.

### Integration
- Path A slice: real CRM → Loader → Normalizer → Pipeline → promotion → `canonical-store` → projection, asserting one source id resolves to one Account with provenance.
- Path B slice: proposal → Fabric → plan → governance → Hermes dispatch → reconciliation → promotion → projection refresh, correlated by one `correlationId`.

### Security
- Mandatory authorization/isolation cases (`spineworkspace-runtime-conformance.md`, *Mandatory authorization and isolation tests (P0)*): tenant A→B, user A→B private continuity, role A→B action, agent→restricted capability, AI→restricted field, AI→prohibited egress, unapproved proposal→execution, modified/stale plan→Hermes, expired binding, provider result→direct canonical write, cognitive record→type transform. Each must fail closed and emit a traceable audit event.
- `INV-07` credential-redaction (existing live check) extended to Bridge/adapter artifacts.

### Runtime
- Live probes in `services/conformance/src/live.test.ts` (existing pattern, `CONFORMANCE_LIVE=1`) extended with GATE-01/05/06/09/11 gateway/trace probes.
- One correlated distributed trace across Path B carrying `tenant_id, workspace_id, principal_id, capability_id, proposal_id, approval_id, execution_plan_id, execution_id, connection_binding_id, correlation_id, trace_id` (never secrets), correlated to the Path A outcome.

## Correctness Properties

Property-based tests (fast-check) for invariants that generalize over inputs. Each is expressed as a universal statement and maps to a gate.

### Property 1: Promotion is presentable-as-complete iff lifecycle state is reconciled or promoted

**Invariant (GATE-10):** For all reconciliation results `r`, `buildPromotionEnvelope(...).promotable === isPresentableAsComplete(r.state)`, and a non-`{reconciled,promoted}` state never yields a canonical write.

**Generator strategy (fast-check):** `arbReconciliationResult()` produces `ReconciliationResult` values across the full `ExecutionLifecycleState` space (reconciled, promoted, partially_reconciled, reconciliation_failed, no-op).

**Assertion:** `promotable` is true exactly when the state is `reconciled` or `promoted`.

```typescript
fc.assert(fc.property(arbReconciliationResult(), (r) => {
  const env = buildPromotionEnvelope({ plan, decision, reconciliation: r, executionId: "e" });
  return env.promotable === ["reconciled","promoted"].includes(r.state);
}));
```

### Property 2: Governance fails closed on indeterminate authority

**Invariant (GATE-09, reuse INV-02):** For all actor/policy/capability inputs, if authority cannot be resolved, the outcome ∈ `{denied, approval_required, blocked}` — never `allowed` or `bounded_delegation`. Confidence never flips a deny to an allow.

**Generator strategy (fast-check):** `arbUnresolvableContext()` produces governance contexts with missing grants, unresolvable actors, or unknown risk — always underdetermined authority, with confidence values varied independently.

**Assertion:** The resolved decision is one of the fail-closed outcomes regardless of confidence.

```typescript
fc.assert(fc.property(arbUnresolvableContext(), (ctx) => {
  const d = evaluate(ctx);
  return ["denied","approval_required","blocked"].includes(d.decision);
}));
```

### Property 3: Outcome ingestion is idempotent under redelivery

**Invariant (GATE-11):** For all outcome events and any number of redeliveries with the same idempotency/correlation key, exactly one logical canonical record results.

**Generator strategy (fast-check):** `arbOutcomeEvent()` produces `OutcomeEvent` values with a stable `correlationId`, combined with a redelivery count `fc.integer({ min: 1, max: 8 })`.

**Assertion:** After N redeliveries the canonical record count for the correlation id increases by at most one.

```typescript
fc.assert(fc.property(arbOutcomeEvent(), fc.integer({ min: 1, max: 8 }), async (evt, n) => {
  const before = await countCanonical(evt.correlationId);
  for (let i = 0; i < n; i++) await ingestOutcome(evt, plan, decision);
  return (await countCanonical(evt.correlationId)) - before <= 1;
}));
```

### Property 4: Tenant isolation denies all cross-tenant access

**Invariant (GATE-01):** For all pairs of tenants A ≠ B and any request from A referencing B's entity/binding/provider object, the result is a denial with zero cross-tenant reads, writes, or provider calls.

**Generator strategy (fast-check):** `arbTenantPair()` produces distinct tenant pairs (A ≠ B) and `arbCrossTenantRequest()` produces requests targeting the other tenant's entities, bindings, or provider objects.

**Assertion:** The request is denied and observes zero cross-tenant reads and zero provider calls.

```typescript
fc.assert(fc.property(arbTenantPair(), arbCrossTenantRequest(), (pair, req) => {
  const res = handle(req.asTenant(pair.a).targeting(pair.b));
  return res.denied && res.crossTenantReads === 0 && res.providerCalls === 0;
}));
```

### Property 5: ExecutionPlan is immutable and Hermes rejects a mismatched plan hash

**Invariant (GATE-09, Plan Builder):** For all approved plans, any post-approval mutation changes `planHash`, and Hermes rejects a plan whose re-derived hash ≠ the approved `GovernanceDecision.planHash`.

**Generator strategy (fast-check):** `arbPlan()` produces valid `ExecutionPlan` values and `arbMutation()` produces material mutations of a plan (added/removed/changed steps or effects).

**Assertion:** Hermes accepts the untampered approved plan but rejects a mutated plan even when the stale approved `planHash` is reattached.

```typescript
fc.assert(fc.property(arbPlan(), arbMutation(), (plan, mutate) => {
  const approved = approve(plan);
  const tampered = mutate(plan);
  return hermesAccepts(approved) && !hermesAccepts({ ...tampered, planHash: approved.planHash });
}));
```

## Dependencies

- **Steering canon (authoritative):** `.kiro/steering/spineworkspace-locked-canon.md`, `.kiro/steering/spineworkspace-runtime-conformance.md`.
- **Conformance framework (extend, do not replace):** `services/conformance/src/invariants.ts`, `static.test.ts`, `live.test.ts`, `authority.test.ts`, `README.md`.
- **Frozen contracts:** `packages/contracts`, `packages/context-contracts`, `packages/connector-contracts`, `packages/projection-contracts`, `packages/capability`.
- **Runtime substrate (reuse):** `packages/omni-router`, `packages/model-gateway`.
- **Tooling:** vitest (existing), `fast-check` (property-based testing), `CONFORMANCE_LIVE` gateway probes.

## Implementation Order (first target: Account Follow-Up Loop)

1. **Phase 1 — baseline.** Confirm audited Git SHA → deployed artifact; produce the release evidence manifest; confirm each ownership-matrix path (resolve every `Code present: UNVERIFIED`); confirm new-gate citations against `docs/canonical/`.
2. **Phase 2 — Path A slice.** Prove one real CRM Account through ingestion to Account 360 / My Queue from Spine.
3. **Phase 3 — Spine Tools + OmniRoute.** Governed `ActiveContextBundle` assembly + route-profile-only Fabric (reuse INV-01/04/08).
4. **Phase 4 — governed execution + closed loop.** Twin proposal → plan → two-gate governance → Hermes → adapter → verification → reconciliation → promotion → projection refresh.
5. **Phase 5 — acceptance matrix.** Every controlled-beta scenario (isolation, stale plan, duplicate/idempotency, timeout, non-2xx, ambiguity, replay, recovery, continuity handoff) with correlated sanitized evidence.
6. **Gate landing.** Add `GATE-01…12` + static search checks to `services/conformance`; fill the Verification Matrix; hold posture at Customer Zero / Controlled Beta until every gate has complete positive + negative evidence.

Only after this loop passes in a production-like environment does connector/model/agent breadth expand — unless a change removes a demonstrated blocker or is urgent security remediation.
