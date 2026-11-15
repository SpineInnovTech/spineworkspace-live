# SpineWorkspace — Architecture Lock v2.0

**Status**: FROZEN
**Date**: September 2, 2026
**Supersedes**: Architecture Lock v1.0 (July 17, 2026)
**Source of Authority**: SpineWorkspace Founder Canon, 31 August 2026
**Changing this document requires an ADR under `docs/canonical/adr/`.**

---

# I. TIER-0: BUSINESS CONTEXT IS THE SEMANTIC FOUNDATION

> **Business Context is the semantic foundation of SpineWorkspace. It connects organizational
> business reality to Work, Humans, AI, Agents, Memory, Knowledge, Capabilities, Communication,
> Decisions, Governance, Execution, Evidence, Continuity and Outcomes. Without Business Context,
> SpineWorkspace has no meaning; it becomes another collection of tools and interfaces.**

The product-level expression:

> **The Spine gives work its business context.**

### The correction this makes

> **SpineWorkspace is not a workspace with a Spine. It is a workspace _constituted by_ the Business
> Context Spine.**

A view without business context is a table. An action without it is an untyped write. A Twin
without it is a chatbot. An agent without it is a script. The Spine exists so that none of those is
what the user gets.

The Spine is therefore **not primarily an integration layer or a data store. It is the semantic
operating substrate through which organizational business becomes contextual, actionable and
continuous.**

### The canonical hierarchy

```text
                         ORGANIZATIONAL BUSINESS
                                   │
                                   ▼
                     BUSINESS CONTEXT SPINE
                   ───────────────────────────
                   The semantic substrate
                                   │
           ┌───────────────────────┼───────────────────────┐
           │                       │                       │
           ▼                       ▼                       ▼
        HUMAN                    AI                    ORGANIZATION
           │                       │                       │
           ▼                       ▼                       ▼
   Human Workbench          AI Workbench           Shared Work
           │                       │                       │
           ▼                       ▼                       ▼
Personal Contextual       AI Continuity           Organizational
     Memory                  Memory                   Memory
           │                       │                       │
           └───────────────────────┼───────────────────────┘
                                   │
                                   ▼
                     Contextualized Capabilities
                     Agents · Knowledge · Tools
                     Communication · Decisions
                                   │
                                   ▼
                        GOVERNED EXECUTION
                                   │
                                   ▼
                     OUTCOME / EVIDENCE / STATE
                                   │
                                   ▼
                     RECONCILIATION → SPINE
```

### The critical loop

```text
Business → Context → Work → Action → Outcome → Context
```

**Not:**

```text
Workspace → tools → AI → memory
```

The second ordering is the fragmentation SpineWorkspace exists to end. It puts the container first
and the meaning last.

---

# II. PLATFORM CANON

## The 12 Kernel Terms

| Term           | Definition                                                                                                     | Owner             |
| -------------- | -------------------------------------------------------------------------------------------------------------- | ----------------- |
| **WORK**       | A human or machine is moving an objective through state                                                        | Spine             |
| **CONTEXT**    | The minimum relevant connected state required to understand current work                                       | Continuity        |
| **SPINE**      | The Business Context Spine — the canonical connected model of operational work state                           | Spine             |
| **CONTINUITY** | The preservation and bounded transfer of relevant context across time, systems, humans, and agents             | Bridge            |
| **WORKBENCH**  | The role-specific projection of work and context presented to a human or AI                                    | Product           |
| **TWIN**       | The human-facing contextual AI coworker inside the AI Workbench                                                | Intelligence      |
| **CAPABILITY** | A registered operation that may read, derive, or change work state                                             | Capability Fabric |
| **GOVERNANCE** | The authority that determines whether a capability or proposed consequence is permitted                        | Governance        |
| **HERMES**     | The execution coordinator for authorized capability invocations                                                | Execution         |
| **SYNC**       | The reconciliation of resulting state across connected systems                                                 | Sync              |
| **BRIDGE**     | The governed exchange boundary through which an authorized consumer receives or contributes bounded continuity | Bridge            |
| **OUTCOME**    | The observed result of work or execution that may become new canonical state                                   | Spine             |

