# IntegrateWise Architecture Diagram

**Generated:** July 29, 2026  
**Based on:** Frozen Architecture v1.1, Implementation Contract v1.1, Consolidated Contract v1.2

---

## High-Level System Architecture

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                          USER EXPERIENCE PLANE                                │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐   │
│  │   Web App    │  │   Desktop    │  │   Mobile     │  │   Marketing  │   │
│  │  (Vite+React)│  │  (Electron)  │  │   (Expo)     │  │  (Next.js)   │   │
│  └──────┬───────┘  └──────┬───────┘  └──────┬───────┘  └──────┬───────┘   │
│         │                 │                 │                 │             │
│         └─────────────────┴─────────────────┴─────────────────┘             │
│                                   │                                          │
│                                   ▼                                          │
│                    ┌──────────────────────────────┐                           │
│                    │     CLOUDFLARE GATEWAY       │                           │
│                    │   (gateway.dev.integratewise.ai)│                        │
│                    └──────────────┬───────────────┘                           │
│                                   │                                          │
└───────────────────────────────────┼───────────────────────────────────────────┘
                                    │
┌───────────────────────────────────┼───────────────────────────────────────────┐
│                          INTELLIGENCE PLANE                                    │
├───────────────────────────────────┼───────────────────────────────────────────┤
│                                   │                                          │
│         ┌─────────────────────────┼─────────────────────────┐                 │
│         │                         │                         │                 │
│         ▼                         ▼                         ▼                 │
│  ┌──────────────┐        ┌──────────────┐        ┌──────────────┐              │
│  │ Intelligence │        │   Knowledge  │        │    Hermes    │              │
│  │   Service    │        │   Service    │        │   Service    │              │
│  │ (Think/Act/  │        │ (Semantic    │        │ (Execution   │              │
│  │  Govern)     │        │  Search)     │        │ Coordinator) │              │
│  └──────┬───────┘        └──────┬───────┘        └──────┬───────┘              │
│         │                       │                       │                      │
└─────────┼───────────────────────┼───────────────────────┼──────────────────────┘
          │                       │                       │
┌─────────┼───────────────────────┼───────────────────────┼──────────────────────┐
│                          EXECUTION PLANE                                        │
├─────────┼───────────────────────┼───────────────────────┼──────────────────────┤
│         │                       │                       │                      │
│         ▼                       ▼                       ▼                      │
│  ┌──────────────┐        ┌──────────────┐        ┌──────────────┐              │
│  │   MCP Pool   │        │   Pipeline   │        │   Spine      │              │
│  │  (Capability │        │ (Normalizer  │        │  (Entity     │              │
│  │   Registry)  │        │  + Triage)   │        │   Store)     │              │
│  └──────┬───────┘        └──────┬───────┘        └──────┬───────┘              │
│         │                       │                       │                      │
│         └───────────────────────┴───────────────────────┘                      │
│                                   │                                          │
│         ┌─────────────────────────┼─────────────────────────┐                 │
│         │                         │                         │                 │
│         ▼                         ▼                         ▼                 │
│  ┌──────────────┐        ┌──────────────┐        ┌──────────────┐              │
│  │   Provider   │        │ Integration  │        │    Task      │              │
│  │ Management   │        │  Management  │        │  Management  │              │
│  │     MCP      │        │      MCP      │        │     MCP      │              │
│  └──────────────┘        └──────────────┘        └──────────────┘              │
│                                                                             │
└─────────────────────────────────────────────────────────────────────────────┘
                                    │
┌───────────────────────────────────┼───────────────────────────────────────────┐
│                          FOUNDATION PLANE                                      │
├───────────────────────────────────┼───────────────────────────────────────────┤
│                                   │                                          │
│         ┌─────────────────────────┼─────────────────────────┐                 │
│         │                         │                         │                 │
│         ▼                         ▼                         ▼                 │
│  ┌──────────────┐        ┌──────────────┐        ┌──────────────┐              │
│  │   Neon DB    │        │  Cloudflare  │        │  Cloudflare  │              │
│  │  (Canonical  │        │      D1      │        │      KV      │              │
│  │   Truth)     │        │  (Edge Cache)│        │  (Hot Cache) │              │
│  └──────────────┘        └──────────────┘        └──────────────┘              │
│                                                                             │
│  ┌──────────────┐        ┌──────────────┐        ┌──────────────┐              │
│  │  Cloudflare  │        │  Cloudflare  │        │     Clerk    │              │
│  │      R2      │        │   Workers AI │        │  (Identity)  │              │
│  │  (Files)     │        │  (Inference)  │        │              │              │
│  └──────────────┘        └──────────────┘        └──────────────┘              │
│                                                                             │
└─────────────────────────────────────────────────────────────────────────────┘
```

---

## Runtime Sequence Flow

```
Configuration
    ↓
