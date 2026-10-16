# SpineWorkspace / Spine InnovTech — Canon

**Class:** CANON — this is the only document permitted to redefine architecture.
**Status:** CURRENT
**Effective:** 2026-08-31
**Source of authority:** the _SpineWorkspace Founder Canon, 31 August 2026_ — §0A Founder Decision
Register, §32 Canonical Vocabulary, §31A Supersession Map and Appendix C Founder Freeze Decisions.
This file is the repository's in-tree statement of that canon; where the two differ, the Founder
Canon governs and this file is corrected.
**Supersedes:** `PRODUCT_FRAMING_LOCK.md` (2026-08-25), `SPINEWORKSPACE_CANONICAL_PRODUCT_MANUAL.md`, and the Aug 1 canonical freeze **in the areas named in §7**.
**Changing this document requires an ADR under [`adr/`](adr/).**

**The constitutional product rule:**

```text
SPINEWORKSPACE
= Human Workbench
+ AI Workbench
+ Shared Business Context
+ Separate Human and AI Continuity
+ Governed Work and Execution
```

---

## 1. Positioning

**SpineWorkspace**

> The workspace where humans and AI work on the same business context, with separate continuity,
> governed execution, and one continuous work loop.

**Spine InnovTech Private Limited** (display: **Spine InnovTech**)

> The parent company and org — the entity layer above SpineWorkspace. The identity, connectivity,
> discovery, activation, Spine, capabilities, governance, execution and continuity required to make
> SpineWorkspace possible come from the platform layer beneath the product.

SpineWorkspace is the product and the platform. Spine InnovTech Private Limited is the parent
company and org (display name **Spine InnovTech**; legal/copyright line **© Spine InnovTech
Private Limited**). Never use Spine InnovTech as the product name; never use SpineWorkspace as the
parent company name. "Spine InnovLabs" is superseded (ADR-2026-10-16-01).

**Core principle**

> **Humans govern. AI helps. Spine preserves continuity.**

---

## 2. The Founder Canon — product model

```text
                    SPINEWORKSPACE
                         │
          ┌──────────────┴──────────────┐
          │                             │
   HUMAN WORKBENCH                AI WORKBENCH
   Primary user surface           AI operating surface
          │                             │
 Personal Contextual              AI Continuity
    Memory                         Memory
          │                             │
          └──────────┬──────────────────┘
                     │
             BUSINESS CONTEXT
               SPINE / MEMORY
                     │
              Shared Work State
                     │
              Spine Agents / Twin
```

### The invariant

> **Shared business reality; separate participant continuity; governed promotion between scopes.**

Humans and AI operate over the **same** Business Context Spine. They receive **different**
projections of it. They retain **separate** continuity. Nothing crosses between continuity scopes
except by governed promotion.

---

## 3. Canonical vocabulary

One meaning per term. Where the codebase currently uses a term differently, that is a gap
recorded in [`17-IMPLEMENTATION-ALIGNMENT-AND-GAP-REGISTER.md`](17-IMPLEMENTATION-ALIGNMENT-AND-GAP-REGISTER.md) — not a second definition.

| Term                                         | Definition                                                                                                                         |
| -------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------- |
| **SpineWorkspace**                           | The product. The workspace where humans and AI work on shared business context.                                                    |
| **Spine InnovTech Private Limited**          | Parent company / org name — the entity layer above SpineWorkspace (ADR-2026-10-16-01, superseding ADR-2026-09-28-01). Display name **Spine InnovTech**; legal/copyright line **© Spine InnovTech Private Limited. All rights reserved.** "Spine InnovLabs" is retired. The platform beneath the product is SpineWorkspace itself. |
| **Human Workbench**                          | The primary human operating experience.                                                                                            |
| **AI Workbench**                             | The AI operating environment over the same Business Context Spine.                                                                 |
| **Twin**                                     | The human-facing contextual AI coworker, operating **inside** the AI Workbench. Twin _is not_ the AI Workbench.                    |
| **Spine Agents**                             | Governed digital employees operating within the business context, carrying identity, authority, memory namespace and capabilities. |
| **Business Context / Organizational Memory** | The shared organizational reality and durable knowledge.                                                                           |
| **Personal Contextual Memory**               | The human's private continuity.                                                                                                    |
| **AI Continuity Memory**                     | AI's own continuing working memory.                                                                                                |
| **Business Context Spine**                   | The shared contextual substrate holding truth, work, events, relationships, decisions, evidence and organizational memory.         |
| **Shared Work State**                        | The medium through which Twin, Spine Agents and humans coordinate — not agent-to-agent re-explanation.                             |
| **Capability Fabric**                        | How an intent _could_ be performed.                                                                                                |
| **Governance**                               | Whether it _may_ be performed, and by whose authority.                                                                             |
| **Hermes**                                   | Reliable coordination of approved execution.                                                                                       |
| **Projection Engine**                        | The context → workspace compiler.                                                                                                  |
| **Continuity Pipeline**                      | Outcome back to verified organizational state.                                                                                     |
| **Spine Network MCP / Plugin**                | One customer-facing marketplace distribution and authenticated MCP entry into Spine Workspace. The 29 existing governed Spine semantic tools form the certified catalog target; public continuity/capability/memory extensions require separate authorization and ratification. The package/manifest technical identifier remains `iw-spine-network`. See [ADR-2026-10-10-01](adr/ADR-2026-10-10-01-spine-network-unified-marketplace.md). |
| **IW Spine Tools**                             | Internal public-tool capability family: governed Business Context Spine, Work, memory, knowledge, Twin interactions, and permitted actions; not a separate customer-required installation. |
| **IW Continuity Bridge**                       | Internal, transport-agnostic continuity and communication capability family (context exchange, handoffs, state relay) integrated behind Spine Network where securely exposed; not a second external MCP product. |

