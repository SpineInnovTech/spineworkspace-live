# Product Architecture (Code-Derived)

This document is **derived from the codebase** — config files, gateway routes, pipeline stages, workspace types, and backend flows. It is the single consolidated view of product architecture as implemented.

**Naming:** The product name for the single source of truth (SSOT) layer is **Unified Intelligence Layer**. Code and APIs may still use "spine" (e.g. `spine-client`, `tenant_spine_config`, spine-v2); this doc uses "Unified Intelligence Layer" in narrative and "spine" only where referring to code/artifacts.

**Sources:** `public/context.json`, `services/gateway/src/index.ts`, `services/loader/src/pipeline-stages.ts`, `services/normalizer/src/index.ts`, `services/loader/src/lib/flowA.ts`, `apps/web/src/components/spine/types.ts`, `apps/web/src/components/workspace-shell.tsx`, `apps/web/src/components/l1-module-content.tsx`, `apps/web/src/components/domains/domain-types.ts`, `services/think/src/cognitive-brain.ts`, `services/knowledge/src/index.ts`.

**Current state updates:** Routed Spine writes use `/v1/spine/{entity_type}` as primary; normalizer sectorize is aligned to routed writes; connector write-back route exists at `POST /api/v1/connector/execute`; active think accelerators call Python Intelligence paths; active knowledge ingest uses provider embeddings.

---

## 1. Product & organization

| Field               | Value (from code)                                                                         |
| ------------------- | ----------------------------------------------------------------------------------------- |
| **Product name**    | IntegrateWise OS                                                                          |
| **Tagline**         | AI that thinks in context and waits for action.                                           |
| **Subtitle**        | Your tools, your AI, your data, your context, your memory — none of them know each other. |
| **Philosophy**      | AI That Thinks in Context, Waits for Approvals                                            |
| **Organization**    | IntegrateWise LLP, Bengaluru, India                                                       |
| **Category**        | Universal Cognitive Operating System                                                      |
| **Context version** | 3.7                                                                                       |

---

## 2. Four-layer architecture (L0 → L3)

| Layer  | Name                      | Purpose (from code/config)                                                                         |
| ------ | ------------------------- | -------------------------------------------------------------------------------------------------- |
| **L0** | Onboarding                | Entry flow for new tenants. Value before commitment.                                               |
| **L1** | Context-Aware Workspace   | Surfaces end-users interact with daily. 15+ modules; context (CTX) drives which modules are shown. |
| **L2** | Universal Cognitive Layer | UI surfaces rendering L3 backend outputs. 14 cognitive components.                                 |
| **L3** | Backend Engine            | All processing, storage, reasoning, governance.                                                    |

**Data rule:** Every piece of data must flow through L3 before reaching L1 or L2. No shortcuts.

**Spine ↔ UI (hard rule):** Do **not** map all spine/Unified Intelligence Layer fields to workspace or domain UI. The spine has its **own separate UI** for full schema and field-level detail. Workspace and other UIs show only **basic-to-needed** data (e.g. key ids, status, primary metrics, minimal list/drill-down) plus the **metrics that matter** for the journey. No 1:1 spine-field-to-screen mapping. See Rule 11 in `.cursor/rules/hard-rules-execution.mdc`.

**Not migration / not “all-data” integration (hard rule):** We are **not a migration tool** and **not an integration platform** whose purpose is to wire or bring **all** data to the spine or UI. Connectors and pipeline serve **cognitive value** (context, signals, decisions, governance); spine and UI are fed what is **needed for the journey**, not “everything.” Do not design or position as migration/ETL or “sync all your data into one place.” See Rule 12 in `.cursor/rules/hard-rules-execution.mdc`.

**Strict schema:** We follow the schema at a **strict level**. Spine / Unified Intelligence Layer schema is the single source of truth; no deviations, ad-hoc fields, or parallel schemas. Writes use only defined schema fields and entity types; reads and APIs align to the schema. See Rule 13 in `.cursor/rules/hard-rules-execution.mdc`.

**Product target:** **12 × 11** — **12 Departments × 11 Industries**. Not only 2 departments; the Unified Intelligence Layer and happy paths are defined on both axes: 12 department (functional) happy paths and 11 industry (vertical) schema extensions. Each department has an end-to-end journey; each industry extends the Unified Intelligence Layer with industry-specific entities and compliance. Target: 12 × 11 covered (department journeys + industry schema). See §7.1 for both tables and the composition model.

**Audience (all industries):** The product extends to **Business users**, **Executives**, and **IT admins** across **all 11 industries**. **Business users** — department workers and team leads in any of the 12 departments; workspace and modules are scoped by department × industry. **Executives** — cross-cutting view (CTX_EXECUTIVE: Home, Analytics, Accounts, Docs); multi-workspace / business cockpit; governance and high-level metrics without department-specific wiring. **IT admins** — tenant config, RBAC, Admin, connector management, and governance; same spine and schema strictness across industries. No industry is excluded from any of these roles; onboarding and spine config are industry-aware for all.

**Frontline leads / early adopters:** **Automotive** — automobile showroom owners (Sales, Operations, inventory/vehicle lifecycle; industry schema: Vehicle, VIN, warranty, parts). **Education / Edutech** — edutech companies (Sales, CS, Product, Support; industry schema: Student, Course, Enrolment, LMS outcomes). **IntegrateWise (dogfooding)** — Nirmal / IntegrateWise LLP runs the business on IntegrateWise (SaaS/Tech industry; 12 departments × cognitive OS; same spine, same product). Seeded tenants: **integratewise-business** (manage IntegrateWise business) and **integratewise-ai-workspace-temp** (IntegrateWise AI Workspace — temp workspace with same spine). **IntegrateWise AI Workspace** is the workspace product to explore; both tenants share the same spine and level of detail in Supabase (see `supabase/migrations/20260313300000_seed_integratewise_workspaces.sql`). **Emphasis:** **CSM and Account Success** are a primary focus for these leads (health, renewals, risk, expansion, success plans). **In particular:** **Salesforce** and **MuleSoft** as key connectors — CRM and integration platform; spine and workspace support these first-class for Account Success flows. **MuleSoft Account Success** uses the **same spine** as the Accounts Intelligence model (Account_Master, People_Team, Business_Context, Strategic_Objectives, Capabilities, Value_Streams, API_Portfolio, Platform_Health_Metrics, Initiatives, Risk_Register, Stakeholder_Outcomes, Engagement_Log, Success_Plan_Tracker, Task_Manager, Generated_Insights). See **docs/MULESOFT_ACCOUNT_SUCCESS_SPINE.md** for entity mapping and implementation.

**L0 in app (from code):** `App.tsx` routes: if user is authenticated and `onboarding_complete` → workspace; else → onboarding. `OnboardingFlow` component handles L0; `api-client` has `initializeWorkspace` for L0→L3 (tenant UIL/spine config persistence).

**L0 = Onboarding — four stages (from agent/docs):** L0 is the entry flow for new tenants, orchestrated across Gateway, Connector, Pipeline, and Onboarding Accelerator. Not a separate service.

| Stage | Name                           | What happens                                                                                                                               |
| ----- | ------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------ |
| 1     | Entry + AI Insights            | Name + DOB input; AI personality analysis → working style, strengths, growth areas. First “wow moment.”                                    |
| 2     | AI Loader Demo                 | Natural language input demo; AI transforms unstructured input into structured actions across tools. Second “wow moment.”                   |
| 3     | Context Selection              | Two paths: Productivity Hub (OS) for ICs/PMs/Team Leads, or CS Platform for CSMs/AMs/CS Leaders. Signup (Google OAuth / email) here.       |
| 4     | Tool Connect + First Hydration | Connect 1–2 tools via OAuth or upload (CSV/JSON/PDF). Backfill sync through 8-stage pipeline. Onboarding Accelerator bootstraps workspace. |

---

## 3. Engine loop

From `public/context.json` and docs:

```
LOAD → NORMALIZE → STORE → THINK → REVIEW & APPROVE (GOVERN) → ACT → REPEAT
```

---

## 4. Eight-stage pipeline (Loader + Normalizer)

**Loader** (`services/loader/src/pipeline-stages.ts`):

| Stage | Name         | Responsibility (from code)                                                 |
| ----- | ------------ | -------------------------------------------------------------------------- |
| S1    | Analyzer     | SHA-256 fingerprint, envelope with metadata                                |
| S2    | Classifier   | data_kind detection, domain mapping, PII sensitivity scan                  |
| S3    | Filter       | Idempotency check (D1 fingerprints), tenant validation                     |
| S4    | Refiner      | Split composites, extract cross-ref IDs, normalize field names             |
| S5    | Extractor    | Map to canonical schema, extract text/file metadata                        |
| S6    | Validator    | Required field checks, type validation, warning vs error                   |
| S7    | Split Router | Generate write plan (Unified Intelligence Layer / Context / Audit targets) |
| S8    | Writers      | Execute write plan, enqueue async analysis                                 |

**Normalizer** (`services/normalizer/src/index.ts`) implements equivalent stages: `analyze` → `classify` → `filter` → `refine` → `extract` → `validate` → `sanity` → sectorize. Filter stage applies **Adaptive UIL** (tenant spine config): drops entities whose `entity_type` is not in the tenant’s allowed set.

**Rule (context.json):** Every data object must pass through all 8 stages. No bypass.

