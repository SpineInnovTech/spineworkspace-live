# SpineWorkspace — Final Canonical Architecture (Locked Canon v2)

**Status:** Canon frozen by explicit founder revision (supersedes `spineworkspace-locked-canon-v1.md`). Running-code conformance is being validated by `.kiro/specs/runtime-canon-conformance/` and `.kiro/specs/runtime-verification-certification/`.
**Scope:** Repository-wide.
**Authority:** This document is the architectural source of truth for implementation and review. Make existing repositories and runtimes conform to these ownership boundaries. Do not introduce competing architectural concepts. If existing code or documentation conflicts with this canon, identify the conflict and favor this canon unless the user explicitly revises it.
**Lock discipline:** Do not expand this canon merely to add components. Change an architectural invariant or ownership boundary only when implementation validation exposes a conflict that requires resolution, or when the user explicitly revises the canon.
**Supersession note:** v1 named OmniRoute as the owned runtime substrate. This revision **demotes OmniRoute to a replaceable AI runtime adapter** behind a Hermes-facing runtime adapter port, and adds the four-way state model, the cognitive intake boundary, the SpineWorkspace agent system, the external-hosts layer, the event-driven Twin trigger policy, and the final product boundary. All conformance gates and ownership discipline from v1 carry forward.

---

## 1. Core Product Definition

**SpineWorkspace is the Spine-centered business operating environment where humans, organizations, and AI work against the same governed business context and continuity.**

The product core is not AI infrastructure.

The product core is:

> **Spine + Business Context + Continuity + Workspaces + Our Agents + Capability Fabric + Governance + Closed-Loop Execution.**

SpineWorkspace uses external AI infrastructure where appropriate, but does not depend on any single AI provider, model router, host, agent platform, or MCP platform.

SpineWorkspace is **not**:

* a foundation-model provider;
* another generic AI assistant;
* another generic agent platform;
* another MCP platform;
* another workflow engine;
* another model router;
* another integration silo;
* another memory application.

The architectural doctrine:

> **Do not create another silo. Connect the existing ecosystem, federate what it can already do, anchor the meaning of that work in Spine, and continuously return verified outcomes to the same business context.**

---

## 2. Top-Level Architecture

```text
                         ORGANIZATION
                              │
                Goals • Objectives • KPIs
                Policies • Responsibilities
                              │
                              ▼
                     SPINE WORKSPACE
                              │
          ┌───────────────────┼───────────────────┐
          ▼                   ▼                   ▼
   Human Workbench       AI Workbench       Domain Workbenches
          │                   │                   │
          └───────────────────┼───────────────────┘
                              │
                              ▼
                       BUSINESS CONTEXT
                              │
                              ▼
                         SPINE FABRIC
                              │
        ┌─────────────────────┼─────────────────────┐
        ▼                     ▼                     ▼
 Operational Truth          Memory              Knowledge
        │                     │                     │
        ├── Evidence          ├── Human Context     ├── Retrieval
        ├── Relationships     ├── Org Memory        ├── Semantic Views
        ├── Decisions         └── AI Continuity     └── Evidence Index
        ├── KPIs
        ├── Work
        └── Outcomes
                              │
                              ▼
                    BUSINESS CONTEXT TOOLS
                              │
                       CONTEXT ASSEMBLY
                              │
                              ▼
                     CONTINUITY BRIDGE
                              │
             ┌────────────────┼────────────────┐
             ▼                ▼                ▼
           HUMAN          OUR AGENTS       EXTERNAL HOSTS
                             │                  │
                             │            External Agents
                             │            AI Hosts
                             │            IDE Agents
                             │            Plugin Hosts
                             │
                             ▼
                      AGENT RUNTIME
                             │
                      AGENT REGISTRY
                             │
                             ▼
                     CAPABILITY FABRIC
                             │
                             ▼
                        GOVERNANCE
                             │
                             ▼
                 IMMUTABLE EXECUTION PLAN
                             │
                             ▼
                           HERMES
                             │
                             ▼
                     RUNTIME ADAPTER LAYER
                             │
          ┌──────────────────┼───────────────────┐
          ▼                  ▼                   ▼
       MCP Pool        Native Connectors     AI Runtime Port
          │                  │                   │
          │                  │          ┌────────┴────────┐
          │                  │          ▼                 ▼
          │                  │     OmniRoute Adapter   Direct Runtime
          │                  │          │                 │
          │                  │       Models           Models/Agents
          │                  │
          └──────────────────┼───────────────────────────┐
                             │                           │
                             ▼                           ▼
                     EXTERNAL SYSTEMS              HOST RUNTIMES
                             │                           │
                             └────────────┬──────────────┘
                                          ▼
                                       OUTCOME
                                          │
                                  OBSERVATION
                                          │
                                  RECONCILIATION
                                          │
                                     PROMOTION
                                          │
                                          ▼
                                     SPINE FABRIC
                                          │
                                          ▼
                                UPDATED BUSINESS CONTEXT
```

