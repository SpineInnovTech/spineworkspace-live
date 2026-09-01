# SpineWorkspace / IntegrateWise — Canon

**Class:** CANON — this is the only document permitted to redefine architecture.
**Status:** CURRENT
**Effective:** 2026-08-31
**Source of authority:** the *SpineWorkspace Founder Canon, 31 August 2026* — §0A Founder Decision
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

**IntegrateWise**

> The infrastructure platform that provides the identity, connectivity, discovery, activation,
> Spine, capabilities, governance, execution and continuity required to make SpineWorkspace
> possible.

SpineWorkspace is the product. IntegrateWise is the infrastructure underneath. Never use
IntegrateWise as the product name; never use SpineWorkspace as the company name.

**Core principle**

> **Humans govern. AI helps. Spine preserves continuity.**

---

## 1A. Business Context is the connective substrate

This is the constitutional statement of the product. Everything below it is mechanism.

> **Business Context is the only thing that connects the entire workspace to every other feature.
> Without business context, there is no meaning in working in SpineWorkspace.**

Business context is not one capability among many. It is what makes every other capability mean
something. A view without business context is a table. An action without business context is an
untyped write. A Twin without business context is a chatbot. An agent without business context is a
script. The Spine exists so that none of those are what the user gets.

### The Spine *is* the business contextual memory

The product is **not** "memory" as a feature, and IntegrateWise does not offer agentic memory or
personal memory as things in themselves.

> **The Spine is the business contextual memory. That is the product.**

Personal Contextual Memory and AI Continuity Memory remain first-class **separations**, and the
three-scope invariant in §3 holds unchanged. But their purpose is protective, not promotional: they
exist so that a user's private thinking and an AI's working inference **cannot silently become
organizational truth**. They are walls around business context, not parallel products beside it.

Read the constitutional memory rule in that light:

```text
User thought  ≠  AI inference  ≠  Organizational truth
```

The rule protects the middle thing the company actually sells.

### What this obliges

- **Business context leads everywhere.** It is the primary dimension of every surface, every
  action, and every ranking — not an attribute retrieved after the fact.
- **Priority is business priority.** Where work or actions compete for attention, objectives, goals
  and KPIs decide the order — never recency or screen position.
- **Business context is carried, not re-derived.** Any surface or action that cannot state the
  business context it operates on is not ready to act.
- **A feature that does not connect through business context is not part of the product.** It is a
  tool sitting next to it, which is the fragmentation SpineWorkspace exists to end.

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

| Term | Definition |
|---|---|
| **SpineWorkspace** | The product. The workspace where humans and AI work on shared business context. |
| **IntegrateWise** | The company, and the infrastructure platform beneath SpineWorkspace. |
| **Human Workbench** | The primary human operating experience. |
| **AI Workbench** | The AI operating environment over the same Business Context Spine. |
| **Twin** | The human-facing contextual AI coworker, operating **inside** the AI Workbench. Twin *is not* the AI Workbench. |
| **Spine Agents** | Governed digital employees operating within the business context, carrying identity, authority, memory namespace and capabilities. |
| **Business Context / Organizational Memory** | The shared organizational reality and durable knowledge. |
| **Personal Contextual Memory** | The human's private continuity. |
| **AI Continuity Memory** | AI's own continuing working memory. |
| **Business Context Spine** | The shared contextual substrate holding truth, work, events, relationships, decisions, evidence and organizational memory. |
| **Shared Work State** | The medium through which Twin, Spine Agents and humans coordinate — not agent-to-agent re-explanation. |
| **Capability Fabric** | How an intent *could* be performed. |
| **Governance** | Whether it *may* be performed, and by whose authority. |
| **Hermes** | Reliable coordination of approved execution. |
| **Projection Engine** | The context → workspace compiler. |
| **Continuity Pipeline** | Outcome back to verified organizational state. |

### Terms deliberately not carried forward