**Stage naming:** context.json canonical names are Analyzer, Classifier, Filter, Refiner, Extractor, Validator, **Sanity Scan**, **Sectorizer** (stages 7–8). Loader code uses "Split Router" (S7) and "Writers" (S8) for the same logical steps.

---

## 5. Three data flows (from code)

| Flow  | Name                   | Sources                                    | Truth / Unified Intelligence Layer                                                                                 | Implementation                                                                                           |
| ----- | ---------------------- | ------------------------------------------ | ------------------------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------- |
| **A** | Structured Tool Data   | Webhooks, polling from connected tools     | **Yes** — Connector → Loader → Normalizer → Unified Intelligence Layer                                             | `services/loader/src/lib/flowA.ts`: store raw → pipeline (normalize) → spine                             |
| **B** | Unstructured Documents | Document loaders, chunked + embedded       | **Yes** — Ingest → entity linking → Unified Intelligence Layer (e.g. context_extractions, files); Knowledge linked | Knowledge service: document ingestion, chunks/embeddings; Flow B never writes to UIL without entity link |
| **C** | AI Chat via MCP        | AI providers (Claude, ChatGPT, Perplexity) | **No** — ALWAYS HITL; never writes to Unified Intelligence Layer or Entity 360                                     | `services/think/src/cognitive-brain.ts`: Flow C writes to Knowledge only; "Flow C NEVER writes to spine" |

**Truth boundary (from docs/code):** Flows A and B directly update the Unified Intelligence Layer. Flow C is knowledge-first and does not directly create truth rows. Entity 360 = Unified Intelligence Layer + Knowledge + Signals (Flow A + B baseline), with optional curated Knowledge UI linkage when tenant configuration enables it.

**Request path and wiring:** Gateway path → Worker → stores for each flow are in [HARDENING_AND_WIRING.md](HARDENING_AND_WIRING.md) (Flow A, B, C table and §2 Cognitive loop wiring).

---

## 6. Govern (hard gate)

From `public/context.json`:

- **Type:** HARD GATE
- **Rule:** No token = No execution. No exceptions.
- **Token lifecycle:** ISSUED, PENDING, APPROVED, DENIED, EXECUTED, EXPIRED, ARCHIVED

Auth header for actions: `x-approval-token` (Govern gate).

---

## 7. L1 — Context-aware workspace (from code)

**View model:** Two views only — **Personal** (`contentDomain = "PERSONAL"`) and **Work** (domain from L0 + `?domain=`). Work modules are domain-scoped via `CTXEnum`.

**Context enum (CTXEnum)** — `apps/web/src/components/spine/types.ts`:

- CTX_CS, CTX_SALES, CTX_SUPPORT, CTX_PM, CTX_MARKETING, CTX_BIZOPS
- CTX_TECH, CTX_HR, CTX_FINANCE, CTX_LEGAL
- CTX_REVOPS, CTX_PRODUCT, CTX_SUPPLY_CHAIN, CTX_SERVICE_OPS, CTX_EXECUTIVE

**L1 modules (L1Module)** — same file:

Home, Projects, Accounts, Contacts, Meetings, Docs, Tasks, Calendar, Notes, Knowledge Space, Team, Pipeline, Risks, Expansion, Analytics, Integrations, AI Chat, Settings, Subscriptions, Profile, Campaigns, Workflows, Deals, Forecasting, Activities, Quotes, Attribution, Forms, Social, Email Studio, Blog, SEO, Media Library, Pages, Theme, Website, RBAC, Approvals, Admin.

**CTX → modules mapping** — `apps/web/src/components/workspace-shell.tsx` (`CTX_MODULES`):

| CTX           | Example modules                                                                                                                                 |
| ------------- | ----------------------------------------------------------------------------------------------------------------------------------------------- |
| CTX_CS        | Home, Accounts, Contacts, Meetings, Docs, Tasks, Calendar, Risks, Expansion, Analytics, Workflows, Projects                                     |
| CTX_SALES     | Home, Pipeline, Deals, Accounts, Contacts, Forecasting, Activities, Quotes, Meetings, Tasks, Calendar, Docs, Analytics                          |
| CTX_MARKETING | Home, Campaigns, Email Studio, Social, Attribution, Forms, Blog, SEO, Pages, Media Library, Theme, Website, Analytics, Contacts, Docs, Calendar |
| CTX_BIZOPS    | Home, Projects, Accounts, …, Pipeline, Risks, RBAC, Approvals, Admin                                                                            |
| …             | (one list per CTX)                                                                                                                              |

**Domain deep-dives** — `apps/web/src/components/domains/domain-types.ts` (`DomainId`):

integratewise-apac, personal, account-success, revops, salesops, marketing, support, finance, legal, hr, tech, custom-dynamic.

**Content routing:** `L1ModuleContent` (`l1-module-content.tsx`) maps each `L1Module` to a view component (e.g. Pipeline → SalesPipeline, Docs/Knowledge Space → DocumentStorage, Approvals → ApprovalWorkflows). Domain shells (e.g. PersonalShell, AccountSuccessShell, RevOpsShell) provide domain-specific nav and content.

### 7.1 12 × 11 — Twelve Departments × Eleven Industries

**Target:** **12 × 11** — 12 Departments (functional axes) × 11 Industries (vertical schema extensions). The Unified Intelligence Layer uses a **two-axis model**: not a flat list of domains. Department = functional layer (metrics, connectors, workspace modules). Industry = schema layer (entities, compliance, regulatory). Composed result = e.g. **Sales × Healthcare** → Sales pipeline/deals enriched with Healthcare entities (Patient, Provider, Claim, HIPAA). Depth Matrix and tenant UIL (spine) config define what is unlocked per department and industry.

**12 Departments** (horizontal — functional behaviour):

| #   | Department           | Happy path completed =                                                                                                 |
| --- | -------------------- | ---------------------------------------------------------------------------------------------------------------------- |
| 1   | **Sales**            | Pipeline + AI-highlighted deals; AE Today; deal drill-down + AI next steps; approve/reject in tools.                   |
| 2   | **Marketing**        | Campaigns/attribution; Personal campaign tasks + AI; approval queue for budget/channel.                                |
| 3   | **RevOps**           | Unified pipeline/forecast/risk; first AI recommendation in approval queue; weekly forecast review with approve/reject. |
| 4   | **Customer Success** | Health/churn/renewal in Work; Personal Today from Work signals; CS approval queue for outreach.                        |
| 5   | **Support**          | Queues/SLAs; AI backlog and recurring issues; approve routing/escalation; tickets, CSAT, knowledge base.               |
| 6   | **Engineering**      | Sprints, incidents, deploys; priorities from Work; governance for reprioritization/beta.                               |
| 7   | **Product**          | Features, roadmap, usage analytics; Work priorities; governance for roadmap/beta.                                      |
| 8   | **Finance**          | Invoices, AR/AP, rev rec, cash flow; AI forecasts; governance for budget/terms; audit.                                 |
| 9   | **Legal**            | Contracts, clauses, obligations, compliance; approval queue for terms/clauses.                                         |
| 10  | **HR**               | HRIS, comp bands, engagement, attrition risk; approval queue for comp/headcount.                                       |
| 11  | **Supply Chain**     | Orders, inventory, suppliers, fulfilment; AI renewals/anomalies; approval queue for spend/renewals.                    |
| 12  | **Service Ops**      | Field service, work orders, asset management; AI-backed routing; approval queue where applicable.                      |

**11 Industries** (vertical — schema extensions; from SPINE_AS_FOUNDATION_ARCHITECTURE):

| #   | Industry                  | Schema extensions (examples)                    |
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

**Composition (Resource Types + Traits):** Industry = base schema; Department = functional layer. Example: **Healthcare × Sales** → Sales entities (pipeline, deals, forecasting) + Healthcare schema (Patient, Provider, Claim, HIPAA). Tenant onboarding selects department(s) and industry; Unified Intelligence Layer schema = f(industry, department).

**Audience across all industries:** Coverage extends to **Business users** (12 departments, department-scoped workspace), **Executives** (CTX_EXECUTIVE, cross-cutting analytics and governance), and **IT admins** (Admin, RBAC, tenant config, connectors) — in **every** of the 11 industries. Same spine, same strict schema, industry-aware config for all personas.

**Per 12×11 wiring:** For each **department**: (1) workspace-config / nav, (2) role-domain modules.ts + loader, (3) content router → real view, (4) connectors + pipeline for that department’s entity types, (5) THINK → GOVERN → HITL → ACT + audit visible. For each **industry**: schema extensions (migrations, canonical fields, Loader/Normalizer mapping) so that department views can show industry-specific entities and compliance. **Design status:** track coverage in **[DESIGN_SOURCES_INTEGRATION.md](DESIGN_SOURCES_INTEGRATION.md)** (12 departments table, 11 industries table, optional 12×11 matrix); `docs/DEPARTMENTS_INDUSTRIES_SPINE_MODEL.md` for 12×11 model.

**Happy path wiring (12 departments):** see **[HAPPY_PATH_WIRING_12_DEPARTMENTS.md](HAPPY_PATH_WIRING_12_DEPARTMENTS.md)** for per-department happy path definition, CTX → DomainId, nav, and code locations.

**Spine schema growth:** The spine schema grows per tenant (syncs, new connectors; at least weekly). The router merges **baseline (industry × department)** with **tenant-grown state** from `spine_schema_registry` so resolution picks up new entity types and fields without a deploy. See **[SPINE_SCHEMA_GROWTH_AND_ROUTER.md](SPINE_SCHEMA_GROWTH_AND_ROUTER.md)**.