## The OODA Grammar (Behavioral Grammar)

| OODA        | Behavioral Affordance     | Meaning                                                              |
| ----------- | ------------------------- | -------------------------------------------------------------------- |
| **Observe** | **Store in Spine**        | The system captures business context from whatever the user is doing |
| **Orient**  | **Ask your Twin**         | The system surfaces relevant context and understanding               |
| **Decide**  | **Assign your Twin**      | The system enables delegation of intent                              |
| **Act**     | **Approve Twin's Action** | The system governs execution authorization                           |

> **OODA is not a button set or a toolbar. It is the behavioral grammar embedded in every block of
> the system.** Every module — whether it's an account view, a task list, a document, a meeting
> note, or a knowledge article — inherently supports these four affordances as natural extensions
> of the user's workflow. The user never clicks "Observe" or "Act" — the system simply behaves
> this way in every context.

## The Frozen Laws

1. **Twin Law**: Twin is a capability of the AI Workbench, not a panel.
2. **Context Law**: The human never explains already-known work context to AI.
3. **Memory Law**: Three scopes — Business/Organizational Memory, Personal Contextual Memory, AI Continuity Memory. User thought ≠ AI inference ≠ Organizational truth.
4. **Authority Law**: Confidence increases trust. Confidence never grants authority.
5. **Silence Law**: Twin prefers silence over low-value commentary.
6. **Capability Law**: Workbench projects tool capabilities, doesn't duplicate tools.
7. **Bridge Law**: One platform. One boundary. Different projections.
8. **Product–Platform Law**: Broad underneath. Narrow at the surface.

---

# III. THE THREE CONTINUITY SCOPES

> **Shared business reality; separate participant continuity; governed promotion between scopes.**

```text
             BUSINESS CONTEXT
                    │
        ┌───────────┴───────────┐
        ▼                       ▼
 PERSONAL CONTEXT          AI CONTINUITY
    MEMORY                    MEMORY
        │                       │
        └───────────┬───────────┘
                    │
             GOVERNED WORK
                    │
                    ▼
             BUSINESS OUTCOME
                    │
                    ▼
        ORGANIZATIONAL MEMORY
```

| Domain                               | What it holds                                                                    |
| ------------------------------------ | -------------------------------------------------------------------------------- |
| **Business / Organizational Memory** | What the organization knows, and what has become part of organizational reality. |
| **Personal Contextual Memory**       | What matters to the individual human **while they operate on the business**.     |
| **AI Continuity Memory**             | What the AI needs to maintain continuity **while helping with business work**.   |

> **Both personal and AI memory operate _on_ Business Context. They do not replace it.**

---

# IV. THE TWO WORKBENCHES

> **The Human Workbench and the AI Workbench are not two independent applications. They are two
> projections over the same business reality.**

```text
                 BUSINESS CONTEXT SPINE
                         │
             ┌───────────┴───────────┐
             │                       │
       HUMAN PROJECTION        AI PROJECTION
             │                       │
             ▼                       ▼
      HUMAN WORKBENCH          AI WORKBENCH
             │                       │
       Personal Memory          AI Continuity
             │                       │
             └───────────┬───────────┘
                         │
                    SHARED WORK
                         │
                         ▼
                 BUSINESS OUTCOMES
```

### Human Workbench

> **The Human Workbench is the primary human operating experience.**

The Workbench is **one surface**. No L1/L2/L4/L7 layers in the UI.

### AI Workbench

> **The AI Workbench is the AI operating environment.**

The AI Workbench contains:

- **Twin** — human-facing contextual AI coworker
- **Spine Agents** — governed digital employees
- **AI Continuity Memory** — AI's own working memory

