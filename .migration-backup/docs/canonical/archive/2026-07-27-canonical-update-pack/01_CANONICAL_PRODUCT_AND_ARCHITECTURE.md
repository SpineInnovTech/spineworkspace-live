> **ARCHIVED — historical reference, not canon.** Imported 2026-11-15 from the 2026-07-27 IntegrateWise Canonical Update Pack (claude.ai Project `Core docs/Archive.zip`). Original SHA-256 prefix `7b6b3ae31494ee15`; the text below is byte-identical to the original. Authority: superseded per record S-01 in [`DECISION-AND-SUPERSESSION-REGISTER.md`](../../DECISION-AND-SUPERSESSION-REGISTER.md); current owners are listed in [`DOCUMENTATION-UPDATE-REGISTER.md`](../../DOCUMENTATION-UPDATE-REGISTER.md).

# IntegrateWise — Canonical Product and Architecture

**Canonical freeze:** 2026-07-27  
**Status:** Current source of truth for product and platform interpretation

## 1. Product definition

IntegrateWise is a **self-organizing operational workspace** built over a mandatory enterprise continuity substrate.

It is not another dashboard, integration catalog, chatbot, generic agent platform or replacement suite. It is the operating environment that turns fragmented tools, events, documents, conversations, workflows and decisions into one continuous work system.

Every user receives:

- one stable global shell;
- one mandatory operating standard;
- role-, department-, industry-, tenant- and context-aware work surfaces;
- multiple views over the same operational objects;
- a contextual Twin embedded into the work rather than isolated in chat;
- governed capabilities that can run locally, through APIs, MCP, workflows or agent-to-agent delegation;
- continuous memory, evidence, lineage, verification and reconciliation;
- an auto-tuning path from initial activation to an optimized working state.

The product does not create a reduced workspace from whatever data happens to be available. It establishes a complete minimum model, then becomes progressively richer as connectors, data, history, relationships, capabilities and usage signals accumulate.

```text
Mandatory Base Spine
+ Additive expansions
+ Projection composition
+ Adaptive UI and runtime tuning
+ Governed execution
= Progressively optimized IntegrateWise workspace
```

## 2. Core product hierarchy

```text
Organization / Tenant
→ Workspace
→ Mandatory Base Spine
→ Projection Engine
→ Adaptive Workbench
→ Twin
→ Governed Capability Execution
→ Outcome, Sync and Reconciliation
→ Organizational Continuity
```

The hierarchy is semantic. Cloudflare Workers, D1, PostgreSQL, R2, KV, Redis, queues, containers and external providers are implementation choices beneath these contracts.

## 3. Non-negotiable architecture laws

### 3.1 Mandatory Base Spine

Every tenant starts from the same minimum operating contract. Role, department, industry, connector, subscription, user preference and available source data may only extend it.

```text
Effective Spine
=
Mandatory Base Spine
∪ Department expansion
∪ Industry expansion
∪ Role expansion
∪ Connector expansion
∪ Tenant expansion
∪ Contextual expansion
```

No expansion may:

- delete mandatory entities or fields;
- create a connector-specific physical product model;
- redefine canonical identity, provenance, governance or lifecycle semantics;
- bypass the governed write path;
- treat incomplete provider data as permission to shrink the operating model.

### 3.2 Projection Engine is the sole Workbench composer

The Projection Engine is the only platform component allowed to produce the versioned `SharedWorkbench` or equivalent canonical projection output.

The Gateway/BFF may authenticate, authorize, route and delegate. It may not independently construct a Workbench.

### 3.3 Loader/Triage owns canonical promotion

Provider adapters, agents, UI components and capability implementations may produce events, proposals or outcomes. They do not directly become canonical truth.

- deterministic parsing and normalization remain deterministic;
- adaptive classification and synthesis remain proposal-oriented;
- canonical promotion follows provenance, policy, validation and idempotency requirements;
- consequential writes use governed commands and re-ingestion/reconciliation.

### 3.4 Twin is not the source of truth

The Twin observes, orients, reasons, retrieves, plans, proposes, prepares and monitors. It does not:

- own canonical operational state;
- directly approve its own consequential action;
- directly mutate provider systems outside the governed capability path;
- write institutional memory without triage/promotion policy;
- replace deterministic normalization or reconciliation.

### 3.5 Capability implementations never bypass governance

Capabilities are resolved through the Capability Fabric, checked by Governance, orchestrated by Hermes/Execution and closed through outcome events, verification and reconciliation.

### 3.6 Stable shell, adaptive work zone

Global navigation and the minimum operating structure remain stable. Adaptation occurs through:

- visible/hidden navigation entitlements;
- default route and view;
- projection selection;
- fields and record layouts;
- table, board, page, timeline and canvas composition;
- capability placement;
- memory and insight surfacing;
- density, prioritization and focus modes.