Integration (Connector Setup)
    ↓
Pipeline (Data Normalization)
    ↓
Adaptive Spine (Canonical Storage)
    ↓
Projection Engine (View Generation)
    ↓
Workbench Composition (UI Rendering)
    ↓
Continuity Bridge (Context Transfer)
    ↓
User Workbench (User Interaction)
    ↓
Twin (AI Assistance - Silent by Default)
    ↓
Capability (Tool Resolution)
    ↓
Governance (Approval Gate)
    ↓
Hermes (Execution Coordinator)
    ↓
Sync (Result Propagation)
    ↓
Promotion (Spine Update)
```

---

## The Four Buttons (OODA Control Grammar)

```
┌─────────────────────────────────────────────────────────────┐
│                                                             │
│   ┌──────────────┐  ┌──────────────┐                       │
│   │  Store in    │  │  Ask Your    │                       │
│   │  Spine       │  │  Twin        │                       │
│   │  (Observe)   │  │  (Orient)    │                       │
│   └──────────────┘  └──────────────┘                       │
│                                                             │
│   ┌──────────────┐  ┌──────────────┐                       │
│   │  Assign Your │  │  Approve     │                       │
│   │  Twin        │  │  Twin's      │                       │
│   │  (Decide)    │  │  Action      │                       │
│   │              │  │  (Act)       │                       │
│   └──────────────┘  └──────────────┘                       │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

**Pipeline Participation:**

```
LOAD → NORMALIZE → STORE → THINK → APPROVE → ACT → REPEAT
                         ↑                 ↑
                    Store in Spine    Approve Twin's Action
                    Ask your Twin     Assign your Twin
```

---

## Data Flow Architecture

### Four Input Flows

| Flow       | Purpose                                                         | Canonical Write Boundary                                 |
| ---------- | --------------------------------------------------------------- | -------------------------------------------------------- |
| **Flow A** | Structured operational entities, relationships, metrics, events | Deterministic normalization → governed writers           |
| **Flow B** | Documents, communications, attachments, transcripts             | Raw artifacts preserved → extracted meaning with lineage |
| **Flow C** | AI sessions, model output, proposals, tool calls                | Triage proposes promotion → never writes directly        |
| **Flow D** | Identity, tenant, configuration, policies, bindings             | Governed Platform configuration writers only             |

### Normalization Pipeline (8 Stages)

```
1. Raw Event Ingestion
2. Canonical Field Mapping
3. Schema Normalization
4. Entity Resolution
5. Deduplication
6. Relationship Linking
7. Depth Matrix Evaluation
8. Spine Write
```

---

## Service Architecture

### Gateway Service (`services/gateway/`)

**Entry Point:** `gateway.dev.integratewise.ai`

**Route Table:**
| Route Pattern | Target Service | Purpose |
|---------------|----------------|---------|
| `/api/v1/auth`, `/oauth` | INTERNAL_AUTH | Authentication |
| `/api/v1/projections` | INTERNAL_PROJECTIONS | Projection Engine |
| `/api/v1/connectors` | CONNECTOR | Connector management |
| `/api/v1/pipeline` | PIPELINE | Data pipeline |
| `/api/v1/intelligence` | INTELLIGENCE | AI layer |
| `/api/v1/cognitive/*` | INTELLIGENCE/AGENT_RUNTIME | Cognitive operations |
| `/api/v1/knowledge` | KNOWLEDGE | Knowledge management |
| `/api/v1/workspace` | BFF | Workspace operations |
| `/admin` | INTERNAL_ADMIN | Admin operations |
| `/webhooks/*` | WEBHOOK_INGRESS | Webhook handling |

**Key Bindings:**

