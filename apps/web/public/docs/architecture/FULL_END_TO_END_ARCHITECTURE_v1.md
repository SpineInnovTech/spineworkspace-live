# IntegrateWise — Full End-to-End Architecture

**Status**: CANONICAL-CONFORMANT EXPLANATORY COMPANION — FROZEN
**Date**: September 3, 2026
**Authority**: The Founder Canon (`CANON.md`, `ARCHITECTURE_LOCK_v2.md`, `CANONICAL_ARCHITECTURE.md`) is the sole architecture authority. This document is a canonical-conformant explanation of the whole system. Sections labeled **derived synthesis** are analytical lenses, not canonical taxonomy.

**Authority hierarchy**:

| Layer | Role |
|---|---|
| Founder Canon | authority |
| This end-to-end companion | canonical-conformant explanation |
| Nine Planes / Three Fabrics sections | derived synthesis (analytical only) |
| P2.4 evidence artifacts | runtime proof |
**Frozen formulation**:

> **IntegrateWise is the organizational continuity platform for the human–AI
> enterprise. It connects an organization's ecosystem into a mandatory,
> adaptive Business Context Spine; projects that shared reality into human
> and AI work environments; gives the Twin the context and capabilities to
> carry cognitive work; governs and coordinates consequential execution; and
> structurally returns verified outcomes into organizational memory so every
> subsequent piece of work begins with better context.**

**Deepest invariant**:

> **Humans and AI should not have to reconstruct the organization every time
> they need to do work.**

---

## 1. The two dimensions (never collapse)

| Dimension | Question it answers | Chain |
|---|---|---|
| **Organizational lifecycle** | What the system *accomplishes* | Business Context → Work → Outcome → Continuity |
| **Technical execution stack** | How the system *makes it happen* | Identity → Ecosystem → Discovery/Activation → Ingestion → Spine → Projection → Twin → Capability → Governance → Execution → Reconciliation |

The Founder Canon makes **Business Context the semantic foundation**: people,
work, AI, agents, knowledge, memory, capabilities, tools, communication,
decisions, governance, execution, evidence, projection and continuity all
derive meaning from their relationship to the business.

## 2. The business-level loop

```text
ORGANIZATION (goals · KPIs · strategy · people · policies)
      ↓
BUSINESS CONTEXT (reality · work · decisions · relationships ·
                  knowledge · evidence · outcomes · continuity)
      ↓
HUMAN PARTICIPANT          AI PARTICIPANT
Personal Contextual        AI Continuity
     Memory                    Memory
      └──────────┬──────────────┘
                 ↓
              SHARED WORK → OUTCOME → SPINE CONTINUITY
```

**Shared business reality; separate participant continuity.**

### Primary end-to-end explanation (frozen)

```text
                         BUSINESS CONTEXT
                                │
                                ▼
                         ┌─────────────┐
                         │    SPINE    │
                         │ CONTINUITY  │
                         └──────┬──────┘
                                │
                 ┌──────────────┴──────────────┐
                 ▼                             ▼
              HUMAN                          TWIN
                 │                             │
       Personal Contextual             AI Active Context
            Memory                            │
                                      ┌───────┼────────┐
                                      │       │        │
                                   Memory  Authority  Capabilities
                                      │       │        │
                                      └───────┼────────┘
                                              ▼
                                             WORK
                                              │
                                              ▼
                                      CAPABILITY FABRIC
                                              │
                                              ▼
                                          GOVERNANCE
                                              │
                                              ▼
                                            HERMES
                                              │
                                              ▼
                                          EXECUTION
                                              │
                                              ▼
                                       OUTCOME EVENT
                                              │
                                              ▼
                                         VERIFICATION
                                              │
                                              ▼
                                       RECONCILIATION
                                              │
                                              ▼
                                            SPINE
                                              │
                                              ▼
                                      UPDATED CONTEXT
                                              │
                                              ▼
                                          NEXT WORK
```

## 3. The nine planes — DERIVED SYNTHESIS (not canonical taxonomy)

> Derived synthesis — not canonical taxonomy. Useful compression; do not
> promote to authority or build tooling that assumes this taxonomy.

```text
ORGANIZATIONAL   Business Context → Lifecycle → Work → Decisions → Outcomes
EXPERIENCE       Projection Engine → Human Workbench → Twin Workbench
COGNITIVE        Twin → Context Assembly → Model Resolver → AI Continuity
WORK             Work → Tasks → Activities → Human/AI/Agent allocation
CAPABILITY       Discovery → Catalog → Fabric → (Local | MCP Pool | Spine/Native)
AUTHORITY        One Auth → Identity → Scope → Policy → Governance → Approval
EXECUTION        Hermes → MCP/API/Agent/Workflow/Browser/Local → Provider
CLOSURE          Outcome → Sync → Verification → Reconciliation → Writer
CONTINUITY       Adaptive Spine → Business Memory → Projection → Next Work
```

