> From: https://chatgpt.com/c/6a73af29-ae2c-83e8-8db4-6f3d9aa5fc52

# you asked

message time: 2026-08-06 03:16:16

One Auth is the Entry to the ecosystem  - Host Controlled Auth - the connectors are projections of the connectors in the host connected ones
Product Package - Discovery + capabilities + spine cache + adK + orchestrator + business context + loader + normalizer + MCP Connector + tool capability
Product - User Workbench
Platform Backend - Package + Services + AI + Agents + Memory + Pipelines

---

# chatgpt response

Here is the clean architectural separation:

**Document Title: **

# SpineWorkspace Product Architecture

## 1. One Auth — Ecosystem Entry Layer

**One Auth is the single entry point into the SpineWorkspace ecosystem.**

It provides:

- User and organization authentication
- Tenant and workspace resolution
- Session issuance
- Roles, permissions, and policy context
- Product and package entitlement resolution
- Routing into the appropriate workspace or platform surface

### Host-Controlled Authentication

Authentication remains controlled by the host platform.

SpineWorkspace does not independently recreate the host’s users, sessions, or connector ownership model. Instead, it accepts the authenticated host identity and projects it into the SpineWorkspace ecosystem.

The host remains authoritative for:

- User identity
- Organization membership
- Connected accounts
- Connector authorization
- Credential ownership
- Access revocation

SpineWorkspace receives the minimum authorized context required to operate.

---

## 2. Connector Projection Model

Connectors shown inside SpineWorkspace are **projections of connectors already connected and authorized in the host environment**.

A projected connector represents:

- The connector identity
- Connection status
- Available resources
- Available schemas
- Supported operations
- Tool capabilities
- Authorization scope
- Tenant and user visibility
- Runtime health
- Governance restrictions

The projection does not expose or duplicate the host credential.

The host owns the connection. SpineWorkspace owns the operational projection, capability understanding, routing metadata, and governed execution context.

### Connector Invariant

> A connector may appear in SpineWorkspace only when the host confirms that the connector exists, is authorized, and is visible to the current tenant or user.

---

## 3. Product Package

The **Product Package** is the reusable operational runtime embedded into a host product or deployed as part of the SpineWorkspace ecosystem.

It contains the components required to understand, normalize, expose, and orchestrate host-connected capabilities.

### Product Package Components

#### Discovery

Discovers:

- Connected applications
- APIs
- resources
- schemas
- actions
- events
- permissions
- runtime constraints

#### Capability Registry

Creates a normalized capability model describing:

- What each connector can do
- Which tools are available
- Required inputs
- Produced outputs
- Read and write boundaries
- Approval requirements
- Risk and governance classifications

#### Spine Cache

Maintains a local, governed projection of relevant Spine context for:

- Low-latency reads
- Workspace rendering
- Agent execution
- capability resolution
- temporary resilience
- context-aware routing

The cache is not the source of truth. The Spine remains authoritative.

#### ADK

Provides the agent development and execution framework used to:

- Define agents
- Bind tools
- resolve context
- enforce policies
- manage agent state
- produce evidence
- coordinate execution

#### Orchestrator

Coordinates multi-step execution across:

- Agents
- tools
- connectors
- pipelines
- approvals
- human interventions
- reconciliation processes

#### Business Context

Supplies the operational meaning behind raw connector data, including:

- Organization structure
- customer context
- account relationships
- processes
- policies
- objectives
- terminology
- ownership
- current operational state

#### Loader

Loads data and metadata from host-connected systems into the governed ingress pipeline.

#### Normalizer

Transforms heterogeneous connector payloads into canonical SpineWorkspace entities, schemas, events, and relationships.

#### MCP Connector

Exposes connector capabilities through a governed Model Context Protocol interface.

#### Tool Capability Layer

Turns raw connector operations into explicit, discoverable, policy-aware tools that can be consumed by:

- Users
- workbenches
- agents
- automations
- pipelines
- external MCP clients

---

## 4. Product — User Workbench