The Auto-Tuning system may tune these within policy. It may not silently redefine the product taxonomy or erase required controls.

## 4. The adaptive product triad

### 4.1 Adaptive Spine

The Adaptive Spine is the canonical operational continuity layer. It owns or references:

- entities and identity;
- fields and tuples;
- relationships;
- events and lifecycle state;
- provenance and evidence;
- work state, decisions and approved outcomes;
- sync, verification and reconciliation state;
- governance references;
- projection inputs;
- continuity and lineage.

“Adaptive” does not mean arbitrary schema mutation. It means the system can discover, map, enrich, relate, score and extend the mandatory base through versioned additive expansions.

### 4.2 Adaptive Workbench

The Adaptive Workbench is the operational hub of every department. It composes:

- cross-category fields;
- canonical and source-linked data;
- tables and structured views;
- pages, documents and narrative context;
- timelines, queues and operational canvases;
- relevant memory and knowledge;
- current decisions and approvals;
- authorized capabilities;
- Twin context and proposals.

A department is not a separate app. It is a projection family over the same continuity substrate.

### 4.3 Adaptive AI

Adaptive AI is the combined behavior of the Twin, intelligence services, capability discovery and the Auto-Tuning system.

It adapts to:

- the user’s role and responsibility;
- active records and work context;
- organization policy and authority;
- available evidence and memory;
- connected capabilities;
- repeated usage patterns;
- outcomes, corrections and approvals;
- runtime cost, latency and quality constraints.

The AI remains bounded by provenance, governance, model policy, memory separation and execution authority.

## 5. Canonical platform runtimes

| Runtime / component | Canonical responsibility | Must not do |
|---|---|---|
| Configuration Manager | Define tenant, organization, role, department, model, memory, storage, sync, governance and composition policy | Become an execution engine |
| Integration Manager | Connect, authenticate and discover SaaS, databases, files, AI providers, MCP servers, APIs, events and schemas | Define canonical business truth |
| Workspace Activation / Activation Bridge | Compile configuration, connections, identity, role and context into an active workspace activation plan | Build the final Workbench directly |
| Gateway / BFF | Authenticate, authorize, route and expose platform APIs | Compose `SharedWorkbench` independently |
| Loader Runtime | Capture, parse, normalize and promote canonical operational entities through governed writer contracts | Run open-ended AI reasoning as normalization |
| Adaptive Spine | Preserve canonical operational truth, continuity and lineage | Act as a cache or generic dumping ground |
| IQ Hub / Synthesis | Produce derived knowledge, signals, summaries, classifications and synthesis | Write unverified operational truth directly |
| Projection Engine | Compose the canonical Workbench contract from Spine, identity, policy, memory, knowledge and capabilities | Execute provider mutations |
| Adaptive Workbench | Present and operate on role/context-specific surfaces | Contain provider-specific business logic |
| Twin Runtime | Observe, orient, retrieve, reason, propose, coordinate and monitor | Approve itself or bypass capability governance |
| Capability Fabric | Discover, resolve and bind authorized execution paths | Execute without policy evaluation |
| Governance Runtime | Evaluate authority, risk, evidence, scope and approval requirements | Perform provider execution |
| Hermes / Execution Runtime | Orchestrate approved execution, retries, tool coordination and outcome collection | Become the source of business truth |
| Sync and Reconciliation | Converge local, Spine and provider state according to policy | Hide unresolved conflicts |
| Continuity Pipeline | Convert intent, action, evidence, outcome and verification into persistent continuity | Accept untraceable mutations |
| Platform Auto-Tuning Control Plane | Tune projections, UI defaults, routing, hydration and runtime parameters within policy, with telemetry and rollback | Mutate canonical truth, authority or mandatory structure without governed change |
| ADK | Let builders define agents, tools, projections, expansions, policies and capabilities against stable contracts | Create privileged bypass paths |
| Spine Network / MCP Bridge | Distribute and expose governed Spine, Workbench and capability access across ecosystems | Become an unmanaged universal write channel |

## 6. Stable global navigation

```text
IW
├── Home
├── My Work
│   ├── Inbox
│   ├── Tasks
│   ├── My Queue
│   ├── Approvals
│   ├── Notifications
│   ├── Recent Work
│   └── Favorites
├── Communications
│   ├── Activity Feed
│   ├── Email
│   ├── Calendar
│   ├── Meetings
│   ├── Chat
│   ├── Calls
│   └── Shared Documents
├── Personal
│   ├── Notes
│   ├── Knowledge Base
│   ├── Brainstorming Sessions
│   ├── Activity
│   └── Finance Manager
├── Work
│   └── Projection-driven role and department views
├── Platform
│   ├── Integration Manager
│   ├── Connector Marketplace
│   ├── Activation Hub
│   ├── Capability Manager
│   ├── MCP Pool
│   ├── AI Models
│   ├── Knowledge
│   ├── Memory & Continuity
│   ├── Automation
│   ├── Pipelines
│   ├── Governance
│   └── Observability
└── Administration
    ├── Organizations
    ├── Users
    ├── Roles
    ├── Permissions
    ├── Audit
    ├── Billing
    ├── Deployments
    ├── API Keys
    └── Security
```