### Terms deliberately not carried forward

| Retired term                                        | Disposition                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              |
| --------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Twin Workbench**                                  | Superseded by **AI Workbench**. Twin is an actor within it, not the environment itself. See [ADR-2026-08-31-01](adr/ADR-2026-08-31-01-ai-workbench-supersedes-twin-workbench.md).                                                                                                                                                                                                                                                                                                                        |
| **Coworker**                                        | **Retired, absorbed into Twin.** It appeared as a numbered architectural layer in the superseded Product Manual (layer 9) and as a defined term in the Framing Lock (§9). The Founder Canon uses "coworker" only as a common noun describing Twin — _"Twin is the human-facing contextual AI coworker operating within the AI Workbench"_ — and Appendix C item 5 names the human-AI interface as **Twin**, with no Coworker beside it. Not a separate concept and not a second orchestration authority. |
| **AI Orchestrator** (as a monolith)                 | Retired. Responsibilities stay separated across Twin, model routing, ADK, agents, Capability Fabric, Governance and Hermes.                                                                                                                                                                                                                                                                                                                                                                              |
| **"Spine database"** as the product definition      | Retired. The Spine is a continuity substrate, not a database product.                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| **Provider success as final truth**                 | Retired. Execution closes only after verification and reconciliation.                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| **MCP as the core data plane**                      | Retired. MCP is one capability transport; the Projection API is the Workbench data plane.                                                                                                                                                                                                                                                                                                                                                                                                                |
| **Continuity Bridge as the full product**           | Retired. It is a bounded communication/continuity subsystem within the unified **Spine Network** marketplace entry (ADR-2026-10-10-01), not a separate product or new memory authority. |
| **A blank, manually-built workspace as onboarding** | Retired. Onboarding goes from blank state to useful work.                                                                                                                                                                                                                                                                                                                                                                                                                                                |

### The dual-workbench context model

Both Workbenches read the same Business Context and receive different projections plus different
continuity augmentation. This is the mechanism behind the invariant.

```text
Human Active Context           AI Active Context
=                              =
Business Context Projection    Business Context Projection
+ Personal Contextual Memory   + AI Continuity Memory
+ Current Work                 + Current Objective
+ Current Interaction Context  + Current Work State
+ Authorized Knowledge/        + Evidence
  Evidence                     + Authority Envelope
+ Policy                       + Available Capabilities
+ Capabilities                 + Agent Runtime State
```

This is why the two sides can collaborate without collapsing privacy, inference and organizational
truth into one memory store.

### The constitutional memory rule

```text
User thought  ≠  AI inference  ≠  Organizational truth
```

A Personal Contextual Memory item stays personal unless deliberately shared or promoted. An AI
Continuity Memory item stays AI working continuity unless promoted through the Triage / Governance
/ write path. Organizational Memory is durable business memory only after the organization accepts
it into the governed Business Context Spine.

---

## 4. Human–AI work loop

```text
Organization Intent → Goals / KPIs → Business Context → Work → Human + AI
  → Decision / Proposal → Governed Action → Outcome → Verification
  → Reconciliation → Memory / Continuity → Next Work
```

Humans remain responsible for consequential business decisions. AI reduces context assembly,
repetitive work and context switching — operating as a capable digital teammate, never an
independent authority.

Execution is **not** complete because a provider returned success. It closes only after
re-ingestion → verification → reconciliation → governed Spine update → rehydration.

---

## 5. Platform stack

What SpineWorkspace provides beneath the product.

**Dynamic Tenant Binding Fabric** ([`adr/ADR-2026-10-08-02-dynamic-tenant-binding-fabric.md`](adr/ADR-2026-10-08-02-dynamic-tenant-binding-fabric.md)): One Access authenticates a principal. A runtime membership lookup binds that principal to an authorized tenant and workspace — never a static default, YAML membership list, or Customer Zero fallback. Flow D turns discovered hosts, connectors, MCP, agents, tools, and capability grants into usable bindings only after ownership, consent, scope, and policy are verified. Context Assembly, Workbench, Twin, and governed execution then run inside that tenant's isolated Spine Fabric. Customer Zero is an ordinary tenant on this fabric. Compiled configuration defines platform behavior; runtime bindings define each tenant's authorized estate.

