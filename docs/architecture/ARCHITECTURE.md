
IntegrateWise is an Intelligent Workspace where data from your CRM, messaging and communication tools, email, billing, inventory, finance, and ticketing/support systems flows through an Intelligent Spine. This gives you a single place to see the real context and shared truth behind all of your systems.
Instead of AI chats disappearing across different tools, IntegrateWise brings them into one governed space, with strict control over what AI (and users) can read and write. You get a 360° view of your company or work, while AI understands your context, tools, and objectives—but always waits for your approval before acting.
Every action taken by AI is backed by clear evidence, so you can see exactly what was done, why it was done, and how it connects back to your underlying systems.

# Product Architecture - IntegrateWise

IntegrateWise is the knowledge workspace empowered by AI and the Spine.

IntegrateWise is a workspace-first, approval-first Cognitive OS. Users work in a real workspace, important business data becomes trusted truth in the Spine, approved knowledge compounds in a separate Knowledge Workspace, and AI helps users decide and act through governance, HITL, and controlled execution.

IntegrateWise addresses fragmented tools, scattered knowledge, context-poor AI, and ungoverned execution through three architecture constraints:

- the Spine as the unified intelligence layer and single source of truth
- context-aware AI that reasons across relationships, signals, and work state
- approval-driven execution in which actions wait for human approval

---

## 1. Product Architecture in Two Phases

Phase 1 - Activation and Workspace Hydration

`Landing -> Onboarding -> Auth -> Workspace Bootstrap -> Connector Choice -> Real Connection -> Backend Auth Calls -> Intelligent Router -> Schema Updates -> D1 / KV Setup -> Initial "Creamy" Hydration -> Pipeline / Spine / Knowledge Writes -> Workspace Shown with User Data`

This phase ensures the user does not land in an empty workspace.

Phase 2 - Steady-State Operating Model

`Experience -> Gateway -> Workspace Runtime / External Connectivity -> Data Plane -> Spine / Storage -> Cognitive Services -> Approval / HITL -> Connector Execution -> External System -> Webhook / Sync Return -> Data Plane -> Spine`

This is the ongoing operating loop.

---

## 2. Activation and Workspace Hydration

### Landing

The user enters IntegrateWise and selects how they want to use it.

### Onboarding

The user defines:

- usage mode
- industry
- department
- company size
- goal
- workspace type
- selected connectors

These inputs shape workspace, schema, routing, and hydration.

### Auth

Identity, tenant, and role are established.

### Workspace Bootstrap / Schema Fix

Initial workspace config, adaptive Spine config, and module defaults are created.

### Connector Choice

The user selects connectors such as Salesforce, HubSpot, Slack, Gmail, Google Drive, OpenAI, MCP, docs, and other supported systems.

IntegrateWise exposes a 50-provider connector catalog, grouped through 11 domain master connectors, so activation can start from either provider-level or domain-level integration choices.

### Real Connection

OAuth or source-level authorization begins.

### Backend Auth Calls

The system performs:

- token exchange
- scope validation
- installation/account/workspace discovery
- installation-to-tenant binding
- webhook and sync preparation

### Connection Success / Failure

Successful connectors become active. Failed ones get reconnect paths.

### Intelligent Router

The routing layer checks:

- connector class
- department
- user goal and interest
- workspace type
- industry

It decides:

- what modules to enable
- what schema to activate
- what hydration path to run
- what cognitive views to prioritize

This routing behavior is distributed across onboarding, workflow, tenant configuration, connector catalog logic, and hydration logic rather than a single standalone worker.

### Schema Updates

Tenant schema, module visibility, mappings, and routing are updated.

### D1 / KV Operational Setup

Initialize:

- idempotency state
- connector mappings
- cache and bootstrap state
- cursors
- short-term runtime records

### Initial Hydration Policy

IntegrateWise uses three sync depths:

- Creamy: first useful data for immediate workspace value
- Needed: next meaningful completeness for workflows and projections
- Delta: ongoing incremental updates from syncs and webhooks

### Initial "Creamy" Hydration

A fast, high-value initial sync runs so the workspace shows real user data immediately.

Examples:

- key accounts
- contacts
- deals and renewals
- risks
- recent activities
- top docs and knowledge items

### Pipeline / Knowledge Processing

Initial data flows through the right path:

