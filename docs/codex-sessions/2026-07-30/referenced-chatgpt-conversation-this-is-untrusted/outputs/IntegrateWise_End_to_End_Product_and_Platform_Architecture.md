# SpineWorkspace End-to-End Product and Platform Architecture

**Product architecture, platform design specification, data flows, integrations, and user journeys**  
**Status:** End-state design baseline  
**Date:** 30 July 2026  
**Applies to:** Standard Development, Customer Zero, and External User profiles  
**Implementation evidence baseline:** Repository HEAD `d941a422`

---

## 1. Executive definition

SpineWorkspace is a host-delivered operational workspace that turns connected organizational data into entity-centered, lifecycle-aware work.

The product may be discovered through a Plugin Marketplace, an MCP Marketplace, or a direct web entry. It runs as an interactive application inside a supported AI host such as ChatGPT, Claude, or Perplexity, and it can also load its web activation and Workbench experiences when the host or marketplace requires an external browser surface.

Installing SpineWorkspace does not deploy a new copy of the platform. The product and platform runtimes are already deployed. Installation enables the application for a user or host workspace; onboarding then authenticates the user, provisions an SpineWorkspace tenant and workspace, establishes connection consent, activates capabilities, hydrates the canonical Spine, and projects relevant work into the User Workbench.

The durable center of the system is not the host, sidebar, route, application, department, or agent. It is the governed entity graph and the lifecycle events that change it.

> **Architectural invariant:** Every meaningful organizational occurrence is represented as a lifecycle event affecting one or more entities. The canonical Spine preserves entities, relationships, state, lineage, and event history. The Workbench projects that context as tables, saved views, and canvases relevant to each user. AI proposes; policy and approval govern; capabilities execute; results reconcile back into Spine.

## 2. Scope and document authority

This document defines one self-contained end state for:

- product experience and information architecture;
- marketplace distribution and installation;
- identity, onboarding, tenant and workspace provisioning;
- product and platform component boundaries;
- operational and canonical data ownership;
- host, connector, MCP, model, agent, and platform integrations;
- entity, lifecycle, projection, memory, and governance models;
- end-to-end read, write, synchronization, and reconciliation flows;
- the Standard Development, Customer Zero, and External User profiles;
- implementation-alignment requirements for the existing repository.

Statements marked **Target** are normative design requirements. Statements marked **Current evidence** describe the excavated implementation at HEAD `d941a422` and must not be mistaken for the target architecture.

## 3. Architecture lock

The architecture is governed by the following non-negotiable rules.

1. **One platform, multiple host surfaces.** ChatGPT, Claude, Perplexity, and the web shell are host adapters over the same product and platform contracts.
2. **Installation is not deployment.** Marketplace installation enables a pre-deployed application and starts provisioning.
3. **One tenant trust boundary.** Identity, connections, permissions, memory, entity data, actions, and audit are always scoped to a resolved tenant and workspace.
4. **One Integration Manager.** Every SpineWorkspace-managed provider credential and connection lifecycle is registered, governed, and audited through the Integration Manager.
5. **Host connections are not inherited credentials.** A host may orchestrate several connected apps, but SpineWorkspace receives only context or tool results the host and user authorize. Continuous ingestion requires an explicit SpineWorkspace connection unless a host contract expressly grants equivalent access.
6. **One canonical Spine owner.** The platform runtime owns canonical entities, relationships, lifecycle state, lifecycle events, lineage, and canonical write authority.
7. **No database-to-database repository sync.** Product operational state is promoted to canonical state through versioned commands and events. Canonical changes return through projections and event subscriptions.
8. **Everything addressable is tenant-scoped.** No operational cache, memory record, agent state, capability, connection, projection, or audit event may exist without tenant and workspace context.
9. **AI is host-first and replaceable.** The connected host model is the default intelligence runtime. Optional platform models are selected only through the AI Models and Capability Manager services.
10. **Spine is shared state, not an agent transport.** Agent-to-agent communication uses an agent/runtime protocol or message fabric; Spine supplies governed context and records durable outcomes.
11. **AI does not directly mutate canonical truth.** It produces proposals or structured commands. Pipeline validation, policy, approval, and the canonical writer control mutation.
12. **Every external effect closes a loop.** Propose → approve → execute → verify → reconcile → audit → project.
13. **Profiles are policies, not environments.** Standard Development, Customer Zero, and External User are security/capability profiles. Deployment isolation remains independently expressed as development, test, and production.
14. **Workbench navigation is a projection.** Role, department, industry, tenant configuration, and connected capabilities filter and label the experience; entities and lifecycle events are the source of Work.

## 4. System context

```mermaid
flowchart TB
  subgraph Hosts["Connected AI Hosts"]
    ChatGPT
    Claude
    Perplexity
    FutureHost["Future MCP-capable host"]
  end

  subgraph Product["SpineWorkspace Product Runtime"]
    HostAdapter["Host adapter and plugin UI"]
    Workbench["User Workbench"]
    ProjectionRuntime["Projection runtime and operational cache"]
    AgentRuntime["Host orchestration and agent working memory"]
  end

  subgraph Platform["SpineWorkspace Platform Runtime"]
    Identity["Identity, tenant and access"]
    Activation["Activation Hub and Integration Manager"]
    Capability["Capability Manager"]
    Pipeline["Pipelines and canonical writer"]
    Spine["Canonical Spine"]
    Knowledge["Knowledge, Memory and Continuity"]
    Governance["Governance and Audit"]
  end

  subgraph Ecosystem["Customer Ecosystem"]
    SaaS["SaaS applications"]
    MCP["Remote MCP servers"]
    APIs["Native APIs, webhooks and event sources"]
  end

  Hosts --> HostAdapter
  HostAdapter --> Workbench
  Workbench --> ProjectionRuntime
  Product --> Platform
  Activation --> Ecosystem
  Pipeline --> Spine
  Spine --> ProjectionRuntime
  AgentRuntime --> Capability
  Capability --> Governance
  Governance --> Ecosystem
```

The host provides conversation, model execution, host identity signals, app selection, and the container for interactive UI. SpineWorkspace provides its own tenant resolution, workspace, entity context, operational memory, platform services, governed tools, and durable continuity.

