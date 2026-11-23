# 35 — Spine Workspace: Three Adaptive Intelligence Layers

**Status:** Canonical Target Architecture (ADR-2026-10-15-01)  
**Parent Entity:** Spine InnovTech Private Limited (ADR-2026-10-16-01; name correction only)  
**Product Identity:** Spine Workspace (`spineworkspace.com`)  
**Scope:** Universal Workspace Architecture  

---

## 1. Executive Summary & Core Thesis

The architecture of **Spine Workspace** is formally organized around three interconnected adaptive systems:

1. **Adaptive Spine Fabric** — Understands and continuously evolves business context (*"Context that evolves"*).
2. **Adaptive Workbench** — Adapts the working environment to the user, role, industry, goals, and available context (*"A workspace that adapts"*).
3. **Adaptive Spine Twin** — Adapts intelligence, planning, agent coordination, and execution to the user's evolving work (*"Intelligence that works with you"*).

These are **not three separate products, microservices, or disconnected tools**. They are three adaptive layers of **one unified business-context workspace**.

> **The Central Design Principle:**  
> **One governed business context. One adaptive human workspace. One adaptive AI counterpart. Multiple specialized agents. One authorized execution system.**

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                              SPINE WORKSPACE                                │
│                                                                             │
│  ┌───────────────────────────────────────────────────────────────────────┐  │
│  │ 1. ADAPTIVE SPINE FABRIC                                              │  │
│  │    Context that evolves · Business Truth · Relationships · Provenance │  │
│  └───────────────────────────────────┬───────────────────────────────────┘  │
│                                      │ Shared Governed Context              │
│                                      ▼                                      │
│  ┌───────────────────────────────────────────────────────────────────────┐  │
│  │ 2. ADAPTIVE WORKBENCH                                                 │  │
│  │    A workspace that adapts · Role × Industry × Goals × Canvas Surface │  │
│  └───────────────────────────────────┬───────────────────────────────────┘  │
│                                      │ Focal Context & Intent               │
│                                      ▼                                      │
│  ┌───────────────────────────────────────────────────────────────────────┐  │
│  │ 3. ADAPTIVE SPINE TWIN                                                │  │
│  │    Intelligence that works with you · Reasoning · Agent Coordination  │  │
│  └───────────────────────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────────────────────┘
```

Together, they deliver the constitutional positioning of the platform:
**Spine Workspace is the business-context workspace where humans and AI work together from the same governed operational reality.**

---

## 2. The Three Adaptive Layers Dimension Matrix

| Dimension | 1. Adaptive Spine Fabric | 2. Adaptive Workbench | 3. Adaptive Spine Twin |
| :--- | :--- | :--- | :--- |
| **Primary responsibility** | Business truth and context | Human workspace and interaction | AI reasoning and coordinated work |
| **Understands** | Entities, relationships, events, capabilities, provenance, confidence | User, role, department, industry, priorities, work context | Goals, intentions, focal context, tasks, constraints, policies |
| **Adapts** | Schema mapping, context assembly, relationships, retrieval strategies | Views, layouts, components, workflows, navigation, Canvas modes | Plans, specialized agents, reasoning strategies, task priorities |
| **Learns from** | Source changes, reconciliation, new relationships, feedback | Usage patterns, saved preferences, work activity, interactions | Outcomes, feedback, approved decisions, execution evidence |
| **Produces** | Governed business-context projections and semantic graphs | Personalized and authorized working surfaces (L1/L2/Canvas) | Structured plans, proposals, artifacts, coordinated actions |
| **Governance** | Truth, lineage, tenant isolation, promotion policies | Visibility, editing, access permissions, layout custody | Capability authorization, human approval, execution budgets |

---

## 3. Adaptive Spine Fabric — Context That Evolves

### 3.1 Principle: Adapting to the Business
**The Fabric adapts to the business rather than requiring the business to conform to a fixed application schema.**

Traditional enterprise applications require an organization to reshape its operations around a rigid vendor database model. Spine Fabric reverses this paradigm: the living data fabric continuously discovers, understands, and structures operational reality as it actually exists across connected hosts, applications, and source systems.

### 3.2 Continuous Discovery & Understanding
Spine Fabric continuously discovers and updates:
- **Available host capabilities and connected business systems:** Applications, MCP servers, plugins, AI hosts, and native platform connectors.
- **ResourceTypes, Traits, schemas, and relationships:** Dynamic entity types (e.g., Accounts, Deals, Tickets, Incidents, Features) and declarative traits.
- **Business entities, events, commitments, and changing states:** Real-time state transitions, activity pulses, and cross-domain links.
- **Context freshness, conflicts, provenance, and confidence:** Multi-source attribution with timestamped lineage and conflict scoring.
- **Retrieval resolution:** Evaluates which information should be observed directly from source hosts (Path A direct reads) versus persisted in canonical Spine storage (Path B governed fabric writes).

### 3.3 Capability-First Resolution
Business data, events, and actions reach Spine through authorized capabilities rather than hardcoded provider logic.

For example, when one organization uses Salesforce while another uses Attio:
$$\text{Salesforce Account} \xrightarrow{\text{OAuth + Mapping}} \mathbf{crm.account.read} \xleftarrow{\text{API + Mapping}} \text{Attio Company}$$

Both resolve through the canonical capability:
```text
crm.account.read
```
Provider and connection bindings are resolved from authorized tenant configuration in remote D1 (`tenant_connections`, `connection_binding`), rather than being hardcoded into business logic. Source systems remain authoritative for the raw records they own; Spine Fabric remains authoritative for governed operational business context.

### 3.4 Governed Schema Evolution Invariant
> [!IMPORTANT]
> **Safety Invariant:** Adaptive schema mapping must **never silently change authoritative business truth**.
> Proposed schema evolutions, trait alignments, and semantic promotions land in an unpromoted staging lifecycle (`staging`). They must pass formal validation, tenant policy checks, and governance review before being promoted to `approved` canonical context.

---

## 4. Adaptive Workbench — A Workspace That Adapts

### 4.1 Principle: Adapting to the Person and the Work
**The Workbench adapts its interface to the person and the work.** It does not display the same static dashboard or rigid navigation tree to every user.

### 4.2 Personas & Adaptive Behaviors

| User Persona | Adaptive Workbench Behavior | Primary Projections & Surfaces |
| :--- | :--- | :--- |
| **Founder / CEO** | Organization-wide goals, cross-domain relationship graphs, commercial priorities, systemic risks, execution status | Executive Canvas, KPI Trees, Organization Health, Board Telemetry |
| **Account Success Manager** | Account 360, renewals, customer health scores, contractual commitments, customer escalations | Renewal Risk Workbench, Account 360, Customer Journey Canvas, Ticket Triage |
| **Product Engineer** | Assigned engineering work, active incidents, sprint dependencies, releases, architecture context | Feature Backlog, Incident Console, Code-Context Canvas, Deployment DAG |

### 4.3 Five Dimensions of Workbench Adaptation
The Workbench adapts across five continuous dimensions:
$$\mathbf{Role} \longrightarrow \mathbf{Industry} \longrightarrow \mathbf{Business\ Context} \longrightarrow \mathbf{Current\ Work} \longrightarrow \mathbf{User\ Preferences}$$

1. **Role:** Entitled domain projections resolved by Role × Department (enforced via `role-domain-resolver`).
2. **Industry:** Specialized vocabulary, metrics, and workflows (SaaS, Healthcare, Financial Services, Professional Services).
3. **Business Context:** Real-time entity selection, linked bridge keys, active signals, and relationship graphs.
4. **Current Work:** Durable work items (`work_id`), in-flight tasks, assigned goals, and approval queues.
5. **User Preferences:** Custom layout arrangements, pinned metrics, filter states, and density modes.

### 4.4 Architectural Capabilities
- **Automatic View Composition:** Dynamic assembly through the Projection Engine combining Path A (live host), Path B (fabric), Path C (edge entity/ACIE), and Path D (continuity memory).
- **Context-Aware Blocks:** KPIs, tables, graphs, and multi-modal Canvas blocks (Document, Database, Graph) that re-anchor to the active focal context.
- **Saved and Editable Layouts:** Personalized workspaces preserved across sessions via personal memory without polluting organizational context.
- **Signal Prioritization:** Attention ranking driven by first-class KPI signal alerts rather than unprioritized notification feeds.
- **Seamless Twin Transitions:** One-click transition from human workbench surfaces directly into the S3 Spine Twin work surface with shared focal context intact.
- **Zero Record Duplication:** Renders tailored projections dynamically without creating conflicting shadow copies of underlying business records.

### 4.5 User Custody Invariant
> [!NOTE]
> **Layout Custody Invariant:** The user retains authoritative control over preferred layouts. System adaptation should intelligently prioritize and suggest, but must **never unexpectedly overwrite or destroy user customizations**.

---

## 5. Adaptive Spine Twin — Intelligence That Works With You

### 5.1 Principle: Adapting Reasoning and Coordination
**The Twin adapts how work is understood, planned, delegated, and completed.**

Spine Twin is the **single AI counterpart** operating in its own full workspace surface. It is not an isolated sidebar chatbot. Multiple specialized sub-agents operate underneath it, coordinated through the **Agent Harness**.

Specialized sub-agents include:
- **Spine Schema Agent:** Schema alignment, bridge-key verification, object mapping.
- **Adaptive Autotuner:** Retrieval optimization, reranking, latency/cost tuning.
- **Domain Specialist Agent:** Departmental logic (Sales, RevOps, CS, Engineering, Legal).
- **Triage Bot:** Signal classification, severity scoring, routing.
- **Context Assembly & Discovery Agent:** Multi-source context gathering and ACIE RAG routing.
- **Hermes Execution Runtime:** Governed capability dispatch, provider execution, and receipt verification.

### 5.2 The 10-Step Adaptive Renewal Risk Journey
The canonical end-to-end flow illustrating the three layers working as one:

```text
 1. FABRIC DETECTS      Fabric identifies account, relationships, usage drops, and renewal risk signals.
       │
       ▼
 2. WORKBENCH SURFACES  Workbench highlights renewal risk in the CSM's Account 360 projection.
       │
       ▼
 3. TWIN PROPOSES       Twin evaluates business impact and proposes a structured goal: "Mitigate Renewal Risk".
       │
       ▼
 4. TWIN COORDINATES    Twin selects specialized agents (Triage, Context Assembly, Domain Specialist).
       │
       ▼
 5. AGENTS INVESTIGATE  Agents gather usage telemetry, contract commitments, and support ticket history.
       │
       ▼
 6. TWIN SEEKS APPROVAL Twin synthesizes recommendations and presents a governed proposal for human review.
       │
       ▼
 7. HERMES EXECUTES     Upon human approval, Hermes executes authorized provider actions with signing keys.
       │
       ▼
 8. FABRIC RECONCILES   Fabric observes provider reality, verifies state transitions, and updates context.
       │
       ▼
 9. WORKBENCH UPDATES   Workbench projections automatically refresh to display the verified business state.
       │
       ▼
