# SpineWorkspace — Canonical Product Manual

> ## ⚠️ SUPERSEDED — 2026-08-31
>
> **This document is no longer the source of truth.** It is retained as lineage.
>
> Canon now lives at [`docs/canonical/00-SPINEWORKSPACE-SPINEWORKSPACE-CANON.md`](../canonical/00-SPINEWORKSPACE-SPINEWORKSPACE-CANON.md),
> which is the only document permitted to redefine architecture.
>
> Superseded in these areas:
>
> - **Layer 10 "Twin Workbench"** → superseded by **AI Workbench**, which hosts Twin _and_ Spine
>   Agents rather than belonging to a single user's Twin.
>   See [ADR-2026-08-31-01](../canonical/adr/ADR-2026-08-31-01-ai-workbench-supersedes-twin-workbench.md).
> - **Layer 9 "Coworker"** → has no place in the Founder Canon. Status unresolved; pending founder
>   decision. Recorded in canon §3.
> - **Memory model** → three continuity scopes (Organizational, Personal Contextual, AI
>   Continuity), not two.
>   See [ADR-2026-08-31-02](../canonical/adr/ADR-2026-08-31-02-three-continuity-scopes.md).
>
> Everything else is retained as implementation baseline where it does not conflict with canon.

**Status:** SUPERSEDED — formerly "the definitive end-state model"; retained as lineage.

---

## The Final Doctrine

> **SpineWorkspace provides the infrastructure substrate. SpineWorkspace provides the business operating environment. Business Context is the foundation. Spine provides the shared contextual business memory and operational continuity that connect organizational reality across systems, people and time. Each user receives an authorized projection of that organizational context through the Human Workbench, while their Twin operates in a scoped operational environment to help understand, allocate, coordinate and execute work. The Coworker gathers contextual information from the user's active work. The Communication Bridge enables governed exchange between Spine, humans, Twins, agents, workflows and connected systems through the appropriate runtime and communication mechanisms. Actions execute against the systems that remain authoritative, results are re-ingested and reconciled, loop state is updated, and validated outcomes become organizational memory and knowledge for the next work.**

---

## Deepest Abstraction

```text
BUSINESS CONTEXT
      ↓
    WORK
      ↓
  HUMAN + AI
      ↓
  EXECUTION
      ↓
RECONCILIATION
      ↓
  KNOWLEDGE
      ↓
  NEXT WORK
```

**Spine preserves continuity across the entire loop.**

---

## The Final 18-Layer Stack

| Layer | Canonical Concept              |
| ----- | ------------------------------ |
| 0     | Organization                   |
| 1     | Goals / Needs / Objectives     |
| 2     | Business Context               |
| 3     | Context Ingestion & Synthesis  |
| 4     | Spine Fabric                   |
| 5     | Organizational Memory          |
| 6     | Work Graph                     |
| 7     | Projection & Context Assembly  |
| 8     | Human Workbench                |
| 9     | Coworker                       |
| 10    | Twin Workbench                 |
| 11    | Work Allocation                |
| 12    | Governance                     |
| 13    | Communication Bridge           |
| 14    | ADK / Orchestrator / ACP / MCP |
| 15    | Agent Fabric                   |
| 16    | Execution Fabric               |
| 17    | Source Systems                 |
| 18    | Re-ingestion                   |
| 19    | Reconciliation                 |
| 20    | Loop State                     |
| 21    | Memory / Knowledge Promotion   |
| 22    | Next Work                      |

---

## Master Diagram

