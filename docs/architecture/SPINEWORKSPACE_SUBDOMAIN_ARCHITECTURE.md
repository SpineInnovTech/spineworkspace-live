# SpineWorkspace Subdomain Architecture

> **Version**: 1.0.0  
> **Date**: 2026-09-03  
> **Authority**: Nirmal (Founder)  
> **Status**: Architecture Definition

---

## Overview

SpineWorkspace uses a **subdomain-based routing model** where each domain serves specific business functions while sharing common platform infrastructure.

```
spineworkspace.com
│
├── Common Domains (Shared Platform)
│   ├── auth.spineworkspace.com        — One Access authentication
│   ├── activation.spineworkspace.com  — Workspace onboarding
│   ├── connector.spineworkspace.com  — Connector lifecycle
│   ├── platform.spineworkspace.com   — Platform control plane
│   ├── mcp.spineworkspace.com         — MCP infrastructure
│   ├── marketplace.spineworkspace.com — Connector marketplace
│   └── admin.spineworkspace.com       — Platform administration
│
├── External Domains (Business Operations)
│   ├── account-success.spineworkspace.com
│   ├── technical-account-success.spineworkspace.com
│   ├── businessops.spineworkspace.com
│   ├── finance.spineworkspace.com / revops.spineworkspace.com
│   ├── sales.spineworkspace.com
│   ├── marketing.spineworkspace.com
│   ├── content.spineworkspace.com
│   ├── service.spineworkspace.com
│   ├── productengineering.spineworkspace.com
│   ├── personal.spineworkspace.com
│   ├── humanresources.spineworkspace.com
│   ├── legal.spineworkspace.com
│   ├── support.spineworkspace.com
│   ├── founderops.spineworkspace.com
│   └── ops.spineworkspace.com
│
├── Internal Domains (Internal Operations)
│   ├── docs.spineworkspace.com
│   ├── brandstore.spineworkspace.com
│   ├── orgmemory.spineworkspace.com
│   ├── portfolio.spineworkspace.com
│   ├── changelog.spineworkspace.com
│   ├── blog.spineworkspace.com
│   └── admin.spineworkspace.com
│
└── Public Domain
    └── www.spineworkspace.com      — Public marketing
```

---

## Domain Classification

### Common Domains (Shared Platform)

These domains provide shared infrastructure that all other domains use:

| Domain                           | Purpose                   | Shared Components                                      |
| -------------------------------- | ------------------------- | ------------------------------------------------------ |
| `auth.spineworkspace.com`        | One Access authentication | Identity federation, session management, SSO           |
| `activation.spineworkspace.com`  | Workspace onboarding      | Initial setup, connector installation, Spine hydration |
| `connector.spineworkspace.com`   | Connector lifecycle       | OAuth flows, credential management, sync policies      |
| `platform.spineworkspace.com`    | Platform control plane    | Capability registry, tool registry, API management     |
| `mcp.spineworkspace.com`         | MCP infrastructure        | Tool registry, MCP discovery, authentication, sessions |
| `marketplace.spineworkspace.com` | Connector marketplace     | Templates, native connectors, community connectors     |
| `admin.spineworkspace.com`       | Platform administration   | Billing, licensing, feature flags, compliance          |

### External Domains (Business Operations)

These domains serve specific business functions with role-based projections:

| Domain                                                     | Target Users          | Primary Focus                                                  |
| ---------------------------------------------------------- | --------------------- | -------------------------------------------------------------- |
| `account-success.spineworkspace.com`                       | CSM, Account Managers | Customer relationships, renewal risk, account health           |
| `technical-account-success.spineworkspace.com`             | Technical CSM         | Technical health, implementation success, adoption metrics     |
| `businessops.spineworkspace.com`                           | Business Operations   | Operational processes, efficiency, optimization                |
| `finance.spineworkspace.com` / `revops.spineworkspace.com` | Finance/RevOps        | Financial metrics, forecasting, cost optimization              |
| `sales.spineworkspace.com`                                 | Sales Team            | Pipeline management, deal tracking, revenue operations         |
| `marketing.spineworkspace.com`                             | Marketing Team        | Campaigns, content, brand awareness, lead generation           |
| `content.spineworkspace.com`                               | Content Team          | Content production, CMS, editorial calendar                    |
| `service.spineworkspace.com`                               | Service Team          | Support tickets, SLA tracking, customer satisfaction           |
| `productengineering.spineworkspace.com`                    | Engineering Team      | Development, deployments, technical projects                   |
| `personal.spineworkspace.com`                              | Individual Users      | Personal productivity, time management, personal goals         |
| `humanresources.spineworkspace.com`                        | HR Team               | Recruiting, onboarding, employee management                    |
| `legal.spineworkspace.com`                                 | Legal Team            | Contracts, compliance, risk management                         |
| `support.spineworkspace.com`                               | Support Team          | Customer support, knowledge base, ticketing                    |
| `founderops.spineworkspace.com`                            | Founder               | Strategic operations, investor relations, high-level decisions |
| `ops.spineworkspace.com`                                   | Operations Team       | Infrastructure, monitoring, DevOps, site reliability           |