The browser remains a supported companion surface for authorization, connector selection, complex administration, or host clients that cannot render the complete interactive application.

## 5. Distribution and provisioning model

### 5.1 Plugin Marketplace

A marketplace plugin packages the discoverable SpineWorkspace experience: description, permissions, skills or instructions where supported, app metadata, interactive UI resources, and the remote MCP/tool endpoint.

The plugin listing does not contain or deploy the platform runtime. On installation:

1. the host enables the plugin or included application for the user or host workspace;
2. the app establishes a signed host session;
3. SpineWorkspace authenticates or links the user;
4. tenant and workspace resolution creates, joins, or selects an SpineWorkspace workspace;
5. onboarding evaluates the profile and available host capabilities;
6. required SpineWorkspace connections are authorized;
7. initial hydration begins;
8. the embedded Workbench renders available projections;
9. additional data and views appear progressively as synchronization completes.

The installed application runs on top of the selected host. The default reasoning loop uses the host model; SpineWorkspace does not require a separately deployed external agent for ordinary product operation.

### 5.2 MCP Marketplace

The MCP Marketplace lists the public SpineWorkspace MCP application for external customers. Selecting it opens the SpineWorkspace web activation experience when the marketplace cannot complete the required interactive onboarding itself.

```text
MCP listing
→ launch Activation Hub
→ login or signup
→ create/select tenant and workspace
→ display connector catalogue
→ connect providers
→ begin initial hydration
→ show progress and first available entities
→ enter Workbench
→ expose public tenant-scoped MCP capabilities to the host
```

External users access the governed public MCP surface. They do not access the internal MCP Pool.

### 5.3 Direct web or connected-tool signup

The direct web experience supports conventional identity and provider-assisted signup. If a user signs in with Notion, Vercel, Google, Microsoft, or another supported provider, onboarding may offer to activate that provider as the first data connection.

Authentication consent and data-ingestion consent remain distinct even if presented in one continuous flow:

```text
Identity grant
→ identifies the user

Connection grant
→ authorizes specified provider data and actions
```

The Integration Manager stores the resulting SpineWorkspace-managed connection. The Pipeline then discovers, loads, normalizes, resolves, and writes permitted provider data into the canonical Spine.

## 6. Provisioning profiles and deployment environments

Profiles define capabilities and security posture. Environments define technical isolation. They must never be conflated.

### 6.1 Profiles

| Profile              | Intended users                                | Data posture                                             | MCP access                                      | Platform visibility                                                                        |
| -------------------- | --------------------------------------------- | -------------------------------------------------------- | ----------------------------------------------- | ------------------------------------------------------------------------------------------ |
| Standard Development | SpineWorkspace builders and authorized testers | Synthetic, test, or explicitly approved development data | Internal MCP Pool and development MCP endpoints | Full engineering and platform diagnostics, subject to role                                 |
| Customer Zero        | SpineWorkspace operating SpineWorkspace         | Real production-grade Customer Zero tenant data          | Internal MCP Pool with production policies      | Role-filtered platform operations and full internal administration for authorized staff    |
| External User        | Customer organizations and individual users   | Tenant-isolated customer data                            | Public tenant-scoped MCP only                   | Product capabilities plus tenant administration permitted by role; never internal MCP Pool |

### 6.2 Environments

Development, test, and production have separate worker names, databases, queues, object stores, keys, credentials, indexes, logs, and deployment ledgers. Customer Zero normally runs on production-grade services under its own tenant boundary; it is not itself a deployment environment.

## 7. Product information architecture

The sidebar is a capability-projected navigation tree. A node is visible only when:

```text
profile permits it
AND tenant enables it
AND user role permits it
AND backing capability is available
```

### 7.1 Canonical sidebar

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
│   └── Activity
├── Work
│   ├── Entity Workspaces
│   ├── Lifecycle Views
│   ├── Contextual Canvases
│   └── Saved Views
└── Platform
    ├── Integration Manager
    ├── Connector Marketplace
    ├── Activation Hub
    ├── Capability Manager
    ├── MCP Pool
    ├── AI Models
    ├── Knowledge
    ├── Memory & Continuity
    ├── Automation
    ├── Pipelines
    ├── Governance
    ├── Observability
    ├── Administration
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

The grouping names `Entity Workspaces`, `Lifecycle Views`, and `Contextual Canvases` describe the design model. In the user interface, the Projection Engine supplies domain-appropriate labels such as Accounts, Renewals, Incidents, Projects, Candidates, Releases, Vendors, Compliance Reviews, or other tenant-specific concepts.

### 7.2 Navigation semantics

- **Home** summarizes the lifecycle changes, risks, opportunities, commitments, and decisions most relevant to the user.
- **My Work** projects work entities assigned to, requested from, watched by, or otherwise affecting the user.
- **Communications** projects communication events and artifacts connected to business entities and work.
- **Personal** contains user-owned notes, knowledge, sessions, and activity while still respecting tenant policy.
- **Work** presents the organization through entity collections, lifecycle states, relationships, and active situations.
- **Platform** configures the control plane. It is not visible in full to ordinary external users.

## 8. Entity- and lifecycle-driven Work design

### 8.1 Source of Work

Work is derived from:

```text
Entities
+ Relationships
+ Lifecycle state
+ Lifecycle events
+ Goals and policies
+ User impact
+ Available capabilities
= Contextual work projections
```

Role, department, industry, tenant configuration, and connected capabilities do not create the underlying work. They filter access, calculate relevance, select vocabulary, determine available actions, and choose the most useful projection.

### 8.2 Entity classes

The entity system is extensible, but every entity uses one canonical envelope. Typical classes include:

- organizational entities: organization, business unit, team, workspace, location;
- party entities: person, user, contact, customer, partner, vendor;
- commercial entities: account, opportunity, contract, subscription, invoice;
- delivery entities: project, initiative, milestone, release, service, incident;
- work entities: task, approval, decision, signal, goal, issue, risk, outcome;
- governed content entities: document or knowledge object when independently versioned, shared, retained, approved, or acted upon.

Emails, messages, calls, meetings, and ordinary activity records are normally immutable lifecycle events or evidence artifacts. A document is promoted to a first-class entity when it has its own lifecycle or governance requirements.

