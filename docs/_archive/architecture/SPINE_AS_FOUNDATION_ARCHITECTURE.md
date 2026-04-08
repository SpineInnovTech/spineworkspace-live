# IntegrateWise OS — Spine as Foundation Architecture

## "The Spine is the Single Source of Truth"

> **The Spine is the Adaptive Spine** — an **adaptive schema**. **Whatever happens in the workspace** — connectors, onboarding, data schema, every screen, every module, every domain, every use case — must be **based on the adaptive schema only**. **Only then** is value delivered for that particular domain or that particular use case. No component defines its own schema or exists independently of the Adaptive Spine. See [ARCHITECTURE.md](ARCHITECTURE.md) §0.

**Related docs:** [PRODUCT_BLUEPRINT.md](PRODUCT_BLUEPRINT.md) (vision, phases, outcomes) | [PRODUCT_ARCHITECTURE.md](PRODUCT_ARCHITECTURE.md) (one-pager) | [FEATURE_LIST.md](FEATURE_LIST.md) | [INTEGRATIONS_SUPPORT.md](INTEGRATIONS_SUPPORT.md) | [SCHEMA_DISCOVERY.md](SCHEMA_DISCOVERY.md) (Traits + Resource Types, 1:Many) | [HARDENING_AND_WIRING.md](HARDENING_AND_WIRING.md) (§ Phases).

---

## What is the Adaptive Spine? (in short)

The **Spine / SSOT** is the canonical, tenant-partitioned data layer that connects the full tech stack into **one living nervous system**: CRM, financial systems like Tally, messaging like WhatsApp, emails, bots, product usage, historical data, documents, and AI chat context. It is the **Single Source of Truth** for IntegrateWise — the foundation that **powers** the intelligence layer, not the intelligence itself.

The Spine is adaptive by design. It fits different users (student, working professional, business owner), remains industry-agnostic and department-agnostic, and grows stronger with usage through schema-bound learning. Over time, this creates compounding intelligence grounded in **Truth + Context + Intelligence**.

It wires:

| Connected to                 | Examples                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| ---------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Business systems**         | CRM (HubSpot, Salesforce), ERP/accounting (Tally, Stripe, QuickBooks), WhatsApp, IoT/machines (shop floor), emails, bots, product usage, historical data                                                                                                                                                                                                                                                                                 |
| **Departments × Industries** | **12 Departments** (Sales, Marketing, RevOps, Customer Success, Support, Engineering, Product, Finance, Legal, HR, Supply Chain, Service Ops) × **11 Industries** (SaaS/Tech, Professional Services, Healthcare, Education, Manufacturing, Automotive, Retail/Commerce, Financial Services, Logistics, Media, Public Sector). Industry = schema extension (entities + compliance). Department = functional layer (metrics + connectors). |
| **Connectors (Flow A)**      | Structured sync from CRM, billing, support, productivity tools — Loader → Normalizer → Spine                                                                                                                                                                                                                                                                                                                                             |
| **Unstructured (Flow B)**    | Docs, mail, PDF, images, chats — entity-linked to Spine; Knowledge                                                                                                                                                                                                                                                                                                                                                                       |
| **AI (Flow C)**              | AI connectors (ChatGPT, Claude, Gemini); read-only Library + Knowledge UI → AI insights; BYOK. Flow C does not directly create Spine truth rows; approved actions can update truth through the Act + pipeline path.                                                                                                                                                                                                                      |
| **Intelligence (L2)**        | Entity 360 (read-only), THINK, GOVERN, HITL, ACT, ADJUST — all on Spine only                                                                                                                                                                                                                                                                                                                                                             |
| **Workspace & UI**           | Dashboards, department modules, goals & metrics, cross-domain links, Evidence Drawer                                                                                                                                                                                                                                                                                                                                                     |
| **Pipeline & sync**          | 8-stage Loader, Normalizer, creamy (60s) / needed (~1 day) / delta sync, webhooks                                                                                                                                                                                                                                                                                                                                                        |

**One Spine.** All features — connectors, intelligence, workspace, goals, context, AI insights — connect through it. Value is delivered only when the **whole chain** (ingestion, context, intelligence, UI) runs on the Spine.

---

## Strategic rationale: Spine as the core moat

Prioritizing the **Spine as the core moat** is a strong strategic decision. It aligns with the architecture, product philosophy, and long-term defensibility. The strength of that decision depends on **how precisely the Spine is defined and implemented**.

**Why the Spine is a strong product foundation** — Most categories compete on dashboards, automation, isolated AI, workflow tools (features, not durable foundations). A **data and intelligence layer** underneath tools is harder to replicate and creates structural advantages: **cross-tool knowledge** (Spine connects CRM, messaging, documents, analytics, product telemetry into one coherent knowledge structure); **context-aware AI** (operational truth, contextual signals, historical activity organized in the Spine make AI on top more reliable); **accumulating intelligence** (signals, decisions, outcomes, knowledge over time → historical understanding → switching cost and defensibility).

**What must be true for the Spine to become a real moat** — (1) **System of context** — not just data storage but relationships, signals, events, evidence, goals, decisions (operational memory); (2) **Powers the intelligence layer** — Spine feeds signals, insights, recommendations, agent reasoning so AI depends on the Spine’s context model; (3) **Improves over time** — learns from usage, decisions, workflows, corrections so each org’s instance becomes unique.

**Risks to avoid** — **Pitfall 1:** Treating the Spine as just a database (warehouse, vector store, data lake). It must represent **structured truth + relationships + signals + evidence**. **Pitfall 2:** Ingesting everything without structure. Value comes from **normalization**, **entity modeling**, **signal extraction**, **context linking** — that is where intelligence emerges.

**Strategic positioning** — IntegrateWise becomes **the intelligence layer across SaaS tools**, not another SaaS tool — closer to Snowflake (data layer), Palantir (operational intelligence), Segment (data infrastructure), adapted for **AI-era knowledge work**.

**Principle to protect:** **Truth + Context + Intelligence** — The Spine holds truth; context explains the situation; AI generates intelligence. That separation keeps the system trustworthy.

_Full narrative and detail:_ [INTEGRATEWISE_PORTFOLIO.md](../INTEGRATEWISE_PORTFOLIO.md) §6 (Spine as the Core Moat — Strategic Rationale).

---

## Core Principle

```
┌─────────────────────────────────────────────────────────────────────────────┐
│              THE SPINE IS THE FOUNDATION (ADAPTIVE SPINE = ADAPTIVE SCHEMA) │
│                                                                             │
│   Whatever happens in the workspace — all based on Adaptive Spine only   │
│   Only then is value delivered for that domain or that use case           │
│                                                                             │
│   Spine Schema Based Connector → Spine Schema Based Loader →                │
│   Spine Schema Based Normalizer (8 stages) → SPINE → Intelligence Layer    │
│                                                    ↓                        │
│                                              Spine UI                       │
│                                                    ↑                        │
│                                          Docs / Mails / Chats               │
│                                          Goals & Metrics                    │
│                                          Context & Relationships            │
└─────────────────────────────────────────────────────────────────────────────┘
```

**If the Spine is rich → Intelligence is rich → Workspace loads with value in 60s**  
**If the Spine is shallow → Intelligence is shallow → Empty dashboards**  
**If it’s not in the Adaptive Spine, it’s not in the system.**

**Truth boundary rule:** **Flows A and B directly update the Spine. Flow C is knowledge-first and governed.** AI outputs do not directly become truth rows; approved actions can update truth through Act → connector write-back → pipeline → Spine. Entity 360 aggregates truth-backed data by default and can include curated Knowledge UI context when tenant linkage is enabled.