Everything begins with business reality and everything meaningful returns to business reality.

---

## 3. The Organizational Driver

The architecture starts with the organization, not AI.

```text
Organization
     │
     ├── Goals
     ├── Objectives
     ├── KPIs
     ├── Policies
     ├── Responsibilities
     ├── Customers
     ├── Projects
     ├── Products
     ├── Revenue
     ├── Operations
     └── Work
             │
             ▼
        BUSINESS CONTEXT
```

Humans and AI exist in this architecture because they perform work toward organizational objectives.

```text
Business Goals
      ↓
Business Context
      ↓
Human + AI Work
      ↓
Business Outcomes
```

AI is not the center. **Business context is the center.**

---

## 4. SpineWorkspace

```text
                     SPINE WORKSPACE
                           │
            ┌──────────────┼──────────────┐
            ▼              ▼              ▼
     Human Workbench   AI Workbench   Domain Workbenches
            │              │              │
            └──────────────┼──────────────┘
                           │
                     SAME SPINE
```

All Workbenches are governed projections of Spine. They do not become independent sources of truth. Projection depends on tenant, workspace, user, role, authority, policy, scope, business context, and current work — users do not automatically receive identical information.

---

## 5. IW-One-Auth

```text
Actor
 ↓
Identity
 ↓
Tenant
 ↓
Workspace
 ↓
Role
 ↓
Scope
 ↓
Grant
 ↓
Trusted Principal
```

Trust begins before context. IW-One-Auth establishes who the actor is, their organization, workspace, role, scope, grants, and trust relationship.

Provider authorization remains provider-owned. SpineWorkspace maintains governed bindings through a **`ConnectionBinding`** rather than copying credentials between systems.

---

## 6. Connected Environment and Discovery

SpineWorkspace connects to the existing environment rather than replacing it: business applications, SaaS, databases, APIs, files, documents, email, calendar, messaging, CRM, ERP, support, projects, developer systems, cloud systems, MCP, AI hosts, agent runtimes, plugins, connectors.

The onboarding/discovery sequence:

```text
DISCOVER → CLASSIFY → NORMALIZE → SUGGEST → CONSENT → AUTHORIZE → BIND → ACTIVATE
```

Discovery is not authorization. Authorization is not ingestion. Ingestion is not promotion. These boundaries remain separate.

---

## 7. Operational Ingestion

```text
Source
 ↓
Loader
 ↓
Normalizer
 ↓
Entity Resolution
 ↓
Validation / Promotion
 ↓
Spine
```

**Loader owns:** acquisition, provider interaction, incremental ingestion, retries, timestamps, source identifiers, provenance, source envelopes. Loader does not establish canonical truth.

**Normalizer owns:** mapping provider-specific records (Salesforce Account, HubSpot Company, Zendesk Organization, Jira Project, GitHub Repository…) into canonical business meaning. The Normalizer does not reason creatively; it maps and validates.

Neither independently establishes truth.

---

## 8. Cognitive Intake

