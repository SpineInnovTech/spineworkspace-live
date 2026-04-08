# Hardening and Wiring

> Single reference for **hardening** (Spine-only, tenant-scoped behaviour) and **wiring** (request path, API contracts, service bindings) across the IntegrateWise OS.  
> **Spine architecture:** [SPINE_AS_FOUNDATION_ARCHITECTURE.md](SPINE_AS_FOUNDATION_ARCHITECTURE.md) | **Wiring check:** [WIRING_CHECK_SUMMARY.md](WIRING_CHECK_SUMMARY.md) | **Flow diagram:** [SPINE_END_TO_END_FLOW_DIAGRAM.md](SPINE_END_TO_END_FLOW_DIAGRAM.md) | **Intelligence Layer:** [INTELLIGENCE_LAYER_SERVICES.md](INTELLIGENCE_LAYER_SERVICES.md) | **BFF:** [BFF_WIRING.md](BFF_WIRING.md) | **Data leak audit:** [DATA_LEAK_AUDIT_LAYERS.md](DATA_LEAK_AUDIT_LAYERS.md)

---

## First hardening (precise sequence)

**Execution order for first hardening** — do these in order. Details: [FIRST_HARDENING_SCOPE.md](FIRST_HARDENING_SCOPE.md) | [MULESOFT_CS_AND_BUSINESS_USERS_FOCUS.md](MULESOFT_CS_AND_BUSINESS_USERS_FOCUS.md) §5.


| Order | Milestone                                                    | Scope                                                                                                                                                                                                                                                            | Outcome                                                  |
| ----- | ------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------- |
| **1** | **MuleSoft Account Success**                                 | Deepest first. CS domain (CUSTOMER_SUCCESS), Account Success shell (6 sections, 18 views), MuleSoft spine (`cs.`*, DOMAIN_SPINE_CONFIG.CUSTOMER_SUCCESS). One full flow: onboarding → workspace → Account Success → AI recommendation → review → action → audit. | Flagship "MuleSoft Account Success Excellence" complete. |
| **2** | **IntegrateWise Business Ops**                               | Run IntegrateWise's own business **completely** on the IntegrateWise platform. Dogfooding tenants (`integratewise-business`, integratewise-ai-workspace-temp); 12 departments × spine; all ops (BizOps, RevOps, CS, Finance, etc.) on-platform.                  | Platform proven by own operations.                       |
| **3** | **Automotive industry expansion**                            | Add Automotive vertical: industry schema (Vehicle, VIN, warranty, parts), canonical fields, connectors; Loader/Normalizer entity types. Extend Spine and Depth Matrix for Automotive.                                                                            | Automotive-ready for next customer.                      |
| **4** | **SGA Automobiles, Coimbatore — Business Owners — Complete** | First named customer: **SGA Automobiles, Coimbatore**. Persona: **Business Owners**. Deliver as a **complete** experience (onboarding, workspace, Automotive + relevant departments, governance, audit).                                                         | First external Automotive customer live.                 |


**Workspace first, then domains:** The **Workspace (L1) must be robust first** (two-view model, nav from tenant config, content routing, shell, wiring). Only then does domain hardening run: complete the 5 departments (Sales, Marketing, RevOps, Customer Success, Finance) end-to-end, then expand to the remaining 7 (Support, Engineering, Product, Legal, HR, Supply Chain, Service Ops) per the nav checklist. See [CONSOLIDATED_HARDENING_PLAN.md](CONSOLIDATED_HARDENING_PLAN.md) Phase 0, [WIRING_ROADMAP.md](WIRING_ROADMAP.md), and [DESIGN_SOURCES_INTEGRATION.md](DESIGN_SOURCES_INTEGRATION.md).

---

## Phases (and wiring alignment)

Execution order is defined in **AGENTS.md** (next-phase priorities). Wiring and hardening in this doc are aligned to these phases. **Phase 1 / Phase 2** align to milestones 1–2 above (MuleSoft Account Success, then IntegrateWise Business Ops).