### 8.3 Lifecycle model

Every entity type declares:

- allowed states;
- allowed transitions;
- events that cause or evidence transitions;
- required validations and evidence;
- relevance and impact rules;
- capabilities available in each state;
- approval requirements;
- retention and audit rules.

A lifecycle event is immutable. Corrections append compensating or superseding events; they do not silently rewrite history.

### 8.4 Impact resolution

When an event occurs, the platform resolves:

1. directly affected entities;
2. related entities reached through governed relationships;
3. goals, commitments, policies, or outcomes at risk;
4. users and teams responsible, impacted, following, or authorized;
5. work items that should be created, updated, closed, or escalated;
6. views and canvases that must refresh;
7. notifications or approvals that must be delivered.

### 8.5 Projection forms

| Projection | Job                          | Contents                                                                                                                                                               |
| ---------- | ---------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Table      | Operate across many entities | Rows, properties, owners, state, dates, signals, scores, relationships, bulk actions                                                                                   |
| Saved View | Preserve a business lens     | Query, filters, grouping, time window, relationship traversal, relevance rules, personal/team/tenant scope                                                             |
| Canvas     | Work deeply in one context   | Primary entity or situation, related entities, timeline, communications, documents, meetings, tasks, knowledge, signals, Twin context, approvals, and governed actions |

A Canvas is an executable context, not a static dashboard. The same canonical entity may appear in multiple canvases without creating competing copies of truth.

## 9. Product runtime architecture

The product runtime owns the host-facing and operational experience.

### 9.1 Product-owned components

- marketplace manifests and host-specific packaging;
- ChatGPT, Claude, Perplexity, and web host adapters;
- embedded application shell and canonical sidebar;
- Workbench table, view, and canvas renderers;
- user session and host-session binding;
- product BFF and projection client;
- operational projection cache and read models;
- user-local preferences, favorites, recents, and drafts;
- agent working memory and active run state;
- host model orchestration and tool-selection bridge;
- progressive hydration status and onboarding UI;
- product telemetry emitted to the platform observability contract.

### 9.2 Product-owned state

Product state is operational and disposable or reconstructable unless explicitly promoted. It includes:

- active sessions;
- UI layout and navigation state;
- cached projections;
- incomplete drafts;
- agent scratch state;
- run checkpoints;
- temporary context assemblies;
- local notification delivery state;
- recent and favorite references.

The product runtime does not become a second canonical business database.

## 10. Platform runtime architecture

The platform runtime owns reusable, tenant-governed control and data services.

### 10.1 Identity and tenancy

- Organizations
- Tenants and workspaces
- Users
- Roles
- Permissions
- Authentication and federation
- Session exchange and host identity linking
- API keys and service identities
- Security policy

### 10.2 Activation and connectivity

- Connector Marketplace
- Activation Hub services
- Integration Manager
- Connection discovery and lifecycle
- OAuth/OIDC and provider authorization
- Native adapters
- Public MCP endpoint
- Internal MCP Pool
- Webhooks, polling, scheduled sync, and reconciliation

### 10.3 Capability and intelligence

- Capability Manager
- Cognitive capabilities
- Tool capabilities
- Capability discovery and resolution
- AI Models registry and routing
- Automation
- Agent/runtime interoperability adapters

### 10.4 Canonical data and continuity

- Pipelines
- Schema validation and normalization
- Entity and identity resolution
- Canonical Spine
- Relationships and lifecycle state
- Event and evidence lineage
- Knowledge
- Memory & Continuity
- Projection definitions and change streams

### 10.5 Governance and operations

- Governance policies
- Proposals and approvals
- Governed execution
- Verification and reconciliation
- Audit
- Observability
- Administration
- Billing and entitlements
- Deployments and release ledger

## 11. Repository and runtime ownership

Repository boundaries organize source ownership. Runtime contracts move data. Repositories never synchronize databases directly.

| Concern          | Product/host repository                                    | Platform repository                                                |
| ---------------- | ---------------------------------------------------------- | ------------------------------------------------------------------ |
| Host packaging   | Owns plugin metadata, host adapters, embedded UI resources | Supplies stable remote endpoints and capability manifests          |
| Workbench        | Owns shell, navigation, tables, views, canvases            | Supplies governed projections and actions                          |
| Operational data | Owns sessions, projection cache, drafts, working state     | Receives only promoted commands/events                             |
| Agent state      | Owns active run and working memory                         | Owns governed continuity records and durable outcomes              |
| Identity UI      | Owns sign-in/onboarding experience                         | Owns identity, tenant, role, permission, and session authority     |
| Connections UI   | Owns activation and management experiences                 | Owns Integration Manager, credentials, connectors, and sync        |
| Canonical truth  | Never writes directly                                      | Owns Pipeline and canonical Spine writer                           |
| Knowledge        | Renders and temporarily assembles context                  | Owns governed knowledge, lineage, retrieval, and promotion         |
| Governance       | Renders proposals and approvals                            | Owns policy evaluation, approval state, execution gates, and audit |
| Models           | Uses host model by default                                 | Owns optional model registry, routing policy, cost, and fallback   |
| Observability    | Emits product and host telemetry                           | Aggregates platform telemetry, audit, SLOs, and usage              |

### 11.1 Operational-to-canonical synchronization

```mermaid
sequenceDiagram
  participant P as Product runtime
  participant G as Platform gateway
  participant PL as Pipeline
  participant S as Canonical Spine
  participant PR as Projection service

  P->>G: Versioned command + tenant + idempotency key
  G->>G: Authenticate, authorize, rate-limit
  G->>PL: Validated command
  PL->>PL: Normalize, resolve, validate, apply policy
  PL->>S: Append event / mutate canonical entity
  S-->>PL: Canonical version + lineage
  PL-->>PR: Entity/lifecycle change event
  PR-->>P: Updated operational projection
  P->>P: Replace or invalidate local read model
```

The reverse path is not a canonical database copy. It is a projection stream carrying authorized read models or invalidation events into the product runtime.

## 12. State ownership and memory model