- Flow A -> canonical truth
- Flow B -> linked knowledge and context
- Flow C -> AI chats, AI conversations, and human-AI memory capture, triage, and compounding path

### Workspace Shown with Data

The user lands in a hydrated workspace while deeper sync continues in the background.

After initial integration, the workspace contains real creamy-layer data rather than an empty shell.

---

## 3. The Adaptive Spine Model

The Spine is the canonical SSOT of IntegrateWise, and it is also adaptive.

The Spine functions as the unified intelligence layer connecting tools, data, conversations, and decisions through one governed system. Structured operational truth lands in the Spine, while AI conversations and human-AI memory remain in governed knowledge paths unless they are explicitly linked through the approved truth model.

It is not a static one-size-fits-all model. Its active truth model is shaped by:

- tenant
- department
- industry
- workspace mode
- connected systems
- tenant growth over time

### What the Spine Connects

The Spine organizes relationships across:

- software tools and business applications
- emails and conversations
- AI chats and human-AI memory, through governed knowledge linkage
- documents and saved knowledge
- messaging systems
- product usage and operational signals
- historical records and business data

This preserves context and relationships across work so users and AI operate on connected knowledge rather than isolated fragments.

### The Adaptive Spine Formula

`Active truth model = baseline schema + tenant growth + policy gates`

Where:

- baseline schema = department x industry model
- tenant growth = connector-discovered entity types, observed fields, enabled expansions, and routed schema growth over time
- policy gates = tenant config, governance rules, allowed entity and domain constraints, and tenant policies

### What the Adaptive Spine Determines

It determines:

- which entity types are active
- which fields and relationships matter
- which metrics and goals are valid
- which modules should be surfaced
- which cognitive paths activate
- which actions are meaningful
- what counts as canonical truth for that tenant and context

Examples:

- Sales in SaaS does not use the same truth model as Supply Chain in Manufacturing
- Customer Success prioritizes different entities than Finance
- industry extensions change schema objects and compliance requirements
- department context changes relevant records, KPIs, and actions

The Spine framework is industry-agnostic and department-agnostic, while the active truth model is tenant-specific and shaped by actual connected systems, policies, and growth.

### Core Adaptive Spine Constraint

The Spine decides canonical truth according to tenant configuration, department, and industry. Every other layer operates against that truth model.

### Cross-Layer Grounding

Every layer is grounded in the Spine:

- Experience renders Spine-grounded work and cognition
- Workspace Runtime projects Spine-grounded views
- External Connectivity maps incoming data into the adaptive Spine model
- Data Plane normalizes according to the active Spine schema and allowed entity types
- Cognitive Services reason over adaptive Spine truth
- actions and approvals validate against Spine-grounded state
- knowledge linkage is governed relative to Spine truth, while Flow C remains separate where required

### Adaptive Spine Routing Implementation

- routed write engine: `services/spine-v2` within the consolidated `services/pipeline` host
- operational host: `services/pipeline`
- compatibility read surfaces for `/api/v1/pipeline/spine/*`, `/api/v1/cognitive/spine/entities`, and `/v1/spine/entities` are served from `services/pipeline`
- tenant controls: `tenant_spine_config`, allowed entity types, and policy gates
- routed writes resolve entity type to the correct schema and table; compatibility reads reuse the same entity-type resolution before falling back to the compatibility store where needed

The Spine grows with tenant use. As more signals, conversations, documents, and decisions move through the system, the relationship graph, context depth, and value of the intelligence layer increase over time.

Every step is driven by the Adaptive Spine through tenant schema and depth policy. If it is not in the Spine, it is not wired. Value is delivered only when the full chain remains Spine-based.

The Spine adapts to the tenant, but truth still comes only from the Spine.

---

## 4. Connector, Domain, Accelerator, and Webhook Binding

### Provider Connector Catalog

IntegrateWise exposes a canonical catalog of 50 provider connectors for discovery, activation, filtering, OAuth/API sync, and schema growth.

### Domain Master Connectors

Those providers are grouped through 11 domain master connectors:

- CRM
- Communication
- Support
- Finance
- Marketing
- Analytics
- Productivity
- Engineering
- Compliance
- Commerce
- AI

Domain masters provide a business-domain integration layer over provider connectors.

Domain master connectors are logical business-domain grouping layers rather than separate provider runtimes.

