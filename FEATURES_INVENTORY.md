# IntegrateWise: Existing Features Inventory

## Overview

The platform is **FEATURE COMPLETE** for core capabilities. This document catalogs what exists today and is ready to be surfaced/wired into the proof surface.

---

## Lifecycle Phases & Features

### HAVE Phase (Import, Integrate, Discover)

**Features Implemented:**
- ✅ **Onboarding Wizard** (`apps/web/components/onboarding/`)
  - Multi-step guided setup
  - Role selector (Sales, Support, Success, Ops, Engineering, Leadership)
  - Connector selection UI
  
- ✅ **80+ Integrations** (Connector Service)
  - Salesforce (complete read/write)
  - HubSpot (sync contacts, deals, companies)
  - GitHub (issues, PRs, repos)
  - Slack (messages, threads, channels)
  - Stripe (customers, transactions)
  - Notion (databases, pages)
  - Jira (issues, sprints)
  - Zendesk (tickets)
  - Linear, Intercom, NetSuite, Gmail (available)
  
- ✅ **Data Loader** (Loader Service)
  - Stream large datasets
  - OAuth for secured access
  - Background sync
  
- ✅ **Connector Catalog** (`services/gateway/src/workspace-spine.ts`)
  - List all available integrations
  - Show connection status
  - Suggest relevant connectors per role

---

### OWN Phase (Validate, Claim, Approve)

**Features Implemented:**
- ✅ **Proposals & Approvals** (Intelligence Service + Pipeline)
  - Create proposal for any action
  - Add reasoning (why should this happen?)
  - Attach evidence/context
  - Request approval before execution
  - Approval chain support
  
- ✅ **Spine (SSOT Validation)** (`services/normalizer/src/`)
  - Normalize data from all sources
  - Create canonical entity records
  - Link cross-tool references (Salesforce Account ↔ HubSpot Company)
  - Validate data quality
  
- ✅ **Role-Based Dashboards** (`apps/web/components/views/`)
  - Sales: Pipeline, opportunities, deal status
  - Support: Case load, CSAT, resolution time
  - Success: Health score, at-risk customers, expansion opportunities
  - Ops: Workflow status, team capacity, bottlenecks
  - Leadership: KPIs, trends, decisions made
  - Engineering: Product impact, customer feedback
  
- ✅ **Command Palette** (`apps/web/components/command-palette.tsx`)
  - Quick action search
  - Smart suggestions based on context
  - Direct execution or proposal creation

---

### MAINTAIN Phase (Track Changes, Monitor State)

**Features Implemented:**
- ✅ **Event Sourcing** (Signals Service)
  - Every action recorded as immutable event
  - Event timestamp, actor, entity, context
  - Full audit trail
  - Real-time broadcasting to subscribers
  
- ✅ **Continuity Assembler** (Continuity Service)
  - Aggregate events across all sources
  - Maintain normalized view of workspace
  - Track entity state changes
  - Compare snapshots over time
  