```text
                         ORGANIZATION
                              │
                              ▼
                     GOALS / NEEDS / OBJECTIVES
                              │
                              ▼
                      BUSINESS CONTEXT
                              │
             ┌────────────────┴────────────────┐
             │                                 │
      PEOPLE / RESPONSIBILITIES        BUSINESS SYSTEMS
             │                                 │
             └────────────────┬────────────────┘
                              ▼
                    CONTEXT INGESTION
                              │
             ┌────────────────┴────────────────┐
             │                                 │
       Pre-processing                    Discovery
       Normalization                     Connectors
       Entity Resolution                 Events
       Classification                    Files
       Synthesis                         APIs
             │                                 │
             └────────────────┬────────────────┘
                              ▼
                       SPINE FABRIC
                              │
             ┌────────────────┼────────────────┐
             │                │                │
      Canonical Context   Work Graph      Org Memory
             │                │                │
             ├────────────────┼────────────────┤
             │                │                │
          State          Decisions         Evidence
             │                │                │
             └────────────────┼────────────────┘
                              ▼
                   PROJECTION / CONTEXT ASSEMBLY
                              │
              ┌───────────────┴────────────────┐
              │                                │
       HUMAN WORKBENCH                   TWIN WORKBENCH
              │                                │
              │          COWORKER              │
              │                                │
              └─────────────┼──────────────────┘
                            ▼
                         WORK
                            │
                     WORK ALLOCATION
                            │
              ┌─────────────┼─────────────┐
              │             │             │
           HUMAN          TWIN         AGENT
              │             │             │
              └─────────────┼─────────────┘
                            ▼
                       GOVERNANCE
                            │
                            ▼
                   COMMUNICATION BRIDGE
                            │
             Spine + ADK + Orchestrator + ACP
                            │
                 ┌──────────┼──────────┐
                 │          │          │
                MCP      Workflows    APIs
                 │          │          │
                 └──────────┼──────────┘
                            ▼
                    EXECUTION FABRIC
                            │
                            ▼
                    SOURCE SYSTEMS
                            │
                            ▼
                     RESULT / EVENT
                            │
                            ▼
                     RE-INGESTION
                            │
                            ▼
                    RECONCILIATION
                            │
                            ▼
                    LOOP STATE UPDATE
                            │
                            ▼
                  ORGANIZATIONAL MEMORY
                            │
                            ▼
                         KNOWLEDGE
                            │
                            ▼
                       NEXT WORK
```

---

## Company vs Product

### SpineWorkspace — Company + Platform Infrastructure

```text
Identity
Connectivity
AI Infrastructure
Agent Runtime
Communication
Governance
Execution Infrastructure
Developer Platform
Connector Ecosystem
```

### SpineWorkspace — Customer Product / Operating Environment

```text
Business Context
Spine
Work
Work Graph
Projections
Human Workbench
Twin Workbench
Coworker
Organizational Memory
Work Allocation
Domain Work
Business KPIs
Communications
Execution
Reconciliation
Continuity
```

---

## Critical Architectural Boundaries

### Canonical → Operational Boundary (INVARIANT)

```text
                 SPINE
                   │
          ┌────────┴────────┐
          │                 │
      CANONICAL          PROJECTION
      TRUTH                │
          │                ▼
          │         CONTEXT ASSEMBLY
          │                │
          │                ▼
          │             SANDBOX /
          │         OPERATIONAL CONTEXT
          │                │
          └───────┐    ┌───┘
                  │    │
                HUMAN  AI
                       │
                       TWIN
                       │
                     AGENTS
```

**AI does NOT receive unrestricted canonical organizational memory.**

```text
Canonical Spine
      ↓
Authorized Projection
      ↓
Context Assembly
      ↓
Operational Context / Sandbox
      ↓
Twin / Agent
```

### Twin Scope

- Twin is the **sole user-facing orchestrator**
- Operates in a **scoped operational environment**
- Works **WITH** human, not **instead of**
- Receives authorized projections only

### Coworker Scope

```text
Human
  ↓
Workbench
  ↓
Coworker
  │
  ├── Active context
  │   ├── Screen context
  │   ├── Retrieval
  │   ├── Communication support
  │   └── Context alignment
  ↓
Twin
```

**Coworker gathers context; Twin coordinates work.**

---

## Work Graph

Work is the **primary coordination unit** (not tasks).

```text
BUSINESS GOAL
      ↓
    WORK
      ↓
WORK GRAPH
  │
  ├── Tasks
  ├── Decisions
  ├── Actions
  ├── Communications
  ├── Approvals
  ├── Dependencies
  ├── Exceptions
  ├── Human activity
  └── AI activity
```

---

## Work Allocation

For every piece of work:

```text
WHAT NEEDS TO HAPPEN?
        ↓
WHO / WHAT SHOULD DO IT?
```

Decision factors:

```text
Capability · Authority · Responsibility · Risk · Complexity
Context · Urgency · Cost · Availability · Policy
Human preference · Historical performance
```

Possible allocation:

```text
HUMAN · AI/TWIN · SPECIALIST AGENT · WORKFLOW · SYSTEM · HUMAN + AI
```

---

## Governance Model

**Human-governed.** Every consequential action follows:

```text
Human or Twin intent
      ↓
Context and evidence assembly
      ↓
Capability resolution
      ↓
Policy evaluation
      ↓
Allowed / Approval Required / Blocked
      ↓
Governed execution
      ↓
Result and verification
      ↓
Reconciliation
      ↓
State, evidence and memory update
```

---

## Loop State

