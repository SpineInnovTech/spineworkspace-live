# Complete Product Architecture — IntegrateWise OS

> **This is the complete product architecture.** It is centered on the **cognitive layer**, **Flow A, B, and C**, **initial load**, **delta load**, **synchronization**, and **connectors**. Everything in the system is defined by this architecture.

---

## Schema model (Traits and Resource Types)

The Adaptive Spine uses **Traits** and **Resource Types** only, in a **1:Many** combination: **Industry = Resource Type** (base entity vocabulary, compliance, vertical schema); **Department = Trait** (functional behaviour, metrics, connectors, workspace modules). One Resource Type has many Traits. Schema discovery means reading each connected tool’s schema (Notion, HubSpot, Salesforce, etc.) and mapping it into the Spine; mapping uses **Resource Type + Traits** only — no separate or parallel schema.

**12 Departments (functional):** Sales, Marketing, RevOps, Customer Success, Support, Engineering, Product, Finance, Legal, HR, Supply Chain, Service Operations.

**11 Industries (vertical schema extensions):** SaaS/Technology, Professional Services, Healthcare, Education, Manufacturing, Automotive, Retail/Commerce, Financial Services, Logistics, Media, Public Sector.

**Composition:** Spine schema per tenant = **f(Industry, Department)**. Example: Healthcare × Sales = Sales pipeline, deals, forecasting + Healthcare entities (Patient, Provider, Claim, HIPAA). Depth Matrix and tenant Spine config define what is unlocked per department and industry. Migrations 033 (CSM), 045 (RevOps/SalesOps), 046 (Marketing/Support), 047 (Finance/Legal/HR/Engineering/Personal/BizOps) deliver ~120 tables; Loader `CANONICAL_FIELDS` and Normalizer `EntityType` match. **Execution phases** (in order): (1) Upgrade fallback domains — first 1–2 real modules per fallback domain; (2) Flagship Work experience — one department end-to-end with real data and AI recommendation → review → action → audit; (3) Real flows — one CRM/ERP path + doc ingest + signals → Work; (4) Governance UI — approval queues, audit log; (5) Onboarding drives Work — who/why + domain → recommended connectors, first Work modules, hydrated Work view.

---

## 0. Everything is based on the Adaptive Spine only

**The Spine is the Adaptive Spine** — an **adaptive schema** that is the single source of truth. Nothing in the system is defined or available independently of it.

**Whatever happens in the workspace** — every screen, every module, every recommendation, every sync, every domain or use case — must be **based on the adaptive schema only**. **Only then** is value delivered for that particular domain or that particular use case. If any part of the workspace runs on data or logic outside the Adaptive Spine, it does not deliver real value for that domain or use case.

| What                                   | Rule                                                                                                                                                                                                                                                                                                                                                                                             |
| -------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **Connectors**                         | **Based on Spine only.** Which connectors are available, which entities and fields they sync, and how they map into the graph are all derived from the Adaptive Spine schema and the tenant’s Depth Matrix. No connector writes a field that does not exist in the Spine.                                                                                                                        |
| **Onboarding**                         | **Based on Spine only.** Onboarding captures who/why/domain and **creates or selects the tenant’s Spine schema** (`tenant_spine_config`). From then on, domains, modules, and capabilities are driven by that Adaptive Spine config.                                                                                                                                                             |
| **Data schema**                        | **Is the Adaptive Spine.** There is no separate “data schema.” The Spine schema (tables, entity types, canonical fields, goal*refs) plus per-tenant `tenant_spine_config` and Depth Matrix \_are* the data schema. All services and UI consume only this.                                                                                                                                        |
| **Workspace (everything)**             | **Based on adaptive schema only.** Every screen, nav item, dashboard, queue, recommendation, and action in the workspace is driven by the tenant’s Spine schema + Depth Matrix. Connectors, onboarding, cognitive layer, flows, load, sync — **everything** that happens in the workspace derives from and runs on the Adaptive Spine. Only then is value delivered for that domain or use case. |
| **Cognitive layer, flows, load, sync** | All run on **Spine only** (see below).                                                                                                                                                                                                                                                                                                                                                           |

**Principle:** If it’s not in the Adaptive Spine, it’s not in the system. **Whatever happens in the workspace** — connectors, onboarding, data schema, intelligence, UI, every domain, every use case — is **available and delivers value** only when it is based on the adaptive schema. No exception.