AI-generated artifacts enter through a designated cognitive intake boundary, not through Loader:

```text
Insight
Draft
Research
Recommendation
Proposal
Plan
Hypothesis
```

They remain cognitive until governed promotion. Canonical principles:

> **Stored does not mean canonical.**
> **Approval changes authority, never origin.**
> **Spawn, never transform.**

```text
Proposal
    │
 approval
    ▼
Work Item
```

The Proposal remains a Proposal. The approved operational Work Item is spawned from it with provenance.

---

## 9. Four-Way State Model

```text
TRUTH
MEMORY
KNOWLEDGE
TWIN MEMORY
```

**Truth** — governed operational state.
**Memory** — durable contextual continuity (human context, org memory, AI continuity).
**Knowledge** — retrieval and semantic representation.
**Twin Memory** — working continuity for AI participants.

These exist within one Spine ecosystem but have different authority semantics.

Fundamental rule:

```text
Stored ≠ Canonical
Retrieved ≠ Canonical
Remembered ≠ Canonical
AI-generated ≠ Canonical
```

Only governed promotion establishes operational authority.

---

## 10. Business Context and Spine Tools

Business Context converts Spine state into usable business meaning: entities, business fields, relationships, KPIs, commitments, evidence, decisions, timelines, work state, relevant memory, provenance. It must not degrade into metadata-only APIs.

AI systems consume semantic business capabilities, never storage primitives:

```text
get_context
get_customer_context
get_project_context
get_work_context
get_kpis
get_relationships
get_decisions
get_commitments
get_recent_changes
get_evidence
get_continuity
retrieve_verified_context
```

Raw storage interfaces (`raw_sql`, `read_d1`, `query_vector_table`, `read_kv`, `internal_write`) remain internal.

---

## 11. Context Assembly — Membrane A

Before context leaves Spine for a human or AI runtime:

```text
Spine
 ↓
Identity
 ↓
Scope
 ↓
Policy
 ↓
Role
 ↓
Context Assembly
 ↓
Evidence Selection
 ↓
ContinuityBundle
```

This is the truth-egress membrane. The consumer receives only relevant, permitted, current, evidence-backed, scoped context.

---

## 12. Continuity Bridge

```text
External Host / Agent
       ↓
Continuity Bridge
       ↓
Identity / Scope
       ↓
Spine Context
       ↓
ContinuityBundle
```

The Bridge federates governed context into external environments, preserves lineage, carries scope, and exposes approved capability information.

The Bridge does not: become another memory system; mint a separate identity; copy credentials; establish operational truth; authorize consequential execution.

---

## 13. Our Agents (SpineWorkspace Agent System)

SpineWorkspace has its **own** agent system — product-level runtime participants, not replaced by external agents:

```text
OUR AGENTS
   │
   ├── Twin
   ├── Specialized Agents
   ├── Orchestration Agents
   ├── Swarm / Worker Agents
   └── Business Agents
            │
            ▼
       Agent Runtime
            │
       Agent Registry
```

---

## 14. External Agents and Hosts

**External agents** (coding, IDE, research, host-native, enterprise, customer-owned, third-party) are ecosystem participants. They receive governed context and capabilities through SpineWorkspace; they do not own Spine truth.

**Hosts** (AI hosts, IDE hosts, coding environments, plugin hosts, agent hosts, browser runtimes, enterprise AI surfaces) are replaceable execution environments. They connect to the Continuity Bridge and Capability Fabric; they do not become the product core.

```text
Host
  ↓
Continuity Bridge
  ↓
Spine Context
  ↓
Capability Fabric
```

---

## 15. Twin

Twin is the primary cognitive partner. Twin can: understand, retrieve, reason, investigate, summarize, prepare, recommend, plan, draft, propose.

Twin cannot: authorize, execute consequential operations, create canonical truth, bypass governance, promote its own conclusions.

> **Twin proposes. Governance approves. Hermes executes.**

### Event-driven Twin