### The invariant

> **Shared business reality; separate participant continuity; governed promotion between scopes.**

---

# V. PLATFORM ARCHITECTURE

## The Nine Planes

| Plane                     | Purpose                  | Key Components                                      |
| ------------------------- | ------------------------ | --------------------------------------------------- |
| **1. Business Context**   | Semantic foundation      | Business Context Spine, Entity Graph, Relationships |
| **2. Human Experience**   | Human operating surface  | Human Workbench, Personal Contextual Memory         |
| **3. AI Intelligence**    | AI operating environment | AI Workbench, Twin, Spine Agents, AI Continuity     |
| **4. Work Continuity**    | Shared work state        | Work Allocation, Shared Work, Decisions             |
| **5. Capability Fabric**  | How work gets done       | MCP Pool, Provider Registry, Capability Resolution  |
| **6. Governance**         | Authority and approval   | Policy Engine, Approval Flows, Audit Trail          |
| **7. Execution (Hermes)** | Reliable coordination    | Execution Engine, Provider Routing, Evidence        |
| **8. Verification**       | Outcome verification     | Reconciliation, State Comparison, Evidence          |
| **9. Bridge**             | Exchange boundary        | External Systems, SDKs, APIs, Marketplace           |

## The Seven Pillars

| Pillar                          | Purpose                                                                                                    |
| ------------------------------- | ---------------------------------------------------------------------------------------------------------- |
| **Twin**                        | Human-facing contextual AI coworker                                                                        |
| **Spine Fabric**                | The machinery + contracts + storage abstractions + semantic layer that maintain the Business Context Spine |
| **Identity**                    | Authentication, authorization, tenant isolation                                                            |
| **Capability Fabric**           | How an intent could be performed                                                                           |
| **Governance**                  | Authority and approval                                                                                     |
| **Hermes**                      | Reliable coordination of approved execution                                                                |
| **Verification/Reconciliation** | Outcome verification and state reconciliation                                                              |

---

# VI. THE GATEWAY (Entry Point)

**Service**: `services/gateway/` (46 files)
**Domain**: `gateway.dev.spineworkspace.com`
**D1**: `spineworkspace-spine-cache`

### Env Bindings (Frozen)

| Category     | Binding          | Type        |
| ------------ | ---------------- | ----------- |
| **Database** | DB               | D1Database  |
| **KV**       | RATE_LIMITS      | KVNamespace |
| **KV**       | SESSIONS         | KVNamespace |
| **KV**       | CONNECTOR_STATUS | KVNamespace |
| **KV**       | SIGNAL_CACHE     | KVNamespace |
| **KV**       | METRICS          | KVNamespace |
| **KV**       | OAUTH_STATE_KV   | KVNamespace |
| **R2**       | FILES            | R2Bucket    |
| **Services** | CONNECTOR        | Fetcher     |
| **Services** | CONNECTOR_SYNC   | Fetcher     |
| **Services** | PIPELINE         | Fetcher     |
| **Services** | INTELLIGENCE     | Fetcher     |
| **Services** | KNOWLEDGE        | Fetcher     |
| **Services** | BFF              | Fetcher     |
| **Services** | L2               | Fetcher     |
| **Services** | AGENT_RUNTIME    | Fetcher     |
| **Services** | ADMIN            | Fetcher     |
| **Services** | BILLING          | Fetcher     |
| **Services** | TENANTS          | Fetcher     |
| **Services** | WEBHOOK_INGRESS  | Fetcher     |
| **Services** | HUB_CONTROLLER   | Fetcher     |

### Gateway Route Table (Frozen)

