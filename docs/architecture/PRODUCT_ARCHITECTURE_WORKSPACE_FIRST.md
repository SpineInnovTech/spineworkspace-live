# Product Architecture - IntegrateWise (Workspace First)

**IntegrateWise is an Intelligent Workspace where data from your CRM, messaging and communication tools, email, billing, inventory, finance, and ticketing/support systems flows through an Intelligent Spine. This gives you a single place to see the real context and shared truth behind all of your systems.**

Instead of AI chats disappearing across different tools, IntegrateWise brings them into one governed space, with strict control over what AI (and users) can read and write. You get a 360° view of your company or work, while AI understands your context, tools, and objectives—but always waits for your approval before acting.

Every action taken by AI is backed by clear evidence, so you can see exactly what was done, why it was done, and how it connects back to your underlying systems.

---

## Product Architecture - IntegrateWise

IntegrateWise is the knowledge workspace empowered by AI and the Spine.

IntegrateWise is a **workspace-first, approval-first Cognitive OS**. Users start in a workspace immediately—even before connecting tools. The workspace guides discovery, connector setup, and progressive hydration. Important business data becomes trusted truth in the Spine, approved knowledge compounds in a separate Knowledge Workspace, and AI helps users decide and act through governance, HITL, and controlled execution.

IntegrateWise addresses fragmented tools, scattered knowledge, context-poor AI, and ungoverned execution through three architecture constraints:

1. **The Workspace as the center of gravity** — users land here, work here, connect tools from here
2. **The Spine as the unified intelligence layer** and single source of truth
3. **Context-aware AI** that reasons across relationships, signals, and work state
4. **Approval-driven execution** in which actions wait for human approval

---

## 1. Product Architecture in Two Phases

### Phase 1 - Workspace-First Activation

```
Landing → Auth → Workspace Shell → [Empty State with Onboarding Guidance] 
   → Connector Choice FROM Workspace → Real Connection → Backend Auth Calls 
   → Intelligent Router → Schema Updates → D1 / KV Setup 
   → Initial "Creamy" Hydration → Pipeline / Spine / Knowledge Writes 
   → Workspace Updates with User Data (in place)
```

**Key Principle:** The user lands in a workspace shell immediately. There is no "pre-workspace" onboarding sequence. Onboarding happens *inside* the workspace through empty states, guided flows, and progressive disclosure.

### Phase 2 - Steady-State Operating Model

```
Workspace Experience → Gateway → Workspace Runtime / External Connectivity 
   → Data Plane → Spine / Storage → Cognitive Services 
   → Approval / HITL → Connector Execution → External System 
   → Webhook / Sync Return → Data Plane → Spine → Workspace Updates
```

This is the ongoing operating loop. The workspace remains the center of gravity—everything serves the user's work surface.

---

## 2. Workspace-First Activation and Hydration

### Landing

The user enters IntegrateWise and lands **directly in a workspace shell**—even if it's empty. No separate onboarding funnel. No "setup before you see value." The workspace is the product.

### Auth

Identity, tenant, and role are established. Post-auth, the user returns to their workspace.

### Workspace Bootstrap / Schema Fix

Initial workspace config, adaptive Spine config, and module defaults are created. The workspace renders with:
- **For new users:** Empty states with guided connector prompts
- **For returning users:** Last known workspace state

### Connector Choice FROM the Workspace

The user discovers and selects connectors **from within the workspace**:
- Empty state CTAs: "Connect your CRM"
- Module placeholders with connection prompts
- Command palette connector discovery
- Sidebar connector management

IntegrateWise exposes a 50-provider connector catalog, grouped through 11 domain master connectors. Activation starts from the workspace context—users connect tools when they need them for their work.

### Real Connection

OAuth or source-level authorization begins. Connection UI is workspace-embedded (side panels, modals, contextual prompts), not a separate flow.

### Backend Auth Calls

The system performs:
- Token exchange
- Scope validation
- Installation/account/workspace discovery
- Installation-to-tenant binding
- Webhook and sync preparation

Connection status is reflected **in the workspace UI** immediately.

### Connection Success / Failure

Successful connectors show data in the workspace. Failed ones show reconnect prompts in context.

### Intelligent Router

The routing layer checks:
- Connector class
- Department
- User goal and interest
- Workspace type
- Industry

It decides:
- What modules to enable (in the workspace)
- What schema to activate
- What hydration path to run
- What cognitive views to prioritize
- **How to progressively reveal workspace features**