Twin does not require continuous inference. Every context event resolves to exactly one trigger outcome, defaulting to `NO_INFERENCE`:

```text
NO_INFERENCE
PREFETCH_CONTEXT
RETRIEVE_MEMORY
RUN_LIGHT_ANALYSIS
INVOKE_TWIN
```

AI use stays intentional and cost-aware.

---

## 16. Universal Human–Twin Interaction Grammar

```text
THINK
 ├── Ask Your Twin
 ├── Assign Your Twin
 └── Get Prepared Work

ACT
 ├── Get Available Actions
 ├── Prepare Action
 ├── Review Action Plan
 └── Approve Twin's Action

PRESERVE
 └── Store in Spine
```

These primitives remain domain-neutral.

---

## 17. Capability Fabric and MCP Pool

Capability Fabric is a key product primitive:

```text
Business Intent
      ↓
Capability
      ↓
Eligible Runtime
```

```text
send follow-up
    ↓
email.send
    ↓
Capability Fabric
    ↓
Gmail / MCP / Host Agent / Connector
```

The capability belongs to the enterprise. The provider is simply an execution source.

**MCP Pool remains its own federation capability:**

```text
Capability Fabric
       ↓
     MCP Pool
       ↓
Authorized MCP Servers
```

MCP Pool is not owned by OmniRoute. OmniRoute may expose MCP capabilities as one source among several.

---

## 18. Governance — Two Gates

**Gate 1 — before proposal/planning:**

```text
Authority + Scope + Policy
      ↓
ALLOW_PROCEED | REQUIRE_PRE_APPROVAL | DENY
```

**Gate 2 — after proposal:**

```text
Risk + Evidence + Confidence + Authority + Approval Requirement
      ↓
AUTO_APPROVE | REQUIRE_HUMAN_APPROVAL | DENY
```

> **Confidence never grants authority.**

When material authority cannot be established: **FAIL CLOSED**.

---

## 19. Immutable ExecutionPlan

```text
ExecutionPlan
├── actor
├── tenant
├── capability
├── target
├── runtime
├── provider
├── input
├── expected effects
├── evidence
├── governance decision
├── idempotency key
├── version
└── planHash
```

Approval binds the exact plan. A mutated plan requires new authorization.

---

## 20. Hermes

```text
RECEIVE
 ↓
VALIDATE
 ↓
RESOLVE APPROVED RUNTIME
 ↓
ROUTE
 ↓
DISPATCH
 ↓
TRACK
 ↓
REPORT
```

Hermes does not: perform business reasoning, replace Capability Fabric, override Governance, own context, mutate Spine, choose arbitrary models/providers, or claim provider ACK as verified success.

---

## 21. Runtime Adapter Layer

**This is the structural change of this revision.** Hermes does not depend directly on OmniRoute:

```text
                 HERMES
                    │
            RUNTIME ADAPTER PORT
                    │
      ┌─────────────┼─────────────┐
      ▼             ▼             ▼
   MCP Adapter   Connector     AI Runtime
                  Adapter        Adapter
                                   │
                          ┌────────┴────────┐
                          ▼                 ▼
                   OmniRoute Adapter   Direct Adapter
```

Hermes already realizes this shape with its `connector-adapter` and `mcp-pool-adapter`; the AI Runtime Adapter port completes it.

---

## 22. OmniRoute — Final Role

OmniRoute is:

> **A replaceable AI runtime gateway and provider adapter.**

It can supply: model invocation, provider normalization, provider health, quotas, cost telemetry, latency telemetry, model catalog, controlled fallback, host configuration helpers.

It does not own:

```text
Business Context
Memory
Twin Memory
Agent Registry
Capability Fabric
MCP Pool
Governance
Identity
Execution Authority
Spine
Promotion
```

### OmniRoute Replaceability Invariant

No canonical SpineWorkspace contract may require OmniRoute-specific semantics.

```text
OmniRoute present  → SpineWorkspace works
OmniRoute removed  → another runtime adapter → SpineWorkspace still works
```

This is a canonical conformance invariant (GATE-13).