| State class             | Owner            | Durability            | Canonical?                         | Examples                                                         |
| ----------------------- | ---------------- | --------------------- | ---------------------------------- | ---------------------------------------------------------------- |
| Host conversation state | AI host          | Host-defined          | No                                 | Conversation, host memory, host app selections                   |
| Product session state   | Product runtime  | Short-lived           | No                                 | Active tenant, selected canvas, navigation, hydration progress   |
| Operational projection  | Product runtime  | Reconstructable       | No                                 | Table rows, badges, user queue, cached canvas context            |
| Agent working memory    | Product runtime  | Run/session scoped    | No                                 | Plan, scratch context, intermediate tool outputs, checkpoints    |
| Continuity memory       | Platform runtime | Governed durable      | Derived and promoted               | Decisions, preferences, commitments, summaries, learned patterns |
| Knowledge               | Platform runtime | Governed durable      | Evidence-backed                    | Documents, chunks, citations, promoted knowledge objects         |
| Canonical Spine         | Platform runtime | Durable and versioned | Yes                                | Entities, relationships, lifecycle state, events, lineage        |
| Audit ledger            | Platform runtime | Append-only           | Authoritative for control evidence | Access, proposal, approval, execution, reconciliation            |

Promotion into continuity memory or Spine requires tenant policy, provenance, classification, and an explicit promotion path. Host memory is never treated as canonical organizational memory.

## 13. Canonical data model

### 13.1 Entity envelope

Every canonical entity contains at minimum:

```text
entity_id
tenant_id
workspace_id
entity_type
schema_version
canonical_attributes
lifecycle_state
external_references[]
owner/relevance references
created_at / updated_at
canonical_version
classification
lineage references
```

### 13.2 Relationship

Relationships are tenant-scoped, typed, directional where necessary, effective-dated, and independently versioned. They support impact traversal and contextual canvases without embedding uncontrolled copies of related records.

### 13.3 Lifecycle event

```text
event_id
tenant_id / workspace_id
event_type
occurred_at / observed_at
source and source cursor
actor
affected_entities[]
prior_state / resulting_state
payload or artifact reference
classification
lineage and causation IDs
idempotency key
canonical version
```

### 13.4 Work entity

Tasks, approvals, decisions, signals, goals, issues, risks, and outcomes are first-class work entities with their own lifecycle, ownership, dependencies, evidence, and relationships.

### 13.5 Evidence artifact

Emails, messages, calls, meetings, files, transcripts, webhook payloads, and source snapshots are immutable evidence artifacts or event payload references unless their governance requirements promote them to first-class entities.

### 13.6 Projection definition

A projection definition contains query scope, entity types, relationship traversal, filters, ordering, grouping, relevance logic, display vocabulary, supported actions, and cache/invalidation policy. Personal and team views extend tenant-approved definitions; they do not bypass permissions.

### 13.7 Capability definition

A capability declares its input/output schema, read/write classification, required connection, policy class, approval requirement, profile eligibility, host compatibility, rate/cost limits, and audit behavior.

## 14. Canonical data flows

### 14.1 Plugin installation and first value

```text
Plugin listing selected
→ host enables SpineWorkspace app
→ app opens embedded onboarding
→ host session exchanged for SpineWorkspace session
→ existing user/tenant matched or new tenant created
→ External User profile assigned by default
→ terms, privacy, and requested app permissions accepted
→ host capabilities discovered
→ SpineWorkspace connection requirements calculated
→ user authorizes selected connections
→ Integration Manager registers connections
→ initial discovery and hydration jobs created
→ provider data loaded
→ Pipeline normalizes and resolves entities
→ canonical entities/events written to Spine
→ projection service emits first Workbench read models
→ Home, My Work, Communications, Personal, and Work progressively populate
```

### 14.2 MCP Marketplace onboarding

```text
MCP listing selected
→ web Activation Hub opened
→ user authenticates
→ tenant/workspace provisioned
→ connectors projected from catalogue and tenant policy
→ user connects one or more providers
→ public MCP app authorization completed
→ hydration begins
→ first-value canvas displayed
→ user returns to host or continues in web Workbench
```

### 14.3 Signup through a connected provider

```text
Sign in with provider
→ identity grant validated
→ SpineWorkspace identity linked
→ tenant candidates discovered from verified claims
→ user selects/creates workspace
→ onboarding requests separate data-access scopes
→ connection registered with Integration Manager
→ accessible provider workspaces/resources discovered
→ user confirms ingestion scope
→ initial sync
→ Spine hydration
→ Workbench projection
```

### 14.4 Host-mediated use of an existing host connector

```text
User asks within host
→ host selects SpineWorkspace and another connected app
→ host invokes the other app under its own grant
→ approved tool result enters conversation context
→ SpineWorkspace receives only the supplied context/result
→ product may use it ephemerally
→ if durable promotion is requested and permitted:
     classify → capture provenance → submit canonical command → Pipeline → Spine
```

This path does not give SpineWorkspace the other app's OAuth token and does not support background synchronization unless the host exposes a specific authorized contract for it.

### 14.5 Continuous connector hydration

```text
Scheduler/webhook receives source change
→ Integration Manager resolves tenant connection
→ connector loads increment or snapshot
→ raw artifact stored with source cursor and lineage
→ Pipeline validates schema
→ identity/entity resolution
→ deduplication and idempotency check
→ lifecycle event appended
→ canonical entity/relationship state updated
→ impact resolution
→ knowledge/memory jobs where permitted
→ projections invalidated or regenerated
→ affected users receive queue/view/notification updates
```

### 14.6 User or AI action and write-back

```mermaid
flowchart LR
  Context["Entity canvas context"] --> Proposal["User or AI proposal"]
  Proposal --> Evidence["Evidence and expected effect"]
  Evidence --> Policy["Policy evaluation"]
  Policy --> Approval{"Approval required?"}
  Approval -- Yes --> Human["Authorized approval"]
  Approval -- No --> Resolve["Capability resolution"]
  Human --> Resolve
  Resolve --> Execute["Connector or tool execution"]
  Execute --> Verify["Provider verification"]
  Verify --> Reconcile["Pipeline reconciliation"]
  Reconcile --> Spine["Spine event and entity update"]
  Spine --> Project["Updated tables, views and canvases"]
```

No UI, host model, agent, connector, or tool writes arbitrary canonical state directly.

## 15. Integration architecture

### 15.1 Integration modes