10. TWIN LEARNS         Twin incorporates verified outcome and evidence to improve future recommendations.
```

### 5.3 Authorization & Safety Invariant
> [!CAUTION]
> **Strict Governance Invariant:** The Twin can adapt its plan when information changes, but **cannot adapt its way around authorization, approval requirements, or execution budgets**.
> - Mutating actions strictly require human approval (Rule R10 / SEC-01).
> - Every execution produces a cryptographically signed, unforgeable receipt chain (`ActionReceipt`).
> - No execution proceeds without a valid `work_id` and bounded capability authorization.

---

## 6. One Adaptive Operating Loop

The three adaptive layers form a closed, continuous operational loop:

```text
         HOST CONNECTED ENVIRONMENT
       Applications · MCP · AI Hosts · APIs
                       │
                       ▼
             ADAPTIVE SPINE FABRIC
      Business Truth + Context · Trait Graphs
      Context Freshness · Continuous Discovery
                       │
                       ▼
              ADAPTIVE WORKBENCH
       Role × Industry × Goals × Priorities
         Dynamic Multi-Path Projections
             Canvas + Work Surfaces
                       │
                       ▼
              ADAPTIVE SPINE TWIN
          Contextual Reasoning & Goals
         Multi-Agent Harness Coordination
                       │
                       ▼
                  GOVERNANCE
        Policy Engine · Human Approval Gate
                       │
                       ▼
                    HERMES
       Authorized Governed Provider Dispatch
                       │
                       ▼
               OBSERVE & RECONCILE
      Live Provider Readback · Manifest Digest
                       │
                       └──────────────► FABRIC (Context Update)