| Phase       | Priority                 | Focus                                                                                                                                     | Wiring / hardening touchpoints                                                                                                                                                          |
| ----------- | ------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Phase 1** | Upgrade fallback domains | First 1–2 real modules per fallback domain (e.g. Incident Queue, Invoice Approvals)                                                       | Nav checklist: workspace-config, role-domain `modules.ts`, ContentRouter DOMAIN_CONTENT_MAP; update [DESIGN_SOURCES_INTEGRATION.md](DESIGN_SOURCES_INTEGRATION.md) when status changes. |
| **Phase 2** | Flagship Work experience | REVOPS or CUSTOMER_SUCCESS end-to-end with real data (Flow A/B/C); one full AI recommendation → review → action flow with audit           | Flow A/B/C (§ Flow table); cognitive loop (§2); BFF HITL, evidence, audit (§4, §5); Entity 360 → THINK → GOVERN → ACT.                                                                  |
| **Phase 3** | Real flows               | One CRM/ERP path (auth→sync→spine→Work) + health UI; one doc type ingest→extract→Knowledge/analytics; AI summaries/signals → spine → Work | Ingest path (§3); Connector → PIPELINE_QUEUE → Loader → Normalizer → Spine; Knowledge ingest; accelerator/signals wiring (§3).                                                          |
| **Phase 4** | Governance UI            | Approval queues, Pending/Approved/Rejected, role/domain routing, audit log view                                                           | BFF `/api/v1/cognitive/hitl`, evidence, audit; frontend api-client hitlQueue, hitlAction, evidence; Gateway routes (§2).                                                                |
| **Phase 5** | Onboarding drives Work   | Who/Why + domain → initial domain, recommended connectors, first Work modules; Getting Started → hydrated Work view                       | BFF initialize, getTenantSpineConfig, readiness; onboarding → tenant_spine_config (§1 steps 1–2); connector list and recommended set.                                                   |


**Design tracker:** Per-department and per-industry wiring status is in [DESIGN_SOURCES_INTEGRATION.md](DESIGN_SOURCES_INTEGRATION.md). Update it when completing a phase for a department or industry.

---

## End-to-end wiring (full path)

**Frontend → Gateway → Worker → Spine/stores.** All traffic goes through the Gateway; all data is Spine-shaped or Spine-linked.

### 1. Request path (frontend → backend)


| Step | Component                                  | Wiring                                                                                                                                                                                                                                                                                                                                                 |
| ---- | ------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| 1    | **Frontend** (`apps/web`, `api-client.ts`) | `apiFetch(path)` with `Authorization: Bearer <JWT>`, `x-tenant-id`, `x-view-context`. Base: `VITE_API_BASE_URL` (Gateway). Calls: `getTenantConfig`, `getDashboard`, `getReadiness`, `getProjection`, `initializeWorkspace`, `getApprovalQueue`, `hitlAction(actionId, decision)`, `getEvidence`, pipeline/connector/intelligence/knowledge as needed. |
| 2    | **Gateway** (`services/gateway`)           | JWT + RBAC; `routeRequest()` matches path prefix → binding; forwards to BFF | CONNECTOR | PIPELINE | INTELLIGENCE | KNOWLEDGE. CORS: Authorization, x-tenant-id, x-idempotency-key, x-correlation-id, x-view-context, x-approval-token.                                                                                                                |
| 3    | **Downstream Worker**                      | BFF (workspace, HITL, evidence, analytics, stream), CONNECTOR (sync, OAuth), PIPELINE (loader, normalizer, spine), INTELLIGENCE (think, govern, act, signals, twin, insights, context-to-truth), KNOWLEDGE (documents, embeddings). Each reads/writes **Spine or Spine-shaped only**.                                                                  |
| 4    | **Stores**                                 | **Supabase:** Spine tables, `tenant_spine_config`, actions, audit_log, context_extractions, files, ai_sessions. **Cloudflare:** D1 (analytics), KV (session/rate), R2 (blobs), Queues (PIPELINE_QUEUE, SIGNAL_QUEUE).                                                                                                                                  |


### 2. Gateway route table (path prefix → Worker)