Across all planes: **INFRASTRUCTURE** — compute, storage, events, queues,
secrets, cache, observability, idempotency/dedup/retry/DLQ, tenant isolation,
deployment.

## 4. Canonical separations (required)

```text
Discovery   "What exists?"          ≠  authorization
Capability  "How can it be done?"   ≠  permission
Governance  "May it be done?"       →  ALLOW / DENY / APPROVAL
Hermes      "How is it coordinated?"   execution coordination, not truth, not reasoning
Execution   "Perform it."
Verification "What actually happened?"  HTTP 200 ≠ business outcome verified
Reconciliation "What becomes organizational state?"  → governed writer → Spine
```

**Triage classifies. Governance decides. Pipeline promotes. Spine owns
organizational memory. Twin consumes the governed result.**

Two read/execute paths stay distinct (**target/canonical routing model** —
catalog surface is parity-tested; full routing is an open runtime-verification
item pending the capability-routing proof):

```text
WORKBENCH READ:    Projection API → Business Context → Spine
AGENT EXECUTION:   Capability Fabric → MCP Pool → MCP Server → Provider
```

Open verification item: code-level proof that intent resolves through
`Intent → Capability Catalog → Capability Fabric → {Local | MCP Pool |
Spine/native} → Governance → Hermes → Provider` at runtime — manifests/tests
must demonstrate each path before this diagram is treated as operationally
proven rather than target.

MCP is a protocol. Spine is organizational continuity. MCP Pool is managed
capability infrastructure. IW Spine Network MCP is the external access
boundary into IntegrateWise.

## 5. Base Spine (mandatory, additive-only)

```text
MANDATORY BASE SPINE + department + industry + role + connector
                      + tenant + contextual expansion = EFFECTIVE SPINE
```

The base cannot be reduced, replaced or redefined by a role, connector or
industry. The organization — not Salesforce, Jira or Slack — owns the
semantic model.

## 6. AI Active Context (canonical, 8 components)

The Twin does not retrieve "memory" — its active context is composed, and it
is **situational and governed**, not merely "context + memory + conversation":

```text
AI ACTIVE CONTEXT
│
├── Business Context Projection
├── AI Continuity Memory
├── Current Objective
├── Current Work State
├── Evidence
├── Authority Envelope
├── Available Capabilities
└── Agent Runtime State
```

**Authority Envelope + Available Capabilities** are what prevent:

```text
"I know about it"      ≠  "I am authorized to do it"
"I can discover a capability"  ≠  "I am allowed to invoke it"
```

## 7. Three memory domains

| Domain | Content | Served to |
|---|---|---|
| **Business Memory** | What has become organizational knowledge/reality | Everyone/projections |
| **Personal Contextual Memory** | What matters to the individual participant | Human Workbench |
| **AI Continuity Memory** | What the AI participant needs to continue effectively | Twin Workbench |

The AI cannot silently turn private working memory into organizational truth.
Promotion goes through governed paths only.

## 8. The three fundamental fabrics — DERIVED SYNTHESIS (not canonical taxonomy)

> Derived synthesis — not canonical taxonomy. The Founder Canon does not
> define a fabrics taxonomy; treat this as an analytical lens only.

```text
SPINE FABRIC        carries organizational context, integration, continuity, state
CAPABILITY FABRIC   carries the abstraction from business intent to executable capability
TWIN                carries the human's cognitive load
```

Everything else gives these three reach, authority and durability.

## 9. The operating loop (reduced)

```text
BUSINESS CONTEXT → WORK → HUMAN/TWIN → INTENT → CAPABILITY FABRIC
  → GOVERNANCE → HERMES → EXECUTION → OUTCOME EVENT → VERIFICATION
  → RECONCILIATION → SPINE → BUSINESS MEMORY + NEW CONTEXT → NEXT WORK
```

## 10. The twelve invariants (deepest laws)

1. **Business Context is the semantic foundation** — anything unrelated to business context/work/outcome is architecturally questionable.
2. **One organizational reality** — many projections ≠ many truths.
3. **Base Spine is mandatory** — Base + Expansion, never connector-defines-organization.
4. **Participant continuity is separate** — business / personal / AI memory stay distinct.
5. **Discovery ≠ authorization.**
6. **Capability ≠ permission.**
7. **Twin ≠ authority** — Twin may prepare ACT; it never owns ACT.
8. **Execution ≠ completion** — HTTP 200 ≠ verified outcome.
9. **Outcome must return to Spine** — write-back is structural, not optional.
10. **Execution paths are replaceable** — Local/MCP/API/Agent/Workflow/Browser may change; capability contracts and business context persist.
11. **Spine is persistent** — continuity survives human departure, AI/model/connector/provider/application replacement.
12. **No silent state** — no outcome without trace; no completion without verification; no canonical change without governed write; no memory promotion without authority.

