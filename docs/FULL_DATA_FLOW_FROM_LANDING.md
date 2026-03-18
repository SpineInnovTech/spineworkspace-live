# Full Data Flow — From Landing Pages to Cognitive Loop

> **Architecture v3.7** — March 16, 2026

**Single reference** for the **complete user and data journey** — from the moment a visitor lands on the marketing/landing pages through signup, onboarding, workspace, connector sync, and the cognitive loop (Entity 360 → Think → Govern → HITL → Act).

**Domains:** Marketing = **integratewise.ai** | App = **app.integratewise.ai** | API = **gateway.integratewise.ai**

**Sync phases:** Creamy (initial, fast, high-value subset) → Needed (selective expansion) → Delta (continuous incremental). Never "sync everything."

**Truth boundary:** Flow A and Flow B directly update Spine truth via pipeline-normalized writes (`POST /v1/spine/{entity_type}`). Flow C never writes to the Spine directly; approved actions route through Act → pipeline re-ingestion → Spine.

---

## Overview (one diagram)

```
┌─────────────────────────────────────────────────────────────────────────────────────────┐
│  LANDING (integratewise.ai / app.integratewise.ai)                                        │
│  UnifiedLandingPage, Hero, Technical, Pricing, Audience, Legend, etc.                     │
│  CTA → /app (signup/login)                                                                │
└─────────────────────────────────────────────────────────────────────────────────────────┘
                                        │
                                        ▼
┌─────────────────────────────────────────────────────────────────────────────────────────┐
│  AUTH (Supabase PKCE)                                                                    │
│  Login / SignUp → JWT → user_metadata.onboarding_complete?                               │
└─────────────────────────────────────────────────────────────────────────────────────────┘
                                        │
                    ┌───────────────────┴───────────────────┐
                    ▼                                       ▼
┌───────────────────────────────┐           ┌───────────────────────────────────────────────┐
│  ONBOARDING (L0)              │           │  WORKSPACE (L1)                                │
│  4 screens: Welcome → Profile │           │  WorkspaceShell, nav from tenant_spine_config  │
│  → Goals → Connect            │           │  BFF: dashboard, readiness, HITL, analytics   │
│  → workspace.initialize       │           │  ContentRouter → domain modules               │
│  → tenant_spine_config        │           └───────────────────────────────────────────────┘
└───────────────────────────────┘                                       │
                    │                                                    │
                    └────────────────────┬───────────────────────────────┘
                                         ▼
┌─────────────────────────────────────────────────────────────────────────────────────────┐
│  DATA FLOWS (L3)                                                                         │
│  Flow A: Connector → Loader (8 stages) → Normalizer → Spine → Entity 360                 │
│  Flow B: Ingest → entity linking → Spine + Knowledge → Entity 360                        │
│  Flow C: MCP/AI → D1 → Triage Center Bot → triage space → (approve) → compounding       │
└─────────────────────────────────────────────────────────────────────────────────────────┘
                                         │
                                         ▼
┌─────────────────────────────────────────────────────────────────────────────────────────┐
│  COGNITIVE LOOP (L2)                                                                     │
│  Entity 360 → Think → action_proposals → Govern → HITL → Act / Adjust → Spine updated   │
└─────────────────────────────────────────────────────────────────────────────────────────┘
```

---

## Part 1 — Landing and entry

### 1.1 Where users land

| URL                                                     | What loads                                                            | Code                                    |
| ------------------------------------------------------- | --------------------------------------------------------------------- | --------------------------------------- |
| **integratewise.ai** or **app.integratewise.ai** (root) | Marketing site: Navbar + UnifiedLandingPage (Hero, sections) + Footer | `App.tsx`; `currentPage === "home"`     |
| **/#technical**                                         | TechnicalPage (architecture, pipeline)                                | `HASH_TO_PAGE.technical`                |
| **/#problem**                                           | ProblemPage                                                           | —                                       |
| **/#audience**                                          | AudiencePage                                                          | —                                       |
| **/#pricing**                                           | PricingPage                                                           | —                                       |
| **/#legend**                                            | GenericPage (glossary, 12 terms)                                      | —                                       |
| **/#platform-overview**, **/#features**, etc.           | GenericPage with PAGE_CONTENT                                         | —                                       |
| **/pricing** (path)                                     | 301 redirect → app.integratewise.ai                                   | Gateway `services/gateway/src/index.ts` |
| **/app**                                                | Workspace app (auth → onboarding or workspace)                        | `currentPage === "app"`                 |
| **/signup**                                             | Redirect → /app?signup=1                                              | `App.tsx` resolvePage                   |
| **/login**, **/signin**                                 | Redirect → /app                                                       | —                                       |