### Accelerator Modules

IntegrateWise currently carries 5 accelerator modules:

- Subscription Metrics
- Finance Accelerator
- Support and Marketing Accelerator
- Engineering Accelerator
- HR Accelerator

Accelerators operate on Spine-shaped truth and emit derived signals, metrics, or downstream intelligence inputs. They do not write canonical truth directly.

### Webhook and Ingress Surface

The codebase contains a 30+ webhook and system ingress definition surface across connector tooling, specialized ingress handlers, billing webhooks, and scheduled or system paths. The current gateway-routed runtime exposes a narrower verified subset through `webhook-ingress` plus billing webhooks.

### Binding Model

- Provider connectors are selected during activation and provide OAuth, sync, webhook, and API integration paths.
- Domain masters group provider connectors by business function and present a domain-level integration model.
- Webhook and scheduled ingress feed the connector runtime and specialized ingress handlers, with the current gateway-routed path covering a narrower verified subset plus billing webhooks.
- Accelerators are triggered from the data plane after truth is written or refreshed and emit derived metrics and signals for cognitive services.
- Connector-linked truth becomes canonical only after it passes through the data plane and routed Spine writes.

---

## 5. Experience Architecture

The Experience layer has two user-facing layers.

### L1 - WorkShell

The pure working surface.

This is where daily work happens:

- Home
- Accounts
- Contacts
- Pipeline
- Docs
- Tasks
- Meetings
- Calendar
- Risks
- Expansion
- Analytics
- Workflows
- domain modules

L1 is:

- stable
- operational
- role and domain scoped
- the base workspace surface

L1 is where the user works.

### L2 - Cognitive Drawer

The bottom-up cognitive layer rising from the workspace.

This exposes:

- Spine UI
- Context UI
- Knowledge UI
- Entity 360
- Think
- Act
- Govern
- HITL
- Approval
- Twin
- Agents
- Evidence
- Signals
- Audit
- workflow setup and action setup

L2 is:

- contextual
- dynamic
- intelligence-driven
- evidence-backed
- approval and action oriented

L2 is where the system thinks with the user.

### Naming Distinction

- Workspace L2 = the user-facing cognitive drawer in the Experience layer
- Cognitive Services = backend intelligence and knowledge services

Workspace L2 presents the outputs of backend Cognitive Services. They are related, but they are not the same layer.

L1 is the operational workspace shell. L2 is the cognitive drawer that augments L1 with truth, context, knowledge, reasoning, approvals, and action controls.

---

## 6. Canonical Layered Architecture

### 1. Experience

Where: `apps/web`, `apps/dev-portal`

Contains:

- L1 WorkShell
- L2 Cognitive Drawer

Responsibilities:

- onboarding
- workspace navigation
- AI chat
- approvals
- knowledge views
- domain modules
- cognitive drawer presentation

### 2. Gateway / Edge

Where: `services/gateway`

The trust boundary.

Responsibilities:

- JWT verification
- tenant, user, and role resolution
- trusted header injection
- routing
- rate limiting
- public ingress for API, webhook, and MCP traffic

Untrusted external requests become trusted internal requests here.

### 3. Workspace Runtime

Where: `services/workflow`

The orchestration layer between UI and backend execution.

Responsibilities:

- workspace APIs
- realtime updates
- HITL flows
- approval queues
- workspace projections
- stream and session orchestration

### 4. External Connectivity

Where: `services/connector`, `services/webhook-ingress`, `services/mcp-connector`, `packages/connectors`

The integration boundary.

Note: `services/connector` is the consolidated runtime for loader + MCP connector + store behaviors. `services/mcp-connector` remains the source MCP module. The shared connector package holds the 50-provider catalog, 11 domain masters, and the connector-level accelerator catalog.

Responsibilities:

- 50-provider connector catalog and discovery
- 11 domain master connectors
- verified gateway-routed webhook ingress plus the broader webhook and system definition surface in connector tooling
- OAuth connections
- API-based sync
- webhooks
- MCP tools
- file ingest
- connector write-back into external systems

### 5. Data Plane

Where: Cloudflare Queues -> `services/pipeline`

The normalization and event backbone.

Responsibilities:

- receive pipeline messages and accelerator trigger messages
- run the canonical 8-stage normalization pipeline
- validate and dedupe
- map into canonical form
- persist through routed Spine writes
- trigger accelerator jobs
- emit downstream intelligence and knowledge events