| Mode                           | Use                                                                | Credential owner                        | Data availability                                             | Write behavior                                                      |
| ------------------------------ | ------------------------------------------------------------------ | --------------------------------------- | ------------------------------------------------------------- | ------------------------------------------------------------------- |
| Host-mediated app              | Another app is already connected to ChatGPT, Claude, or Perplexity | Host/other app                          | Request-scoped results or host-authorized context             | Host governs invocation; SpineWorkspace does not inherit credentials |
| SpineWorkspace native connector | Continuous sync, rich provider API, webhooks, or write-back        | Integration Manager                     | Initial and incremental ingestion                             | Governed platform capability                                        |
| Public SpineWorkspace MCP       | External host/customer access to SpineWorkspace tools and context   | Tenant/user OAuth against SpineWorkspace | Tenant-scoped resources and tools                             | Policy and approval controlled                                      |
| Internal MCP Pool              | Development and Customer Zero capability routing                   | SpineWorkspace internal trust boundary   | Internal providers, tools, diagnostics, and test capabilities | Internal policy; never exposed directly to external tenants         |
| Direct API/webhook             | Provider or partner contract requires native transport             | Integration Manager/service identity    | Contract-specific                                             | Schema, policy, idempotency, and audit required                     |

### 15.2 Integration Manager

The Integration Manager is the sole authority for SpineWorkspace-managed connections. It owns:

- provider and connection identifiers;
- tenant/workspace ownership;
- OAuth grants, refresh state, and secret references;
- scopes and resource boundaries;
- connection status and health;
- provider tenant/workspace discovery;
- webhook registrations and cursors;
- polling and synchronization policies;
- capability mapping;
- revocation, reauthorization, rotation, and deletion;
- connection audit and usage.

Secrets are stored in an approved vault or secret service; they are never persisted in frontend, host prompts, agent memory, Spine payloads, logs, or projection caches.

### 15.3 Connector Marketplace

The Connector Marketplace is a governed catalogue, not an independent credential store. It projects connectors based on profile, tenant policy, region, plan, role, host, and deployment status. Selecting a connector starts an Activation Hub flow that ultimately creates an Integration Manager connection.

### 15.4 MCP boundary

```text
External users and external hosts
    → Public SpineWorkspace MCP
    → Gateway authentication and tenant resolution
    → Capability Manager
    → Policy / approval
    → Platform services

Development and Customer Zero
    → Internal MCP Pool
    → Internal capability registry and routing
    → The same governance and audit contracts
```

The internal MCP Pool may include experimental, diagnostic, or privileged tools. Public MCP exposes a curated, versioned, tenant-safe capability surface only.

## 16. Host architecture

### 16.1 Host-first intelligence

For normal operation, the selected host provides the model and conversation loop. SpineWorkspace exposes context, UI, and tools through the host adapter. This avoids operating a duplicate external agent solely to reproduce the host's reasoning capability.

Optional platform models are permitted when:

- a workflow is asynchronous and must outlive the host session;
- the host does not offer the required modality or context window;
- tenant policy mandates a specific model or hosting region;
- cost, latency, evaluation, or fallback policy selects another model;
- background classification, extraction, embedding, or summarization is required.

All optional model use passes through AI Models and Capability Manager policy.

### 16.2 Host capability contract

Each host adapter must declare:

- supported UI resource model;
- authentication and session exchange;
- tool/MCP transport;
- read and write approval semantics;
- multi-app orchestration behavior;
- context and memory exposure;
- mobile/web/desktop availability;
- tool snapshot and versioning behavior;
- data retention and residency constraints;
- supported streaming and background operations.

Product behavior degrades by capability, not by creating a different architecture for each host.

### 16.3 Agent interoperability

Host agents and optional platform agents may collaborate through versioned agent/runtime protocols, public MCP tools, or approved agent-development-kit adapters. They exchange scoped tasks, context references, proposals, and results.

Spine does not carry conversational messages between agents. It provides durable entity context and records the governed result of an agent interaction. The runtime or message fabric carries the interaction itself.

## 17. Capability Manager

The Capability Manager is the executable control plane for what the product, user, host, or agent can do.

### 17.1 Cognitive capabilities

Examples include summarization, classification, extraction, comparison, anomaly detection, planning, recommendation, impact analysis, context assembly, and proposal generation.

### 17.2 Tool capabilities

Examples include searching a provider, fetching records, creating a task, updating a CRM object, sending a message, scheduling a meeting, changing a deployment, or writing a document.

### 17.3 Resolution

Capability resolution evaluates:

```text
tenant + workspace
user/service identity
profile
role and permission
entity context
lifecycle state
connection availability
host support
policy and approval class
cost/rate limits
deployment health
```

The Workbench displays only executable or intentionally discoverable capabilities. Disabled actions explain the missing permission, connection, profile, or policy rather than silently failing.

## 18. Governance and execution

### 18.1 Proposal envelope

Every AI-generated or materially consequential action is represented as a proposal containing:

- tenant, workspace, actor, and initiator;
- affected entities;
- proposed capability and parameters;
- evidence and provenance;
- expected effect and reversibility;
- data classification;
- policy result;
- required approvers;
- expiry and idempotency key.

### 18.2 Approval

Approval rules are determined by action risk, entity type, lifecycle state, data classification, amount/threshold, role, tenant policy, and reversibility. Host approval prompts may supplement but do not replace SpineWorkspace governance where the action changes customer systems or canonical state.

### 18.3 Execution and reconciliation

The selected capability executes through an Integration Manager connection or platform-owned tool. A provider response is not sufficient evidence of success. Verification re-reads or otherwise confirms the external result. Reconciliation then appends the resulting lifecycle event, updates canonical entities, records audit evidence, and refreshes projections.

## 19. Identity, authorization, and tenant security

### 19.1 Identity sequence

```text
Host or web authentication
→ identity proof validation
→ SpineWorkspace user resolution/linking
→ organization and tenant resolution
→ workspace selection
→ profile assignment
→ role and permission evaluation
→ SpineWorkspace session issuance
```

The host identity is evidence for linking; it does not replace SpineWorkspace tenant authorization.

### 19.2 Authorization layers