```

### The Eight-Stage Adaptive Feedback Loop

$$\mathbf{Observe} \longrightarrow \mathbf{Understand} \longrightarrow \mathbf{Adapt} \longrightarrow \mathbf{Propose} \longrightarrow \mathbf{Authorize} \longrightarrow \mathbf{Execute} \longrightarrow \mathbf{Reconcile} \longrightarrow \mathbf{Improve}$$

1. **Observe:** Host and fabric changes detected in real-time.
2. **Understand:** Semantic meaning, relationships, and impact evaluated against business KPIs.
3. **Adapt:** Views, context retrieval strategies, and plans dynamically adjusted.
4. **Propose:** Specific, actionable, evidence-backed goals and steps formulated.
5. **Authorize:** Governance policies enforced and explicit human approval obtained for consequential actions.
6. **Execute:** Cryptographically governed dispatch through Hermes.
7. **Reconcile:** Provider reality verified against expected effects; ledger committed.
8. **Improve:** Verified outcomes incorporated into continuity memory and adaptive heuristics.

---

## 7. What Makes Spine Genuinely Adaptive?

There is a fundamental architectural distinction between a **dynamic** system and an **adaptive** system:

| Dimension | Dynamic System (Insufficient) | Adaptive System (Spine Workspace) |
| :--- | :--- | :--- |
| **Interface** | Renders different views using hardcoded, static `if/else` rules | Continuously tailors layout, metrics, and Canvas blocks based on evolving context, role, and observed work |
| **Execution** | Runs rigid, pre-configured workflow scripts | Formulates, updates, and optimizes execution DAGs when conditions change mid-flight |
| **Data Model** | Requires manual schema migrations and rigid field mapping | Discovers new schema shapes, proposes trait mappings, and reconciles multi-source discrepancies |
| **Context Assembly** | Retrieves pre-indexed keyword matches | Selects optimal retrieval strategy (Hybrid, Graph, Hierarchical, Agentic) aligned to current goals |
| **Feedback Loop** | Displays raw success/error output to the screen | Reconciles provider reality, generates cryptographic audit receipts, and learns from verified outcomes |
| **State Custody** | Transient in-memory state or stateless rendering | Durable persistence across D1, Neon Postgres, Vectorize, and R2 |

> **Crucial Rule:** Adaptation requires **persistent state, feedback, measurement, policy constraints, and continuous improvement**.
> A system is not adaptive simply because it renders components dynamically or exposes agent prompt wrappers. Every adaptive capability must be backed by a verified, end-to-end runtime path.

---

## 8. Target Architecture Conformance & Measurement

To prevent architectural drift and superficial claims, implementation of the Three Adaptive Intelligence Layers must be measured against concrete runtime evidence:

1. **Fabric Adaptation Proof:** Demonstrated capability-first resolution (`crm.account.read`) mapping heterogeneous providers (e.g., Salesforce vs Attio) into unified canonical context without schema corruption.
2. **Workbench Adaptation Proof:** Verified multi-role projection assembly (Founder vs CSM vs Engineer) dynamically driven by Role × Department without duplicate database writes.
3. **Twin Adaptation Proof:** Verified 10-step autonomous coordination where Twin schedules sub-agents, awaits human approval, verifies Hermes execution receipts, and commits reconciled state to Spine Fabric.
4. **Boundary Verification:** Continuous strict compliance with repository architecture rules R1 through R24.

---

## 9. Auto-Tuning control contract (reconciled 2026-11-15 — PROPOSED, decision D-06)

**Added by:** [ADR-2026-11-15-02](adr/ADR-2026-11-15-02-canonical-documentation-reconciliation.md) (PROPOSED).
**Lineage:** archive `02_ADAPTIVE_WORKBENCH_AND_AUTO_TUNING_SPEC.md` (freeze 2026-07-27) and the
Adaptive Workbench Auto-Tuner discussions (record S-05). **Authority:** subordinate to
[ADR-2026-11-13-02](adr/ADR-2026-11-13-02-learning-fabric.md): Spine decides what is true, Governance what
is allowed, the Capability Fabric what can be done; adaptive models learn what is likely useful. Auto-Tuning
is a **consumer of the Learning Fabric**, not a separate control plane and not a fifth authority.

### 9.1 Two tuners, one loop

| Tuner | Tunes | Writes to | Never touches |
| --- | --- | --- | --- |
| **UI Auto-Tuner** (Adaptive Workbench) | Attention ordering, view order and defaults, navigation order, shortcuts, filters, field order, density, collapsed panels, notification ranking, capability surfacing, Twin brief timing | Versioned tuning profile → Configuration Fabric tenant-view lane (user, role or tenant scope) | Authorization, mandatory views, canonical data, governance thresholds |
| **Runtime Auto-Tuner** (Adaptive Spine / runtime) | Context relevance, retrieval, projection computation and invalidation priority, prefetch and hydration order, cache TTL within bounds, connector hydration priority, capability-route ranking, low-risk model routing, retry backoff within limits | Runtime tuning adapter consumed by Projection Engine, OmniRoute and Capability Resolver *after* their own laws | Canonical identity, provenance, schema, execution policy for consequential actions |

The Need Queue (what the user is likely to need next) is a ranked projection input, not a store of truth.

### 9.2 Tuning state machine

```text
OBSERVED → CANDIDATE → EVALUATED → POLICY_CHECKED → PROPOSED | AUTO_APPROVED
→ DEPLOYED_TO_COHORT → MEASURED → ACCEPTED | ROLLED_BACK → LEARNED
```

Every change is a `TuningChange` record: id, tenant, workspace, optional user; domain
(`WORKBENCH` | `PROJECTION` | `RUNTIME` | `ROUTING`); target; scope (`USER` | `ROLE` | `DEPARTMENT` |
`TENANT` | `PLATFORM`); previous and candidate version; diff; evidence signals with refs; expected
outcome; `riskClass` (`LOW` | `MEDIUM` | `HIGH` | `STRUCTURAL`); `approvalMode` (`AUTO` | `USER` | `ADMIN` |
`GOVERNANCE`); rollout cohort and observation window; metrics; rollback ref; status.

### 9.3 Approval thresholds

| Risk / mode | Examples |
| --- | --- |
| `LOW` / `AUTO` (visible in "What changed", reversible) | Remember a default view; reorder fields in a personal view; prefetch a repeatedly opened projection; tune cache TTL in bounds; rank non-consequential alerts; surface a frequent capability; collapse low-value optional panels; lower-latency model for non-consequential summarize/classify; retry backoff in approved limits |
| `MEDIUM` / `USER` | Add or remove a visible optional Work view; change default grouping; change notification delivery; promote a personal pattern to a role view suggestion; enable a Twin shortcut or recurring suggestion; change density across devices |
| `HIGH` / `ADMIN` or `GOVERNANCE` | Department-wide projection policy; capability authority or approval thresholds; new execution provider; memory retention or promotion policy; connector scopes; shared layouts that change required fields; model policy for sensitive data; sync conflict strategy |
| **Prohibited** | Deleting mandatory Base Spine fields or entities; changing identity or provenance semantics; granting permissions or super-roles; lowering governance thresholds without approval; direct Twin writes to canonical truth; disabling audit, traceability or verification; bypassing the Projection Engine; silently changing Organizational Memory; hiding required approvals or compliance controls; removing a mandatory view; structural migrations outside the release process |

### 9.4 Measurement and evaluation

Constrained multi-objective score — context-reconstruction reduction, task completion, verified capability
success, relevance, acceptance, reliability — minus cognitive disruption, cost growth, latency, governance
risk and rollback probability. No objective overrides governance or data ownership. Training signals are
limited to the verified signal path and exclude the sources listed in `EXCLUDED_TRAINING_SOURCES`
(`packages/types/src/learning-fabric.ts`).

Required telemetry: time to first useful Workbench; time to optimized state; manual setup actions;
recommendation acceptance and override rates; rollback rate; task/capability completion delta; projection
latency delta; retrieval quality delta; model cost and latency delta; stale-context rate; navigation
entropy; alert actionability; data coverage; sync conflict rate; governance exceptions.

### 9.5 Progression and initial scope

State 0 Activation → 1 Initial operational state → 2 Contextual refinement → 3 Behavioural refinement →
4 Continuous optimization. Customer Zero scope: default view selection; field order and density; capability
surfacing; notification ranking; prefetch and cache policy; connector hydration priority; low-risk model
routing; Twin brief timing; reversible personal layout; recommendation-only mode for shared and structural
changes.

### 9.6 Status

Learning Fabric contracts: Verified (contract). `TuningChange` store, evaluator, policy gate, rollout
manager and "What changed" / rollback UI: **Missing** (gap G-54). `apps/platform` `/adaptation` shows
runtime adaptation state only.