### Schema Updates

Tenant schema, module visibility, mappings, and routing are updated. Workspace UI adapts to show new entity types and modules.

### D1 / KV Operational Setup

Initialize:
- Idempotency state
- Connector mappings
- Cache and bootstrap state
- Cursors
- Short-term runtime records

### Initial Hydration Policy

IntegrateWise uses three sync depths:

| Depth | Purpose | User Experience |
|-------|---------|-----------------|
| **Creamy** | First useful data for immediate workspace value | "I see my data" |
| **Needed** | Next meaningful completeness for workflows | "I can do my work" |
| **Delta** | Ongoing incremental updates | "Staying current" |

### Initial "Creamy" Hydration

A fast, high-value initial sync runs so the workspace shows real user data immediately.

Examples:
- Key accounts
- Contacts
- Deals and renewals
- Risks
- Recent activities
- Top docs and knowledge items

**The workspace updates in place.** No page reload, no "go here to see your data." The data appears where the user already is.

### Pipeline / Knowledge Processing

Initial data flows through the right path:
- **Flow A** → canonical truth
- **Flow B** → linked knowledge and context
- **Flow C** → AI chats, AI conversations, and human-AI memory capture, triage, and compounding path

### Workspace Shown with Data

The user is **already in** their workspace. Data appears progressively:
1. Empty state with connection guidance
2. Skeleton loaders during connection
3. First data arrival (creamy layer)
4. Progressive completeness (needed layer)
5. Ongoing updates (delta layer)

After initial integration, the workspace contains real creamy-layer data. The user never left their workspace during this entire flow.

---

## 3. The Workspace-First Experience Model

### L0 - Workspace Shell (The Entry Point)

**This is where every user starts.**

The workspace shell is the container that renders:
- Navigation and layout
- Empty states with guided actions
- Connection prompts and onboarding flows (embedded)
- Module placeholders
- Progress indicators for hydration

**Principle:** The workspace shell exists before data. It guides users to value, rather than blocking them until value exists.

### L1 - WorkShell (The Working Surface)

The pure working surface where daily work happens:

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
- Domain modules

L1 is:
- Stable
- Operational
- Role and domain scoped
- **The default view when opening IntegrateWise**

**L1 is where the user works.**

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
- Workflow setup and action setup

L2 is:
- Contextual
- Dynamic
- Intelligence-driven
- Evidence-backed
- Approval and action oriented

**L2 is where the system thinks with the user.**

### Naming Distinction

- **Workspace L2** = the user-facing cognitive drawer in the Experience layer
- **Cognitive Services** = backend intelligence and knowledge services

Workspace L2 presents the outputs of backend Cognitive Services. They are related, but they are not the same layer.

L0 (Workspace Shell) is the entry point. L1 (WorkShell) is the operational workspace. L2 (Cognitive Drawer) augments L1 with truth, context, knowledge, reasoning, approvals, and action controls.

---

## 4. The Adaptive Spine Model

The Spine is the canonical SSOT of IntegrateWise, and it is also adaptive.

The Spine functions as the unified intelligence layer connecting tools, data, conversations, and decisions through one governed system. Structured operational truth lands in the Spine, while AI conversations and human-AI memory remain in governed knowledge paths unless they are explicitly linked through the approved truth model.

It is not a static one-size-fits-all model. Its active truth model is shaped by:
- Tenant
- Department
- Industry
- Workspace mode
- Connected systems
- Tenant growth over time

### What the Spine Connects

The Spine organizes relationships across:
- Software tools and business applications
- Emails and conversations
- AI chats and human-AI memory, through governed knowledge linkage
- Documents and saved knowledge
- Messaging systems
- Product usage and operational signals
- Historical records and business data

This preserves context and relationships across work so users and AI operate on connected knowledge rather than isolated fragments.

### The Adaptive Spine Formula

```
Active truth model = baseline schema + tenant growth + policy gates
```

Where:
- **Baseline schema** = department × industry model
- **Tenant growth** = connector-discovered entity types, observed fields, enabled expansions, and routed schema growth over time
- **Policy gates** = tenant config, governance rules, allowed entity and domain constraints, and tenant policies

### What the Adaptive Spine Determines

It determines:
- Which entity types are active
- Which fields and relationships matter
- Which metrics and goals are valid
- Which modules should be surfaced (in the workspace)
- Which cognitive paths activate
- Which actions are meaningful
- What counts as canonical truth for that tenant and context