1. profile eligibility;
2. tenant entitlement;
3. role/permission policy;
4. entity-level access;
5. field/data classification;
6. capability permission;
7. connection scope;
8. action approval policy.

All projection queries and capability calls are evaluated against the same resolved tenant context. Client-supplied tenant IDs are never trusted without server-side membership verification.

### 19.3 Profile isolation

- External users cannot enumerate or invoke internal MCP Pool tools.
- Customer Zero has a dedicated tenant and credentials; internal access is still role-controlled.
- Development tooling cannot target production or Customer Zero data without a separately audited break-glass policy.
- Test and production never share a canonical database, queue, object store, secret, vector index, durable object namespace, or unsuffixed service binding.

## 20. Knowledge, memory, and continuity

### 20.1 Knowledge ingestion

Evidence artifacts are classified, chunked where appropriate, embedded, indexed, and linked back to source, tenant, permissions, and affected entities. Retrieval must enforce the source permission model and tenant boundary.

### 20.2 Memory promotion

Agent working memory is ephemeral. A memory candidate becomes durable continuity memory only after:

```text
candidate generation
→ provenance and evidence attachment
→ tenant classification
→ duplication/conflict check
→ promotion policy
→ durable memory record
→ linkage to entities and lifecycle
```

### 20.3 Continuity

Continuity assembles the relevant entity history, decisions, commitments, open work, knowledge, and prior approved memory needed to resume work across sessions and hosts. It does not copy the host's entire conversation history indiscriminately.

## 21. User flows

### 21.1 New Plugin Marketplace user

1. User opens the plugin listing and reviews capabilities, connection requirements, terms, and privacy information.
2. User installs or enables SpineWorkspace.
3. The host opens the embedded onboarding experience.
4. User signs in or links an existing SpineWorkspace account.
5. The platform creates, discovers, or joins the appropriate tenant and workspace.
6. External User profile is assigned unless an authorized invitation assigns another permitted role.
7. SpineWorkspace detects host-supported tools and explains which existing host apps may be used request-by-request.
8. The Activation Hub requests SpineWorkspace-managed connections needed for durable or continuous data.
9. User selects provider workspaces/resources and approves scopes.
10. Hydration starts and first-value projections appear progressively.
11. The user lands on Home, with onboarding status available until the workspace reaches the tenant's readiness threshold.

### 21.2 New MCP Marketplace user

1. User selects SpineWorkspace in the MCP marketplace.
2. The marketplace opens the web Activation Hub.
3. User authenticates and provisions a tenant/workspace.
4. User connects one or more applications from the projected Connector Marketplace.
5. The public MCP authorization is completed.
6. Initial data is normalized into Spine.
7. A first entity table and contextual canvas are shown.
8. The user returns to the AI host with SpineWorkspace tools now available, or continues in the web Workbench.

### 21.3 Daily user

1. User opens SpineWorkspace inside the preferred host.
2. Host session resolves to an SpineWorkspace tenant, workspace, role, and profile.
3. Home loads from operational projections.
4. Lifecycle changes since the previous session update My Queue, Approvals, Notifications, and relevant Work views.
5. User opens a table, saved view, or canvas.
6. The product assembles authorized context from Spine, knowledge, continuity, and current provider data where needed.
7. The host model helps interpret, plan, or propose.
8. User acts directly or approves a proposal.
9. Results reconcile and all affected projections update.

### 21.4 Entity canvas

1. User selects an entity or situation from a table, notification, communication, search result, or AI response.
2. The Canvas loads primary entity state, relationships, timeline, work, evidence, knowledge, and available capabilities.
3. Relevance and permissions hide inaccessible fields and actions.
4. The user edits a draft, creates work, asks the host AI, or initiates an action.
5. Local drafts remain operational until saved.
6. Saving submits a versioned command; consequential actions enter governance.
7. Canonical and external results reconcile into the Canvas.

### 21.5 Missing connector

1. A user or host AI needs data or an action unavailable through current connections.
2. Capability Manager returns `connection_required` with provider, scopes, reason, and profile eligibility.
3. The Workbench opens Activation Hub in-context.
4. User or administrator authorizes the provider.
5. Integration Manager registers and verifies the connection.
6. Required data is fetched or hydration begins.
7. The original task resumes from a saved run checkpoint.

### 21.6 Governed AI action

1. User requests an outcome in natural language.
2. Host model uses the Canvas context and available capability manifests.
3. AI creates a structured proposal with evidence and expected impact.
4. Platform policy evaluates the proposal.
5. Required approvals appear in My Work → Approvals and, when supported, in the host approval UI.
6. On approval, Capability Manager resolves the permitted tool and connection.
7. The tool executes and the provider result is verified.
8. Pipeline reconciles the outcome into Spine.
9. Audit, memory, and projections update.

### 21.7 Platform administrator

1. Administrator opens Platform using an authorized role.
2. They manage organization, users, roles, permissions, connectors, capabilities, models, policy, billing, deployments, keys, and security.
3. Every configuration change is versioned and audited.
4. High-risk changes require elevated or dual approval.
5. Changes propagate through the capability and projection registries without exposing internal MCP Pool functionality to external profiles.

## 22. Error handling and recovery

### 22.1 Onboarding and provisioning

- Tenant creation is idempotent by verified identity and invitation/provisioning key.
- Interrupted onboarding resumes at the last verified checkpoint.
- A connector failure does not block access to already available projections.
- Hydration communicates `not_started`, `authorizing`, `discovering`, `syncing`, `partial`, `ready`, `degraded`, or `action_required`.

### 22.2 Synchronization

- Source cursors, idempotency keys, and canonical versions prevent duplicate events.
- Raw evidence is retained according to policy for replay and audit.
- Poison records are quarantined with tenant-safe diagnostics.
- Connector revocation stops sync immediately and begins policy-defined deprovisioning.

### 22.3 Actions

- Every action has a stable execution ID.
- Timeouts resolve to `unknown`, not assumed failure; verification determines the outcome.
- Retries require idempotent provider semantics or a compensating strategy.
- Partial multi-step actions stop at a safe boundary and produce a recovery proposal.

### 22.4 Host degradation

- If interactive UI is unavailable, the host receives concise resource/tool responses and a link to the web Workbench.
- If the host model cannot invoke a required capability, the product offers a supported web or platform execution path.
- Host-specific features never become canonical platform requirements.