The taxonomy remains stable. Access, visibility, ordering, defaults and Work projections adapt.

## 7. Workbench interaction grammar

The universal human–AI grammar follows OODA:

| OODA | Canonical action | Meaning |
|---|---|---|
| Observe | **Store in Spine** | Capture evidence, context, decision, note, artifact or operational truth through the canonical write path |
| Orient | **Ask Your Twin** | Read current Workbench, continuity, knowledge, memory and policy context |
| Decide | **Assign Your Twin** | Give the Twin an objective to research, plan, draft, prepare or coordinate |
| Act | **Approve Twin’s Action** | Authorize a governed proposal for capability execution |

The Workbench may expose direct deterministic user actions as normal product controls. The four-button grammar governs the explicit continuity/Twin interaction model, not every button in the application.

## 8. Continuity ontology

The platform reduces organizational continuity to four fundamental object types:

| Type | Meaning |
|---|---|
| Event | Something happened at a point in time |
| Entity | Something persists across time |
| Relationship | Persistent or temporal topology between objects |
| Synthesis | Meaning derived from events, entities, relationships and evidence |

Derived objects such as tasks, approvals, risks, decisions, documents, capabilities, workflows and projections remain typed domain concepts but retain explicit lineage to these foundations.

## 9. State-plane ownership

| State plane | Owns |
|---|---|
| Adaptive Spine | Canonical operational truth |
| Spine Cache | Disposable acceleration, hot bundles and hydration views |
| Twin Memory | Durable user/Twin preferences and AI continuity |
| Session Logs | Conversation, context and tool-call session history |
| Audit | Authority, approval, model, agent, capability and outcome accountability |
| Knowledge | Searchable semantic representations, chunks, embeddings and graph context |
| Blobs | Files, attachments, transcripts, exports, evidence and raw payloads |
| Sync State | Cursors, checkpoints, pending mutations, conflicts, retry and reconciliation |
| Config State | Tenant and runtime choices |
| Ephemeral Runtime | Locks, leases, scratch state, rate limits and temporary context |
| Identity and Secrets | OAuth, API credentials, service identity and delegated authority |
| Telemetry | Metrics, traces, errors, cost, latency, quality and runtime health |

These planes may share infrastructure, but they must not lose semantic ownership boundaries.

## 10. Distribution and ecosystem model

The **Spine Network** is the one connective contract through which marketplaces, AI clients, MCP consumers, connectors and external developers enter the IntegrateWise ecosystem.

```text
Marketplace / AI client / tool ecosystem
→ Identity and OAuth
→ Tenant and workspace activation
→ Spine Network / MCP endpoint
→ Connector and capability discovery
→ Mandatory Base Spine validation
→ Initial hydration
→ Projection compilation
→ Adaptive Workbench
→ Twin and governed capabilities
```

The connection of one marketplace app can establish the IntegrateWise identity and control plane. Additional connected tools can then be discovered and brought into the same tenant continuity substrate rather than creating separate point-to-point products.

## 11. Product differentiation

The differentiator is not any single layer in isolation.

```text
Mandatory operational model
+ Continuity ownership
+ Projection-driven Workbench
+ Contextual Twin
+ Governed capability execution
+ Spine Network distribution
+ ADK extensibility
+ Automatic tuning from blank state to optimized work
= IntegrateWise moat
```

The strongest product claim is not that users can configure another workspace. It is that IntegrateWise continuously reduces the effort required to reach and maintain an effective operating state.

## 12. Customer Zero

IntegrateWise must operate IntegrateWise itself.

Customer Zero validates:

- onboarding and activation;
- connector and MCP behavior;
- department projections;
- lifecycle and operating cadence;
- Twin proposals and approvals;
- capability execution;
- memory promotion;
- auto-tuning recommendations and rollbacks;
- reliability, observability and reconciliation;
- exportability and provider substitution.

The company should be modelled by recurring lifecycle events, not only departments. Departments and roles are participants and projections over company, operating and work-item lifecycles.

## 13. Success measures

The product should measure at least:

- time to first useful Workbench;
- time to context;
- time from activation to optimized state;
- manual configuration steps avoided;
- projection acceptance and override rate;
- approved Twin actions per active seat;
- capability success and verified completion rate;
- sync conflict and reconciliation rate;
- provenance coverage;
- institutional memory promotion quality;
- rollback frequency for auto-tuned changes;
- user effort and context switching reduction.