- D1: `DB` (spine cache)
- KV: `RATE_LIMITS`, `SESSIONS`, `CONNECTOR_STATUS`, `SIGNAL_CACHE`, `METRICS`, `OAUTH_STATE_KV`
- R2: `FILES`
- Services: 15+ downstream worker bindings

### Pipeline Service (`services/pipeline/`)

**Role:** Consolidated normalizer + Spine v2 writer (sole write authority)

**8-Stage Normalization:**

1. ANALYZE
2. CLASSIFY
3. FILTER
4. REFINE
5. EXTRACT
6. VALIDATE
7. SANITY
8. SECTORIZE

**Queue Consumers:** `pipeline-process`, `accelerator-trigger`, `memory-promote`

### MCP Pool (`services/mcp-pool/`)

**Capabilities:** 55 registered tools

**Pattern:** Registry → Resolver → Health → Routing → Versioning

**Registered MCPs:**

- Provider Management (15 tools)
- Integration Management (28 tools)
- Task Management (12 tools)

### Intelligence Service (`services/intelligence/`)

**Components:** think + act + govern + agents + cognitive-brain

**Key Flows:**

- Governed Action Loop
- Morning Brief Trigger
- RAG Test Route
- OpenRouter Agent Endpoint

---

## Package Architecture

### Core Foundation Packages

| Package                  | Purpose            | Key Exports                                    |
| ------------------------ | ------------------ | ---------------------------------------------- |
| `@integratewise/core`    | Capability Fabric  | Registry, ContextBuilder, Engine, Orchestrator |
| `@integratewise/types`   | Canonical Schemas  | SpineEvent, ActionRequest, pipeline contracts  |
| `@integratewise/lib`     | Shared Utilities   | Crypto, logging, correlation, AI providers     |
| `@integratewise/config`  | Runtime Validation | Env schemas, feature flags                     |
| `@integratewise/rbac`    | Access Control     | Role, Permission, hasPermission                |
| `@integratewise/ui`      | React Primitives   | Buttons, cards, dialogs, forms                 |
| `@integratewise/sdk`     | TypeScript SDK     | IntegrateWise client, sub-clients              |
| `@integratewise/tenancy` | Tenant Resolution  | resolveTenant, middleware                      |

### Spine & Workbench Packages

| Package                              | Purpose                | Key Exports                                                                |
| ------------------------------------ | ---------------------- | -------------------------------------------------------------------------- |
| `@integratewise/spine-entities`      | Canonical Entity Types | Connection, Connector, SyncJob, Webhook, Schema, Capability, TimelineEvent |
| `@integratewise/workbench-config`    | Role Configurations    | 12 roles × department modules, RoleConfig                                  |
| `@integratewise/domain-shells`       | Workbench Shells       | AccountSuccessShell, useSpineData, useGovernanceIntegration                |
| `@integratewise/hermes-spine-memory` | Memory Layer           | CouchDbClient, ContinuityObjectStore                                       |
| `@integratewise/adk`                 | Capability Routing     | CapabilityRegistry, AgentRegistry, SpineCache                              |

### Connector Packages

| Package                              | Purpose               | Key Concepts                                     |
| ------------------------------------ | --------------------- | ------------------------------------------------ |
| `@integratewise/connectors`          | 50+ Connector Catalog | CONNECTOR_CATALOG, sync adapters, domain masters |
| `@integratewise/provider-base`       | Provider Contracts    | Provider, DataProvider, ProviderRegistration     |
| `@integratewise/connector-contracts` | Base Contracts        | BaseConnector, BaseAccelerator, schemas          |
| `@integratewise/webhooks`            | Webhook Receiver      | Signature verification, event persistence        |

---

## Adaptive Spine Entities

**Seven Canonical Entity Types:**

1. **Connection** - Provider connection instances
2. **Connector** - Connector definitions and metadata
3. **SyncJob** - Synchronization job tracking
4. **Webhook** - Webhook registrations and events
5. **Schema** - Schema definitions and mappings
6. **Capability** - Registered operations
7. **TimelineEvent** - Temporal history and provenance

**Entity Contract:**
Every entity owns:

- **identity** - Canonical reference (id, provider, tenant)
- **fields** - Structured attributes
- **relationships** - Connected entities
- **timeline** - Temporal history
- **provenance** - Source and lineage
- **permissions** - Access governance
- **capabilities** - Available operations

---

## Workbench Architecture

### Single Surface Design

```
┌────────────────────────────────────────────────────────────┐
│ Header                                                     │
├──────────────┬─────────────────────────────────────────────┤
│ Left Sidebar │                                             │
│              │          Active Workspace                   │
│              │                                             │
│ ── Operational ──                                          │
│ Home         │                                             │
│ Accounts     │                                             │
│ Contacts     │                                             │
│ Meetings     │                                             │
│ Tasks        │                                             │
│ Calendar     │                                             │
│ Docs         │                                             │
│ Knowledge    │                                             │
│ Analytics    │                                             │
│              │                                             │
│ ── Platform ──                                             │
│ Continuity   │                                             │
│ Governance   │                                             │
│ Integrations │  (Integration Manager)                     │
│ Configuration│  (Configuration Manager)                    │
│ Activation   │  (Activation Hub)                           │
│ Network Graphs│ (Spine relationship graph)                │
│ Settings     │                                             │
│              │                                             │
│ Twin: NOT a sidebar item. It surfaces contextually,      │
│       invoked by "Ask your Twin" / "Assign your Twin".    │
│              │                                             │
└──────────────┴─────────────────────────────────────────────┘
```

### Role Projection (12 Roles)

- Founder
- Customer Success
- Sales
- Support
- Project Management
- Marketing
- Business Operations
- Technology
- Human Resources
- Finance
- Legal
- Personal

**Each role defines:**

- Modules (operational + platform)
- Connected systems
- AI capabilities
- Operational features
- MCP capabilities
- Spine projection

---

## Storage Architecture

### Canonical Storage (Neon Postgres)

- Operational entities
- Relationships
- Lineage
- Governance artifacts
- Promoted outcomes

### Bounded Operational State (Cloudflare D1)

- Active context
- Idempotency keys
- Projection snapshots
- Runtime indexes

### Hot Cache (Cloudflare KV)

- Rate limits
- Sessions
- Connector status
- Signal events
- Metrics
- OAuth state

### Blob Storage (Cloudflare R2)

- Files
- Attachments
- Evidence
- Raw payloads

### Semantic Index (Cloudflare Vectorize/AI Search)

- Embeddings
- Retrieval indexes
- Never canonical truth

---

## Identity & Security

### Authentication Stack

| Layer        | Provider                                   | Status       |
| ------------ | ------------------------------------------ | ------------ |
| Primary      | Clerk                                      | ✅ Canonical |
| JWT          | Clerk session + tenant membership          | ✅ Canonical |
| OAuth        | Google, GitHub, Slack, Salesforce, HubSpot | ✅ Active    |
| MCP Auth     | Cloudflare Access                          | ✅ Active    |
| Webhook Auth | HMAC signature verification                | ✅ Active    |

### Governance

- **Hard Gate:** No approval token = no execution
- **Authority:** Confidence never grants authority
- **Twin Law:** Twin never acts without approval
- **Memory Law:** Spine owns truth; Memory informs truth

---

## Twin Behavior Model

### Two Modes

**1. Passive Mode (Default)**

- Continuous lightweight observation
- Material signals only (e.g., "Renewal risk detected")
- No permanent panel or expensive reasoning

**2. Active Mode (On Demand)**

- Triggered by "Ask your Twin" button
- Orient → Think → Recommend
- Evidence-backed analysis
- Never decides for user

### Silence Law

Twin prefers silence over low-value commentary. Only surfaces when:

1. User explicitly engages via Four Buttons
2. Material proactive signal detected
3. Existing approved assignment requires monitoring

---

## Public MCP Contract

**IW-Spine-Network MCP / IW Spine Tools** (exactly 19 semantic tools):

1. get_my_continuity
2. get_active_context
3. get_my_focus
4. get_context
5. get_changes
6. get_related
7. get_history
8. get_commitments
9. get_decisions
10. get_permitted_memory
11. get_relevant_knowledge
12. ask_twin
13. assign_twin
14. get_prepared_work
15. get_available_actions
16. prepare_action
17. get_action_plan
18. approve_action
19. store_in_spine