## 23. API, event, and contract requirements

All cross-repository and cross-runtime contracts are versioned.

### 23.1 Required command envelope

```text
contract_version
command_id
idempotency_key
tenant_id / workspace_id
actor and session
profile
entity/context references
capability or mutation type
payload schema version
classification
causation/correlation IDs
expected canonical version
```

### 23.2 Required event envelope

```text
contract_version
event_id
tenant_id / workspace_id
event_type
source
occurred_at / recorded_at
affected entities
causation/correlation IDs
canonical version
classification and lineage
payload/artifact reference
```

### 23.3 Compatibility

- Additive changes are preferred.
- Breaking changes require a new contract version and migration window.
- Host tool definitions are versioned and compatible with host snapshot/update behavior.
- Product and platform deployments advertise supported contract ranges.
- Release checks reject unresolved service bindings, shared test/production targets, and incompatible contract ranges.

## 24. Observability, audit, billing, and administration

### 24.1 Observability

Telemetry must carry environment, profile, tenant-safe correlation ID, service, capability, connector, host, model, latency, result class, and cost where relevant. Sensitive payloads, secrets, and unrestricted provider content are excluded.

Key service-level indicators include:

- onboarding completion and time to first entity;
- connector authorization and synchronization health;
- canonical write latency and conflict rate;
- projection freshness;
- capability resolution and execution success;
- approval latency;
- write-back verification and reconciliation latency;
- host UI/tool error rate;
- model latency, quality evaluation, and cost;
- tenant isolation and authorization failures.

### 24.2 Audit

Audit records identity linkage, connection changes, data access, memory/knowledge promotion, policy decisions, proposals, approvals, tool calls, external effects, reconciliation, administrative changes, billing-impacting usage, and deployment changes.

### 24.3 Billing and entitlements

Billing and entitlements control connector availability, synchronization volume, storage, model usage, automation, capability classes, seats, and administrative features. Billing never acts as an alternate identity or authorization authority.

## 25. Non-functional requirements

- **Tenant isolation:** no cross-tenant reads, caches, queues, vectors, memories, or tool results.
- **Availability:** degradation of one connector, host, model, or optional capability does not take down the Workbench.
- **Latency:** operational projections support interactive reads; canonical writes and external effects expose progress when asynchronous.
- **Freshness:** every projection exposes or internally tracks its canonical version and source freshness.
- **Idempotency:** ingestion, commands, execution, and reconciliation tolerate retries.
- **Lineage:** every canonical fact can identify source evidence and transformation history.
- **Least privilege:** connections, host tools, capabilities, and roles request the minimum necessary access.
- **Reversibility:** actions identify reversibility and compensating behavior before approval.
- **Portability:** host adapters do not embed canonical business logic.
- **Accessibility:** embedded and web Workbench surfaces support keyboard navigation, screen readers, clear focus, and non-color status cues.
- **Data lifecycle:** retention, deletion, legal hold, export, and revocation apply consistently across Spine, knowledge, memory, projections, and evidence.

## 26. Current implementation alignment

The excavated repository contains material building blocks but does not currently implement the end state as one coherent path.

### 26.1 Existing load-bearing capabilities

Current evidence identifies a web product, Gateway, Pipeline, connector routing, MCP/OAuth handling, scheduled connector synchronization, Knowledge, Continuity, Intelligence/Governance, Workflow/BFF, agent runtime, MCP Pool, and shared connector/type contracts. It also identifies approximately 90 provider modules and existing marketplace/onboarding/activation UI surfaces. [E1]

### 26.2 Blocking mismatches

1. **Marketplace installation is orphaned.** The `marketplace-installation` Worker has no inbound service binding, so listing-to-provisioning-to-hydration is not a proven runtime path. [E1]
2. **Authentication is not singular.** `hub-controller-api` is reached through a Gateway authentication bypass and is shared across test and production through one unsuffixed service/database target. [E1]
3. **Bindings and environments are inconsistent.** The excavation found unresolved service bindings, test/production leaks, and several environment vocabularies. [E1]
4. **Canonical ownership is conflicted.** Pipeline, Spine, and Billing code assert competing sources of truth; two Spine writers are present, while the Gateway-bound Spine service is outside the canonical release list. [E1]
5. **Capability management is duplicated.** Two committed but unreachable Capability Fabrics compete with a separate live Gateway/MCP Pool path. [E1]
6. **Workbench projection is fragmented.** Multiple route namespaces and parallel capability executors contradict one projected Workbench. [E1]
7. **Twin/agent ownership is duplicated.** A large Twin orchestrator Worker has no inbound binding while a second orchestrator exists inside Intelligence. [E1]
8. **Migration and deployment ledgers are not singular.** Multiple migration roots, duplicate sequence numbers, and noncanonical publication paths prevent deterministic state ownership. [E1]

### 26.3 Required convergence order

1. close the alternate authentication/data path and enforce tenant resolution at the Gateway;
2. separate development, test, and production targets for every service and state binding;
3. select and enforce one canonical Spine writer owned by the platform Pipeline;
4. wire one marketplace installation and provisioning state machine;
5. make Integration Manager the only SpineWorkspace-managed connection authority;
6. consolidate Capability Manager and define public MCP versus internal MCP Pool;
7. collapse Workbench to one projection contract and canonical navigation model;
8. establish versioned product/platform command, event, projection, and capability contracts;
9. wire host adapters to the same contracts;
10. remove or archive unreachable and duplicate implementations only after runtime evidence confirms replacement.

## 27. Acceptance criteria

The end state is achieved only when all of the following are demonstrably true.

### Marketplace and provisioning

- A published listing can enable SpineWorkspace without deploying code per user.
- Plugin, MCP marketplace, and direct web entry converge on one resumable provisioning state machine.
- A user can authenticate, resolve a tenant/workspace, connect a provider, and see first canonical entities in Workbench.
- Authentication and data-ingestion consent are independently recorded.

### Profiles and access

- Standard Development, Customer Zero, and External User policies are testable independently of deployment environment.
- External profiles cannot discover or call internal MCP Pool tools.
- Customer Zero is a production-grade isolated tenant, not a shared environment alias.