The primary user-facing product is the **User Workbench**.

The Workbench is not merely a dashboard. It is the operational environment where users can understand context, invoke capabilities, supervise intelligence, and approve actions.

It should expose:

- Connected systems
- Available tools and capabilities
- business context
- records and relationships
- agent outputs
- workflows
- pipeline state
- memory and continuity
- pending approvals
- execution evidence
- reconciliation status

### Workbench Principle

> Every capability visible to an agent must also be understandable and governable by a human user.

The Workbench is therefore a projection of the platform’s capabilities, context, and state—not an independent source of truth.

---

## 5. Platform Backend

The **Platform Backend** is the complete operational control plane behind the Workbench and embedded product experiences.

It consists of:

### Package Runtime

The deployable Product Package containing discovery, capability resolution, normalization, MCP exposure, orchestration, and contextual execution.

### Platform Services

Shared services for:

- Identity projection
- tenant management
- connector management
- configuration
- activation
- capability management
- schema management
- governance
- observability
- evidence
- reconciliation
- billing
- deployment management

### AI Runtime

Provides governed access to:

- Foundation models
- embedding models
- rerankers
- reasoning models
- classification models
- extraction models

Models provide rented intelligence. They do not own enterprise context or operational truth.

### Agents

Agents apply intelligence to business context using explicitly authorized tools and capabilities.

Agents must operate through:

- Policy-aware tool bindings
- tenant-scoped context
- approval boundaries
- evidence generation
- observable execution
- reconciliation

### Memory

Memory provides continuity across users, sessions, systems, and agents.

It includes:

- Working memory
- episodic memory
- semantic memory
- organizational memory
- proposed memory writes
- validated memory
- provenance
- retention policies

### Pipelines

Pipelines manage asynchronous and long-running operations such as:

- Connector ingestion
- discovery
- schema inference
- normalization
- enrichment
- indexing
- memory proposals
- capability updates
- event processing
- action execution
- reconciliation

---

# Canonical Layer Model

```text
Host Product
├── Host Identity
├── Host Sessions
├── Host-Connected Accounts
└── Host-Controlled Credentials
          │
          ▼
One Auth
├── Identity Projection
├── Tenant Resolution
├── Entitlements
├── Policy Context
└── Ecosystem Routing
          │
          ▼
Connector Projections
├── Connection Metadata
├── Schemas
├── Resources
├── Permissions
├── Tool Capabilities
└── Runtime Status
          │
          ▼
Product Package
├── Discovery
├── Capability Registry
├── Spine Cache
├── ADK
├── Orchestrator
├── Business Context
├── Loader
├── Normalizer
├── MCP Connector
└── Tool Capability Layer
          │
          ▼
Platform Backend
├── Shared Services
├── AI Runtime
├── Agents
├── Memory
├── Pipelines
├── Governance
└── Evidence and Reconciliation
          │
          ▼
User Workbench
├── Context
├── Tools
├── Agents
├── Workflows
├── Approvals
├── Memory
└── Execution Evidence
```

# Core Architectural Invariants

1. **One Auth is the only ecosystem entry point.**
2. **The host remains authoritative for identity, credentials, and connector authorization.**
3. **Connectors inside SpineWorkspace are governed projections, not duplicated connections.**
4. **The Spine remains the source of truth; local caches are projections.**
5. **Tool capabilities must be explicit, discoverable, permission-aware, and human-governable.**
6. **The Workbench is an operational surface, not just a reporting dashboard.**
7. **Agents may act only through registered capabilities and governed execution paths.**
8. **Writes require approval where policy demands it and are complete only after reconciliation.**
9. **Every action must produce evidence, provenance, and an auditable execution chain.**
10. **The Product Package is embeddable; the Platform Backend provides shared intelligence, continuity, and control.**

The key distinction is: **One Auth controls entry, the host controls identity and connections, the Product Package converts those connections into usable capabilities, the Platform Backend operates them, and the User Workbench exposes them to humans.**

---

Powered by [AI Exporter](https://saveai.net)