**Spine connects with each and every thing:** Context (storing and linking of context), AI Chats, AI, all intelligence layers (THINK, GOVERN, ACT, ADJUST), backend services, Loader, 8-stage pipeline, Normalizer, connectors — and the repeat loop (LOAD → NORMALIZE → STORE → THINK → REVIEW & APPROVE → ACT → REPEAT). Everything connects through the Spine.

**Truth boundary:** **Flow A** and **Flow B** directly update the Spine; **Flow C** does not directly create Spine truth rows. Entity 360 aggregates truth-backed data by default; Flow C can influence truth only through approved Act + pipeline routing.

---

## 1. Cognitive layer (L2)

The **intelligence layer** is what makes the product deliver real value. It runs **only** on Spine data.

| Component      | Role                                                                               |
| -------------- | ---------------------------------------------------------------------------------- |
| **Entity 360** | Single view from Spine + Knowledge + Signals — the only input THINK reads from     |
| **THINK**      | Consumes Entity 360; produces action_proposals (Spine-shaped)                      |
| **GOVERN**     | Hard gate: no execution without approval; policy checks use Spine + proposal       |
| **HITL**       | Pending actions (Supabase `actions` table + DO); UI queue; Approve/Deny            |
| **ACT**        | Executes only when GOVERN allows and HITL approved; writes back to Spine/Knowledge |
| **ADJUST**     | Learns from denials; feedback into extraction/scoring                              |

**Rule:** L2 reads and writes **only** Spine tables/views. No parallel “intelligence schema.” Value only when the whole loop is Spine-based.

**Wiring:** L0→L3 (workspace.initialize on onboarding); L1→L2 (x-view-context, tenant-config); L2↔Spine only. **Complete end-to-end wiring:** Frontend calls `apiFetch(path)` with `Authorization: Bearer <JWT>`, `x-tenant-id`, `x-view-context` to the Gateway. Gateway (JWT + RBAC) matches path prefix to binding and forwards to BFF, CONNECTOR, PIPELINE, INTELLIGENCE, or KNOWLEDGE. Downstream Workers (BFF, CONNECTOR, PIPELINE, INTELLIGENCE, KNOWLEDGE) each read/write **Spine or Spine-shaped data only**. Stores: Supabase (Spine tables, `tenant_spine_config`, actions, audit_log, context_extractions, files, ai_sessions); Cloudflare (D1 analytics, KV session/rate, R2 blobs, Queues PIPELINE_QUEUE, SIGNAL_QUEUE). Connectors → PIPELINE_QUEUE → Loader (8 stages: Analyze → Classify → Filter → Refine → Extract → Validate → Sanity Scan → Sectorize) → Normalizer → Spine. Entity 360 → THINK → GOVERN → HITL → ACT/ADJUST → Pipeline → Spine/Knowledge updated → Evidence Drawer; every step acts on **Spine only**.

---

## 2. Flow A, Flow B, Flow C (all are connectors)

Flow B and Flow C are **connectors** like Flow A, not separate flows. Flow A and B directly link to truth; Flow C is knowledge-first and governed.

| Flow       | Connectors                                                                   | Link to truth?                                                                               | Where it lands                                                                                                                                                                                                                             |
| ---------- | ---------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **Flow A** | Structured: CRM, billing, support, productivity, etc.                        | **Yes.**                                                                                     | Connector → Loader (8 stages) → Normalizer → **Spine**                                                                                                                                                                                     |
| **Flow B** | Unstructured: **Doc**, **Mail**, **PDF**, **Images**, **Chats** (connectors) | **Yes.** Docs, legal files, mails stay **intact and connected** to Spine.                    | Ingest → entity linking → **Spine** (context_extractions, files, entity_type/entity_id); Knowledge linked.                                                                                                                                 |
| **Flow C** | **AI connectors** or **custom connectors**; AI chats **via AI agents only**. | **Not direct truth writes.** AI chats and conversations use a governed knowledge-first path. | Flow C connects to **AI**, **No-Hallucination Library**, **Knowledge UI** (read-heavy). From that, **AI insights** flow. Purpose: chats don't disappear; AI thinks in context; **twin-based**. **BYOK (Bring Your Own Key)** for AI tools. |

**Entity 360** = Spine + Knowledge + Signals (**Flow A + Flow B baseline**). Flow C does not directly feed base truth; AI has read access to Library and Knowledge for insights, with optional curated Knowledge UI linkage via tenant setting.