---

## 23. Three AI Routing Modes

**Mode A — Opportunistic Cognition** (low-risk: summarization, drafting, brainstorming, coding assistance, research): dynamic routing and controlled fallback are acceptable.

**Mode B — Governed Cognition** (important reasoning): Approved Provider Set + Capability Floor + Data Policy + Model Class. The runtime may select only inside that approved envelope. Every substitution must be disclosed.

**Mode C — Bound Execution** (approved consequential execution): `ExecutionPlan → Approved Runtime Route → NO silent rerouting`. Failure means FAIL or REQUEST NEWLY APPROVED FALLBACK — never silent substitution.

---

## 24. Outcome Verification and Governed Promotion

An external ACK is not canonical success:

```text
Execution
 ↓
Provider ACK
 ↓
Observation
 ↓
Verification
 ↓
Reconciliation
```

States: `submitted`, `verification_pending`, `completed`, `reconciliation_failed`, `failed`.

Only verified outcomes become promotion candidates:

```text
Observed Outcome
      ↓
Reconciliation
      ↓
Promotion Decision
      ↓
PROMOTE | HOLD | REJECT | NO_OP
```

Promotion maintains provenance. The result returns to Spine.

---

## 25. The IW Closed Loop

```text
Business Reality
      ↓
Spine
      ↓
Business Context
      ↓
Human / Twin / Agents
      ↓
Intent
      ↓
Capability Fabric
      ↓
Governance
      ↓
ExecutionPlan
      ↓
Hermes
      ↓
Runtime Adapter
      ↓
External Effect
      ↓
Observation
      ↓
Reconciliation
      ↓
Promotion
      ↓
Spine
      ↓
Updated Business Reality
```

This is the defining architecture.

---

## 26. Projection

```text
Spine
 ↓
Projection Registry
 ↓
Role / Domain Projection
 ↓
Workbench
```

The Workbench is always derived from Spine. It never becomes a competing authority.

---

## 27. Final Product Boundary

**SpineWorkspace owns:**

```text
Spine Fabric
Spine Workspace
Business Context
Context Assembly
Continuity
Business Context Tools
Our Agents
Agent Runtime
Agent Registry
Twin
Capability Fabric
MCP Pool federation
Governance
ExecutionPlan
Hermes
Reconciliation
Promotion
Projection
IW-Loop
```

**SpineWorkspace leverages (substitutable ecosystem):**

```text
Foundation Models
Model Providers
External Agents
External Hosts
MCP Servers
SaaS APIs
Connectors
Workflow Engines
Cloud Runtimes
Plugins
Skills
Coding Agents
OmniRoute
```

---

## 28. Final Layered Architecture