### Data and Workbench

- Exactly one service owns canonical Spine writes.
- Product operational state can be rebuilt from platform projections and user-owned operational preferences.
- Lifecycle events update every affected authorized user's tables, views, canvases, queue, approvals, and notifications.
- Role, department, industry, tenant configuration, and capabilities alter projection—not canonical truth.

### Host and integrations

- The product runs inside each supported host using one platform contract.
- Host-connected apps are used without credential leakage or assumed token inheritance.
- Missing continuous data invokes Activation Hub and Integration Manager.
- Public MCP and internal MCP Pool have separately testable policy and network boundaries.

### AI, governance, and execution

- Ordinary host use requires no duplicate external agent runtime.
- Optional platform model use is policy-controlled and auditable.
- AI produces proposals or structured commands, never unrestricted canonical writes.
- Every consequential external action is authorized, verified, reconciled, and audited.

### Operations

- No test and production service or state binding is shared.
- Every service binding resolves to a deployed, version-ledgered target.
- Connector, Pipeline, Spine, Projection, Capability, Governance, and host flows carry end-to-end correlation IDs.
- Tenant export, revocation, retention, and deletion cover canonical, operational, knowledge, memory, evidence, and audit data according to policy.

## 28. Final canonical statement

> **SpineWorkspace is a marketplace-distributed, host-delivered operational workspace. Installation enables an already deployed application inside ChatGPT, Claude, Perplexity, or another supported host; onboarding provisions one SpineWorkspace tenant and workspace, activates governed connections, and hydrates a canonical entity-and-lifecycle Spine. The User Workbench renders each user's organizational reality as tables, saved views, and contextual canvases. The product runtime owns the host experience, operational projections, sessions, and agent working memory; the platform runtime owns identity, integrations, capabilities, canonical data, knowledge, continuity, governance, execution, and audit. Host AI is the default reasoning runtime, while optional models and agents remain governed capabilities. Public MCP serves external users; the internal MCP Pool serves Standard Development and Customer Zero. Every action closes through policy, approval, execution, verification, reconciliation, and projection.**

## Appendix A — Responsibility summary

```text
DISCOVER
Plugin Marketplace / MCP Marketplace / Direct Web

ENABLE
Host installation or public MCP connection

PROVISION
Identity → Tenant → Workspace → Profile → Role

CONNECT
Activation Hub → Integration Manager → Provider/MCP/API

HYDRATE
Discover → Load → Normalize → Resolve → Pipeline → Spine

PROJECT
Entities + Relationships + Lifecycle + Relevance → Tables / Views / Canvases

THINK
Host model by default → Context → Proposal

GOVERN
Policy → Approval → Capability resolution

ACT
Connection/tool → External effect → Verification

RECONCILE
Lifecycle event → Canonical update → Audit → Projection refresh

CONTINUE
Knowledge + Memory + Continuity → Next session / next host
```

## Appendix B — Glossary

- **Activation Hub:** The resumable user and administrator experience for completing provisioning, connections, and readiness.
- **AI Models:** Registry and policy service for optional platform-managed model use.
- **Canvas:** An executable, contextual projection centered on an entity, event, outcome, or situation.
- **Capability:** A governed cognitive or tool operation with a typed contract.
- **Capability Manager:** The authority that discovers, evaluates, resolves, and routes capabilities.
- **Connector Marketplace:** The catalogue projection of available provider connections.
- **Continuity:** Governed assembly of durable context required to resume work across time and hosts.
- **Entity:** A durable, tenant-scoped organizational object with canonical identity and lifecycle.
- **Evidence artifact:** Immutable source content supporting an event, fact, proposal, or action.
- **Host:** ChatGPT, Claude, Perplexity, web, or another client capable of rendering or invoking SpineWorkspace.
- **Integration Manager:** The sole authority for SpineWorkspace-managed provider connections and credential lifecycle.
- **Lifecycle event:** An immutable occurrence that observes or changes entity state and may affect users or work.
- **MCP Pool:** Internal capability routing infrastructure available only to Standard Development and Customer Zero profiles.
- **Operational projection:** A reconstructable product-side read model optimized for interactive experience.
- **Pipeline:** The governed ingestion and canonical mutation path.
- **Projection:** A permission- and relevance-aware representation of canonical context.
- **Public MCP:** The curated, tenant-scoped external capability surface.
- **Spine:** The canonical platform-owned entity, relationship, lifecycle, event, and lineage authority.
- **Workbench:** The unified product experience consisting of Home, My Work, Communications, Personal, Work, and authorized Platform functions.

## Appendix C — Sources and evidence

- **[E1]** _Codebase Excavation — Folder-by-Folder Trace_, 30 July 2026, HEAD `d941a422`, supplied as the implementation evidence baseline.
- **[H1]** OpenAI, [_Apps in ChatGPT_](https://help.openai.com/en/articles/11487775-connectors-in-chatgpt): plugins may include apps; each app has its own capabilities, access grant, permissions, workspace controls, and connection requirements. Accessed 30 July 2026.
- **[H2]** OpenAI, [_Build with the Apps SDK_](https://help.openai.com/en/articles/12515353-build-with-the-apps-sdk): apps define logic and interactive UI, connect to an existing backend, and run inside ChatGPT. Accessed 30 July 2026.
- **[H3]** OpenAI, [_Developer mode and MCP apps in ChatGPT_](https://help.openai.com/en/articles/12584461-developer-mode-apps-and-full-mcp-connectors-in-chatgpt-beta): remote MCP app configuration, OAuth, tool snapshots, RBAC, permissions, multi-app invocation, and write-action controls. Accessed 30 July 2026.
- **[H4]** Anthropic, [_Claude can now connect to your world_](https://www.anthropic.com/news/integrations): Claude Integrations connect remote MCP servers and connected sources in web and desktop experiences.
- **[H5]** Perplexity, [_App Connectors_](https://www.perplexity.ai/help-center/en/collections/15347354-app-connectors): official connector, file, and custom remote MCP guidance.
- **[H6]** Model Context Protocol, [_What is MCP?_](https://modelcontextprotocol.io/docs/2026-07-28/getting-started/intro): MCP is a standard through which AI applications connect to data sources, tools, and workflows.