**Reference:**[SPINE_AS_FOUNDATION_ARCHITECTURE.md](SPINE_AS_FOUNDATION_ARCHITECTURE.md) §12 Departments × 11 Industries; `.cursor/rules/user-journey-copilot.mdc`; [DEPARTMENTS_INDUSTRIES_SPINE_MODEL.md](DEPARTMENTS_INDUSTRIES_SPINE_MODEL.md); [HAPPY_PATH_WIRING_12_DEPARTMENTS.md](HAPPY_PATH_WIRING_12_DEPARTMENTS.md); [SPINE_SCHEMA_GROWTH_AND_ROUTER.md](SPINE_SCHEMA_GROWTH_AND_ROUTER.md).

---

## 8. L2 — Cognitive components (from code)

**L2Component** — `apps/web/src/components/spine/types.ts`:

Truth (UIL) UI, ContextUI, KnowledgeUI, Evidence Drawer, Signals, Think, Act, HITL, Govern, Adjust, Repeat, Audit Trail, Agent Config, Digital Twin.

These are the 14 cognitive components; they consume L3 outputs and render in the workspace (e.g. Intelligence Overlay, approval queues, evidence drawer).

---

## 9. API route map (from gateway code)

All traffic goes through the Gateway. Path prefix → target (Worker or internal).

| Path prefix                           | Target           | Worker / handler                                                                                        |
| ------------------------------------- | ---------------- | ------------------------------------------------------------------------------------------------------- |
| /api/v1/billing                       | INTERNAL_BILLING | billing (in-process)                                                                                    |
| /api/v1/tenants                       | INTERNAL_TENANTS | tenants (in-process)                                                                                    |
| /api/v1/analytics                     | BFF              | integratewise-bff                                                                                       |
| /api/v1/agents                        | INTELLIGENCE     | integratewise-intelligence                                                                              |
| /api/v1/connectors, /api/v1/connector | CONNECTOR        | integratewise-connector                                                                                 |
| /api/v1/pipeline                      | PIPELINE         | integratewise-pipeline                                                                                  |
| /api/v1/intelligence                  | INTELLIGENCE     | integratewise-intelligence                                                                              |
| /api/v1/cognitive/spine               | PIPELINE         | integratewise-pipeline                                                                                  |
| /api/v1/cognitive/evidence            | BFF              | integratewise-bff                                                                                       |
| /api/v1/cognitive/memories            | KNOWLEDGE        | integratewise-knowledge                                                                                 |
| /api/v1/cognitive/signals             | INTELLIGENCE     | integratewise-intelligence                                                                              |
| /api/v1/cognitive/think               | INTELLIGENCE     | integratewise-intelligence                                                                              |
| /api/v1/cognitive/act                 | INTELLIGENCE     | integratewise-intelligence                                                                              |
| /api/v1/cognitive/govern              | INTELLIGENCE     | integratewise-intelligence                                                                              |
| /api/v1/cognitive/context-to-truth    | INTELLIGENCE     | integratewise-intelligence                                                                              |
| /api/v1/cognitive/hitl                | BFF              | integratewise-bff                                                                                       |
| /api/v1/brainstorm                    | INTELLIGENCE     | integratewise-intelligence                                                                              |
| /api/v1/knowledge                     | KNOWLEDGE        | integratewise-knowledge                                                                                 |
| /api/v1/workspace                     | BFF              | integratewise-bff                                                                                       |
| /api/v1/cognitive/twin                | INTELLIGENCE     | integratewise-intelligence                                                                              |
| /api/v1/cognitive/insights            | INTELLIGENCE     | integratewise-intelligence                                                                              |
| /api/v1/cognitive/audit               | BFF              | integratewise-bff                                                                                       |
| /api/v1/cognitive/agents              | INTELLIGENCE     | integratewise-intelligence                                                                              |
| /api/v1/l2                            | L2               | integratewise-l2                                                                                        |
| /ws, /sse, /stream                    | BFF              | integratewise-bff                                                                                       |
| /admin                                | INTERNAL_ADMIN   | admin (in-process)                                                                                      |
| /webhooks/billing                     | INTERNAL_BILLING | billing (in-process)                                                                                    |
| /webhooks, /webhooks/:provider        | WEBHOOK_INGRESS  | integratewise-webhook-ingress (hubspot, salesforce, stripe, github; CONNECTOR fallback if not deployed) |
| /oauth                                | INTERNAL_TENANTS | tenants (in-process; OAuth callback + tenant resolve)                                                   |

**Auth headers (context.json):** Authorization (Bearer JWT, required), x-tenant-id (required), x-view-context (optional), x-idempotency-key (writes), x-approval-token (actions).

**Gateway bindings (wrangler.toml):** Service bindings: CONNECTOR, PIPELINE, INTELLIGENCE, KNOWLEDGE, BFF, L2, WEBHOOK_INGRESS. KV: RATE_LIMITS, SESSIONS, SIGNAL_CACHE, METRICS.

---

## 10. Data stores (from context.json)

| Store                              | Type                | Purpose                          |
| ---------------------------------- | ------------------- | -------------------------------- |
| Unified Intelligence Layer (spine) | Supabase PostgreSQL | Single source of truth           |
| Context Store                      | Supabase pgVector   | Unstructured document embeddings |
| Knowledge Store                    | Supabase PostgreSQL | AI session summaries             |
| Operations Store                   | Immutable audit log | All actions + evidence           |
| Object Storage                     | Cloudflare R2       | Files, documents, exports        |
| Edge State                         | Cloudflare D1       | Hot cache for fast reads         |

---

## 11. Unified Intelligence Layer flow (code rule)

- **Connector** (Flow A) → **Loader** (8 stages) → **Normalizer** → **Unified Intelligence Layer** (spine).
- **Flow B:** Doc/context ingestion → entity linking → Unified Intelligence Layer (context_extractions, files) + Knowledge.
- **Flow C:** AI sessions → Knowledge only; never Unified Intelligence Layer.
- **Unified Intelligence Layer objects (context.json):** Goal, Metric, Outcome, Intervention. Rule: No metric without goal_refs.

---

## 12. Infrastructure (from context.json)

- **Auth:** Supabase Auth (Google SSO, GitHub SSO, email/password)
- **Database:** Supabase PostgreSQL with RLS
- **Compute:** Cloudflare Workers
- **Hosting:** Cloudflare Pages
- **Queues:** Cloudflare Queues
- **Secrets:** Doppler (189+ secrets); production: Cloudflare (Pages env, Wrangler secrets)
- **Workflows:** n8n (self-hosted) — from context.json
- **Status:** LOCKED
- **App domain:** https://app.integratewise.ai (SPA); API via Gateway (e.g. https://gateway.integratewise.ai).

---

## 13. Queues & DLQ (from code)

Pipeline and connector-sync use Cloudflare Queues; failures go to DLQ after bounded retries.

| Queue / binding | Producer                          | Consumer                           | Purpose                                 |
| --------------- | --------------------------------- | ---------------------------------- | --------------------------------------- |
| PIPELINE_QUEUE  | Connector-sync, webhook handlers  | Normalizer (8 stages, stage field) | Work distribution per pipeline stage    |
| SYNC_QUEUE      | Cron / scheduler                  | Connector-sync                     | Connector sync jobs (tenant + provider) |
| DLQ_QUEUE       | Normalizer (after max retries)    | DLQ consumer (log + store)         | Poison messages; terminal queue         |
| ops.dlq         | Intelligence / Think (on failure) | DLQ consumer                       | Cognitive-path failures                 |

**Retries:** Normalizer uses 3 attempts, delay 30s × (attempt + 1), then send to DLQ. Message envelope: tenant_id, correlation_id, stage, payload, metadata (attempt, received_at). See `docs/EVENT_DRIVEN_QUEUE_CHECKLIST.md`.

---

## 14. Spaces, hydration, agents (from context.json)

**Spaces:** personal (Private OS), work (Domain-scoped), team (when team access granted).

**Hydration:** Model = Progressive. Buckets: B0 Identity → B1 Context → B2 First Tool → B3 First Hydration → B4 Multi-Tool → B5 AI Connected → B6 Team Activated → B7 Full Intelligence. Params: density_threshold 0.40, fixed_home_blocks 5.

**Domain agents (examples):** SuccessPilot, ChurnShield, VaultGuard, DataSentinel, ArchitectIQ, TemplateForge, DealDesk. Colony: Orchestrator, Specialists, Executor; rule — Executor ALWAYS triggers Govern before execution.

**Agent principles (context.json):** Approval-first always; goal-linked signals (no signal without goal_refs[]); evidence-backed proposals (every action includes evidence_refs[]); colony never bypasses Govern; no autonomous execution.

**Seed roles:** Customer Success, Sales, RevOps, Marketing, Product Engineering.

**Connectors (context.json):** Categories — CRM, Project Management, Communication, Documents, Analytics, Support, Calendar, Custom. Sync strategies: Webhook (real-time), Polling (scheduled), Manual import. Auth: OAuth 2.0 (primary).

---

## 15. MCP & Python intelligence (from context.json)

**MCP:** server_url (e.g. n8n MCP). Flow: AI Chat → MCP discovers tools → Connector reads (RBAC-gated) → AI proposes write → Govern approval → Connector executes → Pipeline normalizes. Tools include: query_context, create_task, trigger_workflow, analyze_with_python.

