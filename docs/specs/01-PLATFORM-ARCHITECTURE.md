# 01: Platform Architecture

**Status**: Foundational | **Last Updated**: July 5, 2026

---

## Overview

IntegrateWise is a **layered, event-driven platform** organized into six reference layers:

```
┌─────────────────────────────────────────────────┐
│  UI Layer (Workspace, Projections, Workbenches) │
├─────────────────────────────────────────────────┤
│  Execution Layer (Capabilities, Governance,     │
│                  Workflows, Twins)              │
├─────────────────────────────────────────────────┤
│  Intelligence Layer (Signals, Memory, Twin)     │
├─────────────────────────────────────────────────┤
│  Integration Layer (Connectors, Adapters)       │
├─────────────────────────────────────────────────┤
│  Data Layer (Spine, Entities, Relationships)    │
├─────────────────────────────────────────────────┤
│  Infrastructure Layer (Cloudflare, D1, KV, DO)  │
└─────────────────────────────────────────────────┘
```

---

## Reference Layers

### 1. Infrastructure Layer
**Owns**: Compute, storage, networking, observability  
**Tech Stack**: Cloudflare Workers, D1, KV, Durable Objects, R2, Queues  
**Read**: [15 Deployment](./15-DEPLOYMENT.md)

### 2. Data Layer (The Spine)
**Owns**: Canonical entity graph, timelines, versioning, provenance  
**Key Concepts**: Entities, Relationships, Events, Timelines, Versioning  
**Read**: [02 Operational Spine](./02-OPERATIONAL-SPINE.md)

### 3. Integration Layer
**Owns**: Data ingestion, sync policies, connector lifecycle, adapter interface  
**Key Concepts**: Connectors, Adapters, Auth, Sync, Health  
**Read**: [08 Connector Framework](./08-CONNECTOR-FRAMEWORK.md)

### 4. Intelligence Layer
**Owns**: Signals, memory, OODA loop, context enrichment  
**Key Concepts**: Signals, Memory, Twin Context, Evidence Ranking  
**Read**: [10 Signal Engine](./10-SIGNAL-ENGINE.md), [06 Twin Runtime](./06-TWIN-RUNTIME.md), [07 Memory System](./07-MEMORY-SYSTEM.md)

### 5. Execution Layer
**Owns**: Capabilities, governance, workflows, approval chains  
**Key Concepts**: Capabilities, Governance Tokens, Approval Chains, Workflows  
**Read**: [05 Capability Fabric](./05-CAPABILITY-FABRIC.md), [09 Governance Engine](./09-GOVERNANCE-ENGINE.md), [11 Workflow Engine](./11-WORKFLOW-ENGINE.md)

### 6. UI Layer
**Owns**: Workspace, projections, rendering, interaction  
**Key Concepts**: Workspace Context, Projections, Workbenches, Interactions  
**Read**: [03 Workspace Runtime](./03-WORKSPACE-RUNTIME.md), [04 Projection Engine](./04-PROJECTION-ENGINE.md), [18 UI & Design System](./18-UI-DESIGN-SYSTEM.md)

---

## Core Subsystems & Their Responsibilities

| **Subsystem** | **Primary Responsibility** | **Inputs** | **Outputs** | **Read** |
|---|---|---|---|---|
| **Spine** | Canonical entity graph, versioning, timelines | Connector deltas, Events | Entity queries, Versions, Timelines | [02](./02-OPERATIONAL-SPINE.md) |
| **Workspace** | User context, modules, persistence | User login, Module config | Workspace state, Context | [03](./03-WORKSPACE-RUNTIME.md) |
| **Projection** | Render Spine data for user | Workspace context, Spine queries | Rendered views, Interactions | [04](./04-PROJECTION-ENGINE.md) |
| **Capability** | Registry, invocation, versioning | Capability definition, Invoke request | Proposal, Execution result | [05](./05-CAPABILITY-FABRIC.md) |
| **Twin** | OODA loop, context, memory retrieval | Workspace context, Signals, Memory | Proposals, Recommendations | [06](./06-TWIN-RUNTIME.md) |
| **Memory** | 8-layer retrieval, promotion queue | Spine events, Context | Memories (L1–L8), Promotions | [07](./07-MEMORY-SYSTEM.md) |
| **Connector** | Data sync, adapter lifecycle, auth | Sync schedule, Oauth callback | Deltas, Health status | [08](./08-CONNECTOR-FRAMEWORK.md) |
| **Governance** | Approval chains, policy engine | Capability invocation, User role | Approval token, Override | [09](./09-GOVERNANCE-ENGINE.md) |
| **Signal** | Delta→Signal pipeline, scoring | Connector deltas, Detection rules | Signals, Insights, Proposals | [10](./10-SIGNAL-ENGINE.md) |
| **Workflow** | Deterministic automations, triggers | Trigger event, Capability list | Execution result, Status | [11](./11-WORKFLOW-ENGINE.md) |
| **Entity** | Type definitions, inheritance, validation | Entity instance, Schema | Validated entity, Errors | [12](./12-ENTITY-FRAMEWORK.md) |
| **Marketplace** | Extension listing, installation, billing | Install request, Extension config | Extension instance, Usage | [13](./13-MARKETPLACE.md) |
| **Security** | Auth, encryption, tenant isolation | User credential, Tenant ID | Auth token, Session | [14](./14-SECURITY.md) |
| **Observability** | Traces, logs, metrics, audit | Application event, Request | Trace, Log, Metric | [16](./16-OBSERVABILITY.md) |
| **SDKs** | Developer libraries for extension | SDK call | Function result | [17](./17-SDKS.md) |
| **API** | REST/gRPC contracts, versioning | HTTP request | JSON response | [19](./19-API-CONTRACTS.md) |