- ✅ **Real-time Updates** (WebSocket)
  - Live status updates without polling
  - Presence indicators (who's online)
  - Collaborative awareness
  
- ✅ **Settings & Preferences** (`apps/web/components/settings-page.tsx`)
  - User preferences
  - Organization settings
  - Integration management
  - Notification preferences

---

### LEARN Phase (Detect Patterns, Understand Behavior)

**Features Implemented:**
- ✅ **Memory Service** (Hermes)
  - Store semantic memories (not just raw data)
  - Personal memory (user's decisions, patterns)
  - Organizational memory (what the team learns)
  - AI memory (what models learned)
  - Query by similarity/embedding
  
- ✅ **Action Loop** (Intelligence Service)
  - Observe: What happened? (events)
  - Orient: What does it mean? (context assembly)
  - Decide: What should happen? (reasoning)
  - Act: Execute or propose (take action)
  
- ✅ **Pattern Detection** (Intelligence Service - reasoning)
  - Identify workflow patterns (approval sequences)
  - Detect anomalies (unusual approval timing)
  - Learn user preferences (who approves what, how long)
  - Suggest optimizations (approve earlier, delegate)
  
- ✅ **Context Assembly** (Intelligence Service + Knowledge)
  - Retrieve relevant past decisions
  - Gather related entities
  - Assemble "Entity360" view
  - Surface supporting evidence
  
- ✅ **Knowledge Bank** (Knowledge Service)
  - Store docs, guides, templates
  - Semantic search
  - Link to decisions/outcomes
  - Schema AI proposes entity structures

---

### EVOLVE Phase (Predict, Automate, Optimize)

**Features Implemented:**
- ✅ **Digital Twins** (Twin Orchestrator)
  - User twin (models user's decision patterns)
  - Organization twin (models org's workflow)
  - Agent twin (specialized agents for tasks)
  - Durable state (persists across sessions)
  - Can be handed off to (user approves twin's actions)
  
- ✅ **Agents** (Intelligence Service + Agent Runtime)
  - Bulk swarm agent (bulk operations)
  - General agent (flexible task execution)
  - Role-specific agents (sales, support, ops, etc.)
  - Tool calling (can invoke any capability)
  - Reasoning loops (can reflect and retry)
  
- ✅ **Intelligent Recommendations** (Intelligence Service)
  - Suggest next action based on patterns
  - Predict which approver to route to
  - Recommend data to fetch for decision
  - Suggest workflow optimizations
  
- ✅ **Automated Workflows** (Pipeline Service)
  - Trigger-based (event → action)
  - Conditional (if X then Y)
  - Scheduled (on recurring basis)
  - Multi-step (orchestrate sequences)
  - With approval gates (wait for human approval)
  
- ✅ **Projections** (Gateway Service)
  - Pre-computed views for roles
  - Optimized for specific personas
  - Field-level filtering
  - Real-time aggregations

---

## Core Capabilities (Infrastructure)

### Identity & Security
- ✅ JWT validation + refresh
- ✅ Multi-tenant isolation (RLS policies on all tables)
- ✅ OAuth flows for all integrations
- ✅ Rate limiting (per tenant, per user)
- ✅ Audit logging (who did what when)

### Data Management
- ✅ Supabase (PostgreSQL backend)
- ✅ Upstash Redis (caching, sessions)
- ✅ Normalized schema (entities, relationships, attributes)
- ✅ RLS policies (row-level security)
- ✅ Event store (append-only audit trail)

### APIs & Gateway
- ✅ Unified Gateway (single entry point)
- ✅ REST APIs for all features
- ✅ WebSocket for real-time
- ✅ MCP connector (Model Context Protocol)
- ✅ Resilience (retry, fallback, circuit breaker)

### Intelligence Runtime
- ✅ LLM integration (OpenAI, Anthropic, custom)
- ✅ Tool calling framework
- ✅ Agent orchestration
- ✅ Reasoning loops (reflection, retry)
- ✅ Token management + cost tracking

---

## SDK Methods Available

```typescript
// Accounts
client.accounts.getProfile()
client.accounts.getOrganization()
client.accounts.getWorkspaces()

// Capabilities
client.capability.discover({ query: "salesforce", limit: 10 })
client.capability.execute({ capabilityId: "...", input: {...} })
client.capability.search({ text: "..." })

// Memory
client.memory.store({ type: "semantic", content: {...} })
client.memory.retrieve({ query: "...", limit: 10 })
client.memory.search({ embedding: [...], limit: 10 })

// Proposals
client.proposals.create({ action: "...", reasoning: "...", data: {...} })
client.proposals.list({ status: "pending" })
client.proposals.approve(proposalId)
client.proposals.reject(proposalId, reason)

// Context
client.context.getEntity(entityId)
client.context.getTimeline(entityId)
client.context.getAwareness()
```

---

## Pages & Routes Implemented

### Public Pages
- `/` - Landing page (features, connectors, pricing)
- `/onboarding` - Onboarding wizard (role + connectors)

### Authenticated Pages
- `/today` - Daily briefing (what's changed)
- `/workspace` - Workspace settings
- `/capabilities` - Browse all capabilities
- `/[domain]/` - Domain-specific views:
  - Sales dashboard (pipeline, deals)
  - Support dashboard (cases, CSAT)
  - Success dashboard (health, at-risk)
  - Ops dashboard (workflows, capacity)
  - Engineering dashboard (product impact)
  - Leadership dashboard (KPIs)

### Admin Pages
- `/admin/governance` - Policy management
- `/admin/integrations` - Integration settings
- `/admin/team` - Team management
- `/admin/audit` - Audit logs

### App Shells
- **Ecosystem shell** - Multi-app experience
- **AI workspace shell** - AI-first interface
- **Workbench shells** - Role-specific interfaces
  - Sales workbench
  - Support workbench
  - Success workbench
  - Ops workbench

---

## Components Available

### Layouts
- Sidebar (left navigation, collapsible)
- Top bar (auth status, tenant switcher, notifications)
- Command palette (⌘K search + actions)

### Data Display
- Domain sidebar (entity browser)
- Role-aware dashboard wrapper
- Integrations hub (connector grid)
- Intelligence overlay (AI suggestions)

### Interaction
- Proposal UI (create, review, approve)
- Settings pages (user, org, integration settings)
- Profile page (user profile editor)

### Specialized
- Onboarding wizard (multi-step)
- Connector selector (choose integrations)
- Role selector (choose user role)
- AI workspace (AI-first interface)
- Twin workbench (user/org/agent twins)
- AI home view (chat interface)

---

## Services Running

### Entry Layer
- **Gateway** - HTTP routing, JWT validation, tenant resolution
- **Webhook Ingress** - Real-time event ingestion

### Execution Layer
- **Connector** - 80+ integrations, OAuth, MCP bridge
- **Pipeline** - Workflows, approvals, scheduling
- **Think** - Planning and reasoning
- **Agent Runtime** - Agent execution with durable state

### Continuity Layer (THE MOAT)
- **Continuity** - Event sourcing, normalization
- **Signals** - Event broadcasting
- **Hermes (Memory)** - Semantic storage and retrieval
- **Knowledge** - Docs, search, schema AI

### Intelligence Layer
- **Intelligence** - LLM orchestration, reasoning, agents
- **Twin Orchestrator** - Digital twin management

### Support Layer
- **Govern** - Policy enforcement, RBAC
- **Tenants** - Multi-tenant provisioning
- **Loader** - Data ingestion
- **Normalizer** - Schema normalization
- **L2** - API layer

---

## What's NOT Built (Gaps)

- ❌ **Customer Zero Proof Surface** - The visible dashboard showing all pins working
- ❌ **Status Endpoint** - /api/customer-zero/status showing real-time health
- ❌ **Health Dashboard** - Visual representation of all 12 frameworks operational
- ❌ **Event Visualization** - Real-time event stream in UI
- ❌ **Entity Graph Visualization** - Visual display of relationships

---

## Summary

**Status: Feature Complete**

The platform implements all lifecycle phases:
- **HAVE**: 80+ integrations, data loading, onboarding
- **OWN**: Proposals, approvals, role dashboards, spine normalization
- **MAINTAIN**: Event sourcing, continuity, monitoring
- **LEARN**: Memory system, pattern detection, context assembly
- **EVOLVE**: Digital twins, agents, recommendations, automation

Everything needed to prove all 12 pins work already exists.
Next: Build the proof surface to make it visible.