### Internal Domains (Internal Operations)

These domains serve internal operational functions:

| Domain                          | Purpose               | Access         |
| ------------------------------- | --------------------- | -------------- |
| `docs.spineworkspace.com`       | Documentation         | Internal only  |
| `brandstore.spineworkspace.com` | Brand assets          | Internal only  |
| `orgmemory.spineworkspace.com`  | Organizational memory | Internal only  |
| `portfolio.spineworkspace.com`  | Project portfolio     | Internal only  |
| `changelog.spineworkspace.com`  | Release notes         | Internal only  |
| `blog.spineworkspace.com`       | Company blog          | Internal draft |
| `admin.spineworkspace.com`      | Internal admin        | Internal only  |

---

## Common Sidebar Structure

All subdomains share a **common sidebar structure** that provides universal operational capabilities.

### Top-Level Sections

```
Home                      — Personal operational dashboard
My Work                   — Personal execution surface
Inbox                     — Unified operational inbox
Tasks                     — Universal task execution
My Queue                   — Dynamic execution queue
Approvals                  — Human-in-the-loop governance
Notifications             — Workspace event stream
Recent Work               — Continuity surface
Favorites                  — Pinned operational assets
Communications            — Unified communication layer
Activity Feed              — Operational timeline
Email                     — Unified email workspace
Calendar                  — Unified scheduling
Meetings                   — Meeting operating system
Chat                      — Unified conversation layer
Calls                     — Voice communication
Documents Shared          — Collaborative document workspace
Personal                  — Personal knowledge and thinking space
Notes                     — Personal operational memory
Knowledge Base            — Workspace knowledge graph
Brainstorming Sessions     — Collaborative ideation
Activity                   — Personal operational timeline
```

### Domain-Specific Work Section

The **Work** section routes based on:

- **Role**
- **Department**
- **Industry**
- **Workspace policy**

Built from:

- Spine projections
- Views
- Canvas
- Tool capabilities
- Twin execution through OODA
- Skills
- Agents
- Workflows
- Pipelines
- Backend/frontend mappings
- Operational databases
- Context gathering
- Entity360
- Continuity memory

---

## Platform Section (Common to All Domains)

The **Platform** section is provided by `apps/platform` and is shared across all domains:

### Platform Components

- **Integration Manager** — Connector lifecycle (OAuth, credentials, sync, health, scopes, events, policies, write-back, diagnostics)
- **Connector Marketplace** — Connector discovery (providers, templates, MCP connectors, native connectors, community connectors, installation, configuration, ratings, documentation)
- **Activation Hub** — Workspace onboarding (identity, workspace, connectors, capabilities, initial sync, Spine hydration, memory bootstrap, verification, readiness)
- **Capability Manager** — Capability fabric (skills, tools, connectors, APIs, agents, workflows, permissions, policies)
- **MCP Pool** — Unified MCP runtime (tool registry, MCP discovery, invocation, authentication, sessions, context, security, monitoring)
- **AI Models** — Model management (providers, routing, policies, costs, benchmarks, prompt versions, safety, evaluation, observability)
- **Knowledge** — Knowledge infrastructure (indexing, semantic search, embeddings, documents, citations, knowledge graph, retrieval, context assembly)
- **Memory & Continuity** — Continuity infrastructure (personal memory, workspace memory, organizational memory, Twin memory, timeline, decisions, context, recall, promotion)
- **Automation** — Automation runtime (triggers, schedules, events, conditions, retries, dead-letter queues, idempotency, human approvals, monitoring)
- **Pipelines** — Operational data pipelines (load, normalize, map, validate, enrich, synchronize, index, publish, observe)
- **Governance** — Operational governance (policies, approvals, compliance, risk, audit, change control, AI governance, connector governance)
- **Observability** — Platform intelligence (logs, metrics, traces, health, costs, AI usage, connector status, pipeline status, workflow execution, user experience)
- **Administration** — Workspace administration (organizations, workspaces, users, roles, permissions, security, billing, licensing, API access, deployments, feature access, compliance, audit, tenant policies, identity, subscription management)

---

## Subdomain Routing Model

### Shared Infrastructure

All subdomains share:

- **Authentication** (via `auth.spineworkspace.com`)
- **Platform APIs** (via `platform.spineworkspace.com`)
- **Connector Marketplace** (via `marketplace.spineworkspace.com`)
- **MCP Infrastructure** (via `mcp.spineworkspace.com`)
- **Common Sidebar Structure** (shared component library)

### Domain-Specific Content

Each external domain provides:

- **Role-based projections** from Spine
- **Domain-specific views and canvases**
- **Specialized tool capabilities**
- **Department-specific workflows**
- **Industry-tailored features**

### Routing Formula

```
Role × Department × Industry × Workspace Policy
    ↓
Domain Projection
    ↓
View Selection
    ↓
Tool Capability Discovery
    ↓
Twin Execution (OODA)
    ↓
Context Assembly
    ↓
Personalized Workbench
```

---

## Plugin Deployment Model

### Marketplace Architecture

Products will be **packaged as plugins** in the Plugin Marketplace with automatic deployment:

```
Plugin Installation
    ↓
Automatic Deployment
    ↓
User/Tenant Onboarding
    ↓
Backend Configuration
    ↓
Host Environment (ChatGPT/Claude/Publicity/Cloud)
    ↓
Connected Environment Access
    ↓
Unified UI with Connected Applications
```

### Host Environment Integration

- **ChatGPT Integration** — Connectors for all ChatGPT-connected applications
- **Claude Integration** — Connectors for Claude-connected applications
- **Publicity Integration** — Connectors for Publicity-connected applications
- **Cloud Integration** — Connectors for Cloud-connected applications

### Data Access Model

- **Connected applications** accessible through unified UI
- **Agent-to-agent communication** via Spine
- **Connector communication** via ADKs, PyNotch, State Run
- **Memory synchronization** between operational and canonical

---

## Memory Architecture Alignment

### Memory Responsibility Split

**spineworkspace-live (Backend Engine):**

- Operational memory (D1 spine_vault)
- Hot cache (KV)
- Raw documents (R2)
- Vectorize
- Durable Objects
- Queues
- **Canonical operational truth**

**spineworkspace-ops (Ops Platform):**

- **Operational memory** (via ops-memory-pipeline)
- **Triage writer** (sole path to conversational_memory)
- **AI bridge** (AI Gateway + AI Search routing)
- **Agent runtime** (TwinAgent per-user stateful)

### Memory Synchronization

```
Operational Memory (spineworkspace-ops)
    ↓
Triage Bot Governance
    ↓
Canonical Memory (spineworkspace-live)
    ↓
Mirror to Supabase
```

---

## Implementation Priorities

### Phase 1: Common Infrastructure

1. Set up common domains (auth, platform, mcp, marketplace)
2. Implement common sidebar structure
3. Configure shared authentication
4. Build platform control plane

### Phase 2: Business Domains

1. Implement core business domains (account-success, sales, marketing)
2. Create role-based projections
3. Build domain-specific views
4. Configure tool capabilities

### Phase 3: Internal Domains

1. Set up internal documentation system
2. Configure brand asset management
3. Implement organizational memory
4. Build portfolio and changelog systems

### Phase 4: Plugin System

1. Design plugin marketplace
2. Implement automatic deployment pipeline
3. Configure host environment connectors
4. Build agent-to-agent communication

### Phase 5: AI Integration

1. Integrate Kimi API (token via environment/secrets — never commit credentials)
2. Configure AI Gateway routing
3. Set up model provider management
4. Implement context-aware AI execution

---

## Current Status

### ✅ Completed (2026-09-03)

- Memory table TTL standardization
- Business context and KPI integration
- Evidence restructure with causal observations
- OmniRoute MCP configuration
- Codex and ZCode session imports
- Ops repository linkage and updates

### 🔄 In Progress

- Subdomain architecture definition
- Common sidebar structure specification
- Platform component documentation

### 📋 Pending

- Subdomain routing implementation
- Common sidebar component development
- Platform section implementation
- Domain-specific projection development
- Plugin marketplace development
- Host environment connector development

---

## Technical Constraints

### Language Law

- **TypeScript everywhere. No Python. No exceptions.**
- Cloudflare Workers, TanStack Start, Vue 3, Bun, Vite

### Write Law

- EVERY tool reads from Shared Memory
- NOTHING writes to Shared Memory directly
- ALL writes go to the Triage Bot
- The Triage Bot is the ONLY writer to Shared Memory

### Architecture Principles

- **Business Context First** — Measurable business state over metadata
- **Causal Chain Support** — Evidence → KPI → Risk/Forecast → Work → Action → Outcome
- **Founder Canon Alignment** — Triage governed memory writes
- **Shared Infrastructure** — Common domains reduce duplication
- **Domain Specialization** — Each domain focuses on its business function