**Cognitive loop:** Entity 360 → THINK → GOVERN → HITL → ACT/ADJUST → Pipeline → Spine/Knowledge updated → Evidence Drawer. Every step acts on **Spine only**.

**Truth boundary:** Flow A and Flow B directly update the Spine; Flow C does not directly create truth rows.

---

## 3. Initial load, delta load, synchronization

Data reaches the Spine in a **two-phase initial load** (no full sync), then **delta load** for ongoing sync.

| Phase                          | Goal                          | When                              | What                                                                                                                                |
| ------------------------------ | ----------------------------- | --------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------- |
| **Initial — Phase 1 (creamy)** | First value in **60 seconds** | Right after connect or “Sync now” | Creamy subset only: capped, high-value (e.g. top N accounts, open deals, last 7 days). Parameters: `phase: 'creamy'`; no full dump. |
| **Initial — Phase 2 (needed)** | Only needed information       | ~1 day after Phase 1              | Selective extraction per tenant Spine schema + Depth Matrix. Parameters: `phase: 'needed'`; chunked, cursor-based. No full sync.    |
| **Delta load**                 | Incremental sync              | After initial; cron or on-demand  | Only records created/updated since `since` (e.g. last_sync_at). Parameters: `fullSync: false`, `since: <ISO>`.                      |

**Synchronization:** Connector-sync (or loader) calls CONNECTOR binding with `phase` / `since` / `cursor`; entities → PIPELINE_QUEUE → 8-stage pipeline → Normalizer → Spine. Same path for creamy, needed, and delta. Sync status and cursors in KV and/or Supabase.

**Explicit:** No full sync. No full migration. Only creamy (60s) + needed (~1 day) + delta.

**Implementation status:** Phase 1 and Phase 2 are **hardened with the Spine**; **UI is coherent.** Flow A/B/C are wired; Entity 360 is Flow A+B only; THINK, GOVERN, HITL, ACT, ADJUST, Evidence, and repeat loop are wired; Loader and Normalizer use tenant_spine_config (allowed domains, allowed entity types); BFF tenant-config, dashboard, readiness, projection are scoped by tenant config.

---

## 4. Connectors (based on Adaptive Spine only)

Connectors are **available and wired** only from the Adaptive Spine. Which connectors exist, which entity types and canonical fields they populate, and which domains they support are defined by the Spine schema and the tenant’s Depth Matrix. No connector introduces its own schema; all ingestion aligns to the same Spine schema and tenant config.

| Layer                       | What                                       | Role                                                                                              |
| --------------------------- | ------------------------------------------ | ------------------------------------------------------------------------------------------------- |
| **Catalog connectors** (50) | CRM, billing, support, productivity, etc.  | Structured sync (creamy → needed → delta) into Spine                                              |
| **Gateways**                | API Gateway, webhook ingress, auth         | Single entry; JWT + RBAC; tenant isolation                                                        |
| **MCP**                     | Tool discovery, session capture            | Flow C: AI chat/memory; read-only Library + Knowledge UI; **never** writes to Spine or Entity 360 |
| **AI Connectors**           | LLM providers, embeddings                  | Enrichment, extraction, intelligence over Spine                                                   |
| **Accelerators**            | Pre-built packs                            | Domain rules, field mappings, quick enablement                                                    |
| **Webhooks**                | Inbound from HubSpot, Stripe, GitHub, etc. | Real-time/near-real-time → Loader → pipeline → Spine                                              |

Connectors and Spine depth are expanded per **12 departments** (Sales, Marketing, RevOps, Customer Success, Support, Engineering, Product, Finance, Legal, HR, Supply Chain, Service Ops) and **11 industries** (SaaS/Tech, Professional Services, Healthcare, Education, Manufacturing, Automotive, Retail/Commerce, Financial Services, Logistics, Media, Public Sector). **Automotive** is a Phase 5 vertical. Depth Matrix per tenant defines what is unlocked.

---

## 5. Stack (L0–L3) — all based on Adaptive Spine

| Layer  | Role                                                                                                                                                                                           |
| ------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **L0** | **Onboarding (based on Spine only):** who/why/domain → create/select tenant’s Adaptive Spine config (`tenant_spine_config`), initialize, initialize-spine. No onboarding without Spine schema. |
| **L1** | Workspace: Personal + Work (domain from L0); nav and content from Spine + Depth Matrix                                                                                                         |
| **L2** | Cognitive layer (above): Entity 360, THINK, GOVERN, HITL, ACT, ADJUST — Spine only                                                                                                             |
| **L3** | Backend: Gateway, BFF (workflow), connector, loader (8-stage), normalizer, spine-v2, think, govern, act, knowledge; all Spine-shaped                                                           |