Examples:
- Sales in SaaS does not use the same truth model as Supply Chain in Manufacturing
- Customer Success prioritizes different entities than Finance
- Industry extensions change schema objects and compliance requirements
- Department context changes relevant records, KPIs, and actions

The Spine framework is industry-agnostic and department-agnostic, while the active truth model is tenant-specific and shaped by actual connected systems, policies, and growth.

### Core Adaptive Spine Constraint

The Spine decides canonical truth according to tenant configuration, department, and industry. Every other layer operates against that truth model. **The workspace renders Spine-grounded truth.**

### Cross-Layer Grounding

Every layer is grounded in the Spine:
- Experience renders Spine-grounded work and cognition
- Workspace Runtime projects Spine-grounded views
- External Connectivity maps incoming data into the adaptive Spine model
- Data Plane normalizes according to the active Spine schema and allowed entity types
- Cognitive Services reason over adaptive Spine truth
- Actions and approvals validate against Spine-grounded state
- Knowledge linkage is governed relative to Spine truth, while Flow C remains separate where required

### Adaptive Spine Routing Implementation

- **Routed write engine:** services/spine-v2 within the consolidated services/pipeline host
- **Operational host:** services/pipeline
- **Compatibility read surfaces** for /api/v1/pipeline/spine/*, /api/v1/cognitive/spine/entities, and /v1/spine/entities are served from services/pipeline
- **Tenant controls:** tenant_spine_config, allowed entity types, and policy gates
- Routed writes resolve entity type to the correct schema and table; compatibility reads reuse the same entity-type resolution before falling back to the compatibility store where needed

The Spine grows with tenant use. As more signals, conversations, documents, and decisions move through the system, the relationship graph, context depth, and value of the intelligence layer increase over time.

Every step is driven by the Adaptive Spine through tenant schema and depth policy. If it is not in the Spine, it is not wired. Value is delivered only when the full chain remains Spine-based.

The Spine adapts to the tenant, but truth still comes only from the Spine. **The workspace makes that truth visible and actionable.**

---

## 5. Connector, Domain, Accelerator, and Webhook Binding

### Provider Connector Catalog

IntegrateWise exposes a canonical catalog of 50 provider connectors for discovery, activation, filtering, OAuth/API sync, and schema growth.

**Connector discovery happens from the workspace:**
- Empty state prompts
- Module connection CTAs
- Command palette search
- Settings panel management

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

The codebase contains a 30+ webhook and system ingress definition surface across connector tooling, specialized ingress handlers, billing webhooks, and scheduled or system paths. The current gateway-routed runtime exposes a narrower verified subset through webhook-ingress plus billing webhooks.

### Binding Model

- **Provider connectors** are selected from the workspace and provide OAuth, sync, webhook, and API integration paths.
- **Domain masters** group provider connectors by business function and present a domain-level integration model.
- **Webhook and scheduled ingress** feed the connector runtime and specialized ingress handlers, with the current gateway-routed path covering a narrower verified subset plus billing webhooks.
- **Accelerators** are triggered from the data plane after truth is written or refreshed and emit derived metrics and signals for cognitive services.
- **Connector-linked truth** becomes canonical only after it passes through the data plane and routed Spine writes. **It then appears in the workspace.**

---

## 6. Canonical Layered Architecture

### 1. Experience (apps/web, apps/dev-portal)

**The workspace is the product.**

Contains:
- L0 Workspace Shell (entry point)
- L1 WorkShell (working surface)
- L2 Cognitive Drawer (intelligence augmentation)

Responsibilities:
- **Workspace-first entry** — users land in workspace immediately
- Embedded onboarding and connector discovery
- Workspace navigation
- AI chat
- Approvals
- Knowledge views
- Domain modules
- Cognitive drawer presentation

### 2. Gateway / Edge (services/gateway)

The trust boundary.

Responsibilities:
- JWT verification
- Tenant, user, and role resolution
- Trusted header injection
- Routing
- Rate limiting
- Public ingress for API, webhook, and MCP traffic

Untrusted external requests become trusted internal requests here.

### 3. Workspace Runtime (services/workflow)

The orchestration layer between UI and backend execution.

Responsibilities:
- Workspace APIs (shaping data for the workspace)
- Realtime updates (pushing to the workspace)
- HITL flows (rendered in the workspace)
- Approval queues (shown in the workspace)
- Workspace projections
- Stream and session orchestration

### 4. External Connectivity (services/connector, services/webhook-ingress, services/mcp-connector, packages/connectors)

The integration boundary.

Responsibilities:
- 50-provider connector catalog and discovery (from workspace)
- 11 domain master connectors
- Verified gateway-routed webhook ingress plus broader webhook surface in connector tooling
- OAuth connections (triggered from workspace)
- API-based sync
- Webhooks
- MCP tools
- File ingest
- Connector write-back into external systems

### 5. Data Plane (Cloudflare Queues → services/pipeline)

The normalization and event backbone.

Responsibilities:
- Receive pipeline messages and accelerator trigger messages
- Run the canonical 8-stage normalization pipeline
- Validate and dedupe
- Map into canonical form
- Persist through routed Spine writes
- Trigger accelerator jobs
- Emit downstream intelligence and knowledge events

Canonical stage names:
- analyze
- classify
- filter
- refine
- extract
- validate
- sanity
- sectorize

**No canonical truth bypasses the Data Plane.**

### 6. Spine / Storage (services/pipeline over Supabase Postgres + pgvector, plus KV, D1, and R2)

The truth and platform state layer.

Responsibilities:
- Canonical truth in the adaptive Spine
- Routed schema and table resolution by entity type
- Consolidated Spine compatibility reads for workspace, workflow, and cognitive consumers
- Vector retrieval
- Operational state
- Idempotency and mappings
- Cache and edge state
- Raw files and artifacts

### 7. Cognitive Services (services/intelligence, services/knowledge)

The intelligence core.

Responsibilities:
- Think
- Knowledge retrieval
- Govern
- Act
- Twin
- Signals
- Agents
- Evidence-backed recommendation logic
- HITL task creation (shown in workspace)
- Approved action consumption
- Curated memory boundaries
- Consume accelerator-derived signals and derived metrics

### 8. AI Providers

Downstream inference dependencies only.

Examples:
- OpenAI
- OpenRouter
- Workers AI

Responsibilities:
- Reasoning
- Summarization
- Embeddings
- Classification

AI providers are inference dependencies only and never act as system-of-record or trust source.

---

## 7. The Two Core Foundations

### The Spine

The Spine is the canonical SSOT and the universal intelligence layer of IntegrateWise.

It acts as intelligent plumbing across the business environment, connecting CRM systems, finance systems, messaging, documents, product signals, AI conversations, historical records, and operational data into one living system of truth and context.

Structured operational truth is stored in the Spine. Conversations, chats, and human-AI memory remain in governed knowledge paths until explicitly approved or canonically linked.

It stores:
- Normalized entities
- Business state
- Actions
- Signals
- Audit context
- Connector-linked truth

It also preserves the relationships that allow AI to understand context across work, reason across systems, and support decisions without losing governance.

It is the trusted operational layer. **The workspace makes it accessible.**

### The Knowledge Workspace

The Knowledge Workspace is where approved context compounds over time.

It contains:
- Triage space
- Approved Library and compounding space
- Searchable approved memory
- Grounded context for users and AI

It is separate from canonical truth.

---

## 8. The Three Product Flows (Serving the Workspace)

All three flows serve the workspace experience:

### Flow A - Structured Tool Data

**Path:** Connector / Webhook Ingress / Sync → Queue → Pipeline (normalizer + spine-v2) → Spine → **Workspace Update**

This flow creates canonical truth that appears in the workspace.

Post-write accelerator triggers may emit derived signals, but canonical truth is already established by the Spine write path. **The workspace shows this truth.**

### Flow B - Documents and Unstructured Context

**Path:** Ingest → extraction → linking → Spine + Knowledge → **Workspace Knowledge Panel**

This flow enriches truth and retrieval context.

Flow B truth condition: extracted or unstructured content becomes Spine truth only when it is entity-linked or canonically linked through the approved truth model. Otherwise it remains contextual and knowledge material and does not become operational truth. **Either way, it surfaces in the workspace.**

### Flow C - AI Chats, AI Conversations, and Human-AI Memory

**Path:** Source → MCP and runtime capture → Triage → User Approval → Compounding Library → **Workspace Knowledge UI**

This flow covers AI chats, AI conversations, and human-AI memory. D1 is used for capture where it is bound, while IQ Hub, triage, and compounding operate on Supabase-backed storage. It does not directly write operational truth to the Spine. It creates approved memory, not canonical business truth. **It is accessible through the workspace's Knowledge UI.**

---

## 9. Hard Architectural Boundaries

| Boundary | Where | Constraint |
|----------|-------|------------|
| **Entry boundary** | Workspace Shell | Every user lands in the workspace first. No pre-workspace onboarding. |
| Trust boundary | Gateway | All auth, tenant enforcement, and trusted request shaping happen here. |
| Integration boundary | Connector + Webhook Ingress + MCP | All external systems enter through controlled integration paths. |
| Truth boundary | Pipeline + routed Spine writes + Supabase | Canonical truth is created only here. |
| Approval boundary | Workflow + Govern + approval token + HITL | No sensitive action executes without policy and approval. |
| Knowledge boundary | MCP and runtime capture + Supabase-backed triage + Supabase-backed compounding Library | Knowledge is separate from canonical truth and compounds only through explicit approval. |

---

## 10. Flow C Constraints - AI Chats, AI Conversations, and Human-AI Memory

Flow C begins through MCP and runtime session capture. D1 is used where it is bound, while IQ Hub, triage, and compounding are Supabase-backed.

- Triage consumes Flow C capture and writes triage space.
- Only Memory Consolidator writes compounding space.
- No auto-promotion.
- Only approved items enter compounding.
- Entity 360 and Twin knowledge reads are gated by tenant policy when Knowledge UI linkage is enabled.
- Current Twin reads use broader Knowledge search and session surfaces when enabled, not only approved compounding memory.
- Current MCP and external AI tool reads use knowledge artifact and knowledge search surfaces, not only approved compounding memory.
- Flow C artifacts never directly become Spine truth.

---

## 11. Core Runtime Loop (Workspace-Centered)

```
Workspace Experience 
   ↓
Gateway 
   ↓
Workspace Runtime / External Connectivity 
   ↓
Data Plane 
   ↓
Spine 
   ↓
Cognitive Services 
   ↓
Approval / HITL (shown in Workspace)
   ↓
Connector Execution 
   ↓
External System 
   ↓
Webhook / Sync Return 
   ↓
Data Plane 
   ↓
Spine 
   ↓
Workspace Update (in place)
```

This is how IntegrateWise converts fragmented tool activity into trusted context and governed action—all within the workspace experience.

---

## 12. Webhook → HITL → Act Loop

```
Webhook (signed) 
   → Gateway 
   → Webhook Ingress 
   → Verified Webhook 
   → PipelineMessage 
   → Queue 
   → Pipeline 
   → Spine Upsert + Audit 
   → Intelligence Events 
   → Intelligence 
   → Decision 
   → HITL Task 
   → Workflow / BFF 
   → User Approval in Workspace 
   → Approved Action Enqueued 
   → Intelligence / Act 
   → Connector Mutation 
   → External SaaS 
   → Webhook / Confirmation 
   → Re-enqueue 
   → Pipeline 
   → Spine 
   → Workspace Refresh (in place)
```

---

## 13. Final Summary (Workspace First)

IntegrateWise is a **workspace-first, approval-first Cognitive OS** built on an adaptive Spine.

**Key Principles:**

1. **The workspace is the entry point.** Users land in a workspace shell immediately—empty or hydrated.

2. **Onboarding happens in the workspace.** Connector discovery, connection flows, and hydration guidance are embedded in the workspace experience, not a separate funnel.

3. **The Spine defines canonical truth** per tenant, department, and industry; the consolidated pipeline hosts routed Spine writes plus compatibility read surfaces.

4. **The workspace exposes Spine truth** through L0 Workspace Shell, L1 WorkShell, and L2 Cognitive Drawer.

5. **The integration and data plane** normalize external signals into the Spine.

6. **Cognitive Services** reason over trusted truth plus curated knowledge to drive governed action.

7. **Users never leave their workspace** during activation. Connection, hydration, and data arrival all happen in place.

Users enter through the workspace, authenticate, connect systems from within the workspace, get routed into the correct schema and workspace path, and see data appear progressively. The connector and integration system combines a 50-provider catalog, 11 domain master connectors, 5 accelerator modules, and a broader 30+ webhook and system definition estate, while the current gateway-routed runtime exposes a narrower verified ingress subset plus billing webhooks.

Flow C, covering AI chats, AI conversations, and human-AI memory, remains knowledge-first and separate from Spine truth. Current runtime reads span broader knowledge and artifact surfaces, while only approved items are promoted into compounding memory and operational state changes still re-enter through the normal pipeline.

**The workspace is where work happens. Everything serves that experience.**
