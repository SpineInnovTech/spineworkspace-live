# Complete Product Architecture — IntegrateWise OS

> **This is the complete product architecture.** It is centered on the **cognitive layer**, **Flow A, B, and C**, **initial load**, **delta load**, **synchronization**, and **connectors**. Everything in the system is defined by this architecture.  
> **Full detail:** [SPINE_AS_FOUNDATION_ARCHITECTURE.md](SPINE_AS_FOUNDATION_ARCHITECTURE.md) | **Summary index:** [COMPLETE_PRODUCT_ARCHITECTURE.md](COMPLETE_PRODUCT_ARCHITECTURE.md) | **Docs → code:** [DOCS_TO_IMPLEMENTATION.md](DOCS_TO_IMPLEMENTATION.md)

---

## 1. Cognitive layer (L2)

The **intelligence layer** is what makes the product deliver real value. It runs **only** on Spine data.

| Component | Role |
|-----------|------|
| **Entity 360** | Single view from Spine + Knowledge + Signals — the only input THINK reads from |
| **THINK** | Consumes Entity 360; produces action_proposals (Spine-shaped) |
| **GOVERN** | Hard gate: no execution without approval; policy checks use Spine + proposal |
| **HITL** | Pending actions (Supabase `actions` table + DO); UI queue; Approve/Deny |
| **ACT** | Executes only when GOVERN allows and HITL approved; writes back to Spine/Knowledge |
| **ADJUST** | Learns from denials; feedback into extraction/scoring |

**Rule:** L2 reads and writes **only** Spine tables/views. No parallel “intelligence schema.” Value only when the whole loop is Spine-based.

**Wiring:** L0→L3 (workspace.initialize on onboarding); L1→L2 (x-view-context, tenant-config); L2↔Spine only.

---

## 2. Flow A, Flow B, Flow C

Three data flows feed the Spine and thus the cognitive layer.

| Flow | What | Where it lands |
|------|------|----------------|
| **Flow A** | Structured tools (connectors) | Connector → Loader (8 stages) → Normalizer → **Spine** |
| **Flow B** | Unstructured docs, emails | Context extractor → entity linking → **Spine** (context_extractions, files, entity_type/entity_id) |
| **Flow C** | AI chat / MCP sessions | MCP capture → ai_sessions / ai_session_memories → triage → **Spine**-linked memory → Entity 360 |

**Cognitive loop:** Entity 360 → THINK → GOVERN → HITL → ACT/ADJUST → Pipeline → Spine/Knowledge updated → Evidence Drawer. Every step acts on **Spine only**.

---

## 3. Initial load, delta load, synchronization

Data reaches the Spine in a **two-phase initial load** (no full sync), then **delta load** for ongoing sync.

| Phase | Goal | When | What |
|-------|------|------|------|
| **Initial — Phase 1 (creamy)** | First value in **60 seconds** | Right after connect or “Sync now” | Creamy subset only: capped, high-value (e.g. top N accounts, open deals, last 7 days). Parameters: `phase: 'creamy'`; no full dump. |
| **Initial — Phase 2 (needed)** | Only needed information | ~1 day after Phase 1 | Selective extraction per tenant Spine schema + Depth Matrix. Parameters: `phase: 'needed'`; chunked, cursor-based. No full sync. |
| **Delta load** | Incremental sync | After initial; cron or on-demand | Only records created/updated since `since` (e.g. last_sync_at). Parameters: `fullSync: false`, `since: <ISO>`. |

**Synchronization:** Connector-sync (or loader) calls CONNECTOR binding with `phase` / `since` / `cursor`; entities → PIPELINE_QUEUE → 8-stage pipeline → Normalizer → Spine. Same path for creamy, needed, and delta. Sync status and cursors in KV and/or Supabase.

**Explicit:** No full sync. No full migration. Only creamy (60s) + needed (~1 day) + delta.

---

## 4. Connectors

All ingestion aligns to the same Spine schema and tenant Depth Matrix.

| Layer | What | Role |
|-------|------|------|
| **28 app connectors** | CRM, billing, support, productivity, etc. | Structured sync (creamy → needed → delta) into Spine |
| **Gateways** | API Gateway, webhook ingress, auth | Single entry; JWT + RBAC; tenant isolation |
| **MCP** | Tool discovery, session capture | Flow C: AI chat/memory; AI↔Spine linkage |
| **AI Connectors** | LLM providers, embeddings | Enrichment, extraction, intelligence over Spine |
| **Accelerators** | Pre-built packs | Domain rules, field mappings, quick enablement |
| **Webhooks** | Inbound from HubSpot, Stripe, GitHub, etc. | Real-time/near-real-time → Loader → pipeline → Spine |

Connectors are expanded per **12 departments** (Sales/RevOps, Finance, CSM, Engineering, Marketing, Legal, HR, Supply Chain, Support, Freelancers, Healthcare, Education, Automotive). Depth Matrix per tenant defines what is unlocked.

---

## 5. Stack (L0–L3)

| Layer | Role |
|-------|------|
| **L0** | Onboarding: who/why/domain → tenant Spine config (`tenant_spine_config`), initialize, initialize-spine |
| **L1** | Workspace: Personal + Work (domain from L0); nav and content from Spine + Depth Matrix |
| **L2** | Cognitive layer (above): Entity 360, THINK, GOVERN, HITL, ACT, ADJUST — Spine only |
| **L3** | Backend: Gateway, BFF (workflow), connector, loader (8-stage), normalizer, spine-v2, think, govern, act, knowledge; all Spine-shaped |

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

*This document is the **complete product architecture**: cognitive layer, Flow A/B/C, initial load, delta load, synchronization, connectors. For full narrative and implementation checklist, see [SPINE_AS_FOUNDATION_ARCHITECTURE.md](SPINE_AS_FOUNDATION_ARCHITECTURE.md) and [DOCS_TO_IMPLEMENTATION.md](DOCS_TO_IMPLEMENTATION.md).*