| Retired term | Disposition |
|---|---|
| **Twin Workbench** | Superseded by **AI Workbench**. Twin is an actor within it, not the environment itself. See [ADR-2026-08-31-01](adr/ADR-2026-08-31-01-ai-workbench-supersedes-twin-workbench.md). |
| **Coworker** | **Retired, absorbed into Twin.** It appeared as a numbered architectural layer in the superseded Product Manual (layer 9) and as a defined term in the Framing Lock (§9). The Founder Canon uses "coworker" only as a common noun describing Twin — *"Twin is the human-facing contextual AI coworker operating within the AI Workbench"* — and Appendix C item 5 names the human-AI interface as **Twin**, with no Coworker beside it. Not a separate concept and not a second orchestration authority. |
| **AI Orchestrator** (as a monolith) | Retired. Responsibilities stay separated across Twin, model routing, ADK, agents, Capability Fabric, Governance and Hermes. |
| **"Spine database"** as the product definition | Retired. The Spine is a continuity substrate, not a database product. |
| **Provider success as final truth** | Retired. Execution closes only after verification and reconciliation. |
| **MCP as the core data plane** | Retired. MCP is one capability transport; the Projection API is the Workbench data plane. |
| **Continuity Bridge as the full product** | Retired. It is the distribution/access boundary for external AI surfaces. |
| **A blank, manually-built workspace as onboarding** | Retired. Onboarding goes from blank state to useful work. |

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

## 3A. The four context actions

The OODA grammar made operable:

```text
OBSERVE  →  Store in Spine        →  organizational truth
ORIENT   →  Ask your Twin         →  understanding
DECIDE   →  Assign your Twin      →  proposal / prepared work
ACT      →  Approve               →  governed execution
```

> **These are not top buttons. They are inbuilt in every action.**

They are **ambient affordances**, not a toolbar: they appear against a specific owner — a record,
section, selection, signal or canvas object — and only where they legitimately apply. Availability
is a governed, per-context decision (`available` / `hidden` / `disabled` / `already canonical`)
carrying a readable reason, never a global on/off.

This is why OODA stays internal. The user performs natural work actions; the interface never
exposes four literal global controls.

**Twin does not own ACT.** The human owns consequential authority. Twin can prepare the action, the
capability layer can execute it, and Governance decides whether approval is required — but
accountability stays legible.

Every one of the four routes through the governed path:

```text
Intent → Twin Proposal → Capability Resolution → Policy Check
      → Approval (if required) → Execution → Provider Acceptance
      → Reconciliation → Spine Update
```

See [ADR-2026-09-01-01](adr/ADR-2026-09-01-01-context-actions-are-ambient.md).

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

What IntegrateWise provides beneath the product:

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

- **Capability Fabric → Governance → Hermes.** Capability states what *could* be done and holds
  no authority. Governance decides. Hermes coordinates approved execution and reads its authority
  from Governance, never from itself. *This separation is already substantially correct in the
  codebase and should not be redesigned.*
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

| Area | Earlier position | Canon position |
|---|---|---|
| AI operating environment | "Twin Workbench" — per-user, Twin-owned | **AI Workbench** — hosts Twin *and* Spine Agents |
| Continuity scopes | Two: personal, org | **Three:** Business/Organizational, Personal Contextual, AI Continuity |
| Personal context | Not a plane; a memory namespace | **Personal Contextual Spine** — a first-class plane |
| Spine Agents | Named; effectively domain agents | First-class governed actors with identity, authority, memory namespace, capabilities, shared Work state |
| Agent cooperation | Unspecified | Through **shared Work / context / evidence state** |
| Primary product identity | IntegrateWise Workbench | **SpineWorkspace** |
| Coworker | Numbered architectural layer | **Unresolved — pending founder decision** (§3) |

Everything in the Aug 1 freeze not listed above is **retained** as the implementation baseline.

---

## 8. Related documents

- [`README.md`](README.md) — the CANON / ALIGNMENT doctrine and source precedence
- [`17-IMPLEMENTATION-ALIGNMENT-AND-GAP-REGISTER.md`](17-IMPLEMENTATION-ALIGNMENT-AND-GAP-REGISTER.md) — nine planes mapped to real code
- [`17-IMPLEMENTATION-ALIGNMENT-AND-GAP-REGISTER.md`](17-IMPLEMENTATION-ALIGNMENT-AND-GAP-REGISTER.md) — where the repository does not yet match this document
- [`adr/`](adr/) — the decisions that produced this document