```text
One Access — Authenticated Principal
        │
        ▼
Dynamic Tenant / Workspace Resolver
  (runtime membership — no static default tenant)
        │
        ├── Tenant A → Workspace(s) → discovered hosts + approved bindings
        ├── Tenant B → Workspace(s) → discovered hosts + approved bindings
        └── Tenant N → Workspace(s) → discovered hosts + approved bindings
        │
        ▼
Flow D — Host · Connector · MCP · Agent · Tool · Capability · Grants
        │
        ▼
Shared Spine Fabric (logically isolated per tenant)
        │
        ▼
Context Assembly → Workbench + Twin → Governed Execution
```

```text
IW One Auth
    ↓
Ecosystem Connectivity
    ↓
Discovery
    ↓
Activation
    ↓
Ingestion / Normalization
    ↓
Business Context Spine
    ↓
Projection / Context Assembly
    ↓
Human Workbench + AI Workbench
    ↓
Capability Fabric
    ↓
Governance
    ↓
Hermes / Execution
    ↓
Source Systems
    ↓
Re-ingestion
    ↓
Verification
    ↓
Reconciliation
    ↓
Spine / Continuity / Next Work
```

### Standing separations

These are load-bearing and must not be collapsed:

- **Capability Fabric → Governance → Hermes.** Capability states what _could_ be done and holds
  no authority. Governance decides. Hermes coordinates approved execution and reads its authority
  from Governance, never from itself. _This separation is already substantially correct in the
  codebase and should not be redesigned._
- **Hermes never performs an arbitrary canonical Spine write.** It produces execution results,
  evidence and outcome events. Sync, verification, reconciliation and the governed writer commit
  canonical truth.
- **No central orchestrator.** Responsibilities stay separated across Twin, model routing, ADK,
  agents, Capability Fabric, Governance and Hermes. A single central brain is invalid.
- **MCP is one capability transport**, not the data plane. The Adaptive Spine is truth; the
  Projection API is the Workbench data plane.

---

## 6. Experience first

The user experiences relevant work, assembled context, evidence, recommendations, collaboration,
decisions, approvals and verified outcomes.

The platform internally handles projection, UI composition, AI context assembly, OODA, model
routing, ADK, agent runtime, MCP, Capability Fabric, Governance, Hermes, execution, sync,
verification and reconciliation.

**The architecture is complex so the experience does not have to be.** OODA, the UI composition
pipeline and the AI context composition pipeline are internal mechanisms — real, first-class, and
invisible to the user.

"One channel" means **one coordination fabric across many surfaces** — not one chat interface.

---

## 7. Supersession map

What this document changes relative to earlier repository artifacts:

| Area                     | Earlier position                        | Canon position                                                                                          |
| ------------------------ | --------------------------------------- | ------------------------------------------------------------------------------------------------------- |
| AI operating environment | "Twin Workbench" — per-user, Twin-owned | **AI Workbench** — hosts Twin _and_ Spine Agents                                                        |
| Continuity scopes        | Two: personal, org                      | **Three:** Business/Organizational, Personal Contextual, AI Continuity                                  |
| Personal context         | Not a plane; a memory namespace         | **Personal Contextual Spine** — a first-class plane                                                     |
| Spine Agents             | Named; effectively domain agents        | First-class governed actors with identity, authority, memory namespace, capabilities, shared Work state |
| Agent cooperation        | Unspecified                             | Through **shared Work / context / evidence state**                                                      |
| Primary product identity | SpineWorkspace Workbench                 | **SpineWorkspace**                                                                                      |
| Coworker                 | Numbered architectural layer            | **Unresolved — pending founder decision** (§3)                                                          |

Everything in the Aug 1 freeze not listed above is **retained** as the implementation baseline.

---

## 8. Related documents

- [`07-FULL-ARCHITECTURE-ASCII-MAP-AND-FLOWS.md`](07-FULL-ARCHITECTURE-ASCII-MAP-AND-FLOWS.md) — **mandatory** full ASCII map: YAML boot-first, four definitive flows, truth–context linking, human entry, execution loop (consolidates operating pack; subordinate to this `00` file; adopted by [`adr/ADR-2026-10-06-03-mandatory-full-architecture-map.md`](adr/ADR-2026-10-06-03-mandatory-full-architecture-map.md))
- [`README.md`](README.md) — the CANON / ALIGNMENT doctrine and source precedence
- [`17-IMPLEMENTATION-ALIGNMENT-AND-GAP-REGISTER.md`](17-IMPLEMENTATION-ALIGNMENT-AND-GAP-REGISTER.md) — evidence-only gap register (includes **G-22** EffectiveConfig boot)
- [`adr/ADR-2026-10-08-02-dynamic-tenant-binding-fabric.md`](adr/ADR-2026-10-08-02-dynamic-tenant-binding-fabric.md) — Dynamic Tenant Binding Fabric (generic tenant lifecycle; Customer Zero is not a special product path)
- [`adr/`](adr/) — the decisions that produced this document