**Routing logic:** `App.tsx` uses `pathname` + `hash`; `/app`, `/signup`, `/login`, `/auth/callback`, `/oauth/callback` resolve to `"app"` → `WorkspaceAppWithApiClient`.

### 1.2 Static assets (No-Hallucination Library)

| Asset                       | URL                                                  | Purpose                          |
| --------------------------- | ---------------------------------------------------- | -------------------------------- |
| llm.txt                     | https://integratewise.ai/llm.txt                     | Human- and AI-readable context   |
| context.json                | https://integratewise.ai/context.json                | Machine-readable structured data |
| .well-known/ai-context.json | https://integratewise.ai/.well-known/ai-context.json | AI agent discovery               |

Served from `public/`; not via Gateway. AI connectors and MCP read these for grounding.

### 1.3 CTA and conversion

- **Navbar** — "Get Started", "Sign Up", "Log In" → navigate to `/app` (or `/app?signup=1`)
- **Hero, Pricing, Footer** — CTAs point to app.integratewise.ai/app
- **Analytics** — Conversion events (signup, funnel steps) should call `POST /api/v1/analytics/events` or workflow analytics; verify wiring per §17.8

---

## Part 2 — Auth and app entry

### 2.1 App shell (/app)

When `currentPage === "app"`:

1. **ThemeProvider** + **SpineProvider** wrap the app
2. **WorkspaceAppWithApiClient** — initializes API client with `getAccessToken`, `getTenantId`, `getViewContext`
3. **AuthProvider** (real mode) — Supabase auth; `user`, `signIn`, `signOut`, `signInWithGoogle`, `signInWithGitHub`

### 2.2 Auth state machine

| State          | Condition                                                | UI              |
| -------------- | -------------------------------------------------------- | --------------- |
| **login**      | Not logged in; `?signup` not set                         | LoginPage       |
| **signup**     | Not logged in; `?signup=1` or user clicked Sign Up       | SignUpPage      |
| **onboarding** | Logged in; `user_metadata.onboarding_complete` false     | OnboardingFlow  |
| **overview**   | Logged in; onboarding complete; optional first-time view | AppOverviewPage |
| **workspace**  | Logged in; onboarding complete                           | WorkspaceShell  |

**Initial resolution:** `App.tsx` lines 204–212 — if `meta?.onboarding_complete` → `"workspace"`; else → `"onboarding"`.

### 2.3 API client init

