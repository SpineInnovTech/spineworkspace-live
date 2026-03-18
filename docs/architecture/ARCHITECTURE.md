# Complete Product Architecture — IntegrateWise OS

> **This is the complete product architecture.** It is centered on the **cognitive layer**, **Flow A, B, and C**, **initial load**, **delta load**, **synchronization**, and **connectors**. Everything in the system is defined by this architecture.  
> **Full detail:** [SPINE_AS_FOUNDATION_ARCHITECTURE.md](SPINE_AS_FOUNDATION_ARCHITECTURE.md) | **Summary index:** [COMPLETE_PRODUCT_ARCHITECTURE.md](COMPLETE_PRODUCT_ARCHITECTURE.md) | **One-pager:** [PRODUCT_ARCHITECTURE.md](PRODUCT_ARCHITECTURE.md) | **Blueprint & phases:** [PRODUCT_BLUEPRINT.md](PRODUCT_BLUEPRINT.md) | **Docs → code:** [DOCS_TO_IMPLEMENTATION.md](DOCS_TO_IMPLEMENTATION.md)  
> **Cursor + environments (local, staging, production):** [../CURSOR_AND_ENVIRONMENTS.md](../CURSOR_AND_ENVIRONMENTS.md) — workspace setup, env wiring, and connecting Cursor to Cloudflare and Supabase.

**Schema model:** The Adaptive Spine uses **Traits** and **Resource Types** only, in a **1:Many** combination (Industry = Resource Type; Department = Trait). Schema discovery and mapping are defined in [SCHEMA_DISCOVERY.md](SCHEMA_DISCOVERY.md). **Phases:** Execution order and wiring per phase: [HARDENING_AND_WIRING.md](HARDENING_AND_WIRING.md) § Phases, [PRODUCT_BLUEPRINT.md](PRODUCT_BLUEPRINT.md) §4.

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

**Strategic rationale (Spine as core moat):** The Spine is the **strategic moat** — a data and intelligence layer that is harder to replicate than features (dashboards, automation, isolated AI). For it to become a durable moat it must be the **system of context** (relationships, signals, evidence, decisions), **power the intelligence layer** (feed signals, insights, agent reasoning), and **improve over time** (learn from usage and corrections). Pitfalls: treating it as just a database, or ingesting everything without structure. **Truth + Context + Intelligence** — Spine holds truth; context explains the situation; AI generates intelligence. Full narrative: [INTEGRATEWISE_PORTFOLIO.md](../INTEGRATEWISE_PORTFOLIO.md) §6; [SPINE_AS_FOUNDATION_ARCHITECTURE.md](SPINE_AS_FOUNDATION_ARCHITECTURE.md) § Strategic rationale.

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