**Python intelligence:** FastAPI service for Unified Intelligence Layer–shaped (spine-shaped) analysis; used by pipeline and MCP only. Placement: after pipeline sectorize (stage 8); Normalizer/BFF call POST /analyze. Payload shape: signal_id, spine_id, workspace_id, domain_schema, hydration_bucket, entity_snapshot, recent_context, recent_knowledge. Response: recommended_action, confidence, reasoning, requires_approval, auto_execute. Rule: Unified Intelligence Layer remains SSOT; Python receives only UIL-derived or aggregated data; all execution behind Govern/HITL/Act. Code: `apps/dev-portal/python-intelligence/`. Env: PYTHON_INTELLIGENCE_URL, ENABLE_PYTHON_ANALYSIS.

---

## 16. No-Hallucination Library (from docs/code)

Grounding assets so AI answers from source of truth only: `public/llm.txt`, `public/context.json`, `public/.well-known/ai-context.json`. Served at documented URLs (e.g. https://integratewise.ai/...). See `public/NO_HALLUCINATION_LIBRARY.md`.

---

This document is the **product architecture as implemented in code**. For deeper pipeline/queue/Unified Intelligence Layer design, see [SPINE_AS_FOUNDATION_ARCHITECTURE.md](SPINE_AS_FOUNDATION_ARCHITECTURE.md) and [../EVENT_DRIVEN_QUEUE_CHECKLIST.md](../EVENT_DRIVEN_QUEUE_CHECKLIST.md). For deployment and secrets, see [../GETTING_STARTED.md](../GETTING_STARTED.md) and Cloudflare (Pages env, Wrangler secrets).

---

# Part II — Deep dive (code-level)

The following sections are **code-level** detail: envelope shapes, key types, service internals, and path rewrites. Use for implementation and debugging.

---

## 17. Frontend: API client & auth (from code)

**Init:** `initApiClient({ getAccessToken, getTenantId, getViewContext })` — called from App after auth/workspace. Every request sends `Authorization: Bearer <token>`, `x-tenant-id`, `x-view-context` (from `_viewContextRef` / `getViewContextValue()`). Optional: `x-idempotency-key`, `x-approval-token` for writes/actions. Base URL: `VITE_API_BASE_URL`; stream: `VITE_STREAM_URL` or derived from API base.

**Workspace API** (`api-client.ts`): `workspace.initialize(params)` → POST `/api/v1/workspace/initialize` (L0→L3; persists tenant UIL/spine config). `workspace.initializeSpine(params)` → POST `/api/v1/workspace/initialize-spine`. `workspace.getTenantConfig()` → GET `/api/v1/workspace/tenant-config` (returns tenant_id, domains, active_ctx, schema_version, depth_matrix_snapshot, connected_connectors). `workspace.dashboard(domain)`, `workspace.space(spaceType)`, `workspace.view(viewId)`, `workspace.navigation()`. `workspace.getAIContextUrls()` → discovery + grounding URLs. `workspace.pythonAnalyze(payload)` → POST `/api/v1/workspace/python/analyze` (UIL/spine-shaped payload → recommended_action, confidence, reasoning, requires_approval, auto_execute).

**Pipeline API:** `pipeline.entities(params)`, `pipeline.entity(entityId)`, `pipeline.status()`, `pipeline.schema(entityType)`, `pipeline.completeness(entityId)`.

**Connector API:** `connector.list()`, `connector.listOAuth()`, `connector.catalog()` (id, name, domain, category, authType), `connector.authorize(provider)`, `connector.disconnect(provider)`, `connector.status(provider)`, `connector.callback(provider, code, state)`.

**Knowledge API:** `knowledge.search(query, params)`, `knowledge.documents(params)`, `knowledge.upload(file, metadata)`, `knowledge.sessions(params)`.

**Cognitive API:** `cognitive.spineEntities(params)`, `cognitive.evidence(entityId)`, `cognitive.signals(params)`, `cognitive.think(params, callbacks)` (SSE stream POST `/api/v1/cognitive/think/analyze`), `cognitive.hitlQueue()`, `cognitive.hitlAction(actionId, decision, reason)`, `cognitive.act(actionId, approvalToken)`, `cognitive.policies()`, `cognitive.contextToTruth(params)`, `cognitive.twinProactive()`, `cognitive.twinMemories(params)`, `cognitive.twinAct(params)`, `cognitive.insights(params)`, `cognitive.insightsDaily()`, `cognitive.insightsWorkflowIdeas()`.

**Intelligence API:** `intelligence.signals(params)`, `intelligence.situations()`, `intelligence.agents()`.

**App auth flow:** `App.tsx` — auth state: `login` | `signup` | `onboarding` | `overview` | `workspace`. If `authMethods.user` and `user.user_metadata.onboarding_complete` → workspace; else → onboarding. OAuth callback: path `/oauth/callback/:provider` → `connector.callback(provider, code, state)` then replaceState to `/app`.

---

## 18. Frontend: Unified Intelligence Layer client & stream (from code)

**UIL client** (`spine-client.tsx`): L1 reads data via `useSpine()` / projection hooks. Flow: L1 → useSpineProjection() → Unified Intelligence Layer API (or Supabase edge function) → SSOT. Exposes readiness types: `ReadinessState` (off | adding | seeded | live), `ReadinessBucket`, `DepartmentReadiness`. Provenance: `sourceToolId`, `sourceToolName`, `rawId`, `syncedAt`, `confidence`.

**Stream client** (`stream-client.ts`): Real-time via BFF. `SignalStream(tenantId, userId, channels, getToken)` — WebSocket to `/stream/ws/signals` (or `/ws/signals` if base already contains `/stream`). Query params: tenantId, userId, channels, token. Message types: signal, presence, update, notification, cursor, typing, analytics. `createSignalStream()` helper for subscribe/unsubscribe. Status: connecting | connected | disconnected | error.

---

## 19. Key types (from spine/types.ts)

**GoalRef:** id, type (CLIENT | BUSINESS | USER), label, weight, orgType?, impact? (HIGH | MEDIUM | LOW), alignmentScore?.

**ApprovalToken:** token, issuedAt, expiresAt, scope[], governId.

**HITLProposal:** id, action, reasoning, confidence, goalImpact, status (PENDING | APPROVED | DENIED | REVISED), token?.

**SpineEntity:** id, type, goal_refs[], provenance, data.

**ViewContext:** activeCtx (CTXEnum), viewMode (PERSONAL | ACCOUNT | BUSINESS), activeGoalId?, inheritancePath[], orgType?, activeLens? (PROVIDER | CLIENT).

**IntelligenceAlert:** id, severity (critical | warning | info), title, message, source, timestamp, actionLabel?, dismissed?.

---

## 20. Normalizer deep (from code)

**Env:** PIPELINE*QUEUE, KNOWLEDGE_QUEUE, ACCELERATOR_QUEUE, INTELLIGENCE_QUEUE, SIGNAL_QUEUE?, DLQ_QUEUE, SPINE (Fetcher), D1?, SIGNAL_CACHE?, METRICS?, SUPABASE*\*, PYTHON_INTELLIGENCE_URL?, ENABLE_SIGNALS?, ENABLE_PYTHON_ANALYSIS?.

**Stages array:** `['analyze','classify','filter','refine','extract','validate','sanity','sectorize']`.

**DOMAIN_TO_ENTITY_TYPES (Adaptive UIL / spine config):** SALES (account, contact, deal, opportunity, activity, campaign), REVOPS (+ pipeline_stage, forecast, quota), CUSTOMER_SUCCESS/CSM (account, contact, ticket, engagement, contract, risk_register, success_plan, stakeholder_outcome, task), FINANCE (invoice, subscription, payment, customer), BIZOPS, PRODUCT_ENGINEERING (sprint, deployment, incident, project), SERVICE (ticket, contact, account). TENANT_DOMAIN_TO_KEY: CSM→CUSTOMER_SUCCESS, ENGINEERING→PRODUCT_ENGINEERING, SUPPORT→SERVICE, PROJECTS→BIZOPS.

**getTenantAllowedEntityTypes(env, tenantId):** GET `tenant_spine_config?tenant_id=eq.<id>&select=domains` → expand domains via DOMAIN_TO_ENTITY_TYPES → return Set of allowed entity_type. Filter stage drops message if entity_type not in set.

**processStage:** analyze → detectEntityType, stamp \_entity_type, \_analyzed_at. classify → \_priority (deal→high else normal), \_classified_at. filter → allowed entity types + data age &lt; 90 days (except account/contact). refine → normalizeFields(payload, source). extract/validate/sanity → pass-through (TODO embeddings, dedup, AI anomaly). sectorize → handled after return by sectorize().

**sectorize():** Build entities array (entity_type, name, source, source_id, data). POST to SPINE `https://spine/v1/spine/{entity_type}` with tenant_id, entities, trace_id (primary path; `/api/write` legacy compatibility remains). On success: resolveHydrationBucket, optional Entity360 cache (D1 entity360_cache), callPythonIntelligence (if ENABLE_PYTHON_ANALYSIS), enqueue SIGNAL_QUEUE/INTELLIGENCE_QUEUE. PipelineMessage: stage, tenant_id, source, source_type, payload, metadata (trace_id, attempt, received_at).

---

## 21. Loader & pipeline deep (from code)

**Loader pipeline flow:** Webhook/source → run8StagePipeline (in pipeline-stages) → call Normalizer (POST /v1/normalize or queue). On failure Normalizer handles DLQ; Loader returns PipelineResult (success, entity_type, entity_id?, errors?, dlq?).

**PipelineContext env:** NORMALIZER_URL, STORE_URL, DATABASE_URL?, FILES? (R2), THINK_QUEUE?, DB? (D1), COGNITIVE_EVENTS_URL?, SUPABASE_URL?, SUPABASE_SERVICE_ROLE_KEY?. getTenantAllowedDomainKeys(env, tenantId) from tenant_spine_config.domains (same pattern as Normalizer).

**CANONICAL_FIELDS (pipeline-stages.ts):** Per-domain maps of source field names → Unified Intelligence Layer (spine) column names. Domains: crm, engineering, support, csm, marketing (and others). Example: crm firstname/firstName→first_name, dealname→deal_name, amount/value→amount.

**DOMAIN_MAP (source → domain):** hubspot/salesforce/pipedrive→crm, slack/discord/teams→communication, github/gitlab/linear/jira/asana→engineering, stripe/chargebee/paddle→billing, zendesk/intercom/freshdesk→support, notion/google/confluence→productivity, mixpanel/amplitude/segment→analytics, mailchimp/sendgrid→marketing.

**PipelineEnvelope:** raw, fingerprint (SHA-256), meta (source, tenant_id, request_id, received_at, data_kind, domain, sensitivity, pii_fields, entity_type, is_duplicate, validation_errors, validation_warnings), canonical, write_plan (UIL/spine, context_store, audit, targets), children. data_kind: entity | activity | event | file | unknown.

**PIPELINE_ERROR_CODES:** PIPE_S1_001 … PIPE_S8_002 per stage (fingerprint, classifier, dedup, tenant, split, mapping, required, type, routing, write, queue).

---

## 22. Spine-v2 (Unified Intelligence Layer backend) & BFF deep (from code)

**Spine-v2 write:** Primary route POST `/v1/spine/{entity_type}` with body `{ tenant_id, entities[], trace_id }`; legacy `/api/write` is supported for compatibility. For mapped types, writes route to schema tables via `ENTITY_TYPE_TO_TABLE` with conflict key `tenant_id,<table_pk>`; fallback is `public.entities` (`tenant_id,source,source_id`). Optional: recordFieldObservations → RPC `record_spine_field_observation` (adaptive spine registry). getSupabase(env, tenantId) with x-tenant-id header.

**BFF/Workflow routes (workflow/src/index.ts):** POST `/api/v1/workspace/initialize` → initializeWorkspace. GET `/api/v1/workspace/tenant-config` → getTenantSpineConfig. GET `/api/v1/workspace/ai-context` → getAIContextUrls. POST `/api/v1/workspace/python/analyze` → proxyPythonAnalyze. GET `/api/v1/workspace/projection/:dept` → getProjection. GET `/api/v1/workspace/readiness` → getReadiness. GET `/api/v1/workspace/dashboard?domain=` → getDashboard. GET `/api/v1/workspace/entities` → proxy to SPINE. GET/POST `/api/v1/cognitive/hitl/queue` → getApprovalQueue, handleApproval (action_id, decision). GET `/api/v1/cognitive/audit` → getAuditLog. GET `/stream/events` → streamEvents (SSE). Durable Object proxies: /hitl/create|resolve|status|count (and /api/v1/cognitive/hitl/\*). Env: SPINE, KNOWLEDGE, THINK, ACT?, ACT_QUEUE, HITL_GATE (DurableObjectNamespace), SIGNAL_STREAM?, PRESENCE?, ROOM?, LIBRARY_BASE_URL?, PYTHON_INTELLIGENCE_URL?.

---

## 23. Intelligence / Think routes (from code)

**Think (index.ts):** GET `/v1/signals`, GET `/v1/situations`, POST `/v1/think/analyze`. GET `/v1/accelerator/health-score`, `/v1/accelerator/churn-prediction`, `/v1/accelerator/revenue-forecast`, `/v1/accelerator/pipeline-velocity`, `/v1/accelerator/nps-analysis`, `/v1/accelerator/data-quality`, `/v1/accelerator/registry`. POST `/v1/decide`.

**Cognitive-brain (cognitive-brain.ts):** POST `/v1/brainstorm`. POST `/v1/cognitive/context-to-truth` (Flow C context-to-truth). GET `/v1/cognitive/context-to-truth/:sessionId`. GET `/v1/twin/proactive`, GET `/v1/twin/memories`, POST `/v1/twin/act`. GET `/v1/insights`, `/v1/insights/daily`, `/v1/insights/workflow-ideas`. GET `/v1/status`. Flow C: session ingestion writes to Knowledge only; never to Unified Intelligence Layer. DLQ consumer for failed cognitive messages.

**Gateway rewrites to Intelligence:** /api/v1/intelligence/signals→/v1/signals, /api/v1/intelligence/situations→/v1/situations, /api/v1/cognitive/think/analyze→/v1/think/analyze, /api/v1/cognitive/act/execute→/act/execute, /api/v1/cognitive/govern/policies→/v1/policies, /api/v1/cognitive/twin→/v1/twin, /api/v1/cognitive/insights→/v1/insights. Agents: /api/v1/agents/colony/_→/colony/_, /api/v1/agents/(research|analyst|writer|planner|executor)→/agent/:role.

---

## 24. Knowledge & Gateway path rewrites (from code)

**Knowledge (Gateway → Knowledge worker):** /api/v1/knowledge/search→/knowledge/search. /api/v1/knowledge/sessions→/knowledge/search/sessions. /api/v1/knowledge/upload→/v1/store/upload. /api/v1/knowledge/ingest→/v1/knowledge/ingest. /api/v1/knowledge/processing-status/_, extraction-feedback, reprocess/_, triage*, documents, topics*, memories* → /v1/knowledge/* or /v1/triage\*. /api/v1/cognitive/memories→/v1/knowledge/memories.

**Connector (Gateway):** /api/v1/connectors/catalog (50 connectors), /api/v1/connectors/list, /api/v1/connector/list → tenantsApp. /api/v1/connectors/:id/authorize, callback, disconnect, status → tenantsApp /v1/connectors/:id/_. Legacy /api/v1/connector/sync/:provider → 501 (use webhook/scheduled sync). Other /api/v1/connector/_ → CONNECTOR binding.

**Billing (Gateway):** /api/v1/billing/entitlements/_→/v1/entitlements/_, usage→/v1/usage, invoices/_→/v1/invoices/_, subscriptions→/v1/subscriptions/*. /webhooks/billing/*→/v1/billing/webhooks/\*.

**Gateway entry:** API_PREFIXES: /api/, /webhooks/, /admin/, /stream/, /health, /metrics/, /app, /oauth/. Non-API routes pass through to origin. /pricing → 301 to app.integratewise.ai. CORS: ALLOWED_ORIGINS, Access-Control-Allow-Headers include x-correlation-id, x-view-context, x-approval-token.

---

## 25. Cognitive / L2 backend flow (summary)

**Think → Govern → Act:** Frontend calls cognitive.think (stream), then HITL queue (get list, approve/deny with action_id, decision, reason), then cognitive.act(actionId, approvalToken). BFF: getApprovalQueue, handleApproval; on approve can enqueue to ACT_QUEUE. Intelligence Worker: think/analyze, govern/policies, act/execute. Evidence and audit: BFF cognitive/evidence, cognitive/audit.

**Entity 360:** Built from Unified Intelligence Layer + Knowledge + Signals (Flow A + B only). Normalizer sectorize can refresh Entity360 and write cache (D1); Python Intelligence receives UIL-shaped (spine-shaped) payload (signal_id, spine_id, workspace_id, domain_schema, hydration_bucket, entity_snapshot, recent_context, recent_knowledge) and returns recommended_action, confidence, reasoning, requires_approval, auto_execute.

---

## 26. Gateway auth & security (from code)

**Applied to:** All requests matching API_PREFIXES except health/metrics and public routes. Order: CORS → webhook/pricing handling → **auth** → rate limit → route.

**JWT:** Authorization must be `Bearer <token>`. Gateway calls `SUPABASE_URL/auth/v1/user` with the token and `SUPABASE_SERVICE_ROLE_KEY`. Non-ok → 401 Invalid token. User object: `id`, `user_metadata.tenant_id`, `user_metadata.role`.

**Tenant isolation:** `x-tenant-id` is **not** trusted from the client for tenant selection. Tenant comes from JWT: `user.user_metadata.tenant_id`. If both header and JWT have tenant_id they must match (mismatch → 403 Tenant mismatch). If header has tenant but JWT does not → 403 Tenant context must come from JWT claims. If no tenant in JWT → 400 No tenant context. Gateway then sets `x-tenant-id` on the forwarded request from JWT (enrichedHeaders).

**Enriched headers:** Gateway adds/overwrites on the request to downstream: `x-tenant-id` (from JWT), `x-user-id` (user.id), `x-user-role` (user_metadata.role or 'member').

**Rate limit:** Key `{tenantId}:{user.id}:{minute}` in RATE_LIMITS KV. Limit 100 per key per 2-minute window; over → 429. Increment on each request.

**Paths that skip auth:** Health, metrics, and any path that returns before the auth block (e.g. pass-through to origin for non-API paths). Webhook and billing webhook paths are handled before the auth block and may use provider-specific verification instead of JWT.

---

## 27. Service deployment model (from code)

**Source:** `docs/REPO_STRUCTURE.md`. All service code lives under `services/`; the split is how they **run at runtime**.

| Kind          | Meaning                                                                               | Services                                                                                                                                                     |
| ------------- | ------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **Internal**  | Same process as Gateway; no separate Worker                                           | admin, billing, tenants                                                                                                                                      |
| **Bound**     | Deployed as own Worker; Gateway has binding and forwards                              | gateway, connector, pipeline, intelligence, knowledge, workflow (BFF), l2, webhook-ingress                                                                   |
| **Component** | Code in services/ but **bundled into** a consolidated Worker; not deployed standalone | normalizer, spine-v2 → **pipeline**; loader, mcp-connector, store → **connector**; think, act, govern, agents → **intelligence**; connector-sync → connector |

**Consolidation:** **Connector** Worker = Loader + MCP Connector + Store. **Pipeline** Worker = Normalizer + spine-v2. **Intelligence** Worker = Think + Act + Govern + Agents. Only spine-v2 holds Unified Intelligence Layer write credentials; Normalizer calls spine-v2 via binding.

**Webhook-ingress:** Separate Worker for real-time webhooks (HubSpot, Salesforce, Stripe, GitHub): receive → verify → enqueue to pipeline and/or broadcast. If not deployed, Gateway falls back to CONNECTOR for /webhooks.

---

## 28. Key Supabase tables (from code / migrations)

Referenced in spine-v2, normalizer, workflow, and sql-migrations. RLS and tenant isolation apply.

| Table / concept                                                | Purpose                                                                                                                        |
| -------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------ |
| **entities**                                                   | Unified Intelligence Layer (SSOT); upsert by tenant_id, source, source_id; entity_type, name, data, last_synced_at, updated_at |
| **tenant_spine_config**                                        | Adaptive UIL config; tenant_id, domains[]; used by Normalizer and Loader to resolve allowed entity types                       |
| **audit_log**                                                  | Operations store; spine-v2 writes on write; used for audit trail                                                               |
| **signals**                                                    | Signals store; tenant_id, severity, status (e.g. active)                                                                       |
| **actions**                                                    | Actions (e.g. pending_approval); tenant_id, status                                                                             |
| **connectors**                                                 | Connector status per tenant; tool_name, status, entity_count, last_sync_at                                                     |
| **spine_schema_registry** / **record_spine_field_observation** | Adaptive UIL field registry; record per tenant, entity_type, field_key, data_type, sample                                      |
| **decision_memory**                                            | Decision memory (think/learn); migrations 040                                                                                  |
| **profiles** / auth                                            | Supabase Auth + profiles (e.g. user_metadata.tenant_id, onboarding_complete)                                                   |

D1 (Edge): pipeline fingerprint/idempotency, entity360_cache (Normalizer), analytics tables (workflow/BFF). See sql-migrations/d1 and workflow D1 migrations.

---

## 29. Shared packages (from REPO_STRUCTURE)

| Package                 | Purpose                                                                                                                                                                                                                       |
| ----------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **types**               | Shared TypeScript types                                                                                                                                                                                                       |
| **config**              | Shared config (env, feature flags)                                                                                                                                                                                            |
| **rbac**                | Role-based access control                                                                                                                                                                                                     |
| **supabase**            | Supabase client and DB utilities                                                                                                                                                                                              |
| **connectors**          | Connector adapters and catalog (**50 connectors**: CRM, accounting, support, e‑commerce, communication, marketing, analytics, compliance, project management, productivity, AI, HR; see `packages/connectors/src/catalog.ts`) |
| **connector-utils**     | Connector helpers (tenant entity types, etc.)                                                                                                                                                                                 |
| **connector-contracts** | Connector API contracts                                                                                                                                                                                                       |
| **db**                  | Database utilities                                                                                                                                                                                                            |
| **lib**                 | Shared lib (db-gate, etc.)                                                                                                                                                                                                    |
| **api**                 | API client / shared API code                                                                                                                                                                                                  |
| **webhooks**            | Webhook verification/processing helpers                                                                                                                                                                                       |
| **accelerators**        | Accelerator logic                                                                                                                                                                                                             |
| **analytics**           | Analytics helpers                                                                                                                                                                                                             |
| **tenancy**             | Tenancy utilities                                                                                                                                                                                                             |

Apps and services depend on these via pnpm workspace. New shared types → packages/types; new shared runtime → packages/<name>.

---

## 30. Related docs (entry points)

| Doc                                                                            | Purpose                                                                          |
| ------------------------------------------------------------------------------ | -------------------------------------------------------------------------------- |
| **CLAUDE.md**                                                                  | Agent navigation — structure, quick start, key files                             |
| **AGENTS.md**                                                                  | Cursor/agent instructions, invariants, next-phase priorities                     |
| **docs/README.md**                                                             | Doc index and source-of-truth pointers                                           |
| **docs/REPO_STRUCTURE.md**                                                     | Where to put new code; apps, services, packages layout; Internal/Component/Bound |
| **docs/API_ROUTES.md**                                                         | Route table derived from gateway ROUTES                                          |
| **docs/GETTING_STARTED.md**                                                    | Install, dev, build, deploy                                                      |
| **[ARCHITECTURE.md](ARCHITECTURE.md)**                                         | High-level structure and layers                                                  |
| **[SPINE_AS_FOUNDATION_ARCHITECTURE.md](SPINE_AS_FOUNDATION_ARCHITECTURE.md)** | Unified Intelligence Layer flow, 12 domains, flows, cognitive loop, depth matrix |
| **docs/EVENT_DRIVEN_QUEUE_CHECKLIST.md**                                       | Queues, DLQ, retries, logging, IntegrateWise mapping                             |
| **docs/ENGINEERING_COPILOT.md**                                                | Invariants, next-phase priorities, nav checklist                                 |
| **[DESIGN_SOURCES_INTEGRATION.md](DESIGN_SOURCES_INTEGRATION.md)**             | Per-domain status, nav checklist                                                 |
| **public/NO_HALLUCINATION_LIBRARY.md**                                         | Grounding assets (llm.txt, context.json, .well-known)                            |

---

## 31. Environment variables (Cloudflare direct deployment)

**Production:** Deployment is **Cloudflare direct** (GitHub connected to Cloudflare). Secrets and env are set in **Cloudflare** (Pages env vars for frontend; Wrangler secrets for Workers). No Doppler in the deploy pipeline.

**Frontend (Vite):** `VITE_API_BASE_URL` (Gateway URL), `VITE_STREAM_URL` (stream/SSE), `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`. Set in Cloudflare Pages → project → Environment variables. Local: `apps/web/.env.local` (gitignored).

**Gateway / Workers:** `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `ALLOWED_ORIGINS` (CORS). Optional: provider webhook secrets (e.g. `HUBSPOT_WEBHOOK_SECRET`, `STRIPE_WEBHOOK_SECRET`). **Python / pipeline:** `PYTHON_INTELLIGENCE_URL`, `ENABLE_PYTHON_ANALYSIS` (Normalizer/BFF). **BFF:** `LIBRARY_BASE_URL`, `PYTHON_INTELLIGENCE_URL`. Set via Wrangler secrets or Cloudflare Dashboard.

**Reference:** `docs/GETTING_STARTED.md`; Cloudflare Pages env and Workers bindings/secrets.

---

## 32. L2 — routes and mapping to services

**Mapping:** Gateway forwards all `/api/v1/l2` requests to the **L2** Worker (bound service). L2 is a **standalone** Worker; it does not call other IntegrateWise services. It uses **L2_INSIGHTS** KV when bound; otherwise returns demo data or in-memory state.

| Method | Path                                    | Purpose                                                                                                                                                                               |
| ------ | --------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| GET    | /api/v1/l2/insights                     | AI-derived insights for a view (query: viewId, userId). KV key: insights:{userId}:{viewId}. Demo: personal-today returns one seed insight.                                            |
| GET    | /api/v1/l2/recommendations              | Pending or decided recommendations (query: viewId, userId, status, limit). KV key: recs:{userId}:{viewId}.                                                                            |
| POST   | /api/v1/l2/recommendations/:id/decision | Record approve/reject for a recommendation (body: decision, reason?, actor?, viewId?). Persists to KV or in-memory for demo recs.                                                     |
| POST   | /api/v1/l2/events                       | Ingest Flow A/B/C and user actions (e.g. dismiss insight). Body: type, source, payload (action, insightId, userId), entityRefs?, timestamp?. Dismiss writes to KV dismissed:{userId}. |
| GET    | /api/v1/l2/health                       | Health check (service: l2).                                                                                                                                                           |

**Types (from code):** L2Insight (id, title, body, whyItMatters?, severity?, entities?, createdAt). L2Recommendation (id, title, description, evidenceRefs, evidenceSummary?, status pending|approved|rejected, suggestedAction?, entity?, decidedAt?, decidedBy?, reason?).

---

## 33. Webhook-ingress

**This repo:** `services/webhook-ingress` — Worker that receives provider webhooks (HubSpot, Salesforce, Stripe, GitHub), verifies signature, then enqueues to pipeline and/or broadcasts. Gateway routes `/webhooks` and `/webhooks/:provider` to WEBHOOK_INGRESS when deployed; else CONNECTOR.

**Full flow (receive → verify → enqueue → broadcast):** Detailed design and provider-by-provider flow may live in the **integratewise-brainstorming** or **integratewise-ai-workspace** repo or folder; this doc and `services/webhook-ingress` cover the Worker implementation in this repo.

---

## 34. D1 schema list (full)

**Unified D1** (`sql-migrations/d1/0001_unified_schema.sql`): Single D1 DB for edge consistency. All tables use tenant_id for isolation.

| Section                | Tables (examples)                                                                                                                                                                                                               |
| ---------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1 Gateway              | events, normalization_errors                                                                                                                                                                                                    |
| 2 Spine V2             | spine_entity_core, spine_entity_attributes, spine_entity_layers, spine_entity_completeness, spine_schema_registry                                                                                                               |
| 3 Cognitive Brain      | decision_memory, decision_patterns, trust_scores, source_reliability, simulation_models, simulation_requests, outcome_predictions, model_beliefs, reality_observations, drift_events, readiness_adjustments, autonomy_overrides |
| 4 Think                | signals, situations, action_proposals, evidence_refs, audit_logs, ai_session_memories                                                                                                                                           |
| 5 Act                  | action_runs (+ shared)                                                                                                                                                                                                          |
| 6 Knowledge            | document_chunks, chunk_embeddings, file_embeddings, session_embeddings, embeddings, files, file_versions, search_history                                                                                                        |
| 7 Normalizer           | canonical_entities, canonical_versions, entity_merges, idempotency_keys                                                                                                                                                         |
| 8 MCP Connector        | session_entity_links, spine_events                                                                                                                                                                                              |
| 9 Govern               | governance_policies, governance_rules, governance_audit_log                                                                                                                                                                     |
| 10 Loader              | processed_fingerprints, ai_sessions                                                                                                                                                                                             |
| 11 Store               | (shared with Knowledge)                                                                                                                                                                                                         |
| 12 IQ Hub              | ai_conversations, ai_messages, ai_memories, ai_session_summaries                                                                                                                                                                |
| 13 Agents              | agent_colony_runs                                                                                                                                                                                                               |
| 14 Workflow            | workflow_recommendations                                                                                                                                                                                                        |
| 15 Memory Consolidator | consolidated_memories, consolidation_runs, memory_links                                                                                                                                                                         |
| X Newsletter/Contact   | newsletter_subscribers, contact_submissions, support_tickets                                                                                                                                                                    |
| XI Billing             | product_skus, payment_transactions, tenant_subscriptions                                                                                                                                                                        |
| XII MCP KB             | kb_artifacts, kb_topic_policies                                                                                                                                                                                                 |

**Workflow BFF D1** (`services/workflow/d1_migrations/0000_analytics_tables.sql`): Analytics-only D1 for sub-100ms reads.

| Table               | Purpose                                                                                             |
| ------------------- | --------------------------------------------------------------------------------------------------- |
| conversion_events   | tenant_id, event_type, page_url, variant_id, test_id, funnel_step, visitor_id, session_id, metadata |
| ab_test_assignments | tenant_id, test_id, variant_id, visitor_id                                                          |
| funnel_sessions     | tenant_id, visitor_id, funnel_id, current_step, steps_completed                                     |
| performance_metrics | tenant_id, session_id, url, cls, fid, fcp, lcp, ttfb, inp, page_load_time, etc.                     |
| daily_aggregates    | tenant_id, date, metric_type, metric_key, value, count, p50, p95                                    |

Normalizer also uses D1 for **entity360_cache** (spine_id, workspace_id, payload, expires_at, version) when D1 is bound. Loader may use D1 for **processed_fingerprints** (idempotency). See services' wrangler.toml for bindings.

---

## 35. Intelligence accelerators (from code)

**Think service** (`services/think/src/index.ts`) exposes these accelerator endpoints (GET). They are **intelligence endpoints** over Unified Intelligence Layer/context data, not direct connector API calls. Ingestion-time accelerators live in `packages/connectors/src/accelerators/`.

| Endpoint                          | Name (registry)                                                                                     |
| --------------------------------- | --------------------------------------------------------------------------------------------------- |
| /v1/accelerator/health-score      | Customer Health Score                                                                               |
| /v1/accelerator/churn-prediction  | Churn Prediction                                                                                    |
| /v1/accelerator/revenue-forecast  | Revenue Forecaster                                                                                  |
| /v1/accelerator/pipeline-velocity | Pipeline Velocity                                                                                   |
| /v1/accelerator/nps-analysis      | NPS Analysis                                                                                        |
| /v1/accelerator/data-quality      | Data Quality                                                                                        |
| /v1/accelerator/registry          | Registry (lists all above + role/vertical views: CSM Account 360, Executive Business Cockpit, etc.) |

Gateway: `/api/v1/intelligence/accelerator/*` → Intelligence Worker `/v1/accelerator/*`. **Broader connector/accelerator assets:** The **integratewise-brainstorming** repo may contain a larger set of connectors and accelerator specs; this repo holds the runtime (think routes + packages/connectors).

---

## 36. What's still not in this doc

- **Testing:** Test layout (Vitest, gateway.test.ts JWT/tenant tests, normalizer DLQ tests) not described. See `pnpm --filter <pkg> test` and AGENTS.md.

---

## 37. Missing features / to be wired

Consolidated from HARDENING_AND_WIRING.md, WIRING_CHECK_SUMMARY.md, DATA_FLOW_LOADER_NORMALIZER_SPINE_AND_CONTEXT.md, EVENT_DRIVEN_QUEUE_CHECKLIST.md, SPINE_AS_FOUNDATION_ARCHITECTURE.md, and in-code TODOs. Use this section to prioritize what to wire next.

### 37.1 Tenant / Unified Intelligence Layer hardening (⏳)

| Item                                       | Where                                         | Notes                                                                                                                                                                           |
| ------------------------------------------ | --------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **THINK → proposals: tenant config check** | Think (INTELLIGENCE)                          | Validate entity_type/domain against tenant_spine_config when generating action_proposals. Doc: HARDENING_AND_WIRING §1 step 10.                                                 |
| **Entity 360 tenant filtering**            | BFF `buildAccount360View` (workflow/views.ts) | Restrict which entity types/domains are fetched using tenant UIL (spine) config. Currently uses tenant_id but does not filter by allowed entity types. WIRING_CHECK_SUMMARY §5. |
| **Context (Flow B/C) ingestion by tenant** | Knowledge / ingestion paths                   | Scope doc/email/AI ingestion by tenant UIL config; only link to entities that exist for tenant. SPINE_AS_FOUNDATION §12.                                                        |

### 37.2 Pipeline / Normalizer (⏳)

| Item                                      | Where                              | Notes                                                                                                                                                                                                                                                                                                                                                |
| ----------------------------------------- | ---------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Normalizer queue path → Knowledge**     | Normalizer sectorize()             | Queue path writes only to Unified Intelligence Layer; does not call Knowledge or runNormalizerAccelerator. Context linking to Context UI only when normalize() HTTP path is used. Wire: sectorize() optionally call Knowledge ingest or enqueue to KNOWLEDGE_QUEUE (entity_type, entity_id, content). DATA_FLOW_LOADER_NORMALIZER_SPINE_AND_CONTEXT. |
| **Extract stage: embeddings → Knowledge** | Normalizer processStage('extract') | TODO in code: generate embeddings and send to knowledge queue.                                                                                                                                                                                                                                                                                       |
| **Sanity stage: AI anomaly check**        | Normalizer processStage('sanity')  | TODO in code: call OpenRouter for AI-powered anomaly check on high-value entities.                                                                                                                                                                                                                                                                   |

### 37.3 Connector / OAuth / Webhooks (⏳)

| Item                                        | Where                              | Notes                                                                                                                                                                                                                                                                                                                                                                                         |
| ------------------------------------------- | ---------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Post-connect initial sync (hydration)**   | Tenants callback and/or BFF/Loader | After OAuth callback we store tokens and set `sync_enabled: true` but do **not** trigger an initial sync. At least basic details (profile, workspace, first page of entities) should be hydrated so the UI is not empty. Wire: call Loader sync with `phase: 'creamy'` after connect (from tenants, BFF, or frontend), or have connector-sync cron run creamy for newly connected connectors. |
| **Per-tool webhook signature verification** | Loader (connector)                 | TODO: verify webhook signature per provider BEFORE parsing body. services/loader/src/index.ts.                                                                                                                                                                                                                                                                                                |
| **Per-tool polling logic**                  | Loader / connector-sync            | TODO: implement per-tool polling (cron currently placeholder).                                                                                                                                                                                                                                                                                                                                |
| **OAuth: authorize + token exchange**       | Tenants                            | Implemented in tenants (AUTH_URLS, TOKEN_ENDPOINTS, callback stores in Supabase `connectors`). Catalog and authReady wired.                                                                                                                                                                                                                                                                   |

### 37.4 Data flow into Unified Intelligence Layer: webhooks and sync (not only webhooks)

Data gets into the Unified Intelligence Layer in **two ways** — **webhooks** (push from provider) and **sync** (pull by us). As soon as a user connects a connector, **at least basic details should be hydrated** via an initial sync; ongoing updates can then come from webhooks (when supported) or scheduled sync.

| Path                               | When                           | How                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| ---------------------------------- | ------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **On connect — initial hydration** | **Right after OAuth callback** | **Intended:** Trigger an initial sync (e.g. **creamy** phase: profile, workspace name, first page of key entities) so the UI shows basic details without waiting for webhooks or cron. **Current gap:** OAuth callback only stores tokens and sets `sync_enabled: true`; it does **not** call the Loader sync endpoint. Manual sync is 501 from Gateway. **To wire:** After tenants callback upsert, either (1) tenants or BFF calls Loader/CONNECTOR `POST .../sync/:provider` with `phase: 'creamy'`, or (2) frontend on `connected=${provider}` calls an API that triggers initial sync, or (3) connector-sync cron picks up new connectors and runs creamy for them. |
| **Connector → UIL (webhooks)**     | When provider pushes           | Provider → `/webhooks/:provider` → webhook-ingress → queue → Loader → pipeline → Normalizer → Unified Intelligence Layer (spine). Optional broadcast to BFF → SignalStream so UI gets a signal.                                                                                                                                                                                                                                                                                                                                                                                                                                                                          |
| **Connector → UIL (sync)**         | On-demand or scheduled         | Loader `POST .../sync/:provider` with phase (creamy/needed/delta); Loader fetches from provider, runs 8-stage pipeline, entities → pipeline queue → Normalizer → spine. Today Gateway returns 501 for this route; sync is only invoked internally (e.g. cron) where wired.                                                                                                                                                                                                                                                                                                                                                                                               |
| **UIL → UI (table changes)**       | —                              | **TODO:** Supabase Realtime not wired to stream. BFF `GET /stream/events` only sends `connected`.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        |
| **Signals / HITL to UI**           | When events are broadcast      | WebSocket `/ws/signals`, SSE `/sse/signals`; webhook-ingress can broadcast `connector.update`.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| **Analytics stream**               | ~5s poll                       | BFF `GET /analytics/stream` polls D1 every 5s.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |

**Summary:** Data flow is **not only webhooks**. **Sync** (pull) is the other path; the Loader supports creamy/needed/delta. **On connect, basic details should be hydrated** by triggering an initial (creamy) sync — that behavior is intended but not yet wired; callback only persists the connection.

### 37.5 Knowledge / Context (⏳)

| Item                            | Where                   | Notes                                                                                                             |
| ------------------------------- | ----------------------- | ----------------------------------------------------------------------------------------------------------------- |
| **Memory extraction pipeline**  | Knowledge (iq-hub)      | TODO: wire memory extraction pipeline. services/knowledge/src/iq-hub.ts.                                          |
| **Supabase Realtime → stream**  | BFF (workflow)          | TODO: connect to Supabase Realtime and forward events to stream. services/workflow/src/index.ts (`streamEvents`). |
| **MCP tool handler invocation** | Loader (mcp-session DO) | TODO: implement actual tool handler invocation. services/loader/src/durable-objects/mcp-session.ts.               |

### 37.6 Observability / DLQ / Guardrails (⏳)

| Item                             | Where                  | Notes                                                                                                             |
| -------------------------------- | ---------------------- | ----------------------------------------------------------------------------------------------------------------- |
| **DLQ redrive**                  | Normalizer / runbook   | Controlled redrive from DLQ to PIPELINE_QUEUE with rate limiting and observability. EVENT_DRIVEN_QUEUE_CHECKLIST. |
| **Monitor DLQ depth / alarms**   | Cloudflare or external | Alert on DLQ spike; runbook to pause cron/sync.                                                                   |
| **Structured error envelopes**   | All services           | Consistent format: correlation_id, error_code, message, details. SPINE_AS_FOUNDATION “Planned guardrails”.        |
| **Signal dedup window**          | Intelligence / signals | Time-based deduplication for signals; configurable window.                                                        |
| **Traceability**                 | Optional               | OpenTelemetry/W3C trace context in headers.                                                                       |
| **Circuit-breaker / chaos-test** | Runbooks / CI          | On DLQ or error rate threshold, slow or pause consumers; chaos tests for retries/DLQ/replay.                      |

### 37.7 Product / frontend — 12 × 11 (to be wired)

**Target: 12 × 11** — 12 Departments × 11 Industries. Department happy paths (Entry → First value → Ongoing loop → Governance) + industry schema extensions so every department×industry combination is supported. See **§7.1 12 × 11** for both tables and the composition model. **Track coverage here:** **[DESIGN_SOURCES_INTEGRATION.md](DESIGN_SOURCES_INTEGRATION.md)**.

| Item                         | Where                                            | Notes                                                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| ---------------------------- | ------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **12 × 11 coverage**         | All 12 departments × 11 industries               | **Departments:** Complete end-to-end for Sales, Marketing, RevOps, Customer Success, Support, Engineering, Product, Finance, Legal, HR, Supply Chain, Service Ops (nav, real module, connectors/pipeline, THINK→GOVERN→HITL→ACT + audit). **Industries:** Schema extensions per industry (entities, compliance, Loader/Normalizer mapping) so department views can show industry-specific data. Track in DESIGN_SOURCES_INTEGRATION / DEPARTMENTS_INDUSTRIES_SPINE_MODEL. |
| **Per-department checklist** | workspace-config, modules.ts, DOMAIN_CONTENT_MAP | For each of the 12: (1) nav exposes department, (2) role-domain modules.ts ≥1 real module with loader, (3) content router → real view, (4) pipeline/connectors for department entity types, (5) approval queue + audit view.                                                                                                                                                                                                                                              |
| **Per-industry checklist**   | UIL schema, migrations, CANONICAL_FIELDS         | For each of the 11: industry-specific entities/fields in Unified Intelligence Layer, migrations, Loader CANONICAL_FIELDS and Normalizer entity types; tenant can select industry at onboarding so schema is composed.                                                                                                                                                                                                                                                     |
| **Stripe price IDs**         | apps/web product-catalog                         | Replace placeholder price IDs when Stripe is connected (price\_\*\_placeholder).                                                                                                                                                                                                                                                                                                                                                                                          |
| **Governance UI**            | Approval queues, audit view                      | Pending/Approved/Rejected; role/domain routing; audit log view (who, what, when, evidence).                                                                                                                                                                                                                                                                                                                                                                               |
| **Onboarding → Work**        | L0 → first Work view                             | Who/Why + domain → initial domain, recommended connectors, first Work modules; Getting Started → hydrated Work view.                                                                                                                                                                                                                                                                                                                                                      |

### 37.8 Reference docs for wiring

- **Hardening and wiring:** [HARDENING_AND_WIRING.md](HARDENING_AND_WIRING.md)
- **Wiring check:** [WIRING_CHECK_SUMMARY.md](WIRING_CHECK_SUMMARY.md)
- **Data flow (Loader/Normalizer/UIL/Context):** [DATA_FLOW_LOADER_NORMALIZER_SPINE_AND_CONTEXT.md](DATA_FLOW_LOADER_NORMALIZER_SPINE_AND_CONTEXT.md)
- **Queue/DLQ checklist:** `docs/EVENT_DRIVEN_QUEUE_CHECKLIST.md`
- **Next-phase priorities:** AGENTS.md, `docs/ENGINEERING_COPILOT.md` (when present)

---

## 38. Validation and Verification

Checks that can be run to verify catalog, auth, pipeline, and webhook wiring. **Code-first:** run tests and scripts; use this section as a checklist.

| What                         | How                                                                                                                                                                                             | Where                                                                                                                    |
| ---------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------ |
| **Connector registry**       | Accelerator and MCP `required_connector_ids` exist in catalog; catalog size 50; every entry has id, name, domain, category, authType and an instantiable class.                                 | `pnpm --filter @integratewise/connectors test`; `packages/connectors/src/registry.test.ts`                               |
| **Serializable catalog**     | `getSerializableCatalog()` returns 50 entries with no class references (safe for API JSON).                                                                                                     | Same test file.                                                                                                          |
| **OAuth state**              | Authorize stores state in KV with `provider`, `origin`, `user_id`, `tenant_id`. Callback reads state, verifies CSRF, then uses `user_id`/`tenant_id` from state or headers for Supabase upsert. | `services/tenants/src/index.ts`: authorize (OAUTH_STATE_KV.put), callback (get/delete state, stateUserId/stateTenantId). |
| **Redirect URI consistency** | Same `redirect_uri` used in authorize URL and in token exchange body.                                                                                                                           | Tenants: `redirectUri = ${origin}/oauth/callback/${provider}` in both.                                                   |
| **Auth-ready vs catalog**    | Catalog API returns `authReady: true` only for providers in tenants `AUTH_URLS`/`TOKEN_ENDPOINTS`. Frontend uses `authReady` to show Connect vs Coming soon.                                    | Tenants: `OAUTH_READY_PROVIDERS`; catalog response adds `authReady` per connector.                                       |
| **Gateway auth enrichment**  | JWT verified; `x-tenant-id` and `x-user-id` set on request before forwarding to tenants for list/status/disconnect/callback.                                                                    | `services/gateway/src/index.ts`: auth block, enrichedHeaders, routeRequest(enrichedRequest, …).                          |
| **Pipeline validation**      | S6 Validator: required fields, type checks; validation_errors/warnings; tenant validation in S3 Filter.                                                                                         | `services/loader/src/pipeline-stages.ts`: stage6_Validator, stage3 Filter.                                               |
| **Webhook signature**        | Per-provider verification before parsing body (Stripe, HubSpot, Slack, etc.).                                                                                                                   | `services/loader/src/lib/signature.ts`; handler calls before processing.                                                 |
| **Billing webhooks**         | Stripe/Razorpay signature verification in billing service.                                                                                                                                      | `services/billing/lib/webhooks.ts`: WebhookVerifier.                                                                     |

**Run connector validation:** From repo root, `pnpm --filter @integratewise/connectors test`. All registry tests must pass (catalog size 50, validateRegistry, getSerializableCatalog, instantiable classes).