**Spine connects with each and every thing:** Context (storing and linking of context), AI Chats, AI, all intelligence layers (THINK, GOVERN, ACT, ADJUST), backend services, Loader, 8-stage pipeline, Normalizer, connectors — and the repeat loop (LOAD → NORMALIZE → STORE → THINK → REVIEW & APPROVE → ACT → REPEAT). No component operates without the Spine. **DT360** (Entity 360 + Think + all intelligent services) is wired with the Spine only — nothing anchors separately; see [DT360 and intelligent services: single anchor (Spine)](#dt360-and-intelligent-services-single-anchor-spine).

---

## Spine flow: everything flows through it

The Spine is the foundation — **everything flows through it**:

```
Connectors → Loader (8 stages) → Normalizer → SPINE → Intelligence Layer → Workspace UI
                                                   ↑
                                         Docs / Mails / Chats
                                         Goals & Metrics
                                         Context & Relationships
```

The Spine is the single source of truth. **If the Spine has rich, domain-specific fields**, then:

1. **Intelligence Layer** can generate smart insights (not generic ones)
2. **Workspace** loads with value in 60s (real data, not empty dashboards)
3. **Goals & Metrics** have actual data to measure against
4. **Cross-domain connections** work (e.g. a deal links to a contract links to an invoice)
5. **AI/Cognitive layer** has context to reason over

**If the Spine is shallow, intelligence is shallow.** That is the point of the MuleSoft CSM example — it has 15 tables with 200+ fields because CSM intelligence needs that depth (account health, stakeholder outcomes, risk registers, platform health, etc.).

**Every domain needs the same depth:**

- **Finance** needs invoice line items, aging buckets, rev rec schedules — not just "amount"
- **Engineering** needs sprint velocity, incident RCA, deploy frequency — not just "status"
- **HR** needs comp bands, engagement scores, attrition risk — not just "employee name"

Migrations **033 (CSM), 045 (RevOps/SalesOps), 046 (Marketing/Support), and 047 (Finance/Legal/HR/Engineering/Personal/BizOps)** deliver ~120 tables across all 12 domains. The Loader's `CANONICAL_FIELDS` and the Normalizer's `EntityType` are expanded to match. The chain is: **Onboarding picks domain → Connectors pull raw data → Loader normalizes fields → Spine stores with full depth → Intelligence reads and reasons → Workspace renders value.**

**Enterprise connector spec:** For the full inventory of connectors by department and industry, connector profiles (API type, data objects, auth, sync, spine mapping), top-30 MVP list, onboarding questions and default selections, and connector × department × industry matrix, see [ENTERPRISE_CONNECTOR_SPEC.md](ENTERPRISE_CONNECTOR_SPEC.md). **Departments × Industries model (review, migration, 7-step onboarding):** [DEPARTMENTS_INDUSTRIES_SPINE_MODEL.md](DEPARTMENTS_INDUSTRIES_SPINE_MODEL.md). Key architecture clarifications: (1) **Departments and industries are separate axes** — departments = horizontal functions; industries = vertical schemas (schema extensions). (2) **Data flow order** is Loader → Normalizer → Spine (normalization before merge into spine). (3) **Context connectors** (Slack, Email, Calendar) and **AI connectors** are pipeline inputs; context feeds the spine, AI is inference-only and does not write to spine. (4) **Spine layering:** L1 = core entities; L2 = department views; L3 = industry schemas. (5) **Onboarding** should branch explicitly for **Personal vs Business** (multi-workspace for Business).

---

## 12 Departments × 11 Industries

The Spine uses a **two-axis model** — not a flat list of "domains":

### 12 Departments (functional axes)

Departments are **horizontal functions** within any organization. Each department has its own entity types, metrics, connectors, and intelligence features layered onto the Spine.

| #   | Department           | Description                                     |
| --- | -------------------- | ----------------------------------------------- |
| 1   | **Sales**            | Pipeline, deals, forecasting, territories       |
| 2   | **Marketing**        | Campaigns, attribution, MQLs, content           |
| 3   | **RevOps**           | Revenue operations, quota, forecasting accuracy |
| 4   | **Customer Success** | Health scores, renewals, adoption, outcomes     |
| 5   | **Support**          | Tickets, SLA, CSAT, knowledge base              |
| 6   | **Engineering**      | Sprints, incidents, deploys, DORA metrics       |
| 7   | **Product**          | Features, roadmap, usage analytics              |
| 8   | **Finance**          | Invoices, AR/AP, rev rec, cash flow, DSO        |
| 9   | **Legal**            | Contracts, clauses, obligations, compliance     |
| 10  | **HR**               | HRIS, comp bands, engagement, attrition risk    |
| 11  | **Supply Chain**     | Orders, inventory, suppliers, fulfilment        |
| 12  | **Service Ops**      | Field service, work orders, asset management    |

### 11 Industries (vertical schema extensions)

Industries define **vertical context** — they extend the Spine with industry-specific entities, fields, compliance requirements, and regulatory schemas. An industry is **not** a separate department; it is a schema layer applied on top of departments.

| #   | Industry                  | Schema Extensions (examples)                    |
| --- | ------------------------- | ----------------------------------------------- |
| 1   | **SaaS / Technology**     | Product usage, MRR/ARR, churn, feature adoption |
| 2   | **Professional Services** | Utilisation, billable hours, project margin     |
| 3   | **Healthcare**            | Patient, Claim, Provider, HIPAA compliance      |
| 4   | **Education**             | Student, Enrolment, Course, LMS outcomes        |
| 5   | **Manufacturing**         | BOM, production orders, quality, shop floor     |
| 6   | **Automotive**            | Vehicle, VIN, service history, warranty, parts  |
| 7   | **Retail / Commerce**     | SKU, inventory, POS, customer lifetime value    |
| 8   | **Financial Services**    | Portfolio, KYC, risk scoring, regulatory        |
| 9   | **Logistics**             | Shipment, route, carrier, customs, tracking     |
| 10  | **Media**                 | Content, audience, rights, distribution         |
| 11  | **Public Sector**         | Citizen, case, compliance, grant, audit         |

### Composition: Resource Types + Traits (1:Many)

The Spine schema is composed using a **Resource Types (Industry) + Traits (Department)** pattern. **Schema discovery** in IntegrateWise uses **only** these two concepts in a **1:Many** relationship: one Resource Type (e.g. Industry base) has many Traits (e.g. Department behaviours). See [SCHEMA_DISCOVERY.md](SCHEMA_DISCOVERY.md) for the full model and codebase audit.

- **Industry** = **Resource Type** — defines the **base schema**: core entities, industry-specific fields, compliance requirements.
- **Department** = **Trait** — layers **functional behaviour**: metrics, connectors, intelligence features, workspace modules.
- **1:Many:** One Industry (resource type) is combined with many Departments (traits); one entity has many trait values (e.g. `entity_traits` in SQL).

Example: A **Healthcare** company with a **Sales** department gets:

- Industry base: Patient, Provider, Claim, HIPAA fields
- Department layer: Pipeline, deals, forecasting, territory metrics
- Composed result: Sales entities enriched with healthcare context (e.g. deals linked to providers, contracts with HIPAA clauses)

Depth Matrix and Spine schema per tenant define what is unlocked per department; industry schema extensions are available from onboarding day 1 when the tenant selects their industry.

### Phases (execution order)

Execution priorities and how they align to wiring are in [HARDENING_AND_WIRING.md](HARDENING_AND_WIRING.md) § Phases and [PRODUCT_BLUEPRINT.md](PRODUCT_BLUEPRINT.md) §4. In short: (1) Upgrade fallback domains with real modules; (2) Flagship Work experience (RevOps or CS end-to-end); (3) Real flows (CRM/ERP path + doc ingest + signals → Work); (4) Governance UI; (5) Onboarding drives Work. Design status per department/industry: [DESIGN_SOURCES_INTEGRATION.md](DESIGN_SOURCES_INTEGRATION.md).

---

## Wiring

**Wiring** is how every part of the system connects to the Spine and to each other. All wiring is **Spine-derived**: no component defines its own schema or talks to the system without going through the Spine.

### End-to-end wiring (Spine at center)

| Connects to Spine                                   | How it’s wired                                                                                                                                                                                           |
| --------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Connectors**                                      | Which entities/fields to sync come from Spine schema + Depth Matrix; sync path → Loader → 8 stages → Normalizer → **Spine**.                                                                             |
| **Loader (8 stages)**                               | `iw_canonical_fields` maps connector paths → Spine column names; domain + entity_type → Spine table. Writes only to Spine.                                                                               |
| **Normalizer**                                      | EntityType + domain match Spine; sectorize writes only to Spine tables.                                                                                                                                  |
| **Context (storing and linking)**                   | Docs, emails, chats stored and linked via Spine (`context_extractions`, files, entity_type/entity_id). Entity resolution from Spine.                                                                     |
| **AI Chats (Flow C)**                               | MCP capture → ai_sessions/ai_session_memories → session/daily/weekly summaries (delta) → **Knowledge UI** only. **Never** Spine, Context, or Entity 360. Read-only Library + Knowledge UI → AI insights. |
| **AI**                                              | Reasons over Entity 360 (Spine + Knowledge + Signals); proposals and evidence Spine-shaped.                                                                                                              |
| **Intelligence layer (THINK, GOVERN, ACT, ADJUST)** | Read/write only Spine tables/views; Entity 360 is the single input to THINK; GOVERN/ACT/ADJUST use Spine + proposal.                                                                                     |
| **Backend services**                                | Gateway, pipeline, cognitive-brain, knowledge, stream-gateway, govern, act, think: Spine-shaped data only.                                                                                               |
| **Loop (repeat)**                                   | LOAD → NORMALIZE → STORE (Spine) → THINK → REVIEW & APPROVE (GOVERN) → ACT → ADJUST → repeat. Every step wired through Spine.                                                                            |

### Layer wiring

| From → To      | Wiring                                                                                                                                     |
| -------------- | ------------------------------------------------------------------------------------------------------------------------------------------ |
| **L0 → L3**    | Onboarding calls `workspace.initialize` → BFF upserts `tenant_spine_config`; tenant’s Spine config drives what L1/L2 see.                  |
| **L1 → L2**    | Workspace sends `x-view-context`, tenant-config; L2 reads Entity 360 (Spine + Knowledge + Signals) and writes only Spine-shaped proposals. |
| **L2 ↔ Spine** | All intelligence read/write only Spine tables/views; no parallel intelligence schema.                                                      |

### DT360 and intelligent services: single anchor (Spine)

**In DT360 we have Think and multiple other intelligent services. Everything must be wired with the Spine; nothing must anchor separately.**

| Term              | Meaning                                                                                                                                                                                                                                                                                                         |
| ----------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **DT360**         | The intelligence surface: Entity 360 (the aggregated view) + **Think** + all other intelligent services that consume or produce insights, signals, proposals, or actions.                                                                                                                                       |
| **Single anchor** | The **Spine** is the only data anchor. Entity 360 is built from Spine + Knowledge + Signals (all Spine-linked). Think and every other intelligent service must **read from** and **write to** Spine (or Spine-shaped data) only. No service may maintain its own schema or store as a separate source of truth. |

**Rule:** Think, Govern, Act, Adjust, signals, twin, insights, agents, context-to-truth, and any future intelligence capability must **not** anchor to a separate database or schema. They must:

- **Read from:** Entity 360 (Spine + Spine-linked Knowledge + Signals) or directly from Spine tables/views.
- **Write to:** Spine tables/views or Spine-shaped outputs (e.g. `action_proposals`, evidence_refs) that are persisted in the Spine/audit layer.
- **Edge caches (e.g. D1):** If an intelligent service uses an edge cache (signals, metrics, events), that cache must be **populated only from Spine-derived flows** (e.g. Normalizer → SIGNAL_QUEUE → Think; or Think writing back to Spine/Supabase). The cache is a projection of Spine, not an independent anchor.

**If any intelligent service anchors separately** — e.g. its own tables or APIs that are not sourced from or written back to the Spine — it is out of scope for real value: the loop must be Spine-based end-to-end.

### Where wiring is documented in this doc

| Topic                                                               | Section in this document                                                                                                                                                                                                                                                                                                                                                                                                                 |
| ------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Spine-only derivation (Loader, Normalizer, L2, UI, Context, AI)** | [Spine-Only Wiring (Single Source of Truth)](#spine-only-wiring-single-source-of-truth) — table + derivation chain                                                                                                                                                                                                                                                                                                                       |
| **Data flow: Supabase vs Cloudflare, BFF endpoints**                | [Data Flow & Wiring: Supabase vs Cloudflare](#data-flow--wiring-supabase-vs-cloudflare) — where data lives; [BFF Spine-only wiring](#bff-spine-only-wiring-current-code-servicesworkflowsrcindexts) — tenant-config, dashboard, projection, readiness, initialize                                                                                                                                                                        |
| **Entity 360 → THINK → GOVERN → HITL → ACT → ADJUST → repeat**      | [Where Things Connect: Entity 360 → Think → Govern → HITL → …](#where-things-connect-entity-360--think--govern--hitl--signals--evidence--adjust--repeat) — loop and evidence wiring                                                                                                                                                                                                                                                      |
| **Happy paths (frontend + backend + Spine)**                        | [FULL_REPO_WIRING_HAPPY_PATHS.md](FULL_REPO_WIRING_HAPPY_PATHS.md)                                                                                                                                                                                                                                                                                                                                                                       |
| **Wiring verification (code vs doc)**                               | [WIRING_CHECK_SUMMARY.md](WIRING_CHECK_SUMMARY.md) — Gateway, BFF, frontend, Loader, Normalizer checked against this doc                                                                                                                                                                                                                                                                                                                 |
| **Hardening and wiring (single ref)**                               | [HARDENING_AND_WIRING.md](HARDENING_AND_WIRING.md) — consolidated status: Adaptive Spine end-to-end (12 steps), cognitive loop wiring, Gateway/frontend, BFF Spine-only, Loader/Normalizer hardening; pending items and key file refs.                                                                                                                                                                                                   |
| **Landing → every step (one diagram)**                              | [SPINE_END_TO_END_FLOW_DIAGRAM.md](SPINE_END_TO_END_FLOW_DIAGRAM.md) — single flow from landing through L0/L1/L2/L3, connectors, pipeline, Spine, cognitive loop, Flow B/C, analytics, stream; all features, Spine-based. **Canonical visual:** [Spine-Based End-to-End Flow — Integrated & Adaptive](SPINE_END_TO_END_FLOW_DIAGRAM.md#canonical-flow-diagram-spine-based-end-to-end--integrated--adaptive) (diagram image in that doc). |

**Rule:** If it’s not in the Spine, it’s not wired. Every connection above is either **from** the Spine schema (Loader, Normalizer, Connectors) or **to** the Spine (Context, AI, L2, backend, loop).

#### Complete end-to-end wiring

End-to-end flow: **frontend → Gateway → downstream Workers → Spine (Supabase) / Knowledge / Queues**; all responses and writes are **Spine-shaped** or Spine-linked. No component talks to the system without going through the Spine or the Gateway.

**1. Request path (frontend → backend)**

| Step  | Component                        | What happens                                                                                                                                                                                                                                                                                                                                            |
| ----- | -------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **1** | **Frontend** (`apps/web`)        | `api-client.ts`: `apiFetch(path)` with `Authorization: Bearer <JWT>`, `x-tenant-id`, `x-view-context`. `VITE_API_BASE_URL` = Gateway URL. Calls: `getTenantConfig`, `getDashboard`, `getReadiness`, `getProjection`, `initializeWorkspace`, `getApprovalQueue`, `hitlAction`, `getEvidence`, pipeline/connector/intelligence/knowledge paths as needed. |
| **2** | **Gateway** (`services/gateway`) | JWT + RBAC; `routeRequest()` matches path prefix to binding; forwards to CONNECTOR \| PIPELINE \| INTELLIGENCE \| KNOWLEDGE \| BFF.                                                                                                                                                                                                                     |
| **3** | **Downstream Worker**            | BFF (workspace, HITL, evidence), CONNECTOR (sync, OAuth), PIPELINE (loader, normalizer, spine), INTELLIGENCE (think, govern, act, signals), KNOWLEDGE (documents, embeddings). Each reads/writes **Spine or Spine-shaped data only**.                                                                                                                   |
| **4** | **Spine / stores**               | Supabase: Spine tables, `tenant_spine_config`, actions, audit_log, context_extractions, files, ai_sessions. Cloudflare: D1 (analytics), KV (session/rate), R2 (blobs), Queues (PIPELINE_QUEUE, SIGNAL_QUEUE).                                                                                                                                           |

**2. Gateway route table (path prefix → Worker)**

| Path prefix                                                                                                                                         | Binding          | Role                                                                                 |
| --------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------- | ------------------------------------------------------------------------------------ |
| `/api/v1/billing`                                                                                                                                   | INTERNAL_BILLING | Billing API (entitlements, usage, invoices, subscriptions); Stripe/Razorpay webhooks |
| `/api/v1/tenants`                                                                                                                                   | INTERNAL_TENANTS | Tenant context, resolve, limits, CRUD, workspaces, users, invitations, SSO, usage    |
| `/oauth`                                                                                                                                            | INTERNAL_TENANTS | OAuth flows (path rewritten to tenants app)                                          |
| `/admin`                                                                                                                                            | INTERNAL_ADMIN   | Admin dashboard and operations                                                       |
| `/api/v1/workspace`                                                                                                                                 | BFF              | tenant-config, dashboard, projection, readiness, initialize                          |
| `/api/v1/cognitive/hitl`, `/api/v1/cognitive/evidence`, `/api/v1/cognitive/audit`                                                                   | BFF              | HITL queue, evidence, audit                                                          |
| `/api/v1/connector`, `/api/v1/connectors`                                                                                                           | CONNECTOR        | Sync, OAuth; connector list/authorize/callback/status → tenants (internal)           |
| `/api/v1/pipeline`, `/api/v1/cognitive/spine`                                                                                                       | PIPELINE         | Loader, normalizer, spine read/write                                                 |
| `/api/v1/agents`, `/api/v1/intelligence`, `/api/v1/cognitive/*` (think, govern, act, signals, brainstorm, twin, insights, context-to-truth, agents) | INTELLIGENCE     | Think, Govern, Act, signals, agents                                                  |
| `/api/v1/knowledge`, `/api/v1/cognitive/memories`                                                                                                   | KNOWLEDGE        | Documents, embeddings, memories                                                      |
| `/api/v1/analytics`                                                                                                                                 | BFF              | Analytics (D1)                                                                       |
| `/webhooks/billing`                                                                                                                                 | INTERNAL_BILLING | Billing webhooks (Stripe, Razorpay)                                                  |
| `/webhooks`                                                                                                                                         | WEBHOOK_INGRESS  | HubSpot, Salesforce, GitHub, etc. (signature-verified)                               |
| `/stream`, `/ws`, `/sse`                                                                                                                            | BFF              | Real-time / stream gateway                                                           |

**3. Ingest path (connectors → Spine)**

| Step | Component                               | What happens                                                                                                                                                                                |
| ---- | --------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1    | **Connector / Sync**                    | Sync triggered (creamy / needed / delta); CONNECTOR fetches from provider; entities pushed to **PIPELINE_QUEUE** (or Loader receives webhook → queue).                                      |
| 2    | **Loader** (CONNECTOR or loader Worker) | 8-stage pipeline: Analyze → Classify → Filter → Refine → Extract → Validate → Sanity Scan → Sectorize. Uses `iw_canonical_fields` (Spine column names); domain + entity_type → Spine table. |
| 3    | **Normalizer** (in PIPELINE)            | EntityType + domain match Spine; sectorize writes **only** to Spine tables (Supabase). Signals → SIGNAL_QUEUE.                                                                              |
| 4    | **Spine (Supabase)**                    | Domain tables updated; `tenant_id` + entity_type + entity_id. Entity 360 and L2 read from here.                                                                                             |

**4. Cognitive loop (Entity 360 → THINK → GOVERN → HITL → ACT → repeat)**

| Step | Component                 | What happens                                                                                                                                             |
| ---- | ------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1    | **Entity 360**            | Built from Spine + Knowledge + Signals (+ AI sessions/memories linked by entity). BFF `buildAccount360View`; Think `fuseSources`. Single input to THINK. |
| 2    | **THINK** (INTELLIGENCE)  | Consumes Entity 360; produces `action_proposals` (Spine-shaped). Evidence refs persisted.                                                                |
| 3    | **GOVERN** (INTELLIGENCE) | Hard gate; policy check; no execution without approval.                                                                                                  |
| 4    | **HITL** (BFF)            | Pending items in workflow (actions table + DO). Frontend: `getApprovalQueue`, `hitlAction(decision)`. User Approve/Deny.                                 |
| 5    | **ACT** (INTELLIGENCE)    | On approval: executes; writes back to Spine/Knowledge. Pipeline re-ingest if needed.                                                                     |
| 6    | **ADJUST**                | Learns from denials; feedback into extraction/scoring.                                                                                                   |
| 7    | **Repeat**                | Spine/Knowledge updated → Entity 360 picks up new data → loop continues.                                                                                 |

**5. Connectors: Flow A, Flow B, Flow C (Flow B and Flow C are connectors, not separate flows)**

| Family     | What                                                                                        | Link to truth?                                                                                                            | Path                                                                                                                                                                                                                                                                                                                                      |
| ---------- | ------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Flow A** | Structured connectors (CRM, billing, support, etc.)                                         | **Yes.**                                                                                                                  | Connector → Loader → Normalizer → **Spine**.                                                                                                                                                                                                                                                                                              |
| **Flow B** | **Connectors** for unstructured content: **Doc**, **Mail**, **PDF**, **Images**, **Chats**. | **Yes.** Docs, legal files, mails, PDFs stay **intact and connected** to Spine.                                           | Ingest → entity linking → **Spine** (`context_extractions`, files, entity_type/entity_id). Knowledge linked to Spine.                                                                                                                                                                                                                     |
| **Flow C** | **AI connectors** or **custom connectors** for AI. AI chats **via AI agents only**.         | **No.** **AI chats and conversations never link to truth or context.** Chat content is never written to Spine or context. | Flow C connects to **AI**, **No-Hallucination Library**, **Knowledge UI** (read-only backup/context about truth). From that, **AI insights** flow. Purpose: persistence of chats, context-aware AI, proactive **twin-based** behaviour. **BYOK (Bring Your Own Key)** for AI tools: tenant/user can supply own API keys for AI providers. |

**Entity 360** is built from **Spine + Knowledge + Signals** only (Flow A + Flow B). Flow C does **not** feed Entity 360 or truth; AI has read-only access to Library and Knowledge UI for insights; **AI chat content never enters truth or context**.

**6. Key code locations**

| Concern                   | Location                                                                                                                                    |
| ------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------- |
| **Gateway routes**        | `services/gateway/src/index.ts` — ROUTES, routeRequest                                                                                      |
| **Frontend API**          | `apps/web/src/lib/api-client.ts` — apiFetch, getTenantConfig, getDashboard, getReadiness, initializeWorkspace, hitlAction, getApprovalQueue |
| **BFF (workspace, HITL)** | `services/workflow/src/index.ts` — tenant-config, dashboard, projection, readiness, initialize, hitl queue, evidence                        |
| **Entity 360**            | `services/workflow/src/views.ts` (`buildAccount360View`); Think `fuseSources`; Supabase `007_entity360.sql`                                 |
| **Loader / pipeline**     | Loader 8-stage pipeline; CONNECTOR binding for sync; PIPELINE for normalizer/spine                                                          |
| **Spine schema**          | Supabase migrations (033, 045, 046, 047, 050, 051, …); `tenant_spine_config`                                                                |

This is the **complete end-to-end wiring**: every user and system action flows through the Gateway and the Spine; Connectors, Loader, Normalizer, Context, AI Chats, AI, Intelligence (THINK, GOVERN, ACT, ADJUST), and Workspace UI are all wired to or from the Spine. For per–happy-path wiring (RevOps, CS, etc.), see [FULL_REPO_WIRING_HAPPY_PATHS.md](FULL_REPO_WIRING_HAPPY_PATHS.md).

---

## Spine-Only Execution: The Whole Stack

Same principle as [Core Principle](#core-principle) above: the **entire system** (not only Stage 1) runs on the Spine data structure only — Connector → Loader → Normalizer → Spine → Intelligence → UI.

| Part of the system                                                      | Spine-only rule                                                                                                                                                                                                                               | Why it matters                                                                                        |
| ----------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------- |
| **Connectors**                                                          | **Based on Adaptive Spine only.** Which connectors are available and what they sync (entity types, canonical fields) are derived from the Spine schema and tenant Depth Matrix. No connector writes a field that does not exist in the Spine. | Connectors deliver value only when they feed the one graph.                                           |
| **Onboarding**                                                          | **Based on Adaptive Spine only.** Onboarding creates or selects the tenant's Spine schema (`tenant_spine_config`). Domains, modules, and capabilities are driven by that config. No onboarding without Spine schema.                          | Every tenant gets a consistent, schema-driven experience.                                             |
| **Data schema**                                                         | **Is the Adaptive Spine.** There is no separate data schema. Spine tables, entity types, canonical fields, and per-tenant config _are_ the data schema. All services and UI consume only this.                                                | One schema for the whole system.                                                                      |
| **Stage 1: Spine Schema Based Connector → Loader → Normalizer → Spine** | Ingest writes only to Spine; canonical fields and entity types come from Spine.                                                                                                                                                               | Raw data becomes one coherent graph.                                                                  |
| **Intelligence layer (L2)**                                             | THINK, GOVERN, ACT, ADJUST read and write **only** Spine tables/views. No parallel “intelligence schema.”                                                                                                                                     | **Real intelligence** — insights and proposals are grounded in Spine entities and relationships.      |
| **All backend services**                                                | Gateway, pipeline, cognitive-brain, knowledge, stream-gateway, govern, act, think, etc. operate on **Spine-shaped data** only. Queries and responses align to Spine.                                                                          | **Value is delivered** — services behave consistently and stay aligned with one source of truth.      |
| **Context: docs, emails (Flow B)**                                      | Ingested context is **stored and linked** via Spine (e.g. `context_extractions`, entity links). Structure and entity resolution follow Spine.                                                                                                 | **Context becomes intelligent** — “this email mentions Account X” is a Spine link; L2 sees one graph. |
| **AI chats (Flow C)**                                                   | **AI connectors**; chats via AI agents only. **Chat content never links to truth or context.** Read-only Library + Knowledge UI → AI insights; twin-based. **BYOK** for AI tools.                                                             | Chats persist; AI thinks in context without polluting truth.                                          |
| **AI (reasoning, recommendations)**                                     | AI reasons **over Spine only** (Entity 360 = A+B). Read-only Library + Knowledge for insights. No chat content in truth.                                                                                                                      | **AI is intelligent** — insights traceable to Spine; chat content never in Entity 360 or context.     |
| **Spine UI**                                                            | Renders what Spine (and Depth Matrix) allow for the tenant’s connector set and readiness.                                                                                                                                                     | **Every user’s needs** — per department, per depth level, from one Spine.                             |

**Summary:** The table above is the single place that states the Spine-only rule per part of the system. No separate data schema; value only when the stack runs on the Adaptive Spine.

---

## Cognitive Loop: Spine as Base (Flow A + Flow B direct truth; Flow C knowledge-first)

Flow A and B feed Spine and **Entity 360** directly; **Flow C** stays knowledge-first and does not directly create truth rows (see [Connectors: Flow A, B, C](#5-connectors-flow-a-flow-b-flow-c-flow-b-and-flow-c-are-connectors-not-separate-flows)). The loop runs on Spine + Knowledge; approvals are hard-gated; evidence is recorded.

**Convergence:** Spine UI, Context UI, and Knowledge UI converge at **Entity 360** (read-only). THINK → proposals; GOVERN → gate; HITL → queue; ACT/ADJUST → execute or learn. REPEAT runs on structured inputs (Flow A/B), not agents. See [SPINE_END_TO_END_FLOW_DIAGRAM.md](SPINE_END_TO_END_FLOW_DIAGRAM.md) for the canonical diagram.

```
Flow A (Spine) + Flow B (Knowledge, linked to Spine)  →  ENTITY 360
Flow C (AI connectors): read-only Library + Knowledge UI → AI insights first; direct truth writes are blocked
          │
          ▼
      ENTITY 360 (Spine + Knowledge + Signals — Flow A + Flow B only)
          │
          ▼
        THINK Layer → action_proposals
          │
          ▼
        GOVERN → Hard Gate: no execution without approval
          │
          ▼
       HITL Queue (Supabase DO + actions table)
          │
     ┌────┴─────┐
     │ APPROVE   │ DENY
     ▼          ▼
   ACT Layer   ADJUST Layer
     │          │
     └─────┬────┘
           ▼
         PIPELINE → Spine / Knowledge updated
           │
           ▼
        ENTITY 360 picks up new signals
           │
           ▼
        Evidence recorded → Evidence Drawer
```

| Step                  | What runs on Spine (or Spine + Knowledge)                                                                                                                                                                                   |
| --------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Flow A**            | Structured data from connectors → Loader → Normalizer → **Spine**.                                                                                                                                                          |
| **Flow B**            | **Connectors** (Doc, Mail, PDF, Images, Chats) → ingest → entity linking → **Spine** (context_extractions, files); Knowledge linked to Spine. **Stays intact and connected.**                                               |
| **Flow C**            | **AI connectors**; AI chats **via AI agents only**. **Never link to truth or context.** Flow C connects to AI, No-Hallucination Library, Knowledge UI (read-only); **AI insights** flow; twin-based. **BYOK** for AI tools. |
| **Entity 360**        | Aggregated view from **Spine + Knowledge + Signals** only (Flow A + Flow B). Single place THINK reads from. Flow C does not feed Entity 360.                                                                                |
| **THINK → proposals** | Input: Entity 360 only. Output: `action_proposals` (Spine-shaped).                                                                                                                                                          |
| **GOVERN**            | Hard gate: no execution without approval; policy checks use Spine + proposal.                                                                                                                                               |
| **HITL**              | Pending actions in Supabase + DO; UI shows queue from Spine/actions table.                                                                                                                                                  |
| **ACT / ADJUST**      | ACT executes; ADJUST learns from deny. Both feed back into pipeline.                                                                                                                                                        |
| **Pipeline**          | Writes back to **Spine** and/or **Knowledge**; Entity 360 picks up new signals.                                                                                                                                             |
| **Evidence Drawer**   | Evidence recorded from the loop; queryable, Spine-linked.                                                                                                                                                                   |

**Value rule:** All of the above add **value** only when they act **based on Spine only** — Entity 360 from Spine (+ Knowledge/Signals linked to Spine), THINK/GOVERN/ACT/ADJUST on Spine-shaped data, Pipeline and Evidence Spine-linked. If any step runs on data outside the Spine, it is **mere execution with no real value**; the loop must be Spine-based end-to-end for value delivery.

### Cognitive Loop — Fully Wired

#### Report: Wiring & implementation status

| #   | Area             | Component                                             | Status   | Notes                                                                                                                                                                            |
| --- | ---------------- | ----------------------------------------------------- | -------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | **Flows**        | Flow A (Connectors → Spine)                           | ✅ WIRED | Loader → Normalizer → Spine; tenant_spine_config when Supabase set.                                                                                                              |
| 2   | **Flows**        | Flow B (Doc/Mail/PDF/Images/Chats connectors → Spine) | ✅ WIRED | Connectors → entity linking → Spine; Knowledge linked; POST knowledge/search.                                                                                                    |
| 3   | **Flows**        | Flow C (AI connectors; knowledge-first)               | ✅ WIRED | AI connectors; chats via AI agents; read-only Library + Knowledge UI → AI insights; BYOK; no direct truth writes.                                                                |
| 4   | **Entity 360**   | Spine + Knowledge + Signals (Flow A + Flow B only)    | ✅ FIXED | Single place THINK reads from; Flow C does not feed Entity 360; POST knowledge/search.                                                                                           |
| 5   | **THINK**        | SignalEngine → Situations → Proposals                 | ✅ WIRED | A+B+C fusion; signals → situations → action_proposals → ProposedActions.                                                                                                         |
| 6   | **GOVERN**       | Policy check (canExecute)                             | ✅ WIRED | Hard gate; Act calls govern check before execute; no token = no execution.                                                                                                       |
| 7   | **HITL**         | Approval queue                                        | ✅ FIXED | Writes to both DO and Supabase `actions` table; pending_approval; unified source of truth.                                                                                       |
| 8   | **ACT**          | Connector write-back                                  | ✅ FIXED | Real execution via CONNECTOR service binding; re-ingest to PIPELINE.                                                                                                             |
| 9   | **ADJUST**       | Rejection feedback                                    | ✅ WIRED | decision_memory; notifies Think (rejection feedback).                                                                                                                            |
| 10  | **REPEAT**       | Loop closure                                          | ✅ FIXED | Act → PIPELINE write → re-ingest → Think picks up signals from updated Spine.                                                                                                    |
| 11  | **Evidence**     | Audit → Evidence panel                                | ✅ WIRED | audit_log entity-linked; source attribution; Evidence Drawer.                                                                                                                    |
| 12  | **AI Agents**    | 6 agent types via MCP                                 | ✅ FIXED | CONNECTOR + KNOWLEDGE + PIPELINE bindings; can call tools via connectors.                                                                                                        |
| 13  | **Spine wiring** | BFF tenant-config, dashboard, readiness               | ✅ WIRED | getTenantSpineConfigJson; scope by tenant domains; projection 400 when dept not in config.                                                                                       |
| 14  | **Spine wiring** | Loader / Normalizer tenant filter                     | ✅ WIRED | When Supabase set: allowed domains from tenant_spine_config; restrict entity types.                                                                                              |
| 15  | **Spine wiring** | Entity 360 tenant scoping                             | ✅ WIRED | BFF getDashboard: getAllowedEntityTypesForTenant() filters entities by tenant domains. views buildAccount360View: getTenantAllowedAccount360EntityTypes() when SUPABASE\_\* set. |

**Legend:** ✅ WIRED = implemented and connected; ✅ FIXED = implementation corrected/complete; ⏳ Pending = documented, not yet implemented.

Diagram with implementation status (FIXED/WIRED) for each step:

```
FLOW A (Connectors → Spine)  +  FLOW B (Doc/Mail/PDF/Images/Chats → Spine, linked)
          │                              │
          └──────────────────────────────┘
                                         │
          FLOW C (AI connectors): read-only Library + Knowledge UI → AI insights; chats NEVER in truth
                                         │
                                         ▼
                              ┌─────────────────────┐
                              │     ENTITY 360       │  Flow A + Flow B only (linked to truth)
                              │  Spine + Knowledge   │  FIXED: POST knowledge/search
                              │  + Signals           │  Flow C does not feed Entity 360
                              └──────────┬─────────┘
                                         │
                                         ▼
                              ┌─────────────────────┐
                              │       THINK         │  SignalEngine (Entity 360 = A+B only)
                              │  Signals →         │  Signals → Situations →
                              │  Situations →      │  action_proposals →
                              │  action_proposals  │  ProposedActions
                              └──────────┬─────────┘
                                         │
                                         ▼
                              ┌─────────────────────┐
                              │       GOVERN        │  Policy check (canExecute)
                              │  Hard Gate: no      │  WIRED: Act calls govern
                              │  approval token    │  check before execute
                              │  = no execution    │
                              └──────────┬─────────┘
                                         │
                                         ▼
                              ┌─────────────────────┐
                              │     HITL QUEUE      │  FIXED: Integrate writes
                              │  Supabase `actions` │  to both DO and actions
                              │  + DO (optional)   │  table; unified source of
                              │  pending_approval   │  truth
                              └──────────┬─────────┘
                                         │
                            ┌────────────┴────────────┐
                            │ APPROVE        │ DENY   │
                            ▼                ▼        │
                  ┌──────────────────┐  ┌──────────────────┐
                  │       ACT        │  │      ADJUST       │
                  │  FIXED: Real     │  │  Write to         │
                  │  connector       │  │  decision_memory   │
                  │  write-back via  │  │  notify Think     │
                  │  CONNECTOR       │  │  (rejection_      │
                  │  service binding │  │  feedback)       │
                  └────────┬─────────┘  └──────────────────┘
                            │
                            ▼
                  ┌──────────────────┐
                  │      REPEAT       │  FIXED: Act →
                  │  Act → PIPELINE  │  PIPELINE write
                  │  write (re-ingest│  re-ingest result
                  │  result → Think   │  → Think picks up
                  │  picks up signals│  signals from
                  │  from updated     │  updated Spine
                  │  Spine)           │
                  └──────────────────┘

                  ┌──────────────────┐
                  │     EVIDENCE     │  WIRED: audit_log
                  │  Every step logs │  → Evidence panel;
                  │  entity-linked,  │  entity-linked,
                  │  source attribution  source attribution
                  └──────────────────┘

                  ┌──────────────────┐
                  │    AI AGENTS     │  FIXED: CONNECTOR
                  │  6 agent types   │  + KNOWLEDGE + PIPELINE
                  │  via MCP         │  service bindings;
                  │  Can call tools  │  can call tools via
                  │  via connectors  │  connectors
                  └──────────────────┘
```

**Exact status:** See the **Report: Wiring & implementation status** table above (§ Cognitive Loop — Fully Wired) for the single canonical list; no duplicate status table here.

---

## Spine-Only Wiring (Single Source of Truth)

**All system wiring is derived from the Spine.** No component defines its own schema or field set independently.

| Layer                                | Wiring source                                               | Rule                                                                                                                                                                                     |
| ------------------------------------ | ----------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Spine Schema Based Loader**        | Spine tables + columns (migrations 033, 045, 046, 047, 050) | `iw_canonical_fields` maps connector paths → **Spine column names** only. `domain` + `entity_type` resolve to the **Spine table**. No field is written that does not exist in the Spine. |
| **Spine Schema Based Normalizer**    | Spine entity types + domain tables                          | `EntityType` and domain routing must match Spine `entity_type` and domain table names. Sectorize writes only to Spine tables.                                                            |
| **Intelligence (L2)**                | Spine tables + views                                        | Entity 360, THINK, and proposals read **only** from Spine tables and views (e.g. `v_entity_360`, domain tables). No parallel “intelligence schema.”                                      |
| **Spine UI**                         | Spine domains + data presence                               | Which domains/modules to show is driven by **Spine domain tables** and what data exists there. No orphan UI for domains the Spine does not have.                                         |
| **Goals & Metrics**                  | Spine goal tables + `goal_refs`                             | Progress and targets are stored in Spine; metrics are computed from Spine data.                                                                                                          |
| **Backend services**                 | Spine data structure only                                   | Gateway, pipeline, cognitive-brain, knowledge, stream-gateway, govern, act, think: operate on Spine-shaped data only. Value delivered only when services run per Spine.                  |
| **Context (docs, emails, AI chats)** | Spine storage + entity links                                | Stored and linked via Spine (`context_extractions`, entity links). Context is intelligent only when tied to Spine.                                                                       |
| **AI**                               | Spine only                                                  | Reasons over Entity 360, cross-links, goals from Spine. AI is intelligent only when it uses Spine.                                                                                       |

**Derivation chain:**

```
Spine schema (migrations) + spine_schema_registry
         │
         ├──→ iw_canonical_fields: (domain, entity_type, canonical_field) = (Spine table, Spine column)
         │    source_object_map = "where the value comes from" (HubSpot/Salesforce path)
         │
         ├──→ Loader/Normalizer: resolve entity_type + canonical_field → Spine table.column
         │
         ├──→ Context (docs, emails, chats): store and link via Spine; entity resolution from Spine
         │
         ├──→ Intelligence (L2): read/write only Spine tables/views — real intelligence only then
         │
         ├──→ All backend services: operate on Spine-shaped data only — value delivered only then
         │
         ├──→ AI: reason over Spine only — intelligent only then
         │
         └──→ Spine UI: domain list and module content from Spine + Depth Matrix
```

Same rule as [Wiring](#wiring): if it’s not in the Spine, it’s not wired. Loader, Normalizer, Intelligence, and Spine UI align to the same Spine schema — no duplicate field lists or parallel configs.

---

## 12 Departments × 11 Industries — Connector Expansion

Connectors are **expanded based on need for every department** — not limited to what exists in the codebase today. All **12 departments** are in scope; **11 industries** provide vertical schema extensions. The Spine and capability model support the full set.

**Departments** (functional — each gets connectors expanded per need):

| Department           | Key Connectors                                                | Priority |
| -------------------- | ------------------------------------------------------------- | -------- |
| **Sales**            | CRM (HubSpot, Salesforce), pipeline, forecasting, territories | Phase 1  |
| **RevOps**           | Revenue intelligence, forecasting tools, quota management     | Phase 1  |
| **Customer Success** | Health scoring, product usage analytics, NPS, renewals        | Phase 1  |
| **Finance**          | Billing (Stripe, QuickBooks), ERP (NetSuite), rev-rec, AP/AR  | Phase 1  |
| **Marketing**        | Campaigns, attribution, MQL/SQL tracking                      | Phase 2  |
| **Engineering**      | CI/CD (GitHub, GitLab), incidents, sprints (Jira), deploys    | Phase 2  |
| **Support**          | Tickets (Zendesk, ServiceNow), CSAT, SLA, knowledge base      | Phase 2  |
| **Legal**            | Contracts, clauses, obligations                               | Phase 2  |
| **Product**          | Feature flags, roadmap, usage analytics                       | Phase 3  |
| **HR**               | HRIS, comp bands, engagement, attrition risk                  | Phase 3  |
| **Supply Chain**     | Orders, inventory, suppliers, fulfilment                      | Phase 3  |
| **Service Ops**      | Field service, work orders, asset management                  | Phase 3  |

**Industries** (vertical schema extensions — available from onboarding day 1):
SaaS/Tech, Professional Services, Healthcare, Education, Manufacturing, Automotive, Retail/Commerce, Financial Services, Logistics, Media, Public Sector.

For each department we add or extend connectors as needed (CRM, ERP, support, HRIS, vertical tools, etc.); the Spine substrate, Depth Matrix, and industry schema extensions stay the single source of truth for what is possible given current connector coverage.

---

## Two-Layer Spine: Fixed Substrate + Adaptive Depth

The Spine stays **explicit somewhere** — but not hand-authored per department forever. Two layers:

### 1. Fixed Spine substrate (what must stay explicit)

These are defined up-front and stay stable so "whatever we got from connectors" joins into a **coherent graph**, not a pile of JSON blobs.

| Element                                          | Purpose                                                                                                                                                                |
| ------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Core entity types**                            | `account`, `deal`, `contact`, `invoice`, `ticket`, `employee`, `contract`, `project`, etc. Even if a domain is "weak" today, `employee_id` means one thing everywhere. |
| **Base grammar of cross-domain fields**          | `account_id`, `deal_id`, `contract_id`, `employee_id`, `arr_value`, `status`, `created_at`, `updated_at`, etc. Shared keys for joins and Entity 360.                   |
| **Goal / Metric / Outcome / Intervention rules** | `goal_refs[]`, HITL gate, "no metric without goal," dual-context (Personal vs Work). These objects and their invariants are part of the substrate.                     |

The substrate is what lets Loader/Normalizer map connector payloads into a single queryable graph with consistent semantics.

### 2. Adaptive depth on top (where the Spine is intelligent)

On top of the fixed substrate, the Spine **grows and adapts** based on connector strength and tool data strength — without redefining tables per department.

| Mechanism                                         | Description                                                                                                                                                                                                                                                                                                        |
| ------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **Field activation and priority per department**  | Make P1/P2 and ENRICH/SIGNAL first-class. If only Stripe is connected, Finance gets `invoices`, `cash_flow`, basic `revenue`; AR/AP depth is thin. When NetSuite + a rev-rec tool appear, the Loader detects new coverage and **unlocks** rev-rec schedule fields and extra Finance metrics.                       |
| **Schema expansion driven by intelligence needs** | Instead of pre-writing every HR/Legal field for all time, the Intelligence Layer can **request** new canonical fields when it hits limits. The **registry of canonical fields can grow over time**; the core entity set and base grammar stay fixed.                                                               |
| **Industry schema extensions**                    | Industry-specific entities (Patient, Vehicle, Student, etc.) and compliance requirements are layered on top via `tenant_spine_config.industry`. Same department can have different industry extensions.                                                                                                            |
| **Connector-specific profiles of depth**          | Same department can have multiple Spine "shapes" expressed via **activation**, not new tables: e.g. "Customer Success minimal" (CRM + billing only) vs "Customer Success full" (product analytics, support, survey). Workspace can show "CS Health: Level 1 / 2 / 3" depending on which connector sets are online. |

So we do **not** define a totally separate explicit Spine for every department in advance. We do need:

- A **stable core schema** for shared entities and cross-domain relationships.
- A **registry of canonical fields** that can grow over time (activation, priority, intelligence-requested).
- A **capability model**: which fields, metrics, and insights are available given current connector + tool strength.
- An **industry schema layer**: industry-specific entities and compliance that apply across departments.

---

## Capability Model: Spine Depth Matrix

To keep the Spine queryable while feeling intelligent and adaptive, we formalise a **Spine Depth Matrix** per **department** (with industry schema extensions applied on top). Connectors are **expanded based on need for each of the 12 departments**; the matrix is not tied to today’s codebase — it maps:

```
Per department: Connectors (expanded as needed)  →  canonical fields populated  →  metrics & intelligence features unlocked
Per industry:  Schema extensions (entities, fields, compliance) → applied on top of department depth
```

**Matrix structure (apply across all 12 departments):**

| Department           | Connectors expanded for need                             | Canonical fields when populated                                                | Metrics / intelligence unlocked                                       |
| -------------------- | -------------------------------------------------------- | ------------------------------------------------------------------------------ | --------------------------------------------------------------------- |
| **Sales**            | CRM, pipeline, forecasting, territories (add as needed)  | `deal_id`, `account_id`, `stage`, `forecast_category`, `quota`, …              | Pipeline value, forecast accuracy, stage distribution, MEDDPICC depth |
| **RevOps**           | Revenue intelligence, quota, forecasting (add as needed) | `revenue_id`, `quota_attainment`, `forecast_accuracy`, …                       | Revenue health, quota gaps, forecasting trends                        |
| **Customer Success** | CRM, health, product usage, support, NPS (add as needed) | `health_score`, `renewal_risk`, `adoption`, `outcomes_met`, `risk_register`, … | Account health, renewal risk, Entity 360, playbooks                   |
| **Finance**          | Billing, ERP, rev-rec, AP/AR (add as needed)             | `invoice_id`, `amount`, `aging_bucket`, `rev_rec_schedule`, `dso_days`, …      | Revenue, DSO, cash flow, rev rec, aging                               |
| **Marketing**        | Campaigns, attribution, MQL (add as needed)              | `mql_count`, `attribution`, `pipeline_by_channel`, …                           | Pipeline by channel, MQL targets, ROI                                 |
| **Engineering**      | CI/CD, incidents, sprints, deploys (add as needed)       | `sprint_velocity`, `incident_rca`, `deploy_frequency`, `change_size`, …        | DORA, incident risk, release health                                   |
| **Product**          | Feature flags, roadmap, usage analytics (add as needed)  | `feature_id`, `adoption_rate`, `usage_frequency`, …                            | Feature adoption, usage trends, roadmap progress                      |
| **Support**          | Tickets, CSAT, SLA, KB (add as needed)                   | `ticket_id`, `severity`, `sla_met`, `csat_score`, …                            | Ticket volume, SLA %, CSAT, deflection                                |
| **Legal**            | Contracts, clauses, obligations (add as needed)          | `contract_id`, `expiry`, `clauses`, `obligation_status`, …                     | Contract lifecycle, compliance flags                                  |
| **HR**               | HRIS, comp, engagement, attrition (add as needed)        | `comp_band`, `engagement_score`, `attrition_risk`, `perf_rating`, …            | Headcount, flight risk, comp equity                                   |
| **Supply Chain**     | Orders, inventory, suppliers (add as needed)             | `order_id`, `lead_time`, `stock_level`, `supplier_id`, …                       | Fulfilment, stock-out risk, supplier performance                      |
| **Service Ops**      | Field service, work orders, assets (add as needed)       | `work_order_id`, `asset_id`, `completion_rate`, …                              | Service efficiency, asset utilisation                                 |

**Industry schema extensions** (applied on top of department depth):

| Industry               | Extra entities              | Extra fields                               | Compliance            |
| ---------------------- | --------------------------- | ------------------------------------------ | --------------------- |
| **Healthcare**         | Patient, Provider, Claim    | `diagnosis_code`, `treatment_plan`         | HIPAA, HL7            |
| **Automotive**         | Vehicle, Part, Warranty     | `vin`, `service_interval`, `recall_status` | IATF 16949            |
| **Financial Services** | Portfolio, KYC              | `risk_score`, `kyc_status`, `aml_flag`     | SOX, PCI DSS          |
| **Education**          | Student, Course, Enrolment  | `gpa`, `completion_rate`, `financial_aid`  | FERPA                 |
| _(others)_             | _(as defined per industry)_ | _(industry-specific)_                      | _(industry-specific)_ |

**Depth levels (per department)**

- **Level 1:** Minimal connector set for that department → core canonical fields → basic metrics.
- **Level 2:** Expanded connector set → more canonical fields → richer metrics and Entity 360.
- **Level 3:** Full profile for that department → full canonical depth → full intelligence features.

The matrix is the single place that answers: _for each department (within the tenant’s industry), given which connectors we have (or will add), what canonical fields are populated and what can Workspace and Intelligence safely show?_ Industry schema extensions add vertical-specific entities and compliance requirements. Connectors are expanded per department need; wiring still derives from the Spine so the schema stays sane and queryable. **Full matrix:** **[SPINE_DEPTH_MATRIX.md](SPINE_DEPTH_MATRIX.md)** (12 departments, 11 industries, depth levels, entity types).

**Per tenant:** Each tenant has a **Spine schema + Depth Matrix** (created/selected at onboarding; Depth Matrix updates as that tenant connects more tools). Industry is set at onboarding and determines the industry schema extension applied. Every screen, pipeline stage, and service call resolves `(tenant_id, user_id)` → looks up **that tenant’s** Spine schema + Depth Matrix + industry → drives which entities, fields, metrics, and modules apply. No stage invents its own capability set; all behavior is derived from the tenant’s schema + depth + industry.

---

## Where Industry + Department + Spine Schema Are Decided

**At onboarding you:**

1. **Select usage type** (Personal / Work / Business) → sets `user_type`.
2. **Select industry** (e.g. “SaaS/Tech”, “Healthcare”) → triggers industry base hydration; sets `tenant_spine_config.industry`.
3. **Select department(s)** (e.g. “Sales + Customer Success + Finance first”) → triggers department layer hydration; sets `tenant_spine_config.domains`.
4. **Select company size and tools** → sets `company_size`, `connected_connectors`, `depth_matrix_snapshot`.

**From that point on**, every screen, every pipeline stage, and every service call must:

1. **Resolve** the current `tenant_id` (and `user_id`).
2. **Look up** that tenant’s Spine schema + Depth Matrix + industry.
3. **Drive behavior strictly from there:** which entities exist, which canonical fields are active, which industry-specific entities apply, which metrics/goals apply, which modules show up in Workspace.

So:

- **Category/domain choice at onboarding** → picks the **initial** Spine shape for that tenant.
- **Afterwards, all flows are Spine + tenant_id driven:** Connectors, Loader, Intelligence, Workspace, and AI all query _“for this tenant_id, which domains/fields/capabilities are available in the Spine?”_ and behave accordingly.

**Where the “intelligent/adaptive” part comes in:** over time the tenant may connect more tools → Loader sees more coverage → the **Depth Matrix for that tenant** updates → more canonical fields and metrics unlock. But the routing is still:

```
(tenant_id, user_id) → tenant’s Spine schema + depth → all subsequent stages follow that.
```

No stage invents its own schema or capability set; everything is derived from the tenant’s Spine schema and Depth Matrix.

---

## Adaptive Spine End-to-End: Onboarding to Daily Sync

**Rule:** Every action from onboarding through daily sync must be driven by the **Adaptive Spine** (tenant Spine schema + Depth Matrix). If any step ignores tenant config or writes outside Spine, it does **not** deliver real value—the whole chain must be Spine-based for value delivery.

| Step                                              | What runs                                                                                   | Adaptive Spine rule                                                                                                                                                                                        | Status / where                                                                                                                                                                                     |
| ------------------------------------------------- | ------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **1. Onboarding complete**                        | Frontend: `workspace.initialize()` then `workspace.initializeSpine({ domain, connectors })` | Domains and connectors come from user choice; BFF persists **tenant_spine_config** (domains, active_ctx, depth_matrix_snapshot, connected_connectors).                                                     | ✅ `App.tsx` → `workspace.initialize` + `initializeSpine`; BFF `initializeWorkspace`, `initializeAdaptiveSpine`.                                                                                   |
| **2. Tenant config available**                    | BFF: `GET /api/v1/workspace/tenant-config`; Supabase `tenant_spine_config`                  | All downstream stages **resolve tenant_id → this config**; no stage may use a different schema or field set.                                                                                               | ✅ BFF `getTenantSpineConfig` / `getTenantSpineConfigJson`; dashboard, projection, readiness use it.                                                                                               |
| **3. Connector connect / OAuth**                  | Connector service / Loader: OAuth callback, store credentials                               | Store per tenant; sync and pipeline will use same tenant_id so pipeline receives tenant context.                                                                                                           | ✅ Loader uses `x-tenant-id`; credentials stored per tenant_id.                                                                                                                                    |
| **4. Initial sync (creamy) / daily sync (delta)** | Connector-sync or Loader: fetch from provider, push to pipeline                             | **Must** pass tenant_id with every batch; pipeline/Loader resolve tenant_id → resolved adaptive schema and only emit entity types + canonical fields that exist for that tenant's baseline ∪ grown schema. | ✅ Loader resolves `ResolvedAdaptiveSchema` before the 8-stage pipeline and passes domain keys, allowed entity types, and field map into ingestion.                                                |
| **5. Pipeline (8 stages)**                        | Loader: Analyze → Classify → Filter → Refine → Extract → Validate → Sanity → Sectorize      | Use tenant's Spine schema + Depth Matrix to restrict canonical fields and entity types; write only Spine column names.                                                                                     | ✅ S2 prefers upstream `entityTypeHint`; S3 filters by resolved allowed entity types; S5 prunes canonical fields to the tenant field set; S7 routes audit-only when no schema-bound fields remain. |
| **6. Normalizer → Spine**                         | Normalizer: validate, dedupe, write to Spine                                                | Only write to Spine tables/columns that exist for this tenant's domains; entity_type and domain must be in tenant's schema.                                                                                | ✅ Analyze attaches the same resolved schema; filter drops disallowed entity types; extract + accelerator prune non-schema fields; sectorize strips internal schema metadata before Spine write.   |
| **7. Spine storage**                              | spine-v2 / Supabase                                                                         | All writes are tenant-scoped; schema is the single source of truth.                                                                                                                                        | ✅ Spine tables tenant-scoped; schema from migrations.                                                                                                                                             |
| **8. Dashboard / Readiness / Projection**         | BFF                                                                                         | Resolve tenant_id → tenant config; return only data for tenant's domains; response includes tenant_domains.                                                                                                | ✅ `getDashboard`, `getReadiness`, `getProjection` use `getTenantSpineConfigJson` and scope by tenant domains.                                                                                     |
| **9. Entity 360 / Views**                         | BFF views, Normalizer Entity 360 projection                                                 | Build only from Spine + Knowledge + Signals; only entity types/domains in tenant's config.                                                                                                                 | ✅ **Done:** getDashboard filters by getAllowedEntityTypesForTenant(); buildAccount360View scopes by getTenantAllowedAccount360EntityTypes() when SUPABASE\_\* set.                                |
| **10. THINK → proposals**                         | Think: fuseSources → situations → action_proposals                                          | Consume only Spine-shaped data; optional: validate entity_type/domain against tenant config.                                                                                                               | ⏳ THINK uses Spine/context/AI; **not yet:** no explicit tenant config check.                                                                                                                      |
| **11. GOVERN → HITL → Act**                       | BFF (queue), Act (execute), Pipeline (re-ingest)                                            | Proposals and actions are Spine-shaped; Act writes back via pipeline → Spine.                                                                                                                              | ✅ Act reads from Spine (action_proposals); re-ingests to pipeline; GOVERN gate in place.                                                                                                          |
| **12. Context (docs, emails, AI)**                | Flow B/C ingestion                                                                          | Store and link via Spine (entity_type, entity_id); only link to entities that exist for tenant.                                                                                                            | ⏳ **Not yet:** ingestion paths not yet scoped by tenant Spine config.                                                                                                                             |

**Summary:** Onboarding, BFF read/write (dashboard, readiness, projection, tenant-config, initialize), Loader, and Normalizer are now wired to the **resolved adaptive schema** (baseline selector ∪ tenant-grown registry). That means connector sync and webhook ingestion are schema-bound before extraction and before Spine write, and `tenant-config` now exposes both `allowed_entity_types` and `resolved_fields_by_entity` so the workspace can stay on the same schema contract.

---

## Complete Data Flow Architecture

### Stage 0: Onboarding → Spine Seed (Industry + Department + Progressive Hydration)

**Onboarding follows a 7-step flow with progressive spine hydration** — the Spine schema begins populating during onboarding (not deferred until the end).

```
┌───────────────────────────────────────────────────────────────────────────┐
│  STEP 1: USAGE TYPE                                                         │
│  Personal / Work / Business                                                  │
│  → Sets user_type in tenant_spine_config                                     │
└───────────────────────────────────────────────────────────────────────────┘
         │
         ▼
┌───────────────────────────────────────────────────────────────────────────┐
│  STEP 2: INDUSTRY                                                            │
│  SaaS/Tech, Professional Services, Healthcare, Education,                    │
│  Manufacturing, Automotive, Retail/Commerce, Financial Services,              │
│  Logistics, Media, Public Sector                                              │
│  → TRIGGERS: BFF upserts tenant_spine_config.industry                        │
│  → PARALLEL: Spine industry base hydration begins (core + industry entities) │
└───────────────────────────────────────────────────────────────────────────┘
         │
         ▼
┌───────────────────────────────────────────────────────────────────────────┐
│  STEP 3: DEPARTMENT / ROLE                                                    │
│  Sales, Marketing, RevOps, Customer Success, Support, Engineering,            │
│  Product, Finance, Legal, HR, Supply Chain, Service Ops                       │
│  → TRIGGERS: BFF upserts tenant_spine_config.domains (departments)           │
│  → PARALLEL: Department trait layer added to Spine (dept-specific entities)  │
└───────────────────────────────────────────────────────────────────────────┘
         │
         ▼
┌───────────────────────────────────────────────────────────────────────────┐
│  STEP 4: COMPANY SIZE & TOOLS                                                 │
│  Solo / Startup / Small / Medium / Large / Enterprise                         │
│  + Connector selection (smart-suggested based on industry + department):      │
│    Structured: HubSpot, Salesforce, PostgreSQL, Jira, Airtable, MySQL        │
│    Unstructured: Notion, Google Drive, Confluence, Gmail, Slack, SharePoint  │
│    AI: ChatGPT, Claude, Gemini • AI Connectors (MCP): PRO                    │
│  → Sets company_size, connected_connectors, depth_matrix_snapshot            │
└───────────────────────────────────────────────────────────────────────────┘
         │
         ▼
   PROGRESSIVE HYDRATION: BFF upserts tenant_spine_config in real-time
   as user makes selections (industry, department, company_size, tools).
   Spine schema = Core + Industry entities + Department entities.
   Bound to tenant_id. All later stages resolve from this config.
```

**Progressive hydration rule:** The BFF does **not** wait for onboarding to complete before creating the Spine schema. As soon as the user selects their **industry** (step 2), the BFF upserts `tenant_spine_config` and begins hydrating industry-specific core entities. When the user selects their **department** (step 3), the department trait layer is added. This means by the time onboarding completes, the Spine already has a populated schema ready for connector sync.

**Workspace rules:**

- **Personal/Work** users → 2 workspaces
- **Business** users → multiple workspaces
- **Executive/Founder** → multi-workspace access by default

### Stage 1: Spine Schema Based Connector → Loader → Normalizer → Spine UI

**Connector landscape:** The platform supports connectors across four categories — **Structured Data** (HubSpot, Salesforce, PostgreSQL, Jira, Airtable, MySQL, Stripe, etc. — Flow A), **Unstructured Data** (Notion, Google Drive, Confluence, Gmail, Slack, SharePoint — Flow B), **AI Chats & Context** (ChatGPT, Claude, Gemini — Flow C, never Spine/Entity 360), and **AI Connectors MCP** (PRO feature). Plus Gateways, Accelerators, and Webhooks.

**Spine layering:** L1 = Core entities (Account, Contact, Deal, Invoice, Ticket, etc.), L2 = Department views, L3 = Industry schemas (Patient, Vehicle, Student, etc.). All connectors align to the same Spine schema (L1 + L2 + L3) and tenant Depth Matrix. Expandable per 12 departments × 11 industries.

```
┌─────────────────────────────────────────────────────────────────────────────┐
│  SPINE SCHEMA BASED CONNECTOR (catalog connectors + Gateways + MCP + AI + Accelerators + Webhooks) │
└─────────────────────────────────────────────────────────────────────────────┘
       │
       ▼
┌─────────────────────────┐  ┌─────────────────────────┐  ┌──────────────┐
│ SPINE SCHEMA BASED      │──→│ SPINE SCHEMA BASED      │──→│    SPINE     │
│ LOADER (8 stages)       │   │ NORMALIZER              │   │              │
└─────────────────────────┘   └─────────────────────────┘   └──────────────┘
       │                               │                           │
       ▼                               ▼                           ▼
  Spine column names only      Entity Mapping              Domain Tables
  - Analyze → Sectorize        - canonical_field           - Sales, Finance, CSM
  - canonical_field only       - entity_type               - Engineering, Marketing
                               - domain                    - Legal, HR, … → Spine UI
```

**Key:** Resolve `tenant_id` → look up that tenant’s Spine schema + Depth Matrix → Loader/Normalizer write only to entities and canonical fields that exist for that tenant. Connectors (app + Gateways + MCP + AI + Accelerators + Webhooks) are expanded per department need (all 12); Depth Matrix for that tenant defines what is unlocked. As the tenant connects more tools, **Depth Matrix for that tenant** updates → more fields/metrics unlock; routing stays (tenant_id, user_id) → tenant’s schema + depth.

### Stage 2: Context Ingestion → Spine

```
Documents / Emails / Chats / Meetings
         │
         ▼
┌─────────────────────┐
│   Context Extractor │  ──→ AI extracts entities, intent, relationships
│   (Flow B/C)        │
└─────────────────────┘
         │
         ▼
┌─────────────────────┐
│  Link to Spine      │  ──→ "This email mentions Account XYZ"
│  (entity linking)   │      → Update account's last_contact_date
└─────────────────────┘      → Create engagement_log entry
         │                   → Extract action items
         ▼
    ┌─────────┐
    │  SPINE  │  ──→ context_extractions table
    └─────────┘      → linked to accounts, contacts, deals
```

**Context (docs, emails, AI chats) is intelligent only when stored and linked via Spine.** Resolve `tenant_id`/`user_id` → look up tenant’s Spine schema + Depth Matrix → store and link context to entities that exist for that tenant; AI and L2 reason over that graph.

### Stage 3: Spine → Intelligence Layer

Same flow as [Cognitive Loop: Spine as Base](#cognitive-loop-spine-as-base-flow-a--flow-b-linked-to-truth-flow-c-never-in-truth): Entity 360 → THINK → GOVERN → HITL → ACT/ADJUST → Pipeline → Spine/Knowledge updated → Evidence Drawer.

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                              SPINE (Source of Truth)                        │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐   │
│  │ CS Accounts  │  │ Sales Deals  │  │ Fin Invoices │  │ Eng Sprints  │   │
│  │ - health     │  │ - stage      │  │ - amount     │  │ - velocity   │   │
│  │ - arr        │  │ - close_date │  │ - aging      │  │ - burndown   │   │
│  │ - renewal    │  │ - forecast   │  │ - dso        │  │ - quality    │   │
│  └──────────────┘  └──────────────┘  └──────────────┘  └──────────────┘   │
└─────────────────────────────────────────────────────────────────────────────┘
         │
         ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│                           INTELLIGENCE LAYER (L2)                           │
│                    Runs on Spine data structure only                        │
│  ┌─────────────────────────────────────────────────────────────────────┐   │
│  │  ENTITY 360 (from Spine only) — Account/Deal/Contact/…              │   │
│  │  - Spine tables/views + context linked to Spine entities             │   │
│  └─────────────────────────────────────────────────────────────────────┘   │
│         │                                                                   │
│    ┌────┴────┬────────┬────────┐                                           │
│    ▼         ▼        ▼        ▼                                           │
│ ┌──────┐ ┌──────┐ ┌──────┐ ┌──────┐                                        │
│ │THINK │ │GOVERN│ │ ACT  │ │ADJUST│                                        │
│ └──────┘ └──────┘ └──────┘ └──────┘                                        │
│    │        │       │        │                                             │
│    ▼        ▼       ▼        ▼                                             │
│ Proposals  Hard   Execute  Learn                                           │
│            Gate                                                      │
└─────────────────────────────────────────────────────────────────────────────┘
```

**Entity 360, THINK, GOVERN, HITL, ACT, ADJUST:** resolve `tenant_id` (and `user_id` for approvals) → look up tenant’s Spine schema + Depth Matrix → which entities/fields/metrics/modules apply for that tenant → read/write only those; no behavior outside that tenant’s schema + depth.

### Stage 4: Intelligence → Spine UI (Value in 60s)

```
Intelligence Layer (Proposals, Insights, Actions)
         │
         ▼
┌─────────────────────┐
│  HITL Queue         │ ──→ Pending approvals surface in UI
│  (actions table)    │
└─────────────────────┘
         │
         ▼
┌─────────────────────┐
│  Real-time Signals  │ ──→ WebSocket → UI updates
│  (SignalStreamDO)   │
└─────────────────────┘
         │
         ▼
┌─────────────────────┐
│  Spine UI           │ ──→ Domain-specific dashboards
│                     │     - CSM: Health scores, renewal risks
│                     │     - Sales: Pipeline, forecasts
│                     │     - Finance: Aging, DSO, cash flow
│                     │     - All domains: NO empty dashboards
└─────────────────────┘
```

---

## Spine Depth = Intelligence Depth

### Example: CSM Domain (MuleSoft-style depth)

```sql
-- If Spine has THIS depth:
SELECT
  a.account_name,
  a.health_score,
  a.renewal_risk_level,
  a.days_to_renewal,
  a.arr,
  -- Platform health metrics
  (SELECT AVG(current_value) FROM cs_platform_health
   WHERE account_id = a.account_id AND metric_category = 'ADOPTION') as adoption_score,
  -- API portfolio
  (SELECT COUNT(*) FROM cs_api_portfolio
   WHERE account_id = a.account_id AND sla_compliance_pct > 99) as healthy_apis,
  -- Stakeholder outcomes
  (SELECT COUNT(*) FROM cs_stakeholder_outcomes
   WHERE account_id = a.account_id AND outcome_status = 'ACHIEVED') as outcomes_met,
  -- Open risks
  (SELECT COUNT(*) FROM cs_risk_register
   WHERE account_id = a.account_id AND risk_level IN ('HIGH','CRITICAL')) as critical_risks
FROM csm_account_master a
WHERE a.account_id = '...';
```

**Result:** AI can say: _"FinanceFlow Solutions has declining health (54), 2 critical risks, and 3 missed stakeholder outcomes. Recommend executive escalation and emergency QBR."_

### Counter-Example: Shallow Spine

```sql
-- If Spine only has:
SELECT account_name, health_score, arr FROM shallow_accounts;
```

**Result:** AI can only say: _"Account has health score 54 and $200K ARR."_ — No actionable intelligence.

**Principle:** Real intelligence, context that matters, and value for every user happen only when the **whole stack** runs on Spine: ingestion, context pipeline, Intelligence layer, all backend services, and AI. No layer should use a different data structure or schema.

---

## Cross-Domain Connections (The "Spine Graph")

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                         CROSS-DOMAIN ENTITY GRAPH                           │
│                         (All linked through Spine)                          │
└─────────────────────────────────────────────────────────────────────────────┘

Deal (Sales) ───────┐
     │              │
     ├──────────────┼──→ Contract (Legal)
     │              │         │
     ▼              │         ▼
Account (CS) ◄──────┘    Invoice (Finance)
     │                          │
     │                    Payment Received
     │                          │
     ▼                          ▼
Project (PMO) ◄────────── Budget (Finance)
     │                          │
     ├──────────────────────────┘
     │
     ▼
Support Ticket (CX) ───→ Knowledge Article (CX)
     │                          │
     ├──────────────────────────┘
     │
     ▼
Employee (HR) ────────→ Goal (Exec)
     │
     ▼
Sprint (Engineering) ──→ Deployment (Engineering)

ALL LINKED VIA: iw_cross_links table
```

### Query Example: Full Deal Chain

```sql
-- Via v_deal_chain view:
SELECT
  deal_name,
  amount as deal_value,
  contract_number,
  contract_status,
  invoice_number,
  total_usd as invoiced_amount,
  status as invoice_status,
  aging_bucket
FROM v_deal_chain
WHERE deal_id = '...';

-- Result:
-- "TechServe Expansion | $180K | CTR-2026-001 | ACTIVE | INV-001 | $180K | PAID | PAID"
```

---

## Goals & Metrics Linkage to Spine

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                    GOALS & METRICS ←→ SPINE LINKAGE                         │
└─────────────────────────────────────────────────────────────────────────────┘

Company Goal: "Achieve $10M ARR by Q4"
     │
     ├──→ Sales Quota: $3M per rep (sal_quotas.goal_refs → spine_goal)
     │
     ├──→ Marketing Target: 500 MQLs (mkt_campaigns.goal_refs)
     │
     ├──→ CS Target: 95% Gross Retention (cs_account_master.renewal tracking)
     │
     └──→ Product Goal: Launch 3 features (eng_sprints.goal_refs)

ALL report progress TO the Spine goal via goal_refs UUID[] array
```

### Automatic Progress Calculation

```sql
-- When Loader ingests new deal:
UPDATE spine_goals
SET current_value = (
  SELECT SUM(amount) FROM sales_deals
  WHERE close_date <= target_date
  AND goal_refs @> ARRAY[goal_id]
),
progress_pct = (current_value / target_value) * 100,
status = CASE
  WHEN progress_pct >= 100 THEN 'ACHIEVED'
  WHEN progress_pct >= 75 THEN 'ON_TRACK'
  WHEN progress_pct >= 50 THEN 'AT_RISK'
  ELSE 'OFF_TRACK'
END;
```

---

## Context → Spine → Intelligence Loop

```
User writes in Daily Note:
"Had tough call with FinanceFlow CEO. They're considering competitor
due to API latency issues and missing QBR. Need to escalate."

         │
         ▼
┌─────────────────────┐
│  Context Extractor  │
│  (per_notes table)  │
└─────────────────────┘
         │
    ┌────┴────┐
    ▼         ▼
Entities    Intent
    │         │
FinanceFlow  RISK
CEO          ESCALATION
API latency  TECH_ISSUE
QBR          ENGAGEMENT_GAP

         │
         ▼
┌─────────────────────┐
│  Update Spine       │
│  - Create risk_register entry
│  - Update account health_score: 54 → 42
│  - Flag renewal_risk: HIGH
│  - Create engagement_log: "CEO call - concerns raised"
│  - Link to cs_platform_health: API latency metric
└─────────────────────┘
         │
         ▼
┌─────────────────────┐
│  Intelligence Layer │
│  THINK: "Multiple risk signals detected"
│  GOVERN: "Requires VP approval for rescue plan"
│  → Create action_proposal: "Executive escalation + emergency QBR"
└─────────────────────┘
         │
         ▼
┌─────────────────────┐
│  Spine UI           │
│  - Red alert on FinanceFlow card
│  - "At Risk" badge appears
│  - Recommended action: "Schedule exec escalation"
│  - One-click approve
└─────────────────────┘
```

---

## Adaptive Spine Growth (Driven by Capability Model)

Growth follows the **fixed substrate** (core entities, base grammar, Goal/Metric rules) plus **adaptive depth** (field activation, connector profiles, intelligence-requested fields). The **Spine Depth Matrix** determines what unlocks at each step.

```
Initial: Fixed substrate only
┌─────────────────────────────────────┐
│  Core entities + base grammar       │
│  - account, deal, contact, invoice   │
│  - account_id, deal_id, status, ...  │
│  - goals, goal_refs[], HITL rules    │
└─────────────────────────────────────┘
         │
         ▼ (User connects Salesforce → Loader detects coverage)
┌─────────────────────────────────────┐
│  Sales depth Level 1                 │
│  - opportunities, territories       │
│  - canonical fields activated       │
│  - Pipeline, stage distribution      │
└─────────────────────────────────────┘
         │
         ▼ (User connects Zendesk → Matrix unlocks Support)
┌─────────────────────────────────────┐
│  + Support depth                    │
│  - tickets, CSAT, sla_met           │
│  - CSM Health Level 2 if CRM linked  │
└─────────────────────────────────────┘
         │
         ▼ (NetSuite + rev-rec → Finance depth unlocks)
┌─────────────────────────────────────┐
│  + Finance depth (rev rec, aging)    │
│  - rev_rec_schedule, dso_days        │
│  - DSO, forecast accuracy metrics    │
└─────────────────────────────────────┘
         │
         ▼ (Intelligence requests new canonical field)
┌─────────────────────────────────────┐
│  Registry grows                     │
│  - e.g. billing_frequency, change_size│
│  - New metrics/insights available   │
└─────────────────────────────────────┘

Result: Spine depth grows by connector strength + tool data strength; schema stays sane and queryable.
```

---

## Implementation Checklist

**Status:** **Phase 1 and Phase 2 are hardened with the Spine; UI is coherent.** Onboarding, tenant Spine config, BFF/dashboard/projection/readiness, and domain-scoped behaviour are wired to the Spine. Remaining work: expand connectors per department (12 departments), add industry schema extensions (11 industries), complete Depth Matrix for all departments, and Phase 3–4 rollout.

Aligned with **12 departments × 11 industries** and phased rollout by department depth; industry schema extensions available from day 1 when tenant selects industry at onboarding. **Best practices** (correlation ID, idempotency, missing-plane markers, governance audit) are in place and wired — see [Best Practices: In Place and Wired](#best-practices-in-place-and-wired).

**Adaptive Spine creation and order of work:** See **[ADAPTIVE_SPINE_CREATION_AND_NEXT_STEPS.md](ADAPTIVE_SPINE_CREATION_AND_NEXT_STEPS.md)** for what is in place (DB, BFF, frontend) and the recommended one-by-one next steps (migrations → Depth Matrix → canonical registry → Loader→Spine → cross-domain → etc.). **Docs → implementation map:** **[DOCS_TO_IMPLEMENTATION.md](DOCS_TO_IMPLEMENTATION.md)** maps each checklist item to code locations and implementation status.

### Phase 1 (Week 1-4): Sales/RevOps, Finance, CSM — Critical — **hardened with Spine**

**Hardening rule:** Every stage must resolve `(tenant_id, user_id)` → tenant's Spine schema + Depth Matrix and operate on **Spine-shaped data only**. No parallel schemas; no fields written that are not in the Spine.

- [ ] Deploy migrations 033, 035, 037, 045, 046, 047, 050, **051**, **053** (fixed substrate + adaptive registry + tenant_spine_config + tenant_id TEXT), and **054** (industry, company_size, user_type columns on tenant_spine_config)
- [x] **Onboarding persists tenant Spine config** — `POST /api/v1/workspace/initialize` upserts `tenant_spine_config` (domains, active_ctx, schema_version, depth_matrix_snapshot). `GET /api/v1/workspace/tenant-config` returns config for tenant_id so all stages can "look up tenant's Spine schema + depth".
- [ ] **Add 7-step progressive onboarding** — industry selection (step 2) triggers BFF upsert of `tenant_spine_config.industry`; department selection (step 3) triggers upsert of `.domains`. Spine hydration starts during onboarding, not after.
- [x] **Harden pipeline/loader:** Loader and Normalizer resolve `tenant_id` → tenant Spine config; restrict canonical fields and entity types to those in tenant's schema + Depth Matrix; write only Spine column names.
- [ ] Define and maintain **Spine Depth Matrix** for all 12 departments (connectors expanded per need → canonical fields → metrics/features)
- [ ] Configure canonical registry; expand connectors for Sales, Finance, CSM as needed
- [ ] Test Loader → Normalizer → Spine; field activation (P1/P2, ENRICH/SIGNAL) per department
- [ ] Verify cross-domain links (deal → contract → invoice, account → tickets, etc.)
- [ ] Wire document/email ingestion and entity linking to Spine
- [x] **Harden BFF/dashboard:** Dashboard and projection endpoints resolve `tenant_id` → tenant_spine_config and scope domains/entity types to tenant's config (see [Spine-Only Wiring](#spine-only-wiring-single-source-of-truth)).

### Phase 2 (Week 5-8): Engineering, Marketing, Legal — **hardened with Spine; UI coherent**

**Hardening rule:** Entity 360, THINK, GOVERN, ACT, and Spine UI read/write **only** Spine tables/views and tenant-scoped config. No intelligence schema outside Spine; value only when the loop is Spine-based end-to-end.

- [ ] Expand connectors for Engineering, Marketing, Legal per Depth Matrix
- [x] **Harden Entity 360:** Build Entity 360 from Spine + Knowledge + Signals only; resolve tenant_id → tenant Spine config so which entities/domains are included is driven by tenant's schema + Depth Matrix.
- [x] **Harden THINK → action_proposals:** THINK consumes only Entity 360 (Spine-shaped); proposals are Spine-shaped; tenant-scoped.
- [x] HITL queue and spine actions table; approve → Act → Spine update loop
- [x] **Harden domain dashboards:** Domain-specific dashboards (no mocks) drive module list and content from tenant_spine_config.domains + Depth Matrix; real-time signals and 60s load use tenant-aware Spine data.

**Phase 2 implementation notes**

| Item                   | Where                                                                                                                                 | Acceptance criteria                                                                                                                                                           |
| ---------------------- | ------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Entity 360**         | `services/workflow/src/views.ts` (`buildAccount360View`), normalizer `readEntity360Projection`, Supabase `007_entity360.sql`          | Resolve `tenant_id` → tenant Spine config; only fetch Spine entity types that exist for tenant's domains; return data scoped to tenant's schema.                              |
| **THINK → proposals**  | `services/think/src/engine.ts` (`fuseSources` → situations → `createProposedActions`), `services/think/src/actions.ts`                | Inputs from Spine + Knowledge + Signals only; optional: validate `entity_type`/domain against tenant config when creating proposals.                                          |
| **HITL → Act → Spine** | `services/workflow/src/index.ts` (`getApprovalQueue`, `handleApproval`), `services/act/src/index.ts` (`/execute`), pipeline re-ingest | Already wired: Act reads `action_proposals` from Supabase, GOVERN check, CONNECTOR execute, re-ingest to PIPELINE → Spine; ensure `actions` table and audit are Spine-linked. |
| **Domain dashboards**  | BFF dashboard (tenant_domains in response), readiness (scoped to tenant domains), frontend nav                                        | Dashboard and readiness return only tenant's domains; UI uses `tenant_domains` / tenant-config for module list and 60s load.                                                  |
| **Readiness**          | `getReadiness` in workflow                                                                                                            | ✅ Implemented: returns readiness buckets only for domains in `tenant_spine_config.domains` (via `TENANT_DOMAIN_TO_READINESS_KEY`); response includes `tenant_domains`.       |

### Phase 3 (Week 9-12): Product, HR, Supply Chain, Service Ops

- [ ] Expand connectors for Product, HR, Supply Chain, Service Ops per Depth Matrix
- [ ] Full cross-domain drill-downs; Workspace depth levels (1/2/3) per department
- [ ] Industry schema extensions: Manufacturing, Retail/Commerce, Education (tenant industry column drives these)

### Phase 4 (Week 13-16): All Departments at Full Depth + Remaining Industries

- [ ] All 12 departments at full depth; full Depth Matrix coverage
- [ ] Industry schema extensions: Automotive, Logistics, Media, Public Sector
- [ ] Vertical canonical fields (Patient, Vehicle, Student, KYC, Policy, Asset, etc.) available per tenant industry selection

---

## Data Flow & Wiring: Supabase vs Cloudflare

**Supabase** is the **actual DB** (source of truth): auth, profiles, Spine schema/observations, `tenant_spine_config`, actions, audit_log, decision_memory, extraction_feedback, connector tokens. **Cloudflare** is the **ops DB** (operational/edge): D1 for analytics (e.g. conversion_events, funnel_sessions), KV for rate limits/session state, R2 for raw files, Queues for pipelines.

Wiring is **not** “always API.” Services can use any of:

| Pattern                        | Use case                                                       | Example                                                                                                                                                                                                  |
| ------------------------------ | -------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Direct DB fetch (Supabase)** | Workers with Supabase client; tenant config, Spine reads, auth | BFF: `getTenantSpineConfig` / `getTenantSpineConfigJson` read `tenant_spine_config`; dashboard, projection, readiness use the JSON helper to scope by tenant domains; spine-v2 reads/writes Spine tables |
| **API calls (Gateway/BFF)**    | Cross-service calls, frontend → backend                        | Web app → Gateway → workflow/connector/intelligence; Gateway enforces JWT + RBAC                                                                                                                         |
| **Direct Cloudflare bindings** | Edge state, queues, object storage                             | D1, KV, R2, Queues bound to Workers; no round-trip to Supabase for ops data                                                                                                                              |

Migration 051 (`tenant_spine_config`) was applied to Supabase via MCP; tenant config is read by the workflow/BFF and can be used by any Worker that has Supabase access.

### BFF Spine-only wiring (current code — `services/workflow/src/index.ts`)

All of the following resolve `tenant_id` → tenant Spine config and scope behaviour to the tenant’s schema/domains.

| Endpoint / handler                         | Behaviour (synced with code)                                                                                                                                                                                                                                                                                                                                                                                                          |
| ------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **GET /api/v1/workspace/tenant-config**    | `getTenantSpineConfig(env, tenantId)` → reads `tenant_spine_config` from Supabase; returns `domains`, `active_ctx`, `schema_version`, `depth_matrix_snapshot`, `connected_connectors`. Uses shared helper `getTenantSpineConfigJson` for internal callers.                                                                                                                                                                            |
| **GET /api/v1/workspace/dashboard**        | `getDashboard(env, tenantId, domain)` → calls `getTenantSpineConfigJson`; when `domain` is empty uses first of `tenant_config.domains` as `effectiveDomain` for SPINE entity fetch; response includes `tenant_domains` and `domain: effectiveDomain \|\| domain \|\| 'all'`.                                                                                                                                                          |
| **GET /api/v1/workspace/projection/:dept** | `getProjection(env, tenantId, dept)` → calls `getTenantSpineConfigJson`; if tenant has domains and `dept` is not in `tenant_config.domains`, returns **400** with `tenant_domains`; otherwise fetches from SPINE with `x-tenant-id`.                                                                                                                                                                                                  |
| **GET /api/v1/workspace/readiness**        | `getReadiness(env, tenantId)` → calls `getTenantSpineConfigJson`; builds `allowedKeys` from `tenant_config.domains` via `TENANT_DOMAIN_TO_READINESS_KEY` (CSM→CUSTOMER_SUCCESS, ENGINEERING→PRODUCT_ENGINEERING, SUPPORT→SERVICE, PROJECTS→BIZOPS); returns readiness buckets **only for** those domains; response includes `tenant_domains`. If tenant has no domains, returns all `DOMAIN_SPINE_CONFIG` keys (backward compatible). |
| **POST /api/v1/workspace/initialize**      | `initializeWorkspace` → upserts `tenant_spine_config` with `domains` from `activeCtxToDomains(activeCtx)`, `depth_matrix_snapshot`, `connected_connectors`.                                                                                                                                                                                                                                                                           |

---

## pgvector & File Store: Enabled and Spine-Linked

**pgvector** and **file store** are enabled and accessed in Supabase and wired to the Spine.

| Component                                 | Status             | Spine linkage                                                                                                                                                                               |
| ----------------------------------------- | ------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **pgvector extension**                    | Enabled            | Used for all vector columns (embeddings).                                                                                                                                                   |
| **file_embeddings**                       | Table + HNSW index | `embedding vector(1536)`; index `idx_file_embeddings_embedding` for similarity search (`ORDER BY embedding <=> query_embedding`). Chunks link to files → `files.entity_type` / `entity_id`. |
| **files**                                 | Metadata table     | `entity_type`, `entity_id` = Spine entity (e.g. deal, account, contract). Optional `spine_observation_id` for direct observation link. RLS enabled.                                         |
| **file_versions**                         | Paths + status     | `storage_path` = Supabase Storage object path or R2 key. RLS enabled.                                                                                                                       |
| **chunk_embeddings / session_embeddings** | Where present      | Same tenant/entity semantics; document_chunks have `entity_type`, `entity_id` for Spine.                                                                                                    |

**File blob storage:** Metadata lives in Supabase (`files`, `file_versions`). Actual bytes can be **Supabase Storage** (create bucket e.g. `spine-files` in Dashboard; use `storage_path` as object name) or **Cloudflare R2** (Store service). Resolve via tenant/config; Spine linkage is always via `files.entity_type` + `files.entity_id` (and optionally `files.spine_observation_id`).

**Access pattern:** Ingest (Flow B) → files + file_versions created → chunks/embeddings written → Knowledge/search use `file_embeddings` with vector index; Entity 360 and L2 use `files` joined by `entity_type`/`entity_id` (and `spine_observation_id` when set). Migration **052_pgvector_file_store_spine.sql** applies the index and Spine columns/comments.

---

## AI Chat Storage via MCP and After Triage

**Where AI chat lands:** Capture goes through the **MCP Connector** (`services/mcp-connector`). Tools: `kb.write_session_summary`, `POST /v1/mcp/save_session_memory`, `POST /v1/mcp/capture_session`. Each write includes `tenant_id`, `session_id`, `tool_source` (e.g. claude, cursor), `summary`, and `memories[]` with optional `entity_type` / `entity_id` for Spine linkage.

| Stage                     | Storage                         | Location                                                                                                                                                                                                                                                                                                                    | Spine link                                                                               |
| ------------------------- | ------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------- |
| **1. Raw session**        | Session + memories              | **D1**: `ai_sessions`, `ai_session_memories` (mcp-connector writes). **Supabase** (when migrations 005/022 applied): `ai_sessions`, `ai_session_memories` with optional `entity_type`, `entity_id`.                                                                                                                         | Set on capture or later by triage.                                                       |
| **2. Embeddings**         | Knowledge service               | MCP Connector can call **Knowledge** binding to generate embeddings; stored in `chunk_embeddings` / `session_embeddings` (Supabase, 022) for semantic search.                                                                                                                                                               | Same tenant/entity scope.                                                                |
| **3. Triage (two kinds)** |                                 |                                                                                                                                                                                                                                                                                                                             |                                                                                          |
| **3a. Message triage**    | Triage bot (Slack/Discord etc.) | **Supabase**: `triage_results`, `triage_actions` (migration `restore_usage/051_triage_bot.sql`). Prioritizes messages (priority, category, sentiment); not the same as AI memory triage.                                                                                                                                    | Can reference channels/teams; link to Spine if messages are entity-related.              |
| **3b. Memory triage**     | Extract → validate → promote    | **IQ Hub** / **Memory Consolidator**: raw sessions → extract facts/decisions/risks/action items → validate, dedupe, score → promote to **shared pool**. **Supabase**: `consolidated_memories` (D1/schema has it); optional `ai_memory_items` / `ai_memory_queue` (SUPABASE_WIRING_PLAN) for HITL validation before promote. | `linked_entity_id` (or `entity_type`/`entity_id`) = **the linkage key** into Entity 360. |

**After triage (memory):** Promoted items are the **shared triaged memory** that all AIs can read. They are linked to Spine via `entity_type` / `entity_id` (or `linked_entity_id`). That linkage is what makes AI chat **connect into Entity 360** and then into THINK, evidence, and the rest of the loop.

**Differentiation — two spaces (not mixed):** AI accesses **only** the curated space. Everything else lives in a **separate** space so the two never collapse or mix.

| Space                          | Contents                                                                                                                                                                                                                                                            | Who uses it                                                                                                                                                      |
| ------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Curated (AI-facing)**        | **No-Hallucination Library** (llm.txt, context.json, .well-known/ai-context.json) **+** **triaged/consolidated session summaries** (after triage → consolidation → optional review). This is the single source of truth for what AI is allowed to read from Flow C. | **AI agents only** — THINK, twin, Entity 360 (when including AI sessions), Brainstorm, Knowledge search over promoted memory. No raw or un-triaged content here. |
| **Separate (working storage)** | Raw capture: `ai_sessions`, `ai_session_memories`; triage inputs/outputs (`triage_results` before promote); embeddings and working tables. The **rest** — everything that has not passed triage and consolidation — is written and kept **here only**.              | Pipeline, consolidator, review queues, and internal services. **Not** exposed as the Library or as session summaries that AI reads.                              |

So: **consolidated memory after triage** becomes (or feeds) the **No-Hallucination Library + Session summaries** that AI sees. The **rest** is written into the **separate space** and is never mixed with the curated space. Both stay distinct.

### Full sequence: MCP Connector → Triage bot (Cloudflare AI) → Consolidation → Review → Update and access of memory by AI agents

This sequence is the **canonical pipeline** for Flow C session memory: from capture to triage, consolidation, optional review, and finally read access by AI agents (THINK, Entity 360, twin).

| Step                                  | Component                          | What happens                                                                                                                                                                                                                                              | Storage / API                                                                                                                                                                 |
| ------------------------------------- | ---------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **1. Capture**                        | **MCP Connector**                  | Tools: `kb.write_session_summary`, `POST /v1/mcp/save_session_memory`, `POST /v1/mcp/capture_session`. Writes `tenant_id`, `session_id`, `tool_source`, `summary`, `memories[]` (optional `entity_type`/`entity_id`).                                     | **D1** + **Supabase**: `ai_sessions`, `ai_session_memories`. Optional: trigger Knowledge embed (chunk/session embeddings).                                                    |
| **2. Triage**                         | **Triage bot (Cloudflare AI)**     | After capture (or via queue): Workers AI (e.g. `@cf/meta/llama-3.1-8b-instruct`) runs on session summary/memories to produce **priority**, **category**, **sentiment**, optional **entity link**. Result written for downstream consolidation and review. | **Supabase**: `triage_results` (message triage) or **ai_memory_triage** (session/memory triage); platform e.g. `integratewise_session`.                                       |
| **3. Consolidation**                  | **Memory Consolidator**            | Cron (hourly/daily/weekly). Fetches recent sessions from **IQ Hub** `GET /iq/sessions?start_time=…&end_time=…&limit=…` (per tenant). Groups by topic/user/account; dedupes; scores; promotes high-confidence items to shared pool.                        | **Supabase**: `consolidated_memories`. Consolidator uses **IQ_HUB** binding → GET /iq/sessions; **THINK** for summaries.                                                      |
| **4. Review**                         | **Optional HITL**                  | Promoted items can be queued for human review before becoming “shared triaged memory” (e.g. `ai_memory_queue` → approve → promote). Message triage uses `triage_actions` for Slack/Discord.                                                               | **Supabase**: `triage_actions` (messages); optional `ai_memory_queue` (memory promote).                                                                                       |
| **5. Update and access by AI agents** | **Entity 360 / THINK / Knowledge** | **Consolidated** and **promoted** memory is read by: Entity 360 (sessions/memories linked by `entity_type`/`entity_id`), THINK (fuseSources: spine + context + AI sessions/insights), twin/proactive, and Knowledge search.                               | **APIs**: BFF `buildAccount360View` (IQ Hub sessions); Think `fuseSources`; **GET /iq/memories/retrieve**, **POST /iq/sessions/search**; `consolidated_memories` in Supabase. |

**Data flow (single ref):**

```
MCP Connector (save_session_memory) → separate space (ai_sessions, ai_session_memories, etc.)
       → Triage bot (Cloudflare AI) → triage_results / ai_memory_triage
       → IQ Hub GET /iq/sessions ← Memory Consolidator (cron)
       → Consolidation → consolidated_memories
       → (optional) Review → promote to shared pool
       → Curated space: No-Hallucination Library + session summaries ← AI agents read only this (Entity 360, THINK, twin, Knowledge)
       (Separate space and curated space are not mixed.)
```

**Implementation status:** MCP capture and D1/Supabase write are wired. **Triage (Cloudflare AI)** is wired: MCP Connector calls **POST /v1/triage/session** on Knowledge after save; Knowledge uses Workers AI (`@cf/meta/llama-3.1-8b-instruct`) to classify priority/category/sentiment and writes to `triage_results` (platform=`integratewise_session`). **GET /iq/sessions** is implemented in IQ Hub (Supabase `ai_sessions`); Knowledge mounts IQ Hub at `/iq` and has **IQ_HUB** self-binding so the Memory Consolidator (cron) can fetch sessions. Consolidation (cron) runs hourly. **AI agent access:** Entity 360, THINK, and Knowledge read memory via **GET /iq/memories/retrieve**, **POST /iq/sessions/search**, and `consolidated_memories`; BFF `buildAccount360View` and Think `fuseSources` consume sessions/insights. Review (HITL promote) remains optional; verify `consolidated_memories` and triaged rows are queried in your deployment.

---

## Where Things Connect: Entity 360 → Think → Govern → HITL → Signals → Evidence → Adjust → Repeat

**Entity 360** is the single aggregated view THINK and the loop use (built from Spine + Knowledge + Signals per entity; optionally AI sessions when linked). Flow C does not feed truth — see [Connectors Flow A/B/C](#5-connectors-flow-a-flow-b-flow-c-flow-b-and-flow-c-are-connectors-not-separate-flows).

| Input                | Where it comes from                                                                                                                                                                                                                                                      | How it connects                                                                                                                                             |
| -------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Spine**            | Spine tables / views (e.g. accounts, deals, signals, metrics, events)                                                                                                                                                                                                    | By `tenant_id`, `entity_type`, `entity_id` (and workspace).                                                                                                 |
| **Context (Flow B)** | Knowledge: documents, chunks, emails, artifacts from **Flow B connectors** (Doc, Mail, PDF, Images, Chats)                                                                                                                                                               | Linked via `entity_type`/`entity_id` (and `files`/`document_chunks`). Semantic search returns chunks with similarity score. **Stays linked to truth.**      |
| **AI / Flow C**      | **AI connectors**; `ai_sessions`, `ai_session_memories` for **persistence and twin-based behaviour only**. **Chat content never written to Spine or context.** AI has **read-only** access to Library + Knowledge UI; **AI insights** flow from that. BYOK for AI tools. | Sessions persist; AI reasons using read-only truth/context; chat content never enters Entity 360 or truth.                                                  |
| **Signals**          | Normalizer (after sectorize) → **SIGNAL_QUEUE**                                                                                                                                                                                                                          | Per-entity signals (e.g. risk_alert, entity_matured) with spine snapshot; Entity 360 projection built in normalizer and cached (e.g. D1 `entity360_cache`). |

**Where Entity 360 is built:**

- **SQL (Supabase):** `007_entity360.sql` — materialized view from `spine_v2` + `context` + `knowledge` (signal_state, recent_context, recent_knowledge).
- **BFF/Workflow:** `buildAccount360View` — fetches from Spine, IQ Hub (sessions), Think (signals) and returns one account-360 payload.
- **Think (fusion):** `fuseSources` — fetches spine (signals, metrics, events), context (artifacts, emails, documents), AI (sessions, insights), plus semantic chunks/sessions; **buildEvidenceRefs** produces **evidence_refs** (spine_signal, context_artifact, ai_session, ai_semantic, etc.). Evidence is persisted to **evidence_refs** (D1/Supabase) and used by THINK for proposals and narratives.

**THINK as the bridge (AI + Truth + Context, no business storage):** THINK is the **bridge** where **AI** (sessions, insights, reasoning), **Truth** (Spine entities, signals, metrics), and **Context** (Knowledge, docs, emails, artifacts) come together for reasoning. It **never writes business data** to the Spine — i.e. it does not create or update Spine entity rows (accounts, deals, contacts, etc.). It _does_ persist **audit/loop artifacts** only: `evidence_refs` (provenance for proposals), `situations`, and `action_proposals` (ProposedActions) so the loop (GOVERN → HITL → ACT) and Evidence Drawer can operate. Actual truth updates happen only when **ACT** runs (write-back via connectors/pipeline → Spine). There is no other service that plays this “fusion bridge” role; **Entity 360** is the read-only _view_ that assembles Truth + Context + Signals; **THINK** is the _reasoning_ layer that consumes that view and produces proposals.

**THINK capabilities (product) — implemented and wired:**

- **AI suggests based on Spine + Context** — All suggestions, proposals, and insights are grounded in Entity 360 (Spine + Knowledge + Signals); no suggestions from data outside truth or context.
- **Twin can act inside the Think engine** — **POST /api/v1/cognitive/twin/act**: `draft_only: true` returns suggested summary and next steps; `draft_only: false` runs GOVERN then ACT. Wired: Gateway → INTELLIGENCE → cognitive-brain; frontend `cognitive.twinAct()`.
- **Workflow ideas and daily insights by user persona** — **GET /api/v1/cognitive/insights/daily** and **GET /api/v1/cognitive/insights/workflow-ideas** return persona from tenant_spine_config and persona-filtered content; **GET /api/v1/cognitive/twin/proactive** includes persona. Frontend: cognitive.insightsDaily(), cognitive.insightsWorkflowIdeas(), cognitive.twinProactive(). THINK surfaces **workflow ideas** (suggested automations, playbooks) and **daily insights** (e.g. “Accounts to watch”, “Decisions to review”) tailored to **user persona**: department, industry, role, and tenant Spine config (getSpineConfig(industry, department)) so each user sees relevant, actionable suggestions.

**Loop (how they connect in order):**

1. **Entity 360** — Single place THINK reads from (Spine + Knowledge + Signals; optional AI sessions linked by entity).
2. **THINK** — Consumes Entity 360 (and evidence_refs); produces **action_proposals** (Spine-shaped).
3. **GOVERN** — Hard gate: checks policies; no execution without approval. Uses Spine + proposal.
4. **HITL** — Pending items in workflow (Durable Object + actions table). UI shows queue; user **Approve** or **Deny**.
5. **Signals** — Inbound from Normalizer → SIGNAL_QUEUE; also outbound from THINK when proposals are created. Entity 360 and THINK consume signals.
6. **Evidence** — **evidence_refs** built in Think fusion (spine, context, AI refs); persisted; shown in Evidence Drawer and used for narratives.
7. **ACT** — Executes only when GOVERN allows and HITL approved. Writes back to Spine/Knowledge.
8. **ADJUST** — Learns from denials / feedback; can refine extraction or scoring (e.g. triage).
9. **Pipeline** — Spine (and Knowledge) updated; Entity 360 picks up new data and signals → **repeat**.

**Value rule:** Same as [Spine-Only Execution](#spine-only-execution-the-whole-stack): value only when every step acts on Spine only; otherwise mere execution with no real value.

**Flow C memory path:** MCP → raw sessions → triage → consolidated_memories / shared pool (entity link) → Entity 360 can include linked sessions → THINK fuses into evidence_refs and proposals → GOVERN → HITL → ACT/ADJUST → repeat. See [AI Chat Storage via MCP](#ai-chat-storage-via-mcp-and-after-triage) for the full sequence.

---

## Workflows, Agents Twin, and AI Insights: Configuration and Run

### Workflows (scheduled and HTTP)

| Workflow                                                                 | Service                        | Trigger                          | What runs                                                                                                                                                                                                                                                                                                                         |
| ------------------------------------------------------------------------ | ------------------------------ | -------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **BFF / Workflow**                                                       | `integratewise-bff` (workflow) | Cron `0 0 * * *` (daily UTC)     | `scheduled()` → `runDailyAggregation(ANALYTICS_DB)` for analytics.                                                                                                                                                                                                                                                                |
| **Loader**                                                               | `integratewise-loader`         | Cron `*/5 * * * *` (every 5 min) | `scheduled()` → connector polling (active OAuth/API connectors).                                                                                                                                                                                                                                                                  |
| **Dashboard / tenant-config / readiness / projection / HITL / evidence** | BFF                            | HTTP                             | GET `/api/v1/workspace/dashboard`, GET `/api/v1/workspace/tenant-config`, GET `/api/v1/workspace/readiness`, GET `/api/v1/workspace/projection/:dept`, POST `/api/v1/workspace/initialize`, GET/POST `/api/v1/cognitive/hitl/queue`, GET `/api/v1/cognitive/evidence` — all via Gateway → BFF (`services/workflow/src/index.ts`). |

**Configure:** Ensure BFF and Loader have `[triggers] crons` in `wrangler.toml` and are deployed so cron triggers run. No separate “Workflows” product required for the above.

**Run:** Deploy workflow (BFF) and loader Workers; crons run automatically. To trigger AI insights generation on a schedule, call the loader cron endpoints (e.g. POST to connector/webhooks for `daily-insights` / `hourly-insights` / `spend-insights`) from an external scheduler or add them to a worker’s `scheduled()` if desired.

### Agents Twin (cognitive / digital twin)

| Endpoint                                 | Route                  | Service                 | Purpose                                                                          |
| ---------------------------------------- | ---------------------- | ----------------------- | -------------------------------------------------------------------------------- |
| **GET /api/v1/cognitive/twin/proactive** | Gateway → INTELLIGENCE | think (cognitive-brain) | Proactive suggestions: drift alerts + recent decisions to review.                |
| **GET /api/v1/cognitive/twin/memories**  | Gateway → INTELLIGENCE | think (cognitive-brain) | Memory browser: decision_memory for tenant (optional entity_id, goal_id, limit). |

**Configure:** Gateway routes `/api/v1/cognitive/twin` to **INTELLIGENCE** (not Knowledge) and rewrites path to `/v1/twin/*`. Intelligence worker mounts cognitive-brain for `/v1/twin/*`.

**Run:** Call with `x-tenant-id` header. Twin uses Supabase `decision_memory` and `drift_events` (truth database).

### AI Insights

| Endpoint                           | Route                  | Service                 | Purpose                                                                                          |
| ---------------------------------- | ---------------------- | ----------------------- | ------------------------------------------------------------------------------------------------ |
| **GET /api/v1/cognitive/insights** | Gateway → INTELLIGENCE | think (cognitive-brain) | List AI insights from **brainstorm_insights** (tenant-scoped; optional `limit`, `insight_type`). |
| **GET /api/v1/l2/insights**        | Gateway → L2           | L2 worker               | View-scoped AI-derived signals (userId, viewId); KV-backed with demo fallback.                   |
| **POST /api/v1/brainstorm**        | Gateway → INTELLIGENCE | think (cognitive-brain) | Create brainstorm session and extract memories/insights.                                         |

**Configure:** Gateway routes `/api/v1/cognitive/insights` to INTELLIGENCE with path rewrite to `/v1/insights`. Intelligence mounts cognitive-brain for `/v1/insights`. Ensure Supabase has **brainstorm_insights** (and optionally **brainstorm_sessions**) with tenant_id for tenant-scoped results.

**Run:** GET `/api/v1/cognitive/insights?limit=50` with `x-tenant-id`. For view-specific insights (e.g. work dashboard), use GET `/api/v1/l2/insights?userId=...&viewId=...`. Cron-triggered insight generation (daily/hourly/spend) is available via loader tool-registry endpoints when invoked by a scheduler.

---

## Initial Data Load and Delta Load Sync

Connector data reaches the Spine in **two phases for initial load** (no full sync or full migration), then **delta (incremental) load** for ongoing sync. All use the same downstream path: Loader → Pipeline Queue → 8-stage pipeline → Normalizer → Spine.

**Design principle:** We do **not** do a full sync or full migration. We load a **creamy** subset in 60s for first value, then extract **only the needed information** over a ~1 day timeline.

### Phase 1: Creamy load (60s)

| Aspect         | Detail                                                                                                                                                                       |
| -------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Goal**       | First value in **60 seconds** — user sees a working workspace with high-signal data.                                                                                         |
| **What**       | **Creamy level only:** minimal, high-value subset (e.g. top N accounts, open deals, recent activity, key metrics). Defined per connector and tenant’s Depth Matrix / domain. |
| **When**       | Right after connect (onboarding) or “Sync now” for a provider.                                                                                                               |
| **Parameters** | `phase: 'creamy'` or `creamy: true`; limit/cap per entity type (e.g. 50 accounts, 100 deals, last 7 days of events). No full dump.                                           |
| **Scope**      | Only fields and entities needed for the 60s experience: dashboard, first recommendations, entity list.                                                                       |

**Flow:** Trigger → creamy sync job (capped, selective) → connector fetches **only the creamy subset** → records to **PIPELINE_QUEUE** → pipeline → Normalizer → **Spine**. Workspace can render in **&lt;60s**. Store **last_creamy_at** and a cursor so Phase 2 knows what “needed” still to extract.

### Phase 2: Needed-information extraction (~1 day)

| Aspect         | Detail                                                                                                                                                                                                       |
| -------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **Goal**       | Extract **only the information that is needed** for the tenant’s domains and Depth Matrix — not a full sync or full migration.                                                                               |
| **Timeline**   | **~1 day** — background, non-blocking. No big-bang load.                                                                                                                                                     |
| **What**       | Selective extraction: additional entities and fields that are **needed** (e.g. for goals, metrics, reports, Entity 360), as defined by tenant schema + Depth Matrix. Still not “everything” from the source. |
| **When**       | Starts after Phase 1 completes; runs over the next hours up to ~1 day.                                                                                                                                       |
| **Parameters** | `phase: 'needed'`; entity types and field sets from tenant’s Spine schema + Depth Matrix; pagination/cursor so we don’t blast the source API.                                                                |

**Flow:** After creamy load → enqueue **needed-information** jobs (per entity type or segment) → connector fetches **only needed** data in chunks → pipeline → Normalizer → Spine. Progress can be shown in UI (e.g. “Deepening your data…”). By ~1 day, “needed” extraction is complete; then **delta load** takes over.

**Explicit:** No full sync. No full migration. Only creamy (60s) + needed-only extraction (1 day).

### Delta load (incremental sync)

| Aspect         | Detail                                                                                                                                                             |
| -------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **When**       | After initial load; recurring (cron or scheduled) or on-demand.                                                                                                    |
| **Parameters** | `fullSync: false`, `since: <ISO timestamp>` (e.g. last successful sync, or “last 6h”). Provider API uses `since` / `modifiedAfter` / delta tokens where supported. |
| **Trigger**    | Cron (e.g. connector-sync every 6h), or POST with `fullSync: false` (and optional `since`).                                                                        |
| **Scope**      | Same entity types as full; only records created/updated since `since`.                                                                                             |

**Flow:** Trigger → enqueue job with `since` (e.g. `last_sync_at` from status) → connector fetches only changes since `since` → entities → PIPELINE_QUEUE → pipeline → Normalizer → Spine. On success, update **last_sync_at** (and provider-specific **next_cursor** if used) for the next delta.

### Where it’s implemented

| Component                                          | Role                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| -------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Connector-sync service** (generic: any provider) | Single sync service for **all app connectors** — catalog connectors (see [ENTERPRISE_CONNECTOR_SPEC.md](ENTERPRISE_CONNECTOR_SPEC.md); target 50) across CRM, billing, support, productivity, and other categories. (Domain-level: Gateways, MCP, AI Connectors, Accelerators, and Webhooks use their own paths but align to the same Spine.) POST `/api/sync/:tenantId` with `{ provider, entities, phase?, fullSync? }`. Supports **Phase 1** `phase: 'creamy'` (60s cap), **Phase 2** `phase: 'needed'` (chunked over ~1 day), and **delta** (`since`). Queue jobs to SYNC_QUEUE; process job calls CONNECTOR binding with `phase` / `since` / `cursor` / `limit`; entities → PIPELINE_QUEUE; KV status per tenant+provider (`lastSyncCompleted`, `nextSyncDue`, `last_creamy_at`). Cron: delta jobs after Phase 2 complete. Provider→entity map is configurable per provider (e.g. CRM: contacts, accounts, deals; billing: customers, subscriptions; support: tickets, users). |
| **Loader** (`services/loader`)                     | Webhooks and manual ingest → PIPELINE_QUEUE. When implementing sync: **Phase 1** = call connector with `phase: 'creamy'` and strict limits so 60s is achievable; **Phase 2** = enqueue needed-extraction jobs (chunked, cursor-based) over ~1 day. `scheduled()` can run delta after Phase 2. CONNECTOR binding exposes sync with `phase`, `since`, `cursor`, `limit` for any provider.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| **Pipeline**                                       | Same for all loads (creamy, needed, delta): each message = one or more raw records → 8-stage (Analyze → Classify → Filter → Refine → Extract → Validate → Sanity → Sectorize) → Normalizer → Spine. Idempotency/dedup by external_id + tenant. Provider-agnostic.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| **Cursor / last_sync storage**                     | **KV:** connector-sync uses `CONNECTOR_STATUS` (`sync:{tenantId}:{provider}`) with `lastSyncCompleted`, `nextSyncDue`, `last_creamy_at`. **Supabase:** `connectors.last_sync` (packages/types), `data_source_sync` (sync_type: full/incremental/webhook, completed_at), and per-provider sync log tables where present (e.g. CRM sync log, billing sync log). **Loader audit:** `LoaderAuditSchema` has `next_cursor` for resumable fetch.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          |

### Contract for sync endpoint (CONNECTOR binding)

When connector-sync (or loader) calls the CONNECTOR worker for sync, the contract is **provider-agnostic** and supports **two-phase initial** and **delta** for any catalog connector (CRM, billing, support, productivity, etc.):

- **Request:** `POST /api/v1/connector/sync/:provider/:entityType`  
  Body: `{ phase?: 'creamy' | 'needed', since?: string (ISO), limit?: number, cursor?: string }`  
  Headers: `x-tenant-id`, auth as needed.  
  `:provider` = any connected source (e.g. hubspot, salesforce, stripe, github, zendesk).
- **Response:** `{ synced: number, entities?: array of raw records, next_cursor?: string }`  
  If `entities` is present, caller sends each to PIPELINE_QUEUE (or connector pushes directly).
- **Phase 1 — Creamy:** `phase: 'creamy'` (or equivalent) → return **only the creamy subset** (capped, high-value) for that provider/entity type so the workspace can show value in **60s**. No full dump.
- **Phase 2 — Needed:** `phase: 'needed'`, optional `cursor` → return **only needed** entities/fields in chunks; repeat until done over **~1 day**. No full sync or full migration.
- **Delta load:** `since: <last_sync_at>` (no phase) → return only created/updated since then. Use provider delta APIs (modified since, delta tokens, etc.) where available.

### Summary

- **No full sync / no full migration.** Initial load is split into two phases.
- **Phase 1 — Creamy (60s):** Only creamy-level data → pipeline → Spine so the user gets **first value in 60s**.
- **Phase 2 — Needed (~1 day):** Extract **only the needed information** in the background over ~1 day; no full dump.
- **Delta load:** After Phase 2 (or in parallel), incremental sync with `since` → same pipeline → Spine; update `last_sync_at` / cursor.
- **Same Spine path:** All flows feed the same 8-stage pipeline and Normalizer; Spine is the single source of truth. Sync status and cursors live in KV and/or Supabase.

### Initial load to delta load syncs (wired)

| Step                    | What                                                                                                                                                                        | Where                                                                                                                                   |
| ----------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------- |
| **1. Initial — Creamy** | POST `/api/sync/:tenantId` with `{ provider, phase: 'creamy' }`. CONNECTOR returns capped high-value subset. Status stores `last_creamy_at`.                                | connector-sync → CONNECTOR (loader sync endpoint) → PIPELINE_QUEUE → pipeline → Spine.                                                  |
| **2. Initial — Needed** | POST with `{ provider, phase: 'needed', cursor? }`. Chunked extraction over ~1 day.                                                                                         | Same path; optional cursor for resumable needed-phase.                                                                                  |
| **3. Delta**            | No `phase`; `since` = `lastSyncCompleted` (from KV) or fallback 24h/6h. Only changes since last run.                                                                        | POST with no phase, or cron: connector-sync uses stored `lastSyncCompleted` as `since` and enqueues delta jobs.                         |
| **4. Contract**         | CONNECTOR `POST /api/v1/connector/sync/:provider/:entityType` body: `phase?`, `since?`, `full_sync?`, `cursor?`, `limit?`. Response: `{ synced, entities?, next_cursor? }`. | Loader `handleSync()` implements contract; connector-sync sends `phase`/`since`/`cursor`/`limit` and pushes entities to PIPELINE_QUEUE. |

**Transition:** After first connect, trigger creamy → then needed (or enqueue needed jobs). Once initial is done, all subsequent syncs (cron or on-demand) are **delta** using `lastSyncCompleted` as `since`.

---

## Key Metrics: Spine Health

| Metric                   | Target    | Measurement                                                |
| ------------------------ | --------- | ---------------------------------------------------------- |
| **Field Coverage**       | >80%      | `v_domain_goal_coverage` shows % of records with goal_refs |
| **Cross-Link Density**   | >50%      | Avg links per entity in `iw_cross_links`                   |
| **Context Ingestion**    | Real-time | Notes/docs appear in entity 360 within 5s                  |
| **Intelligence Latency** | <2s       | THINK → proposal generation time                           |
| **Spine UI Load**        | <60s      | From login to rendered dashboard with data                 |

---

## Best Practices: In Place and Wired

All deployments and implementations follow **Hard Rules** (`.cursor/rules/hard-rules-execution.mdc`: Security, Performance, Accessibility, Code Quality, etc.) and the references below. **Implemented** guardrails are wired through the stack; **planned** ones are documented for completion.

### References

| Document                                                   | Scope                                                                                                                                                                                                                       |
| ---------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **`.cursor/rules/hard-rules-execution.mdc`**               | 10 non-negotiable rules: Marketing, Mobile-First, Conversion, Performance, Accessibility (WCAG 2.1 AA), Security, Code Quality, UX, Analytics, Communication.                                                               |
| **`docs/DEPLOYMENT_BEST_PRACTICES.md`**                    | Pre-deploy validation, Cloudflare (Git-connected) deploy, secrets in Cloudflare, health checks, smoke tests.                                                                                                                |
| **`docs/BEST_PRACTICES_IMPLEMENTATION.md`**                | Guardrails (correlation ID, idempotency, missing-plane evidence, governance audit); integration, security, observability; Queues, DLQ, event processing, logging (§5–§8).                                                   |
| **`docs/EVENT_DRIVEN_QUEUE_CHECKLIST.md`**                 | **Complete** event-driven/queue checklist: queues, DLQ, retries, event design, consumers, observability, reprocessing, persistence, caching, idempotency, governance; IntegrateWise implementation map and status per item. |
| **`public/NO_HALLUCINATION_LIBRARY.md`**                   | **No-Hallucination Library:** canonical grounding assets (llm.txt, context.json, .well-known/ai-context.json); how AI uses them so answers are from source of truth only.                                                   |
| **`docs/INTEGRATING_AI_CONTEXT_AND_PYTHON_WITH_SPINE.md`** | How AI context (Library), MCP server, and Python Intelligence API are used **with the Spine**: serving, wiring, Normalizer → Python /analyze, and rule (Spine = SSOT for data; Library = meta; MCP/Python = tools).         |
| **`.cursor/rules/event-queue-dlq.mdc`**                    | Cursor rule: event-driven and queue best practices (message shape, DLQ, retries, logging) when editing pipeline, connector-sync, normalizer, or queue consumers.                                                            |
| **`.cursor/rules/ai-context-no-hallucination.mdc`**        | Cursor rule: No-Hallucination Library and AI context (grounding files, MCP, Python with Spine) when editing public/ or ops portal (apps/dev-portal) AI/MCP/Python.                                                          |

### Implemented Guardrails — Where They Are Wired

| Guardrail                          | Status         | Where wired                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          |
| ---------------------------------- | -------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Correlation ID propagation**     | ✅ Implemented | **Gateway:** Forwards `x-correlation-id` (and allows it in CORS). **Normalizer:** `getCorrelationId()`, `logWithContext()`, all endpoints. **Think:** `ProcessEventOptions.correlationId`, `fuseSources()` correlationId; persisted to situations/signals. **Act:** correlation tracking, passed to governance + events. **Govern:** `x-correlation-id` on `/v1/check`, stored in audit. **DB:** `021_best_practice_guardrails.sql` — `correlation_id` on situations, actions, action_runs, governance_audit_log, events, signals; **v_correlation_trace** for observability. **Shared:** `packages/lib/src/correlation.ts` — `generateCorrelationId()`, `getOrCreateCorrelationId()`, `createCorrelationContext()`. |
| **Idempotency keys**               | ✅ Implemented | **Gateway:** Allows `x-idempotency-key` in CORS; forwards request headers to downstream. **Normalizer:** `idempotency.ts` — `checkIdempotency()`, `registerIdempotencyKey()`; POST `/normalize` checks before processing; response `is_duplicate`. **DB:** `idempotency_keys` table (TTL 7 days), `check_idempotency()`; **v_idempotency_status** for monitoring.                                                                                                                                                                                                                                                                                                                                                    |
| **Missing-plane evidence markers** | ✅ Implemented | **Think:** `fusion.ts` — `PlaneStatus`, `createMissingPlaneMarker()`, `buildEvidenceRefs()` returns refs + planeStatus; situations store `plane_status`. **DB:** `evidence_refs.is_missing_marker`, `situations.plane_status`.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| **Governance audit trail**         | ✅ Implemented | **Govern:** `audit.ts` — `logDecision()` with `correlation_id`; all audit entries include correlation. **DB:** `governance_audit_log` with correlation_id.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |

### Planned Guardrails (not yet wired)

| Guardrail                      | Status     | Notes                                                                                  |
| ------------------------------ | ---------- | -------------------------------------------------------------------------------------- |
| **Structured error envelopes** | ⏳ Planned | Consistent error format: correlation_id, error_code, message, details across services. |
| **Signal dedup window**        | ⏳ Planned | Time-based deduplication for signals; configurable window.                             |

### Spine Flow and Best Practices

- **Gateway → downstream:** Request headers (including `x-tenant-id`, `x-idempotency-key`, `x-correlation-id`) are forwarded so Normalizer, Think, Govern, Act can propagate correlation and idempotency.
- **Loader / Connector-sync → Pipeline:** When calling CONNECTOR or posting to pipeline, clients should send `x-correlation-id` (and `x-idempotency-key` for writes) so the full path is traceable and dedupable.
- **Observability:** Use `v_correlation_trace` and `v_idempotency_status` (Supabase) to trace requests and monitor idempotency usage.

---

## Summary

```
THE SPINE IS NOT JUST A DATABASE.

It is:
✓ The single source of truth for all domain data
✓ The **only** data structure the whole stack uses: ingestion, context, Intelligence layer, every backend service, and AI run on Spine only — real intelligence and value only then
✓ The connection layer between departments (deal → contract → invoice)
✓ The context store for AI reasoning (notes, emails, chats linked to Spine entities)
✓ The goal alignment layer (every record links to strategic goals)
✓ The intelligence substrate (rich fields enable rich insights; AI and L2 reason over Spine only)

Without the Spine: 12 departments disconnected, empty dashboards, shallow AI
With the Spine:    One substrate, catalog connectors + Gateways + MCP + AI Connectors + Accelerators + Webhooks, expanded per department need, Depth Matrix per domain, value in 60s, deep intelligence
```

**Next Steps:**

1. **Formalise the Spine Depth Matrix** for all 12 departments — per department: connectors (expanded as needed) → canonical fields populated → metrics and intelligence unlocked; drive Workspace depth levels (1/2/3) and feature gating from it.
2. **Expand connectors per department** per the implementation phases (Phase 1: Sales/RevOps, Finance, CSM; Phase 2–5: Engineering through Automotive); do not shrink to current codebase — add CRM, ERP, HRIS, vertical tools, etc. as needed.
3. Harden field activation and priority (P1/P2, ENRICH/SIGNAL) per domain and connector profile.
4. Wire goals/metrics linkage; ensure no metric without goal (substrate rule). Add path for Intelligence to request new canonical fields; update registry and Depth Matrix.