**Wiring:** L0→L3 (workspace.initialize on onboarding); L1→L2 (x-view-context, tenant-config); L2↔Spine only. **Full wiring (Spine at center):** Connectors → Loader (8 stages) → Normalizer → Spine; Context, AI Chats, AI, all intelligence layers (THINK, GOVERN, ACT, ADJUST), backend services, and the repeat loop — each wired to or from the Spine. **Complete end-to-end wiring** (frontend → Gateway → Workers → Spine, ingest, cognitive loop, code): [SPINE_AS_FOUNDATION_ARCHITECTURE.md](SPINE_AS_FOUNDATION_ARCHITECTURE.md#wiring) § Wiring → Complete end-to-end wiring.

---

## 2. Flow A, Flow B, Flow C (all are connectors)

Flow B and Flow C are **connectors** like Flow A, not separate flows. Only Flow A and Flow B link to truth; Flow C (AI) never does.

| Flow       | Connectors                                                                   | Link to truth?                                                                                                                                     | Where it lands                                                                                                                                                                                                                             |
| ---------- | ---------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **Flow A** | Structured: CRM, billing, support, productivity, etc.                        | **Yes.**                                                                                                                                           | Connector → Loader (8 stages) → Normalizer → **Spine**                                                                                                                                                                                     |
| **Flow B** | Unstructured: **Doc**, **Mail**, **PDF**, **Images**, **Chats** (connectors) | **Yes.** Docs, legal files, mails stay **intact and connected** to Spine.                                                                          | Ingest → entity linking → **Spine** (context_extractions, files, entity_type/entity_id); Knowledge linked.                                                                                                                                 |
| **Flow C** | **AI connectors** or **custom connectors**; AI chats **via AI agents only**. | **Not direct truth writes.** AI chats and conversations go through a governed knowledge-first path; truth updates require approved action routing. | Flow C connects to **AI**, **No-Hallucination Library**, **Knowledge UI** (read-heavy). From that, **AI insights** flow. Purpose: chats don't disappear; AI thinks in context; **twin-based**. **BYOK (Bring Your Own Key)** for AI tools. |

**Entity 360** = Spine + Knowledge + Signals (**Flow A + Flow B baseline**). Flow C does not directly feed base truth; AI has read access to Library and Knowledge for insights, and optional curated Knowledge UI linkage can be enabled by tenant setting.

**Cognitive loop:** Entity 360 → THINK → GOVERN → HITL → ACT/ADJUST → Pipeline → Spine/Knowledge updated → Evidence Drawer. Every step acts on **Spine only**.

**Truth boundary:** **Flow A** and **Flow B** directly update the Spine; **Flow C** does not directly create truth rows. Flow C can influence truth only through approved Act + pipeline routing. Formal three-flow model (Structured Truth / Evidence Linking / AI Knowledge) and canonical flows: [SPINE_END_TO_END_FLOW_DIAGRAM.md](SPINE_END_TO_END_FLOW_DIAGRAM.md) § Truth boundary rule, § Three-flow architecture, § Canonical flows.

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

**Implementation status:** Phase 1 and Phase 2 are **hardened with the Spine**; **UI is coherent.** See [SPINE_AS_FOUNDATION_ARCHITECTURE.md](SPINE_AS_FOUNDATION_ARCHITECTURE.md) § Implementation Checklist.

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

Connectors and Spine depth are expanded per **12 domains**: Sales/RevOps, Finance, CSM, Engineering, Marketing, Legal, HR/People, Supply Chain, Support, Freelancers, Healthcare, Education — plus **Automotive** (Phase 5 vertical). **Full table:** [SPINE_AS_FOUNDATION_ARCHITECTURE.md](SPINE_AS_FOUNDATION_ARCHITECTURE.md) § 12 domains. Migrations 033 (CSM), 045 (RevOps/SalesOps), 046 (Marketing/Support), 047 (Finance/Legal/HR/Engineering/Personal/BizOps) deliver ~120 tables; Loader `CANONICAL_FIELDS` and Normalizer `EntityType` match. Depth Matrix per tenant defines what is unlocked. **Full flow and 12-domain table (complexity, revenue impact, implementation phase):** [SPINE_AS_FOUNDATION_ARCHITECTURE.md](SPINE_AS_FOUNDATION_ARCHITECTURE.md) § Spine flow, § 12 domains.

---

## 5. Stack (L0–L3) — all based on Adaptive Spine

| Layer  | Role                                                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| ------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **L0** | **Onboarding (based on Spine only):** who/why/domain → create/select tenant’s Adaptive Spine config (`tenant_spine_config`), initialize, initialize-spine. No onboarding without Spine schema. **How L0 introduces reality:** you declare who you are, what you do, and which apps you use → that is saved as your workspace setup → only data that fits that setup is pulled in and shown. See [ONBOARDING_FLOW.md](../ONBOARDING_FLOW.md#how-l0-introduces-reality). |
| **L1** | Workspace: Personal + Work (domain from L0); nav and content from Spine + Depth Matrix                                                                                                                                                                                                                                                                                                                                                                                 |
| **L2** | Cognitive layer (above): Entity 360, THINK, GOVERN, HITL, ACT, ADJUST — Spine only                                                                                                                                                                                                                                                                                                                                                                                     |
| **L3** | Backend: Gateway, BFF (workflow), connector, loader (8-stage), normalizer, spine-v2, think, govern, act, knowledge; all Spine-shaped                                                                                                                                                                                                                                                                                                                                   |

**Engine loop:** LOAD → NORMALIZE → STORE → THINK → REVIEW & APPROVE (GOVERN) → ACT → REPEAT.

---

## 6. Repo structure (for agents)

```
integratewise/
├── apps/web/           # Vite + React 18 SPA; api-client, stream-client, spine, workspace
├── services/
│   ├── gateway/        # API Gateway — routes all requests
│   ├── workflow/       # BFF (tenant-config, dashboard, readiness, HITL, analytics)
│   ├── loader/         # 8-stage pipeline (Analyze → … → Sectorize)
│   ├── normalizer/     # Filter + sectorize → Spine
│   ├── spine-v2/       # Spine storage
│   ├── think/, govern/, act/   # Cognitive layer
│   ├── mcp-connector/  # Flow C session capture
│   └── knowledge/      # Flow B
├── packages/           # types, config, rbac, connectors, …
├── sql-migrations/     # Supabase (Spine, tenant_spine_config, …)
└── docs/               # This file, SPINE_AS_FOUNDATION_ARCHITECTURE, DOCS_TO_IMPLEMENTATION
```

**Key files:** `apps/web/src/lib/api-client.ts`, `apps/web/src/AppShell.tsx`, `services/gateway/src/index.ts`, `services/workflow/src/index.ts`, `services/loader/src/pipeline-stages.ts`.

---

## 7. Infrastructure

- **Supabase:** Auth, profiles, Spine schema/observations, `tenant_spine_config`, actions, audit_log, connector tokens.
- **Cloudflare:** D1 (analytics), KV (rate limits, session state), R2 (raw files), Queues (pipelines).
- **Secrets:** Cloudflare (Wrangler/Pages); optional Doppler for local.

---

_This document is the **complete product architecture**: **whatever happens in the workspace** is based on the **Adaptive Spine** (adaptive schema) only — connectors, onboarding, data schema, every screen, every domain, every use case. Only then is value delivered for that particular domain or use case. For full narrative and implementation checklist, see [SPINE_AS_FOUNDATION_ARCHITECTURE.md](SPINE_AS_FOUNDATION_ARCHITECTURE.md) and [DOCS_TO_IMPLEMENTATION.md](DOCS_TO_IMPLEMENTATION.md)._