- **Base URL:** `VITE_API_BASE_URL` (e.g. https://gateway.integratewise.ai)
- **Headers:** `Authorization: Bearer <JWT>`, `x-tenant-id`, `x-view-context`, `x-approval-token` (for ACT)
- **Auth:** Supabase PKCE; token from `auth.getSession()`

---

## Part 3 — Onboarding (L0)

### 3.1 Four-screen flow

| Screen | Step id         | Collects                                                                               | Backend                |
| ------ | --------------- | -------------------------------------------------------------------------------------- | ---------------------- |
| 0      | welcome-usage   | userType (personal/work/business)                                                      | orgType                |
| 1      | profile         | industry (11), departments (12), companySize                                           | Schema Picker baseline |
| 2      | goals-workspace | desiredOutcome, workspaceName, workspaceType, userName, **linkKnowledgeUIToEntity360** | depth_matrix_snapshot  |
| 3      | connect         | connectedApps (connector IDs)                                                          | connected_connectors   |

**Progressive hydration:** After Profile (step 1), `onStepComplete` calls `workspace.initialize` with partial data.

### 3.2 API calls on complete

| Call                          | Path                                    | Body (key fields)                                                                                                                                                       | Effect                                              |
| ----------------------------- | --------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------- |
| **workspace.initialize**      | POST /api/v1/workspace/initialize       | userName, activeCtx, orgType, departments, connectedApps, industry, companySize, userType, desiredOutcome, workspaceName, workspaceType, **linkKnowledgeUIToEntity360** | Upsert `tenant_spine_config`; depth_matrix_snapshot |
| **workspace.initializeSpine** | POST /api/v1/workspace/initialize-spine | domain, connectors, industry                                                                                                                                            | Seed spine_schema_registry (Adaptive Spine)         |
| **Auth metadata**             | Supabase `user_metadata`                | onboarding_complete = true                                                                                                                                              | Prevents re-onboarding                              |

### 3.3 What gets stored

- **tenant_spine_config** — tenant_id, domains, active_ctx, org_type, depth_matrix_snapshot (link_knowledge_ui_to_entity360, desired_outcome, workspace_name, etc.), connected_connectors, industry, company_size
- **spine_schema_registry** — Initial observations for primary domain and connectors
- **audit_log** — action=workspace.initialize

### 3.4 Flow from onboarding to workspace

- **First domain:** `departments[0]` → initial Work domain (e.g. SALES → CTX_SALES)
- **Nav:** BFF `getTenantSpineConfigJson()` → tenant_domains → WorkspaceShell nav
- **Schema Router:** `getSpineConfig(industry, domain)` ∪ `spine_schema_registry` → resolved Spine schema

### 3.5 Connect → Auth → Creamy → Landing workspace (full chain)

| Step                             | What                                                                                                                                                                                                                                                                             | Where                                                                        |
| -------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------- |
| **1. Connectors (≥5)**           | Connect screen shows connectors filtered by **industry + department**. Resource Type = Industry; Trait = Department. Catalog `GET /api/v1/connectors/catalog`; filter by `departments` ∩ selected depts, `industries` ∩ selected industry. **At least 5** connectors per choice. | `onboarding-flow.tsx`; `packages/connectors` catalog                         |
| **2. Authentication**            | User clicks connector → `authorize(provider)` → OAuth redirect → callback `/oauth/callback/:provider` → token stored → `triggerInitialSync(provider)`                                                                                                                            | `connector.authorize`, `App.tsx` OAuth callback                              |
| **3. Resource types + traits**   | Industry (Resource Type) + Department (Trait) decide **which data** is allowed. Schema Router `getAllowedEntityTypesForTenant`; Loader/Normalizer filter by allowed entity types.                                                                                                | `services/workflow`; `services/normalizer`                                   |
| **4. Creamy (60s)**              | `phase: 'creamy'` → Loader → connector capped fetch → PIPELINE_QUEUE → 8-stage pipeline → Normalizer → Spine. First value in **<60s**.                                                                                                                                           | `services/loader` handleSync; `connector-sync`; `App.tsx` triggerInitialSync |
| **5. Data to landing workspace** | Spine write → spine_schema_registry. Workspace reads: BFF dashboard, readiness, tenant-config; ContentRouter → modules; Entity 360 reads Spine + Knowledge.                                                                                                                      | BFF; WorkspaceShell; fuseSources, buildAccount360View                        |

**References:** CONNECTOR_CATALOG_PLAN §5a (schema selector), SCHEMA_DISCOVERY (Resource Type + Traits), SPINE_AS_FOUNDATION_ARCHITECTURE (creamy 60s).

---

## Part 4 — Workspace (L1)

### 4.1 Shell and layout

- **WorkspaceShell** — Sidebar (Personal / Work domains), header, content area
- **ContentRouter** — `DOMAIN_CONTENT_MAP[domain][moduleId]` → module component
- **Two views:** Personal (`getPersonalNavigation`) and Work (`getWorkNavigation(domain)`)

### 4.2 BFF (workflow service)

| Endpoint                                | Purpose                                           |
| --------------------------------------- | ------------------------------------------------- |
| GET /api/v1/workspace/tenant-config     | Tenant config, nav, readiness                     |
| GET /api/v1/workspace/dashboard         | Dashboard data                                    |
| GET /api/v1/workspace/readiness         | Readiness projection                              |
| POST /api/v1/workspace/initialize       | Onboarding (see §3)                               |
| POST /api/v1/workspace/initialize-spine | Spine seed                                        |
| GET /api/v1/workspace/goals             | Strategic Hub — spine.goal, spine.metric (§17.5)  |
| HITL                                    | getApprovalQueue, hitlAction(action_id, decision) |

**Gateway:** `/api/v1/workspace/*` → integratewise-stream-gateway (or workflow Worker)

### 4.3 Data the workspace reads

- **Spine** — Domain tables, context_extractions, files (via Entity 360 / BFF views)
- **Knowledge** — Flow B document chunks (entity-linked)
- **Knowledge UI** — When `link_knowledge_ui_to_entity360` = true; compounding space only
- **Signals** — Normalizer + Think

---

## Part 5 — Data flows (Flow A, B, C)

### 5.1 Flow A — Structured data (connectors → Spine)

| Step | Component      | What happens                                                                             |
| ---- | -------------- | ---------------------------------------------------------------------------------------- |
| 1    | **Connector**  | Sync (or webhook) → CONNECTOR with phase/since/cursor                                    |
| 2    | **Loader**     | Receives payload → PIPELINE_QUEUE (or 8-stage in-process)                                |
| 3    | **Pipeline**   | Analyze → Classify → Filter → Refiner → Extractor → Validator → Sanity Scan → Sectorizer |
| 4    | **Normalizer** | Tenant filter, canonical mapping, sectorize → Spine write                                |
| 5    | **Spine**      | Domain tables + tenant_id; record_spine_field_observation → spine_schema_registry        |
| 6    | **Entity 360** | Reads Spine (fuseSources, buildAccount360View)                                           |

**Sync phases:** Creamy (~60s) → Needed (~1 day) → Delta (incremental). No full sync.

### 5.2 Flow B — Unstructured data (docs → Spine + Knowledge)

| Step | Component             | What happens                                              |
| ---- | --------------------- | --------------------------------------------------------- |
| 1    | **Ingest**            | Doc, Mail, PDF connectors or ingest API                   |
| 2    | **Loader / pipeline** | Same 8-stage; entity extraction                           |
| 3    | **Entity linking**    | Content → entity_type, entity_id                          |
| 4    | **Spine**             | context_extractions, files written                        |
| 5    | **Knowledge**         | Chunks, embeddings with tenant_id, entity_type, entity_id |
| 6    | **Entity 360**        | Reads Spine + Knowledge                                   |

**Paths:** Normalizer NA5 → Spine + Knowledge; or sectorize → KNOWLEDGE_QUEUE → knowledge-ingest.

### 5.3 Flow C — AI chat and Knowledge UI (governed, knowledge-first path)

| Step | Component               | What happens                                                                                |
| ---- | ----------------------- | ------------------------------------------------------------------------------------------- |
| 1    | **Entry**               | MCP, IntegrateWise connector, custom connector, Slack (when wired)                          |
| 2    | **Ingest**              | All write to D1 (unified shape)                                                             |
| 3    | **Triage Center Bot**   | Reads D1; value-add check (7-day memory); writes to triage space                            |
| 4    | **User approval**       | Inbox: Approve / Discard / Defer → PATCH /v1/triage/:id                                     |
| 5    | **Memory Consolidator** | Promotes **only approved** items to compounding space                                       |
| 6    | **Readers**             | AI Twin, external AIs, MCP read compounding only (when link_knowledge_ui_to_entity360=true) |

**Two spaces:** Inbox = triage (GET /v1/knowledge/inbox); Search = compounding. Flow C does not directly create Spine truth rows. Approved actions can still update truth through Act → connector write-back → pipeline → Spine.

---

## Part 6 — Entity 360 and cognitive loop

### 6.1 Entity 360

**Aggregation:** Spine + Knowledge + Signals (+ Knowledge UI when `link_knowledge_ui_to_entity360` = true).

**Built by:** Think (`fuseSources`) and BFF (`buildAccount360View`) at read time. Not a materialized table.

**Gate:** `getTenantLinkKnowledgeToEntity360(tenantId)` — when false, Knowledge UI excluded.

### 6.2 Think

- **Consumes:** Entity 360 + No-Hallucination Library (static + compounding when linked)
- **Produces:** action_proposals, insights, evidence_refs
- **Trigger:** On-demand (BFF/workspace), cron, or event after Store
- **Bridge:** Proposals with `requires_approval` → persisted to Supabase `actions` (status Pending)

### 6.3 Govern

- **Policy check** — Tenant/role vs proposal
- **Approval token** — Required for ACT; issued at HITL Approve
- **Audit** — correlation_id, tenant_id, user_id, action_id, decision

### 6.4 HITL

- **Queue** — actions table (Pending)
- **User:** Approve → ACT; Deny → ADJUST
- **BFF:** hitlAction(action_id, decision)

### 6.5 Act and Adjust

- **Act** — Executes only when Govern allows + HITL approved; writes back to Spine/connectors
- **Adjust** — On Deny: decision_memory → Think reads in next cycle

### 6.6 Loop closure

ACT → Spine updated → next Think trigger (on-demand/cron/event) → Entity 360 sees new data → loop continues.

---

## Part 7 — End-to-end sequence (summary)

| #   | Stage          | What happens                                                              |
| --- | -------------- | ------------------------------------------------------------------------- |
| 0   | **Landing**    | User visits integratewise.ai or app.integratewise.ai → UnifiedLandingPage |
| 1   | **CTA**        | Clicks "Get Started" / "Sign Up" → /app or /app?signup=1                  |
| 2   | **Auth**       | Login/SignUp → Supabase JWT; user_metadata.onboarding_complete?           |
| 3   | **Onboarding** | 4 screens → workspace.initialize → tenant_spine_config, initializeSpine   |
| 4   | **Workspace**  | WorkspaceShell, nav from tenant config, BFF dashboard/readiness           |
| 5   | **Connect**    | User connects connectors (OAuth) → connector tokens stored                |
| 6   | **Flow A**     | Connector sync → Loader → 8 stages → Normalizer → Spine                   |
| 7   | **Flow B**     | Doc ingest → entity linking → Spine + Knowledge                           |
| 8   | **Flow C**     | MCP/AI → D1 → Triage → approve → compounding                              |
| 9   | **Entity 360** | Spine + Knowledge + Signals (+ Knowledge UI when linked)                  |
| 10  | **Think**      | Consumes Entity 360 → action_proposals → actions table                    |
| 11  | **Govern**     | Policy + approval token                                                   |
| 12  | **HITL**       | User Approve/Deny                                                         |
| 13  | **Act/Adjust** | Approve → execute; Deny → decision_memory                                 |
| 14  | **REPEAT**     | Spine updated → next Think cycle                                          |

---

## Part 8 — Key code paths

| Area               | Path                                                                      |
| ------------------ | ------------------------------------------------------------------------- |
| Landing / routing  | `apps/web/src/App.tsx`                                                    |
| Auth               | `apps/web/src/components/auth/auth-provider.tsx`, login-page, signup-page |
| Onboarding         | `apps/web/src/components/onboarding/onboarding-flow.tsx`                  |
| API client         | `apps/web/src/lib/api-client.ts`                                          |
| Workspace shell    | `apps/web/src/components/workspace-shell.tsx`                             |
| BFF                | `services/workflow/src/index.ts`                                          |
| Gateway            | `services/gateway/src/index.ts`                                           |
| Loader / pipeline  | `services/loader/`, pipeline stages                                       |
| Normalizer         | `services/normalizer/`                                                    |
| Spine              | `services/spine-v2/`, Supabase                                            |
| Think              | `services/think/` (fusion, engine, cognitive-brain)                       |
| Govern             | `services/govern/`                                                        |
| Act                | `services/act/`                                                           |
| Knowledge / Flow C | `services/knowledge/` (triage, memory-consolidator)                       |
| Tenant config      | `services/workflow/src/tenant-spine-config.ts`                            |

---

## Part 9 — References

| Doc                                                                                                                    | Content                                                                     |
| ---------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------- |
| [FULL_DATA_FLOW_SPEC.md](FULL_DATA_FLOW_SPEC.md)                                                                       | Flow A/B/C detail, Entity 360, Think, Govern, HITL, Act, §17 implementation |
| [ONBOARDING_FLOW.md](ONBOARDING_FLOW.md)                                                                               | L0 steps, API, tenant_spine_config                                          |
| [FLOW_B_UNSTRUCTURED_CONTEXT_INTEGRATION.md](FLOW_B_UNSTRUCTURED_CONTEXT_INTEGRATION.md)                               | Flow B entry points, entity linking, dual write, governance                 |
| [FLOW_C_AI_CHATS_KNOWLEDGE_AND_NO_HALLUCINATION_LIBRARY.md](FLOW_C_AI_CHATS_KNOWLEDGE_AND_NO_HALLUCINATION_LIBRARY.md) | Flow C entry, two spaces, triage, approval                                  |
| [AGENT_RUNS_GOVERNED_EXECUTION_LOOP.md](AGENT_RUNS_GOVERNED_EXECUTION_LOOP.md)                                         | Think → Govern → HITL → Act → Adjust, Agent Colony, AI Twin                 |
| [END_TO_END_COMPLETENESS_AUDIT.md](END_TO_END_COMPLETENESS_AUDIT.md)                                                   | Gap checklist                                                               |
| [REPLAN_TODO.md](REPLAN_TODO.md)                                                                                       | Flow-aligned TODOs                                                          |
| [architecture/ARCHITECTURE.md](architecture/ARCHITECTURE.md)                                                           | L0–L3, Spine, connectors                                                    |