**Engine loop:** LOAD → NORMALIZE → STORE → THINK → REVIEW & APPROVE (GOVERN) → ACT → REPEAT.

**Gateway route table (path prefix → Worker):** `/api/v1/workspace` → BFF (tenant-config, dashboard, projection, readiness, initialize); `/api/v1/cognitive/hitl`, `evidence`, `audit` → BFF (HITL queue, evidence, audit); `/api/v1/connector`, `/api/v1/connectors` → CONNECTOR (sync, OAuth, list/authorize/callback/status; MCP routes); `/api/v1/pipeline`, `/api/v1/cognitive/spine` → PIPELINE (Loader, normalizer, spine read/write); `/api/v1/intelligence`, `/api/v1/cognitive/*` (think, govern, act, signals, brainstorm, twin, insights, context-to-truth, agents), `/api/v1/intelligence/accelerator/*` → INTELLIGENCE; `/api/v1/knowledge`, `/api/v1/cognitive/memories` → KNOWLEDGE; `/api/v1/analytics` → BFF; `/webhooks` (non-billing) → WEBHOOK_INGRESS; `/stream`, `/ws`, `/sse` → BFF (real-time/stream).

---

## 6. Repo structure (for agents)

**Full layout:** See **`docs/REPO_STRUCTURE.md`** (single source of truth for repo organization).

```
integratewise/
├── apps/web/           # Vite + React 18 SPA; api-client, stream-client, spine, workspace
├── services/
│   ├── gateway/        # API Gateway — routes all requests; internal: admin, billing, tenants
│   ├── workflow/       # BFF (deploys as integratewise-bff): tenant-config, dashboard, readiness, HITL, stream, analytics
│   ├── connector/      # Consolidates: loader (8-stage), mcp-connector, store — OAuth, sync, pipeline ingestion
│   ├── pipeline/       # Consolidates: normalizer, spine-v2 — normalization and Spine SSOT
│   ├── intelligence/   # Consolidates: think, act, govern, agents — cognitive layer
│   ├── knowledge/      # Flow B — memories, search, ingest
│   ├── l2/             # L2 APIs
│   └── webhook-ingress/ # Real-time webhooks → pipeline + broadcast
├── packages/           # types, config, rbac, connectors, …
├── sql-migrations/     # Supabase (Spine, tenant_spine_config, …)
└── docs/               # Architecture and implementation docs
```

**Key files:** `apps/web/src/lib/api-client.ts` (apiFetch, getTenantConfig, getDashboard, getReadiness, initializeWorkspace, getApprovalQueue, hitlAction, getEvidence); `apps/web/src/lib/stream-client.ts` (real-time /stream, /ws, /sse); `apps/web/src/App.tsx` (AppShell, auth, onboarding, workspace); `services/gateway/src/index.ts` (ROUTES, routeRequest); `services/workflow/src/index.ts` (BFF: tenant-config, dashboard, projection, readiness, initialize, hitl queue, evidence); `services/loader/` (8-stage pipeline; bundled in connector); Spine schema in Supabase migrations (033, 045, 046, 047, …) and `tenant_spine_config`.

---

## 7. Infrastructure

- **Supabase:** Auth, profiles, Spine schema/observations, `tenant_spine_config`, actions, audit_log, connector tokens, context_extractions, files, ai_sessions.
- **Cloudflare:** D1 (analytics), KV (rate limits, session state, sync cursors), R2 (raw files), Queues (PIPELINE_QUEUE, SIGNAL_QUEUE).
- **Secrets:** Cloudflare (Wrangler/Pages); optional Doppler for local.

---

_This document is the **complete product architecture**: **whatever happens in the workspace** is based on the **Adaptive Spine** (adaptive schema) only — connectors, onboarding, data schema, every screen, every domain, every use case. Only then is value delivered for that particular domain or use case._

**Next (execution phases, in order):** (1) Upgrade fallback domains — first 1–2 real modules per fallback domain; (2) Flagship Work experience — one department end-to-end with real data and AI recommendation → review → action → audit; (3) Real flows — one CRM/ERP path + doc ingest + signals → Work; (4) Governance UI — approval queues, audit log; (5) Onboarding drives Work — who/why + domain → recommended connectors, first Work modules, hydrated Work view. See `AGENTS.md` for next-phase priorities and nav checklist.