| Route                         | Target               | Purpose               |
| ----------------------------- | -------------------- | --------------------- |
| `/api/v1/auth`                | INTERNAL_AUTH        | Authentication        |
| `/api/v1/projections`         | INTERNAL_PROJECTIONS | Projection Engine     |
| `/api/v1/billing`             | INTERNAL_BILLING     | Billing               |
| `/api/v1/tenants`             | INTERNAL_TENANTS     | Tenant management     |
| `/api/v1/support`             | INTERNAL_SUPPORT     | Support               |
| `/api/v1/analytics`           | BFF                  | Analytics             |
| `/api/v1/agents`              | INTELLIGENCE         | Agent management      |
| `/api/v1/continuity-bridge`   | CONNECTOR            | Continuity Bridge     |
| `/api/v1/connectors`          | CONNECTOR            | Connector management  |
| `/api/v1/pipeline`            | PIPELINE             | Data pipeline         |
| `/api/v1/intelligence`        | INTELLIGENCE         | Intelligence layer    |
| `/api/v1/cognitive/spine`     | PIPELINE             | Spine operations      |
| `/api/v1/cognitive/entity360` | PIPELINE             | Entity 360            |
| `/api/v1/cognitive/memories`  | KNOWLEDGE            | Memory operations     |
| `/api/v1/cognitive/signals`   | INTELLIGENCE         | Signal processing     |
| `/api/v1/cognitive/think`     | INTELLIGENCE         | Think/Twin            |
| `/api/v1/cognitive/act`       | INTELLIGENCE         | Act execution         |
| `/api/v1/cognitive/govern`    | INTELLIGENCE         | Governance            |
| `/api/v1/cognitive/twin`      | AGENT_RUNTIME        | Twin runtime          |
| `/api/v1/knowledge`           | KNOWLEDGE            | Knowledge management  |
| `/api/v1/workspace`           | BFF                  | Workspace operations  |
| `/api/v1/l2`                  | L2                   | L2 cognitive overlay  |
| `/admin`                      | INTERNAL_ADMIN       | Admin operations      |
| `/oauth`                      | INTERNAL_AUTH        | OAuth flows           |
| `/ws`, `/sse`, `/stream`      | BFF                  | Real-time connections |

---

# VII. CAPABILITY FABRIC

## MCP Pool

**Service**: `services/mcp-pool/` (14 files)
**Capabilities**: 55 registered
**Pattern**: Registry → Resolver → Health → Routing → Versioning

### Registered MCPs

| MCP                    | Capabilities                                             | Status   |
| ---------------------- | -------------------------------------------------------- | -------- |
| Provider Management    | 15 (`provider.*`, `apps.*`, `connections.*`, `oauth.*`)  | ✅ Built |
| Integration Management | 28 (`connectors.*`, `sync.*`, `webhooks.*`, `schemas.*`) | ✅ Built |
| Task Management        | 12 (`tasks.*`)                                           | ✅ Built |

### Capability API

```ts
pool.register(manifest, targetBinding);
pool.resolve({ capability, version });
pool.invoke({ capability, version, args, context });
pool.health();
pool.capabilities();
```

---

# VIII. ADAPTIVE SPINE (Spine Fabric)

## Canonical Entities

| Entity            | Source                                      | Status   |
| ----------------- | ------------------------------------------- | -------- |
| **Connection**    | `packages/spine-entities/src/connection.ts` | ✅ Built |
| **Connector**     | `packages/spine-entities/src/connector.ts`  | ✅ Built |
| **SyncJob**       | `packages/spine-entities/src/sync-job.ts`   | ✅ Built |
| **Webhook**       | `packages/spine-entities/src/webhook.ts`    | ✅ Built |
| **Schema**        | `packages/spine-entities/src/schema.ts`     | ✅ Built |
| **Capability**    | `packages/spine-entities/src/capability.ts` | ✅ Built |
| **TimelineEvent** | `packages/spine-entities/src/timeline.ts`   | ✅ Built |

### Entity Contract (Frozen)

Every entity owns:

| Property          | Meaning                                           |
| ----------------- | ------------------------------------------------- |
| **identity**      | Canonical entity reference (id, provider, tenant) |
| **fields**        | Structured attributes                             |
| **relationships** | Connected entities                                |
| **timeline**      | Temporal history (TimelineEvent)                  |
| **provenance**    | Source and lineage                                |
| **permissions**   | Access governance                                 |
| **capabilities**  | Available operations                              |

### Spine Fabric Contracts

The Spine Fabric is defined in `packages/types/src/spine-fabric.ts`:

- **16 Root Concepts** (FROZEN): organization, workspace, person, team, process, project, objective, outcome, asset, knowledge, decision, policy, capability, signal, memory, conversation
- **7 Operational Primitives** (FROZEN): tenant, entity, relationship, timeline, activity, evidence, provenance
- **Canonical Entity Envelope**: The canonical write format for all Spine operations
- **Relationship Type Union**: 26 relationship types
- **Timeline Event Types**: 24 event types
- **Entity Resolution**: External ID to canonical ID mapping
- **Provenance Tracking**: Field-level source and lineage
- **Governance Rules**: Authority and approval policies
- **Memory Lifecycle**: Business/Personal/AI memory scopes
- **Projection Contract**: Context to workspace projection
- **Continuity Contract**: Cross-system context preservation

---

# IX. PRODUCT SURFACES

## The Human Workbench

> **The Human Workbench is the role-specific projection of work and context presented to a human.**

The Workbench is **one surface**. No L1/L2/L4/L7 layers in the UI.

### Sidebar = Capability Navigation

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

> **Platform section = the platform control surfaces.** Each is a real module
> wired to the platform, not an architectural layer and not the Twin.
>
> - **Integrations** → Integration Manager (connectors, sync, webhooks, schemas)
> - **Configuration** → Configuration Manager (tenant schema, depth matrix, policies)
> - **Activation** → Activation Hub (onboarding completion, intelligence activation)
> - **Network Graphs** → Spine entity relationship graph
> - **Governance** → Approvals, audit, policy gates
> - **Continuity** → Memory, context
>
> **Twin is silent by default.** It is NOT a permanent sidebar destination, panel, or layer.
> It observes the pipeline continuously and surfaces only when there is material value
> or when the user explicitly engages via the Four Buttons.

### The User Never Sees Layers

| ❌ Never in UI      | ✅ Always in UI   |
| ------------------- | ----------------- |
| "Open L2"           | "Open Twin"       |
| "Switch to L4"      | "Open Continuity" |
| "Go to L7"          | "Open Governance" |
| "Layer 1 Workbench" | "Open Home"       |

### Documentation Convention

| Context              | Reference                                                                   |
| -------------------- | --------------------------------------------------------------------------- |
| **Product docs**     | Workbench, Operational Modules, Platform Capabilities, Twin, Adaptive Spine |
| **Engineering docs** | L1 (Workbench), L2 (Cognitive), L4 (Memory), L7 (Governance)                |
| **User-facing**      | Never mention L1–L7                                                         |

---

# X. DATA FLOW (Canonical)

## The Four Flows

| Flow       | Purpose                                | Writes to Spine?                         |
| ---------- | -------------------------------------- | ---------------------------------------- |
| **Flow A** | Structured ingestion (webhooks, polls) | ✅ Yes (pipeline-normalized)             |
| **Flow B** | Connector sync (8-stage pipeline)      | ✅ Yes (pipeline-normalized)             |
| **Flow C** | AI sessions / unstructured input       | ❌ No (contributes knowledge, not truth) |
| **Flow D** | Approved actions → external systems    | ✅ Yes (via Act → pipeline re-ingestion) |

## The Pipeline Stages (8-Stage)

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

## Core Principles

1. **The Spine is the single source of truth** — all durable business value must be created through a Spine-based flow
2. **No data may bypass Layer 3** — every piece of information must pass through the controlled L3 pipeline
3. **Flow C never writes directly to the Spine** — knowledge and decision context only become truth through approved actions
4. **The workspace is not a truth layer** — L1 is dynamically generated from Spine data, not a separate SSOT
5. **No action executes without approval** — Think → Govern → HITL → Act / Adjust