Canonical stage names:

- analyze
- classify
- filter
- refine
- extract
- validate
- sanity
- sectorize

No canonical truth bypasses the Data Plane.

### 6. Spine / Storage

Where: `services/pipeline` (consolidated normalizer + spine-v2 runtime + compatibility Spine read host) over Supabase Postgres + pgvector, plus KV, D1, and R2

The truth and platform state layer.

Responsibilities:

- canonical truth in the adaptive Spine
- routed schema and table resolution by entity type
- consolidated Spine compatibility reads for workspace, workflow, and cognitive consumers
- vector retrieval
- operational state
- idempotency and mappings
- cache and edge state
- raw files and artifacts

### 7. Cognitive Services

Where: `services/intelligence`, `services/knowledge`

The intelligence core.

Responsibilities:

- Think
- Knowledge retrieval
- Govern
- Act
- Twin
- Signals
- Agents
- evidence-backed recommendation logic
- HITL task creation
- approved action consumption
- curated memory boundaries
- consume accelerator-derived signals and derived metrics

### 8. AI Providers

Downstream inference dependencies only.

Examples:

- OpenAI
- OpenRouter
- Workers AI

Responsibilities:

- reasoning
- summarization
- embeddings
- classification

AI providers are inference dependencies only and never act as system-of-record or trust source.

---

## 7. The Two Core Foundations

### The Spine

The Spine is the canonical SSOT and the universal intelligence layer of IntegrateWise.

It acts as intelligent plumbing across the business environment, connecting CRM systems, finance systems, messaging, documents, product signals, AI conversations, historical records, and operational data into one living system of truth and context.

Structured operational truth is stored in the Spine. Conversations, chats, and human-AI memory remain in governed knowledge paths until explicitly approved or canonically linked.

It stores:

- normalized entities
- business state
- actions
- signals
- audit context
- connector-linked truth

It also preserves the relationships that allow AI to understand context across work, reason across systems, and support decisions without losing governance.

It is the trusted operational layer.

### The Knowledge Workspace

The Knowledge Workspace is where approved context compounds over time.

It contains:

- triage space
- approved Library and compounding space
- searchable approved memory
- grounded context for users and AI

It is separate from canonical truth.

---

## 8. The Three Product Flows

### Flow A - Structured Tool Data

Path: Connector / Webhook Ingress / Sync -> Queue -> Pipeline (normalizer + spine-v2) -> Spine

This flow creates canonical truth.

Post-write accelerator triggers may emit derived signals, but canonical truth is already established by the Spine write path.

### Flow B - Documents and Unstructured Context

Path: Ingest -> extraction -> linking -> Spine + Knowledge

This flow enriches truth and retrieval context.

Flow B truth condition: extracted or unstructured content becomes Spine truth only when it is entity-linked or canonically linked through the approved truth model. Otherwise it remains contextual and knowledge material and does not become operational truth.

### Flow C - AI Chats, AI Conversations, and Human-AI Memory

Path: Source -> MCP and runtime capture -> Triage -> User Approval -> Compounding Library

This flow covers AI chats, AI conversations, and human-AI memory. D1 is used for capture where it is bound, while IQ Hub, triage, and compounding operate on Supabase-backed storage. It does not directly write operational truth to the Spine. It creates approved memory, not canonical business truth.

---

## 9. Hard Architectural Boundaries

| Boundary             | Where                                                                                  | Constraint                                                                               |
| -------------------- | -------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------- |
| Trust boundary       | Gateway                                                                                | All auth, tenant enforcement, and trusted request shaping happen here.                   |
| Integration boundary | Connector + Webhook Ingress + MCP                                                      | All external systems enter through controlled integration paths.                         |
| Truth boundary       | Pipeline + routed Spine writes + Supabase                                              | Canonical truth is created only here.                                                    |
| Approval boundary    | Workflow + Govern + approval token + HITL                                              | No sensitive action executes without policy and approval.                                |
| Knowledge boundary   | MCP and runtime capture + Supabase-backed triage + Supabase-backed compounding Library | Knowledge is separate from canonical truth and compounds only through explicit approval. |

---

## 10. Flow C Constraints - AI Chats, AI Conversations, and Human-AI Memory