## 11. OODA = the human control grammar

| OODA | Human action | System meaning |
|---|---|---|
| Observe | **Store in Spine** | Capture truth/context/evidence |
| Orient | **Ask Your Twin** | Understand the current context |
| Decide | **Assign Your Twin** | Delegate work/intent |
| Act | **Approve Twin's Action** | Authorize consequential execution |

## 12. Customer Zero = proof of the entire architecture

Customer Zero is not a demo tenant; it is the first real operating environment
of SpineWorkspace. The proof traverses the whole chain — One Auth → Ecosystem
→ Discovery → Activation → Ingestion → Base/Adaptive Spine → Projection →
Workbench → Twin → Work → Capability → Governance → Human approval → Hermes
→ Execution → Outcome Event → Verification → Reconciliation → Spine → Memory
→ Updated projection → Next work. Customer Zero remains a **controlled
release** (not broad GA) until cloud authentication, secrets, deployment
health, and end-to-end closure are verified in production-like conditions.

## 13. P2.4 reframed: one vertical slice — DERIVED IMPLEMENTATION ROADMAP

> Derived implementation roadmap — sequencing guidance, not architecture
> authority. Phase authority remains the ROADMAP.

P2.4 (live governed-execution proof) is one vertical slice through the whole
architecture:

```text
Human/Twin intent → Work → Capability → Governance → Approval → Hermes
  → Sandbox provider → Outcome → Verification → Reconciliation
  → Action Ledger → Spine continuity
```

Stage 2 proves the slice **fails safely and remains explainable**. The
compounding sequence that follows (derived implementation roadmap):

```text
P2.4 → memory promotion → three-memory separation → transcript continuity
  → Neon/pgvector → batch-scale retrieval → more lifecycle coverage
  → more connectors/capabilities → more organizational continuity
```

---

## 14. Implementation-status map (evidence-grounded, Sep 2026)

Status legend: **verified** (tested/proven this session) · **partial** · **gap**.

| Plane / component | Implementation | Status |
|---|---|---|
| Authority — One Auth | Clerk session + `getAuthToken`/`getTenantId`; gateway JWT validation; server-resolved tenant | partial (Clerk-vs-Descope decision open) |
| Authority — Governance | Policy decision in `TwinProposal.governance`; `decideContextActions` (19 tests); fail-closed guards | verified (deterministic) |
| Capability — Catalog/Fabric | `packages/connectors` catalog + registry; MCP Pool governed manifest (parity-tested) | partial (routing proof pending live) |
| Capability — MCP Pool | Pool guard `3ae07456` + caller forwarding `5bb5921b`; dormant until secret rollout | partial (ops rollout) |
| Capability — IW Spine Network MCP | 19-tool public contract; remote runtime `services/mcp-connector`; standalone deprecated | verified (catalog parity 10/10) |
| Execution — Hermes | Hermes worker (prod naming fixed `b8db82a9`); binds GOVERN → govern-prod | partial (**govern-prod not provisioned**) |
| Closure — Outcome/Verification | `TwinProposal.execution` + reconciliation status; outcome-event contract | partial (live reconciliation unproven) |
| Closure — Reconciliation writers | Pipeline promotion law; R13 canonical-Spine confinement | verified (architecture gate R1–R18) |
| Continuity — Adaptive Spine | Spine Fabric contracts (16 root concepts); universal semantic fields (17/17) | verified (contracts) |
| Continuity — Memory domains | Three-domain model articulated; TwinMemory specs superseded | gap (promotion + pgvector pending) |
| Experience — Projection | `WorkspaceDiscoveryResponse` BFF + hook + Workbench (live) | verified (P0A) |
| Experience — Action Ledger | Contract + safest-first state machine (12 tests) + BFF + UI | verified (P2.3b) |
| Cognitive — Twin | Twin vNext proposal shape; contextual actions; Twin Law (no panels) | verified (contract/UI) |
| Cognitive — AI Active Context (8 components) | contract articulation complete (Authority Envelope + Available Capabilities as governed bounds); runtime assembly of all 8 components | partial (70 staged items await human promotion; runtime composition pending) |
| Proof — Customer Zero harness | 11-stage loop + 16 failure drills + parity (86-test gate) | verified (deterministic) |
| Proof — P2.4 live slice | Scaffold + runbook + session plan; env contract frozen | gap (awaiting sandbox provisioning) |

**Honest summary**: the authority/capability/closure planes are contractually
complete and deterministically tested; the live slice (P2.4), memory
promotion, three-memory separation, and transcript/pgvector continuity are
the remaining proof surface.