```text
IDENTIFIED
    ↓
CONTEXTUALIZED
    ↓
DEFINED
    ↓
ALLOCATED
    ↓
DECIDING
    ↓
EXECUTING
    ↓
OBSERVING
    ↓
RECONCILING
    ↓
LEARNING
    ↓
NEXT WORK
```

---

## How Data Becomes Knowledge

```text
SOURCE DATA
      ↓
INGESTION
      ↓
NORMALIZATION
      ↓
ENTITY RESOLUTION
      ↓
CONTEXTUALIZATION
      ↓
SPINE
      ↓
WORK / DECISION / ACTION
      ↓
EXECUTION
      ↓
OBSERVED RESULT
      ↓
RE-INGESTION
      ↓
RECONCILIATION
      ↓
EVIDENCE
      ↓
PATTERN
      ↓
GOVERNED PROMOTION
      ↓
ORGANIZATIONAL MEMORY
      ↓
KNOWLEDGE
```

**Data does not become organizational knowledge merely because it entered Spine.**
It becomes knowledge through **context + experience + outcome + evidence + validation**.

---

## Communication Bridge

```text
                         SPINE
                           │
                           ▼
                 COMMUNICATION BRIDGE
                           │
          ┌────────────────┼────────────────┐
          │                │                │
         ADK         ORCHESTRATOR          ACP
          │                │                │
          └────────────────┼────────────────┘
                           │
                  Agent / Work Context
                           │
                ┌──────────┼──────────┐
                │          │          │
               MCP      Workflow      API
                │          │          │
                └──────────┼──────────┘
                           ▼
                    EXECUTION FABRIC
```

| Component        | Role                                                      |
| ---------------- | --------------------------------------------------------- |
| Spine            | Shared governed business context and continuity           |
| Bridge           | Controlled communication and context exchange             |
| ADK              | Agent development and runtime abstraction                 |
| Orchestrator     | Coordinates context, intelligence, work, and capabilities |
| ACP              | Agent-to-agent and Twin-to-agent communication            |
| MCP              | AI-to-tool and AI-to-resource communication               |
| Execution Fabric | Mechanisms that perform actions in systems                |
| Governance       | Authority, policy, risk, approval, evidence, and audit    |

---

## Source Systems

SpineWorkspace does **NOT** replace:

- CRM (Salesforce, HubSpot)
- Documentation (Google Drive, Notion, Coda, Confluence)
- Communication (Slack, Teams)
- ERP, billing, finance, support, product systems

```text
SPINEWORKSPACE
      │
      ▼
GOVERNED ACTION
      │
      ▼
SOURCE SYSTEM
      │
      ▼
ACTUAL RESULT
      │
      ▼
RE-INGEST
```

---

## Reconciliation

Execution success ≠ business success.

```text
INTENDED ACTION
      ↓
EXECUTION
      ↓
SOURCE RESULT
      ↓
OBSERVED STATE
      ↓
RECONCILIATION
  │
  ├── Matched
  ├── Partial
  ├── Failed
  ├── Conflicting
  └── Requires human review
```

Then:

```text
RECONCILIATION
      ↓
LOOP STATE
      ↓
SPINE
      ↓
MEMORY
```

---

## GTM Statements

### One-line company

> **SpineWorkspace builds the governed infrastructure that lets humans, AI, workflows, and connected systems work together around shared business context.**

### One-line product

> **SpineWorkspace is the business operating environment where people and AI turn connected software into shared context, coordinated work, governed execution, and organizational continuity.**

### Short pitch

> Most organizations have plenty of software and increasingly plenty of AI, but their work is still fragmented. Context sits across CRM, communication, documents, finance, support, product, and project tools; people spend their time assembling the story, coordinating handoffs, and repeating routine work.
>
> SpineWorkspace sits above that ecosystem. It creates a shared business context and work layer where each person sees what matters for their role, their current work, and their authority. Their AI Twin works alongside them to gather context, prepare work, coordinate routine tasks, and execute approved actions through the existing systems of record.
>
> Every result is re-ingested and reconciled, so the organization retains the evidence, outcome, and learning needed for the next decision. Humans govern the business. AI helps the business work. Spine preserves continuity.

### Customer-facing

> **Your software stays. Your work comes together.**
>
> SpineWorkspace connects to the systems your business already uses and assembles the right context, tasks, decisions, communications, and actions around the work in front of you. Your AI Twin helps prepare and coordinate work, while you retain control over priorities, commitments, and approvals. Every action is governed, reconciled, and carried forward as organizational memory.