---

## Runtime Contract Template

Every subsystem documents itself using this template (applied in each spec):

```markdown
## [Subsystem Name] Runtime Contract

### 1. Responsibilities
What does this subsystem own? (1-3 sentences)
- Responsibility A
- Responsibility B

### 2. Inputs & Outputs
**Inputs**: 
- Input A (type, origin)
- Input B (type, origin)

**Outputs**:
- Output A (type, destination)
- Output B (type, destination)

### 3. Events (External)
What state transitions trigger external notifications?
- Event A → downstream subscribers
- Event B → downstream subscribers

### 4. APIs
Primary entry points:
- POST /api/subsystem/action (inputs) → (outputs)
- GET /api/subsystem/:id (inputs) → (outputs)

### 5. State Transitions
Valid workflow:
```
State A → State B → State C
  ↓         ↓         ↓
(condition) (condition) (condition)
```

### 6. Failure Handling
How does this subsystem recover from errors?
- Error A: retry logic, backoff
- Error B: fallback behavior

### 7. Extension Points
Where can external systems plug in?
- Hook A: triggered at X
- Hook B: triggered at Y
```

---

## Key Architectural Decisions

### 1. Single Source of Truth (Spine)
- All data lives in Spine; Connectors sync in; Twins query it
- No caching layer; eventual consistency acceptable
- Provenance captured for every entity and relationship
- Versioning allows temporal queries ("What was Deal #123 on Jan 1?")

**Rationale**: Eliminates "which database is the source of truth?" problem. Audit trail guaranteed.

---

### 2. Signal-Driven Execution
- Signals trigger capabilities, not manual user workflows
- Twin proposes actions based on signal + context
- Governance Engine decides auto-execute vs. human review
- Workflow Engine chains dependent capabilities

**Rationale**: Faster decision-making. Consistent rules. Audit trail.

---

### 3. Doctrine-Free Governance
- No hard-coded approval rules
- Instead: role + context + confidence → auto-execute or review
- Operators can override with full audit
- Twin's confidence directly influences approval threshold

**Rationale**: Real-world rules are contextual. Scales with new business rules without redeployment.

---

### 4. Connector-Based Ingestion
- No UI for data entry (user enters deal in Salesforce, not IntegrateWise)
- Connectors pull data into Spine on schedule or on-event
- Adapter pattern for different connector types
- OAuth and token management centralized

**Rationale**: Single source of truth maintained. No duplicate data entry. Reduces bugs.

---

### 5. Workspace as Composition
- Workspace = Spine data + Signals + Capabilities + Context
- Different users see different projections of same data
- Layouts define what data appears where
- Personalization via cursor strategy and user preferences

**Rationale**: Eliminates context switching. Each user sees their most relevant view.

---

### 6. Event-Driven Architecture
- All state changes emit events
- Signals subscribe to entity events
- Capabilities subscribe to signal events
- Workflows subscribe to capability completion events
- Full audit trail: every event logged and queryable

**Rationale**: Loose coupling. Audit trail. Extensibility.

---

## Cross-Layer Communication

### Synchronous (Request-Response)
- UI → Projection: "Render this Workspace"
- Twin → Spine: "Query entity X"
- Capability → Connector: "Execute this action"
- Governance → Capability: "Do you have approval?"

### Asynchronous (Event-Driven)
- Connector → Spine: "Entity X was updated" (event published)
- Spine → Signal: "New delta available" (event published)
- Signal → Twin: "Revenue at risk detected" (event published)
- Twin → Governance: "Proposed capability Y" (event published)
- Governance → Workflow: "Action approved, execute" (event published)
- Workflow → Capability: "Execute step 1" (event published)

---

## Identity & Naming Conventions

All entities use **prefix-based IDs**:

```
tnt_acme-corp           # Tenant
wsp_sales-2024          # Workspace
usr_alice@acme.com      # User
ent_deal-12345          # Entity (generic)
rel_comp-to-contact     # Relationship
evt_deal-closed         # Event
sig_revenue-at-risk     # Signal
cap_close-deal          # Capability
```

See [INDEX.md](./INDEX.md) Entity ID Prefixes table for complete list.

---

## Data Flow Diagram

```
External Systems (Salesforce, HubSpot, Jira, Slack)
        │
        ↓
   Connectors (Adapters for each system)
        │
        ↓
   Integration Layer (Auth, Sync, Health)
        │
        ↓
   Spine (Entity Graph, Timelines, Versioning)
        │
        ├─→ Signal Engine (Detect rules, Score, Aggregate)
        │        │
        │        ↓
        │   Twin Runtime (OODA, Memory Retrieval, Confidence)
        │        │
        │        ↓
        │   Capability Fabric (Registry, Invocation)
        │        │
        │        ↓
        │   Governance Engine (Approval Chains, Tokens)
        │        │
        │        ↓
        │   Workflow Engine (Chaining, Retries)
        │        │
        │        ↓
        │   Connector (Execute back to source)
        │        │
        │        ↓
        └─→ External Systems (Salesforce, HubSpot, Jira, Slack)
```

---

## Next Steps

- Read [02 Operational Spine](./02-OPERATIONAL-SPINE.md) to understand the data model
- Read [03 Workspace Runtime](./03-WORKSPACE-RUNTIME.md) to understand user context
- Read [15 Deployment](./15-DEPLOYMENT.md) to understand infrastructure

---

**Version**: 1.0  
**Maintained By**: IntegrateWise Architecture Team  
**Last Updated**: July 5, 2026