**Note:** Internal MCP Pool and provider tools remain private.

---

## Deployment Architecture

### Three Environments

| Environment             | Purpose                               | Isolation                         |
| ----------------------- | ------------------------------------- | --------------------------------- |
| **Development**         | Engineering, CI, disposable tests     | Synthetic data, dev resources     |
| **Customer Zero**       | IntegrateWise operating IntegrateWise | Production-grade, isolated tenant |
| **Customer Production** | External customers                    | Tenant-scoped, no cross-access    |

### Deployment Targets

| Component      | Platform           | Domain                       |
| -------------- | ------------------ | ---------------------------- |
| Marketing Site | Cloudflare Pages   | integratewise.ai             |
| Web App        | Vercel             | app.integratewise.ai         |
| Gateway        | Cloudflare Workers | gateway.dev.integratewise.ai |
| All Services   | Cloudflare Workers | \*.workers.dev               |

---

## Technology Stack

### Frontend

- **Framework:** Vite 6 + React 18 + React Router 7
- **Styling:** Tailwind CSS 4
- **State:** TanStack Query
- **Desktop:** Electron + electron-vite
- **Mobile:** Expo 52 + React Native 0.76

### Backend

- **Runtime:** Cloudflare Workers
- **Framework:** Hono
- **Language:** TypeScript
- **Build:** Turborepo 2.8.14
- **Package Manager:** pnpm 9.0.0

### Data

- **Canonical:** Neon Postgres
- **Edge:** Cloudflare D1
- **Cache:** Cloudflare KV
- **Files:** Cloudflare R2
- **Search:** Cloudflare Vectorize + AI Search
- **AI:** Cloudflare Workers AI + OpenRouter + OpenAI

---

## Key Architectural Principles

1. **Spine is SSOT** - Memory informs truth; memory is not truth
2. **Governance is Hard Gate** - No approval token = no execution
3. **Twin Never Acts Without Approval** - User always has control
4. **Workbench is One Surface** - No L1/L2/L4/L7 in UI
5. **Four Buttons Only OODA Grammar** - Store, Ask, Assign, Approve
6. **Pipeline is Sole Writer** - Only Pipeline promotion writes Neon
7. **Context Law** - Human never explains already-known work context
8. **Silence Law** - Twin prefers silence over low-value commentary
9. **Capability Law** - Workbench projects tools, doesn't duplicate
10. **Bridge Law** - One platform, one boundary, different projections

---

## Repository Structure

```
integratewise-live/
├── apps/                      # User-facing applications
│   ├── web/                   # Vite + React (main workbench)
│   ├── marketing/             # Next.js (marketing site)
│   ├── desktop/               # Electron (desktop app)
│   ├── mobile/                # Expo (mobile app)
│   └── portfolio/             # Next.js (creative portfolio)
├── packages/                  # Shared libraries
│   ├── core/                  # Capability Fabric
│   ├── types/                 # Canonical schemas
│   ├── spine-entities/        # Adaptive Spine entities
│   ├── workbench-config/      # Role configurations
│   ├── connectors/            # 50+ connector catalog
│   ├── ui/                    # React primitives
│   ├── sdk/                   # TypeScript SDK
│   └── ... (20+ packages)
├── services/                  # Cloudflare Workers
│   ├── gateway/               # Main entry point
│   ├── pipeline/              # Normalizer + Spine writer
│   ├── intelligence/          # AI layer
│   ├── mcp-pool/              # Capability registry
│   ├── knowledge/             # Semantic search
│   ├── hermes/                # Execution coordinator
│   ├── workflow/              # BFF / workspace runtime
│   └── ... (20+ services)
├── docs/architecture/         # Frozen architecture docs
│   ├── ARCHITECTURE_LOCK.md
│   ├── IMPLEMENTATION_CONTRACT_v1.1.md
│   ├── CONSOLIDATED_PRODUCT_PLATFORM_CONTRACT_v1.2.md
│   ├── FOUR_BUTTONS.md
│   └── TWIN_BEHAVIOR.md
├── tests/                     # E2E, functional, edge tests
├── scripts/                   # Automation & deployment
└── infrastructure/            # Infrastructure as code
```

---

## Tagline

> **Truth you own. AI you rent. Approval in between.**