```text
┌──────────────────────────────────────────────────────────┐
│                     PRODUCT EXPERIENCE                   │
│ SpineWorkspace • Human • AI • Domain Workbenches         │
└────────────────────────────┬─────────────────────────────┘
                             │
┌────────────────────────────▼─────────────────────────────┐
│                     BUSINESS CONTEXT                     │
│ Semantic Tools • Context Assembly • Projections          │
└────────────────────────────┬─────────────────────────────┘
                             │
┌────────────────────────────▼─────────────────────────────┐
│                       SPINE FABRIC                       │
│ Truth • Memory • Knowledge • Continuity • Evidence       │
│ Entities • Relationships • Work • KPIs • Outcomes        │
└────────────────────────────┬─────────────────────────────┘
                             │
┌────────────────────────────▼─────────────────────────────┐
│                 INTELLIGENCE / CONTINUITY                │
│ Twin • Our Agents • Agent Runtime • Agent Registry       │
│ Continuity Bridge                                        │
└────────────────────────────┬─────────────────────────────┘
                             │
┌────────────────────────────▼─────────────────────────────┐
│                     CAPABILITY FABRIC                    │
│ Provider-independent business capability resolution      │
│ MCP Pool • Native Capabilities • Host Capabilities       │
└────────────────────────────┬─────────────────────────────┘
                             │
┌────────────────────────────▼─────────────────────────────┐
│                         GOVERNANCE                       │
│ Authority • Scope • Policy • Evidence • Risk • Approval  │
└────────────────────────────┬─────────────────────────────┘
                             │
┌────────────────────────────▼─────────────────────────────┐
│                    EXECUTION CONTROL                     │
│ Immutable ExecutionPlan • planHash • Hermes              │
└────────────────────────────┬─────────────────────────────┘
                             │
┌────────────────────────────▼─────────────────────────────┐
│                     RUNTIME ADAPTERS                     │
│ MCP • Connectors • Host Adapters • AI Runtime Port       │
│                         │                                │
│                  OmniRoute Adapter                       │
│                   Direct Adapters                        │
└────────────────────────────┬─────────────────────────────┘
                             │
┌────────────────────────────▼─────────────────────────────┐
│                     EXTERNAL ECOSYSTEM                   │
│ Models • Agents • Apps • APIs • MCP • Hosts • Workflows  │
└────────────────────────────┬─────────────────────────────┘
                             │
┌────────────────────────────▼─────────────────────────────┐
│                      OUTCOME CONTROL                     │
│ Observe • Verify • Reconcile • Promote                   │
└────────────────────────────┬─────────────────────────────┘
                             │
                             ▼
                        SPINE FABRIC
```

---

## 29. Final Canonical Statement

> **SpineWorkspace connects humans, organizations, and AI through one living Spine Fabric that holds governed business context and continuity. Humans and SpineWorkspace agents work from that shared reality, capabilities are resolved independently of providers, governance controls consequential action, Hermes coordinates approved execution through replaceable runtime adapters, and verified outcomes continuously return to Spine.**

> **OmniRoute is a replaceable AI runtime adapter — not a source of truth, not the agent platform, not the capability authority, not the MCP authority, and not the governance layer.**

The shortest version:

> **Spine owns reality. SpineWorkspace owns context, continuity, capabilities, agents, governance, and the loop. The ecosystem supplies execution.**

---

## 30. Component Ownership Matrix

| Canonical component | Owns | Must not own | Primary repo paths |
|---|---|---|---|
| **Spine** | Canonical truth; Human/Org/AI continuity | Execution, routing, projection authority | `services/spine`, `packages/spine-entities`, `packages/spine-schema` |
| **Loader** | Acquisition/ingestion + provenance | Canonical store | `services/loader`, `packages/loader` |
| **Normalizer** | Provider-independent canonical meaning | Reasoning | `services/normalizer`, `services/pipeline/src/normalizer` |
| **Entity Resolution / Pipeline** | Resolve source → one canonical entity; Mapping Plane substage | Governed promotion, Spine write | `services/pipeline` |
| **Spine Tools** | Governed semantic interface Runtime↔Spine | Storage details, truth authority | `services/context`, `services/context-fetch`, `packages/context-contracts` |
| **Agent Runtime + Registry** | Our Agents execution surface | Truth, governance | `services/agent-registry`, `services/iw-agent-runtime` |
| **Twin** | Reason over governed evidence; produce proposals | Truth, storage, authorization, execution | `services/twin-local`, `services/twin-orchestrator` |
| **Governance** | Authority, policy, approval, promotion decisions | Reasoning, execution, capability resolution | `services/govern`, `packages/capability/src/governance.ts` |
| **ExecutionPlan** | Immutable/versioned approved work | Mutation after approval | `packages/capability/src/execution-plan.ts` |
| **Hermes** | Coordinate approved execution (RECEIVE→…→REPORT) | Semantic resolution, governance, Spine mutation, model selection | `services/hermes` |
| **Runtime Adapter Layer** | Authorized external operations via ports | Authority decisions; OmniRoute-specific contracts | `services/hermes/src/*-adapter.ts`, `packages/adapters` |
| **OmniRoute (adapter)** | AI runtime gateway: invocation, health, telemetry, catalog, fallback | Truth, context, memory, capability identity, MCP authority, governance, identity | `packages/omni-router`, `packages/model-gateway` |
| **MCP Pool** | MCP registration/manifest/health/routing metadata | Org DB, capability resolution, OmniRoute ownership | `services/mcp-pool` |
| **Continuity Bridge** | Federation of context/capabilities/continuity | Durable canonical continuity, credentials | `services/continuity`, `packages/hermes-spine-memory` |
| **Verification / Reconciliation** | Establish what actually happened; emit outcome | Truth authority | `packages/capability/src/reconciliation.ts`, `services/connector-sync` |
| **Promotion** | Governed admission to canonical truth (spawn, never transform) | Caller-asserted promotable | `packages/capability/src/promotion.ts`, `services/pipeline/src/promotion` |
| **Workbench / Projection** | Human-facing projection | Truth authority, parallel store | `services/projection`, `packages/projection-engine`, `packages/workbenches` |
| **IW-One-Auth / Gateway** | Identity, tenant, role, scope, grants | Downstream provider authority | `services/gateway`, `packages/auth`, `packages/rbac` |
| **Conformance (validation)** | Machine-checkable canon enforcement | — (validation only) | `services/conformance` |