---

# XI. DATA SUBSTRATE

## D1 (Primary)

| Database                    | Binding      | Purpose                    |
| --------------------------- | ------------ | -------------------------- |
| `spineworkspace-spine-cache` | DB (gateway) | Auth, tenant, user records |

## KV (Hot Cache)

| Namespace        | Binding          | Purpose                          |
| ---------------- | ---------------- | -------------------------------- |
| Rate Limits      | RATE_LIMITS      | API rate limiting                |
| Sessions         | SESSIONS         | User sessions                    |
| Connector Status | CONNECTOR_STATUS | Connector install/runtime status |
| Signal Cache     | SIGNAL_CACHE     | Signal event cache               |
| Metrics          | METRICS          | Application metrics              |
| OAuth State      | OAUTH_STATE_KV   | OAuth flow state                 |

## R2 (Blobs)

| Bucket | Binding | Purpose                                    |
| ------ | ------- | ------------------------------------------ |
| Files  | FILES   | Files, attachments, evidence, raw payloads |

---

# XII. IDENTITY

## Authentication Stack

| Layer            | Provider                                   | Status    |
| ---------------- | ------------------------------------------ | --------- |
| **Primary**      | Descope (OIDC)                             | ✅ Active |
| **JWT**          | Descope session validation                 | ✅ Active |
| **OAuth**        | Google, GitHub, Slack, Salesforce, HubSpot | ✅ Active |
| **MCP Auth**     | Cloudflare Access                          | ✅ Active |
| **Webhook Auth** | HMAC signature verification                | ✅ Active |

---

# XIII. FOUR CONNECTION PATHS

| Path              | Purpose                                                          | Contract                        |
| ----------------- | ---------------------------------------------------------------- | ------------------------------- |
| **MCP**           | Connects tools and resource protocols                            | Tool protocol                   |
| **AI Connector**  | Connects intelligence providers and AI runtimes                  | Intelligence provider contract  |
| **API Connector** | Connects operational systems                                     | Provider integration contract   |
| **API Wrapper**   | Converts existing callable operations into governed capabilities | Capability abstraction contract |

---

# XIV. VERSIONING

## Platform Version Rules

| Change                     | Version       |
| -------------------------- | ------------- |
| New kernel concept         | Major (2.0)   |
| New runtime step           | Major (2.0)   |
| New doctrine               | Minor (1.1)   |
| New capability type        | Minor (1.1)   |
| Implementation improvement | Patch (1.0.1) |
| New projection             | Patch (1.0.1) |
| New role composition       | Patch (1.0.1) |

## Current Status

**Platform Lock: DECLARED**
**Version: 2.0**
**Status: FROZEN**

---

# XV. TAGLINE

> **Truth you own. AI you rent. Approval in between.**

---

# XVI. RETIRED TERMS

| Retired Term                           | Disposition                                                                                     |
| -------------------------------------- | ----------------------------------------------------------------------------------------------- |
| Twin Workbench                         | Superseded by AI Workbench (ADR-2026-08-31-01)                                                  |
| Coworker                               | Retired, absorbed into Twin                                                                     |
| AI Orchestrator (monolith)             | Retired; responsibilities split across Twin, ADK, agents, Capability Fabric, Governance, Hermes |
| "Spine database" as product definition | Retired; Spine is a continuity substrate                                                        |
| Provider success as final truth        | Retired; execution closes only after verification and reconciliation                            |
| MCP as core data plane                 | Retired; MCP is one capability transport                                                        |
| Continuity Bridge as full product      | Retired; it is the distribution/access boundary                                                 |
| "SpineWorkspace" (two words)           | Never appears in Founder Canon; brand is **SpineWorkspace**                                     |