| Path prefix                                                                                                                                                              | Worker          | Role                                                                                                                                                                                                            |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | --------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `/api/v1/workspace`                                                                                                                                                      | BFF             | tenant-config, dashboard, projection, readiness, initialize                                                                                                                                                     |
| `/api/v1/cognitive/hitl`, `evidence`, `audit`                                                                                                                            | BFF             | HITL queue, evidence, audit                                                                                                                                                                                     |
| `/api/v1/connector`, `/api/v1/connectors`                                                                                                                                | CONNECTOR       | Sync, OAuth, list/authorize/callback/status; **MCP**: config/mcp-server, mcp/*, tools, invoke, v1/mcp/* (connector strips prefix and routes to mcp-connector)                                                   |
| `/api/v1/pipeline`, `/api/v1/cognitive/spine`                                                                                                                            | PIPELINE        | Loader, normalizer, spine read/write                                                                                                                                                                            |
| `/api/v1/intelligence`, `/api/v1/cognitive/`* (think, govern, act, signals, brainstorm, twin, insights, context-to-truth, agents), **/api/v1/intelligence/accelerator/** | INTELLIGENCE    | Think, Govern, Act, signals, agents; **Accelerators**: health-score, churn-prediction, revenue-forecast, pipeline-velocity, nps-analysis, data-quality, registry (Gateway rewrites to /v1/accelerator/ → think) |
| `/api/v1/knowledge`, `/api/v1/cognitive/memories`                                                                                                                        | KNOWLEDGE       | Documents, embeddings, memories                                                                                                                                                                                 |
| `/api/v1/analytics`                                                                                                                                                      | BFF             | Analytics (D1)                                                                                                                                                                                                  |
| `/webhooks` (non-billing)                                                                                                                                                | WEBHOOK_INGRESS | HubSpot, Salesforce, GitHub, etc.                                                                                                                                                                               |
| `/stream`, `/ws`, `/sse`                                                                                                                                                 | BFF             | Real-time / stream gateway                                                                                                                                                                                      |


### 2a. Connector wiring — correct instances and path

Connector traffic is routed at the **Gateway** by path; the following instances are canonical.


| Request type               | Path / trigger                                                                                    | Routed to                      | Purpose                                                                                                                                                                                        |
| -------------------------- | ------------------------------------------------------------------------------------------------- | ------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Catalog (discovery)**    | `GET /api/v1/connectors/catalog`                                                                  | **Tenants** (internal app)     | 50-connector catalog for Integrations Hub and onboarding step 4.                                                                                                                               |
| **List (connected tools)** | `GET /api/v1/connector/list` or `GET /api/v1/connectors/list`                                     | **Tenants**                    | Connected connectors per tenant from Supabase `connectors` table.                                                                                                                              |
| **OAuth**                  | `GET/POST /api/v1/connectors/:provider/authorize`, `.../callback`, `.../disconnect`, `.../status` | **Tenants**                    | Authorize, callback, disconnect, status — all handled by tenants service.                                                                                                                      |
| **Sync (Flow A)**          | `POST /api/v1/connector/sync/:provider/:entityType`                                               | **CONNECTOR** (Loader binding) | Initial (creamy/needed) or delta sync. Loader uses `x-tenant-id` header; resolves adapter via `getConnectorById(provider)`; entities → PIPELINE_QUEUE → 8-stage pipeline → Normalizer → Spine. |


**Full connector path (Flow A):**

1. **Discovery:** Frontend → Gateway `GET /api/v1/connectors/catalog` → Tenants → `getSerializableCatalog()` (+ authReady per id).
2. **Connect:** User selects tool → `GET /api/v1/connectors/:provider/authorize` → Tenants (OAuth redirect) → user authorizes → callback → Tenants stores token, updates `connectors` row.
3. **Initial sync (post-connect):** Frontend calls `connector.triggerInitialSync(provider)` → `POST /api/v1/connector/sync/:provider/default` with `x-tenant-id` and body `{ phase: "creamy", limit: 50 }` → Gateway → **Loader** → `handleSync()` → adapter.sync() → entities → PIPELINE_QUEUE → Loader 8-stage → Normalizer → Spine. **Post-onboarding:** After `workspace.initialize(connectedApps)`, trigger initial sync for each connectedApp that has credentials (see [WIRING_ROADMAP.md](WIRING_ROADMAP.md) item 3).
4. **Daily / delta:** Loader cron or on-demand sync → same path; body may include `since`, `cursor` for delta.

**Code:** Gateway `routeConnectorRequest()` in `services/gateway/src/index.ts`; Loader sync handler in `services/loader/src/index.ts` (`handleSync`); frontend `api-client.ts` `connector.catalog`, `connector.triggerInitialSync`.

### 3. Ingest path (connectors → Spine)


| Step | Component            | Wiring                                                                                                                                                                                  |
| ---- | -------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1    | **Connector / Sync** | Sync (creamy / needed / delta); CONNECTOR fetches from provider; entities → **PIPELINE_QUEUE**. Webhooks → WEBHOOK_INGRESS (optional forward to pipeline).                              |
| 2    | **Loader**           | 8-stage pipeline (Analyze → … → Sectorize). `getTenantAllowedDomainKeys(tenant_spine_config)`; S3 Filter skips domain not in tenant config. `iw_canonical_fields` → Spine column names. |
| 3    | **Normalizer**       | `getTenantAllowedEntityTypes()`; filter drops `_entity_type` not in tenant set. Sectorize writes **only** to Spine tables (Supabase). Signals → SIGNAL_QUEUE.                           |
| 4    | **Spine (Supabase)** | Domain tables updated; tenant_id + entity_type + entity_id. Entity 360 and L2 read from here.                                                                                           |


### 4. Cognitive loop (Entity 360 → THINK → GOVERN → HITL → ACT → repeat)


| Step | Component                 | Wiring                                                                                                                          |
| ---- | ------------------------- | ------------------------------------------------------------------------------------------------------------------------------- |
| 1    | **Entity 360**            | Spine + Knowledge + Signals (Flow A+B only). BFF `buildAccount360View`; Think `fuseSources`. Single input to THINK.             |
| 2    | **THINK** (INTELLIGENCE)  | Consumes Entity 360; produces `action_proposals` (Spine-shaped). Evidence refs persisted.                                       |
| 3    | **GOVERN** (INTELLIGENCE) | Hard gate; policy check; no execution without approval token.                                                                   |
| 4    | **HITL** (BFF)            | Pending in `actions` table + DO. Frontend: `getApprovalQueue`, `hitlAction(action_id, decision)`. Approve → ACT; Deny → ADJUST. |
| 5    | **ACT** (INTELLIGENCE)    | On approval: CONNECTOR write-back; re-ingest to PIPELINE → Spine.                                                               |
| 6    | **ADJUST**                | Denial → decision_memory; notifies Think (rejection feedback).                                                                  |
| 7    | **Repeat**                | Spine updated → Entity 360 picks up new data → loop continues. **Runs only with structured inputs (Flow A/B), NOT agents.**     |


---

## Definitions


| Term               | Meaning                                                                                                                                                                                                                                                                                                      |
| ------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **Truth boundary** | **Flows A and B directly update the Spine. Flow C does not directly create Spine truth rows.** Entity 360 is built from truth-backed data by default; Flow C can influence truth only through approved Act + pipeline routing.                                                                               |
| **Hardening**      | Every stage resolves `(tenant_id, user_id)` → tenant's Spine schema + Depth Matrix; operates on **Spine-shaped data only**. No parallel schemas; no fields written that are not in the Spine. Value only when the chain is Spine-based end-to-end.                                                           |
| **Wiring**         | Request path (Gateway → Worker), API contracts (frontend ↔ BFF ↔ services), service bindings (CONNECTOR, PIPELINE, KNOWLEDGE, etc.), and persistence (Spine, D1, KV) are correct and match the architecture.                                                                                                 |
| **Schema Router**  | Resolves “which spine applies for this tenant” = baseline (schema selector: industry + departments) ∪ tenant-grown (`spine_schema_registry` from connector sync). See [SPINE_SCHEMA_GROWTH_AND_ROUTER.md](SPINE_SCHEMA_GROWTH_AND_ROUTER.md), [CONNECTOR_CATALOG_PLAN.md](CONNECTOR_CATALOG_PLAN.md) §5a–5b. |


**Legend:** ✅ WIRED = implemented and connected; ✅ FIXED = implementation corrected/complete; ✅ Hardened = tenant/Spine-scoped per doc; ⏳ Pending = documented, not yet implemented.

---

## Flow A, Flow B, Flow C — request path and truth boundary

Single reference for how each flow is wired and where data is allowed to go.


| Flow       | Meaning                                       | Entry / trigger            | Gateway path → Worker                                                                                         | Writes (stores)                                                                                                              | Truth boundary                                                                              |
| ---------- | --------------------------------------------- | -------------------------- | ------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------- |
| **Flow A** | Structured tool data (CRM, ERP, billing)      | Sync job, webhooks         | `/api/v1/connector/`* (sync, OAuth) → CONNECTOR; CONNECTOR → PIPELINE_QUEUE → Loader → Normalizer             | **Spine (Supabase)** via Normalizer; tenant_spine_config.domains + allowed entity types enforced                             | ✅ Only Flow A (and B) update Spine.                                                         |
| **Flow B** | Unstructured docs (PDF, email, Slack, Notion) | Ingest API, connectors     | `/api/v1/knowledge/`* → KNOWLEDGE; entity linking → Spine; Normalizer sectorize → Knowledge                   | **Spine** (entity links) + **Knowledge** (chunks, embeddings); tenant allowed entity types on link                           | ✅ Same as Flow A.                                                                           |
| **Flow C** | AI chat / MCP (Claude, ChatGPT, etc.)         | MCP tools, capture_session | `/api/v1/connector/config/mcp-server`, `/mcp/`*, `/tools`, `/invoke`, `/v1/mcp/*` → CONNECTOR → mcp-connector | **Knowledge-first path** (ai_sessions, ai_session_memories, session_entity_links when allowed); no direct Spine truth writes | ✅ Flow C direct-to-truth is blocked. Truth updates require approved Act + pipeline routing. |


**Flow A — path in code:** Connector sync → PIPELINE_QUEUE → `services/loader` (8-stage pipeline, S3 Filter by tenant domains) → Normalizer (`getTenantAllowedEntityTypes`) → Spine (Supabase). **Flow B:** Knowledge ingest/embed + entity link (tenant-scoped) → Spine link + chunk_embeddings; Normalizer sectorize can write to Knowledge. **Flow C:** `services/mcp-connector` (save_session_memory, capture_session) → D1/Supabase ai_sessions, ai_session_memories; session_entity_links only when entity_type in tenant allowed set.

---

## 1. End-to-end status (Adaptive Spine: Onboarding → Daily Sync)


| Step | Component                              | Hardening | Wiring  | Notes / location                                                                                                                                                                                                                                                                                                                                                                       |
| ---- | -------------------------------------- | --------- | ------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1    | **Onboarding complete**                | ✅         | ✅       | BFF persists `tenant_spine_config`; frontend calls `workspace.initialize` + `initializeSpine`. Full flow: [ONBOARDING_FLOW.md](ONBOARDING_FLOW.md).                                                                                                                                                                                                                                    |
| 2    | **Tenant config**                      | ✅         | ✅       | BFF `getTenantSpineConfig` / `getTenantSpineConfigJson`; dashboard, projection, readiness use it. **Schema Router** (baseline from onboarding industry+departments ∪ tenant-grown from `spine_schema_registry`) resolves allowed entity types; see [SPINE_SCHEMA_GROWTH_AND_ROUTER.md](SPINE_SCHEMA_GROWTH_AND_ROUTER.md), [CONNECTOR_CATALOG_PLAN.md](CONNECTOR_CATALOG_PLAN.md) §5b. |
| 3    | **Connector connect / OAuth**          | ✅         | ✅       | Credentials per tenant; Loader uses `x-tenant-id`.                                                                                                                                                                                                                                                                                                                                     |
| 4    | **Initial sync / daily sync**          | ✅         | ✅       | Loader passes tenant_id; when Supabase set, filters by `allowedDomainKeys` (S3).                                                                                                                                                                                                                                                                                                       |
| 5    | **Pipeline (8 stages)**                | ✅         | ✅       | `getTenantAllowedDomainKeys()`; S3 Filter skips domain not in tenant config.                                                                                                                                                                                                                                                                                                           |
| 6    | **Normalizer → Spine**                 | ✅         | ✅       | `getTenantAllowedEntityTypes()`; drops message when `_entity_type` not in tenant set.                                                                                                                                                                                                                                                                                                  |
| 7    | **Spine storage**                      | ✅         | ✅       | Tenant-scoped; schema from migrations.                                                                                                                                                                                                                                                                                                                                                 |
| 8    | **Dashboard / Readiness / Projection** | ✅         | ✅       | BFF scopes by `getTenantSpineConfigJson`; response includes `tenant_domains`.                                                                                                                                                                                                                                                                                                          |
| 9    | **Entity 360 / Views**                 | ✅         | ✅       | BFF getDashboard filters entities by tenant allowed entity types; views buildAccount360View scopes by tenant config when SUPABASE set.                                                                                                                                                                                                                                                 |
| 10   | **THINK → proposals**                  | ⏳         | ✅       | No explicit tenant config validation on entity_type/domain.                                                                                                                                                                                                                                                                                                                            |
| 11   | **GOVERN → HITL → Act**                | ✅         | ✅ FIXED | Act write-back via CONNECTOR; re-ingest to PIPELINE; HITL unified (DO + actions table).                                                                                                                                                                                                                                                                                                |
| 12   | **Context (docs, emails, AI)**         | ⏳         | ✅       | Ingestion paths not yet scoped by tenant Spine config.                                                                                                                                                                                                                                                                                                                                 |


---

## 2. Cognitive loop wiring (L2)


| Component                                      | Status  | Notes                                                                                     |
| ---------------------------------------------- | ------- | ----------------------------------------------------------------------------------------- |
| **Flow A** (Connectors → Spine)                | ✅ WIRED | Loader → Normalizer → Spine; tenant_spine_config when Supabase set.                       |
| **Flow B** (Doc/Mail/PDF/Images/Chats → Spine) | ✅ WIRED | Entity linking → Spine; Knowledge linked; POST knowledge/search.                          |
| **Flow C** (AI connectors; knowledge-first)    | ✅ WIRED | Read-only Library + Knowledge UI → AI insights; BYOK; no direct truth writes.             |
| **Entity 360**                                 | ✅ FIXED | Spine + Knowledge + Signals (Flow A+B only); Flow C does not feed. POST knowledge/search. |
| **THINK**                                      | ✅ WIRED | SignalEngine → Situations → action_proposals → ProposedActions.                           |
| **GOVERN**                                     | ✅ WIRED | Hard gate; Act calls govern check; no token = no execution.                               |
| **HITL Queue**                                 | ✅ FIXED | Writes to both DO and Supabase `actions` table; unified source of truth.                  |
| **ACT**                                        | ✅ FIXED | Real connector write-back via CONNECTOR service binding; re-ingest to PIPELINE.           |
| **ADJUST**                                     | ✅ WIRED | decision_memory; notifies Think (rejection feedback).                                     |
| **REPEAT**                                     | ✅ FIXED | Act → PIPELINE write → Think picks up signals from updated Spine.                         |
| **Evidence**                                   | ✅ WIRED | audit_log → Evidence panel; entity-linked; source attribution.                            |
| **AI Agents**                                  | ✅ FIXED | CONNECTOR + KNOWLEDGE + PIPELINE bindings; 6 agent types via MCP.                         |


---

## 3. No-Hallucination Library, MCP, and Accelerators (wiring)

These three are part of the canonical architecture; wiring is as follows so they are not orphaned.

### No-Hallucination Library


| Item               | Wiring                                                                                                                                                                                                                                                                                                                                                                 |
| ------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Location**       | Repo root `public/`: `llm.txt`, `context.json`, `.well-known/ai-context.json`. See `public/NO_HALLUCINATION_LIBRARY.md`.                                                                                                                                                                                                                                               |
| **Canonical URLs** | `https://integratewise.ai/llm.txt`, `https://integratewise.ai/context.json`, `https://integratewise.ai/.well-known/ai-context.json` (per `public/.well-known/ai-context.json`).                                                                                                                                                                                        |
| **Traffic**        | **Not via Gateway.** AI clients and humans fetch these URLs directly from the origin that serves the marketing site (integratewise.ai) or the app. Ensure the deployment that serves integratewise.ai includes these static assets from repo `public/`, or that app.integratewise.ai serves them (e.g. copy `public/` into the app build or a dedicated static route). |
| **Purpose**        | Read-only grounding for Flow C; AI must use these (and cited Spine/evidence) so answers are traceable. Flow C does not directly create Spine truth rows.                                                                                                                                                                                                               |


### MCP (Model Context Protocol)


| Item                        | Wiring                                                                                                                                                                                                                                                                                                                                                       |
| --------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **Gateway**                 | `GET/POST /api/v1/connector/`* → CONNECTOR. No separate route; MCP is under connector.                                                                                                                                                                                                                                                                       |
| **Connector**               | When path is `/api/v1/connector/config/mcp-server`, `/api/v1/connector/mcp/`*, `/api/v1/connector/tools`, `/api/v1/connector/invoke`, or `/api/v1/connector/v1/mcp/*`, the connector strips the `/api/v1/connector` prefix and forwards to **mcp-connector** (same Worker). So `GET /api/v1/connector/config/mcp-server` → MCP app `GET /config/mcp-server`. |
| **MCP app (mcp-connector)** | `services/mcp-connector`: `/config/mcp-server`, `/tools`, `/invoke`, `/v1/mcp/save_session_memory`, `/v1/mcp/capture_session`. Session memory → Knowledge UI only (Flow C; never Spine/Entity 360).                                                                                                                                                          |
| **Discovery**               | `public/.well-known/ai-context.json` → `ai_integration.mcp_server` (e.g. n8n or the Gateway URL for tool discovery). Frontend or AI clients can call `GET /api/v1/connector/config/mcp-server` (with auth) for MCP server config.                                                                                                                            |


### Accelerators


| Item             | Wiring                                                                                                                                                                                                                                           |
| ---------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **Gateway**      | `/api/v1/intelligence/accelerator/`* → INTELLIGENCE; path rewritten to `/v1/accelerator/*`.                                                                                                                                                      |
| **Intelligence** | Requests that do not match act, govern, agents, or cognitive routes fall through to **think** Worker.                                                                                                                                            |
| **Think**        | `services/think/src/index.ts`: `GET /v1/accelerator/health-score`, `churn-prediction`, `revenue-forecast`, `pipeline-velocity`, `nps-analysis`, `data-quality`, `GET /v1/accelerator/registry`. All return Spine-shaped or mock data; no orphan. |
| **Normalizer**   | Emits to `accelerator-trigger` queue for recalculation; optional consumer in intelligence or dedicated Worker.                                                                                                                                   |
| **Packs**        | `packages/accelerators` (manifests, runner); `packages/connectors/src/accelerators` (domain logic). Used by normalizer and think.                                                                                                                |


---

## 4. Gateway and frontend wiring


| Area               | Status | Source / notes                                                                                                                                                                    |
| ------------------ | ------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Gateway routes** | ✅      | `services/gateway/src/index.ts` — ROUTES; path prefix → Worker. workspace, hitl, connector (incl. MCP), pipeline, intelligence (incl. accelerator), knowledge, analytics, stream. |
| **CORS / headers** | ✅      | Authorization, x-tenant-id, x-idempotency-key, x-correlation-id, x-view-context, x-approval-token.                                                                                |
| **Frontend API**   | ✅      | `apps/web/src/lib/api-client.ts` — getTenantConfig, dashboard, initialize, hitlQueue, hitlAction(action_id, decision), act(approvalToken), evidence.                              |
| **BFF endpoints**  | ✅      | tenant-config, dashboard, projection, readiness, initialize, initialize-spine, HITL queue, evidence, audit. All tenant-scoped; Spine-only where applicable.                       |


---

## 5. BFF Spine-only behaviour (hardening)


| Endpoint             | Hardening | Behaviour                                                                                       |
| -------------------- | --------- | ----------------------------------------------------------------------------------------------- |
| GET tenant-config    | ✅         | Reads `tenant_spine_config`; single source for downstream.                                      |
| GET dashboard        | ✅         | effectiveDomain from tenant domains; response includes `tenant_domains`.                        |
| GET projection/:dept | ✅         | 400 if dept not in tenant_config.domains; body includes `tenant_domains`.                       |
| GET readiness        | ✅         | Buckets only for tenant's domains (TENANT_DOMAIN_TO_READINESS_KEY).                             |
| POST initialize      | ✅         | Upserts tenant_spine_config (domains, active_ctx, depth_matrix_snapshot, connected_connectors). |
| GET/POST HITL queue  | ✅         | Tenant-scoped; actions table + optional DO.                                                     |


---

## 6. Loader and Normalizer hardening


| Service        | Hardening | Implementation                                                                                                                                                                              |
| -------------- | --------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Loader**     | ✅         | `getTenantAllowedDomainKeys(env, tenantId)` from `tenant_spine_config.domains`; S3 Filter skips envelope when domain not in allowed set. Requires SUPABASE_URL + SUPABASE_SERVICE_ROLE_KEY. |
| **Normalizer** | ✅         | `getTenantAllowedEntityTypes(env, tenantId)`; filter stage drops message when `_entity_type` not in tenant's allowed set.                                                                   |


---

## 7. Pending (to harden / wire)

| Item                                 | Where to implement                        | What to do                                                                                                                                                                                                              |
| ------------------------------------ | ----------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| ~~Entity 360 tenant scoping~~        | ✅ Done                                   | BFF getDashboard: `getAllowedEntityTypesForTenant()` filters entities by tenant domains. views buildAccount360View: `getTenantAllowedAccount360EntityTypes()` when SUPABASE set; only fetches allowed entity types. |
| **THINK tenant check** (optional)    | Think service                             | ✅ Done                                                                                                                                                                                                                 | SignalEngine accepts optional `getAllowedEntityTypes(tenantId)`; `createProposedActions` filters by tenant's allowed entity types from `tenant_spine_config`. See `services/think/src/tenant-config.ts` and `engine.ts`.                                                                                       |
| **Context ingestion tenant scoping** | Flow B/C ingestion paths (Knowledge, MCP) | ✅ Done                                                                                                                                                                                                                 | Knowledge: ingest + embed/session + queue strip entity link when entity*type not in tenant's allowed set (optional SUPABASE). MCP: capturesession only writes session_entity_links when entity_type allowed (optional SUPABASE*). Shared helper: `packages/connector-utils` `getTenantAllowedEntityTypes`. |

---

## 8. Key file reference


| Area                                 | File(s)                                                                                                                                                                          |
| ------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Gateway                              | `services/gateway/src/index.ts`                                                                                                                                                  |
| BFF (tenant-config, dashboard, HITL) | `services/workflow/src/index.ts`                                                                                                                                                 |
| Loader pipeline (tenant filter)      | `services/loader/src/pipeline.ts`, `pipeline-stages.ts`                                                                                                                          |
| Normalizer (tenant filter)           | `services/normalizer/src/index.ts`                                                                                                                                               |
| Frontend API                         | `apps/web/src/lib/api-client.ts`                                                                                                                                                 |
| Spine schema / config                | Supabase: `tenant_spine_config`; migrations 033, 045–047, 050, 051                                                                                                               |
| No-Hallucination Library             | `public/llm.txt`, `public/context.json`, `public/.well-known/ai-context.json`, `public/NO_HALLUCINATION_LIBRARY.md`                                                              |
| MCP (connector → mcp-connector)      | `services/connector/src/index.ts` (route /api/v1/connector/ to MCP paths); `services/mcp-connector/src/index.ts`                                                                 |
| Accelerators                         | `services/think/src/index.ts` (/v1/accelerator/); `services/gateway/src/index.ts` (rewrite to /v1/accelerator/); `packages/accelerators`, `packages/connectors/src/accelerators` |


---

## 9. Ordered pickup checklist status (WORK_FROM_NEW_FOLDER_ORDERED_AND_WIRED)

Per [WORK_FROM_NEW_FOLDER_ORDERED_AND_WIRED.md](../WORK_FROM_NEW_FOLDER_ORDERED_AND_WIRED.md) §3, all eight steps are complete. Use this table for quick verification.


| Step | Item                                                                                                                          | Status  |
| ---- | ----------------------------------------------------------------------------------------------------------------------------- | ------- |
| 1    | Content routing — every nav item handled (L1ModuleContent or CardGridView fallback)                                           | ✅ WIRED |
| 2    | Initial sync post-onboarding — App.tsx triggerInitialSync for each connectedApp                                               | ✅ WIRED |
| 3    | Think → actions bridge — processEvent proposals with requires_approval → Supabase actions (pending_approval); HITL reads same | ✅ WIRED |
| 4    | Governance UI — Pending/Approved/Rejected/Audit tabs; BFF hitl queue, history, audit                                          | ✅ WIRED |
| 5    | Flow B — single queue knowledge-ingest; consumer tenant-scoped; NA5 + sectorize + extract enqueue                             | ✅ WIRED |
| 6    | One CRM path E2E — connector → pipeline → Spine → Work path and nav checklist verified                                        | ✅ WIRED |
| 7    | Landing analytics — POST /api/v1/analytics/events; trackAnalyticsEvent on CTAs                                                | ✅ WIRED |
| 8    | Full hardening/wiring — this doc §1–§8 and Flow table; checklist above                                                        | ✅ WIRED |


---

## Summary

- **Hardening:** Onboarding, tenant config, BFF (dashboard, projection, readiness, initialize), Loader S3 filter, Normalizer filter, **Entity 360 / dashboard** (getDashboard + buildAccount360View tenant-scoped), **THINK** (tenant allowed entity types from tenant_spine_config), **Context ingestion** (Knowledge + MCP tenant-scoped via getTenantAllowedEntityTypes), and GOVERN–HITL–Act are **hardened**.
- **Wiring:** Gateway, frontend API, BFF endpoints, **Flow A / B / C** (see Flow table above), cognitive loop (Entity 360, THINK, GOVERN, HITL, ACT, ADJUST, REPEAT, Evidence, AI Agents), **No-Hallucination Library** (static URLs), **MCP** (connector → mcp-connector), and **Accelerators** (intelligence → think) are **wired**. See [WIRING_CHECK_SUMMARY.md](WIRING_CHECK_SUMMARY.md) for route-level verification.