---

## 31. Running-Code Conformance Gates

The twelve gates from v1 carry forward, plus one new gate for this revision's structural change:

| id | gate | statement |
|---|---|---|
| GATE-01 | Spine authority | Canonical truth written only through the governed promotion path into the Spine writer |
| GATE-02 | Canonical ingestion | `Source→Connection→Loader→Normalizer→ER→Governance/Promotion→Spine→Projection`; no stage bypassed |
| GATE-03 | Unified continuity | Human/Org/AI continuity are governed scopes of one Spine; no separate memory products |
| GATE-04 | OmniRoute reuse→adapter | **Revised:** OmniRoute is used where it supplies the AI ecosystem, but ONLY behind the runtime adapter port — no canonical contract may require OmniRoute-specific semantics |
| GATE-05 | Federated connectivity | MCP Pool federates metadata only; Fabric owns capability resolution |
| GATE-06 | Semantic Spine interface | Spine Tools expose business meaning, never storage internals |
| GATE-07 | Continuity Bridge boundary | Bridge exchanges context/capabilities/continuity; never owns them durably or exchanges credentials |
| GATE-08 | Provider-independent capabilities | Capability identity + plane independent of provider source |
| GATE-09 | Execution responsibility | Twin proposes → Fabric resolves → Plan Builder drafts → Governance authorizes exact plan version → Hermes coordinates → Adapters execute |
| GATE-10 | Governed promotion & provenance | `promotable` derived from reconciliation state; outcome ∈ {PROMOTE, HOLD, REJECT, NO_OP}; spawn, never transform |
| GATE-11 | Closed outcome loop | `Provider→Verification→Reconciliation→Loader→Normalizer→Promotion→Spine→Projection`; transport success ≠ truth |
| GATE-12 | Ecosystem first | Existing models/agents/MCPs/workflows/provider APIs reused or federated, not rebuilt |
| **GATE-13** | **OmniRoute replaceability** | **Removing OmniRoute and substituting another AI runtime adapter must not change any canonical SpineWorkspace contract, contract shape, or governance semantic. No canonical import of OmniRoute types outside the adapter boundary.** |

Existing invariants INV-01…08 (family contract, fail-closed, unknown-excluded, disclosure, tool budget, no-silent-error, credential redaction, single-router-at-the-adapter) are retained; INV-08's "one router" is reinterpreted as "one router **per adapter slot**" — the adapter port is canonical, the router behind it is not.

---

## 32. Conformance Status Statement

Architecture: frozen by founder revision. Implementation conformance: being proven by the live verification program (`.kiro/specs/runtime-canon-conformance/evidence/` — phases B, D, G–O, R, S, T verified live at the audited commits; findings F-V01…F-V20 recorded and repaired or carried). No requirement may be marked CONFORMANT from documentation alone.