- Flow C begins through MCP and runtime session capture. D1 is used where it is bound, while IQ Hub, triage, and compounding are Supabase-backed.
- Triage consumes Flow C capture and writes triage space.
- Only Memory Consolidator writes compounding space.
- No auto-promotion.
- Only approved items enter compounding.
- Entity 360 and Twin knowledge reads are gated by tenant policy when Knowledge UI linkage is enabled.
- Current Twin reads use broader Knowledge search and session surfaces when enabled, not only approved compounding memory.
- Current MCP and external AI tool reads use knowledge artifact and knowledge search surfaces, not only approved compounding memory.
- Flow C artifacts never directly become Spine truth.

---

## 11. Core Runtime Loop

`Experience -> Gateway -> Workspace Runtime / External Connectivity -> Data Plane -> Spine -> Cognitive Services -> Approval / HITL -> Connector Execution -> External System -> Webhook / Sync Return -> Data Plane -> Spine`

This is how IntegrateWise converts fragmented tool activity into trusted context and governed action.

---

## 12. Webhook -> HITL -> Act Loop

`Webhook (signed) -> Gateway -> Webhook Ingress -> Verified Webhook -> PipelineMessage -> Queue -> Pipeline -> Spine Upsert + Audit -> Intelligence Events -> Intelligence -> Decision -> HITL Task -> Workflow / BFF -> User Approval in Experience -> Approved Action Enqueued -> Intelligence / Act -> Connector Mutation -> External SaaS -> Webhook / Confirmation -> Re-enqueue -> Pipeline -> Spine -> Workspace Refresh`

---

## 13. Architecture Hardening and Current State

Completed:

- Gateway resolves `tenant_id` and role from SSOT profiles, not mutable user metadata.
- OAuth callbacks write installation-id -> tenant KV mappings for webhook resolution.
- Gateway binds `CONNECTOR_STATUS` KV for internal tenants service usage.
- Specialized webhook ingress handlers enforce stricter signature checks for the providers they own.
- Slack tenant resolution uses signed `team_id` -> tenant KV mapping.
- GitHub webhook tenant resolution now prefers signed `installation.id` -> tenant KV mapping, with query fallback restricted to non-production paths.
- Salesforce webhook tenant resolution now prefers signed organization-id -> tenant KV mapping, with query fallback restricted to non-production paths.
- Webhook-ingress records provider delivery IDs to suppress duplicate ingress replays.
- Gateway now routes the broader verified webhook surface explicitly between `WEBHOOK_INGRESS` and `CONNECTOR`.
- Flow C tenant policy can restrict Think and MCP reads to approved compounding memory only.
- The consolidated pipeline is the unified host for normalizer + `spine-v2`.
- The consolidated pipeline now serves `/api/v1/pipeline/spine/*`, `/api/v1/cognitive/spine/entities`, and `/v1/spine/entities` for workspace, cognitive, and workflow consumers.
- Webhook-ingress has clean TypeScript config and passing typecheck.
- Gateway, connector, pipeline, normalizer, and spine-v2 tests and typechecks are green.
- Webhook-ingress typecheck is green.

Open hardening items:

- None in this architecture layer after the current wiring pass.

---

## 14. Final Summary

IntegrateWise is a workspace-first, approval-first Cognitive OS built on an adaptive Spine. The Spine defines canonical truth per tenant, department, and industry; the consolidated pipeline hosts routed Spine writes plus compatibility read surfaces; the workspace exposes that truth through L1 WorkShell and L2 Cognitive Drawer; the integration and data plane normalize external signals into the Spine; and Cognitive Services reason over trusted truth plus curated knowledge to drive governed action.

Users enter through landing and onboarding, authenticate, connect systems, get routed into the correct schema and workspace path, and land in a hydrated workspace populated with creamy-layer data. The connector and integration system combines a 50-provider catalog, 11 domain master connectors, 5 accelerator modules, and a broader 30+ webhook and system definition estate, while the current gateway-routed runtime exposes a narrower verified ingress subset plus billing webhooks.

Flow C, covering AI chats, AI conversations, and human-AI memory, remains knowledge-first and separate from Spine truth. Current runtime reads span broader knowledge and artifact surfaces, while only approved items are promoted into compounding memory and operational state changes still re-enter through the normal pipeline.
