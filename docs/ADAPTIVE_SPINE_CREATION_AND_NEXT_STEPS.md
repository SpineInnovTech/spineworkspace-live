# Adaptive Spine Creation and Next Steps (One by One)

> **Purpose:** Establish the Adaptive Spine (L3) foundation, then proceed step-by-step.  
> **Ref:** `docs/SPINE_AS_FOUNDATION_ARCHITECTURE.md`, `docs/deployment/ADAPTIVE_SPINE_GUIDE.md`  
> **Docs → code map:** [DOCS_TO_IMPLEMENTATION.md](DOCS_TO_IMPLEMENTATION.md) — maps each checklist item to implementation location and status.

**Rule:** Every action from **onboarding through daily sync** must be driven by the **Adaptive Spine** (tenant Spine schema + Depth Matrix). If any step ignores tenant config or writes outside Spine, it does not deliver real value. See SPINE_AS_FOUNDATION_ARCHITECTURE.md § **"Adaptive Spine End-to-End: Onboarding to Daily Sync"** for the full chain and status.

---

## 1. Adaptive Spine Creation (Done)

The following is in place so the **Adaptive Spine** (L3 truth + learning + readiness) exists and is wired end-to-end.

### 1.1 Database

| Item | Description |
|------|-------------|
| **035_spine_adaptive_registry.sql** | `spine_schema_registry`, `spine_expected_fields`, `spine_entity_completeness`, `record_spine_field_observation()`, `compute_spine_completeness()`. |
| **037_spine_seed_expected_fields.sql** | Seed data for expected fields per entity type and layer (L1/L2). |
| **051_tenant_spine_config.sql** | Per-tenant Spine config (domains, active_ctx, schema_version, depth_matrix_snapshot). |
| **053_adaptive_spine_tenant_id_text.sql** | Aligns adaptive spine tables to `tenant_id TEXT` (same as `tenant_spine_config`) so any tenant id works. |

**Apply order:** 035 → 037 → 051 → 053 (run 053 after 035 if 035 was already applied with UUID tenant_id).

### 1.2 Backend (BFF / Workflow)

| Endpoint | Purpose |
|----------|---------|
| `POST /api/v1/workspace/initialize` | Persist tenant Spine config (domains, active_ctx, depth_matrix_snapshot). |
| `POST /api/v1/workspace/initialize-spine` | Seed domain-specific schema observations via `record_spine_field_observation`; record connector sources; audit `spine.adaptive_init`. |
| `GET /api/v1/workspace/tenant-config` | Resolve tenant_id → Spine schema + Depth Matrix for all stages. |
| `GET /api/v1/workspace/dashboard` | Dashboard scoped by tenant Spine config; returns `tenant_domains`; when no domain query, uses first tenant domain for SPINE fetch. |
| `GET /api/v1/workspace/readiness` | Readiness buckets **only for** tenant's domains (via `tenant_spine_config.domains` + `TENANT_DOMAIN_TO_READINESS_KEY`); response includes `tenant_domains`. |
| `GET /api/v1/workspace/projection/:dept` | Projection for department; returns 400 if `dept` not in tenant's domains. |
| `GET /api/v1/workspace/completeness` | Spine completeness scoring (proxies to SPINE binding). |

**Full BFF Spine-only wiring:** See **SPINE_AS_FOUNDATION_ARCHITECTURE.md** § "BFF Spine-only wiring (current code)".

**Domain config:** `DOMAIN_SPINE_CONFIG` in `services/workflow/src/index.ts` defines entity types and priority fields per domain (REVOPS, CUSTOMER_SUCCESS, SALES, BIZOPS, etc.). Initialize-spine uses this to seed observations. Readiness uses `TENANT_DOMAIN_TO_READINESS_KEY` to map tenant domain names (e.g. CSM, ENGINEERING) to these keys.

### 1.3 Frontend

| Flow | What happens |
|------|----------------|
| **Onboarding complete** | `workspace.initialize()` then `workspace.initializeSpine({ domain, connectors })`. Domain derived from `activeCtx` (e.g. CTX_REVOPS → REVOPS); connectors = `{ [app]: true }` from `connectedApps`. |
| **API client** | `workspace.initializeSpine(params)` in `apps/web/src/lib/api-client.ts`. |

Result: after onboarding, the tenant has (1) `tenant_spine_config` row and (2) adaptive spine schema observations and connector linkage for the chosen domain.

---

## 2. Next Steps (One by One)

**Priority:** Remaining steps below can be done **after UI Hardening** (workspace shell, nav, domain UX). Harden the UI first, then apply migrations, E2E verification, and the rest so real Spine data and tenant config plug into a stable shell.

Execute in this order. Each step builds on the previous.

| # | Step | What to do | Done |
|---|------|------------|------|
| **1** | **Apply migrations** | Run 035, 037, 051, 053 on Supabase (if not already). Verify `record_spine_field_observation` and `compute_spine_completeness` exist and accept TEXT tenant_id. | ☐ |
| **2** | **Depth Matrix (12 departments)** | Define and maintain the Spine Depth Matrix for all 12 departments: connectors → canonical fields → metrics/features. | ✅ **[SPINE_DEPTH_MATRIX.md](SPINE_DEPTH_MATRIX.md)** |
| **3** | **Canonical registry** | Loader has `CANONICAL_FIELDS` in `services/loader/src/pipeline-stages.ts`; references **SPINE_DEPTH_MATRIX**. Expanded for Sales/RevOps (crm: deal_id, account_id, pipeline_id, weighted_amount, quota), Finance (billing: aging_bucket, rev_rec_schedule, dso_days, contract_id, payment_terms), CSM (new `csm` map + support: csat_score, sla_met, ticket_id, severity). | ✅ |
| **4** | **Loader → Normalizer → Spine** | Test one path: connector or file ingest → pipeline → Normalizer → Spine. Verify field activation (P1/P2, ENRICH/SIGNAL) and that observations update `spine_schema_registry`. See **[LOADER_NORMALIZER_SPINE_VERIFICATION.md](LOADER_NORMALIZER_SPINE_VERIFICATION.md)**. spine-v2 records field observations on `/api/write`. | ☐ |
| **5** | **Cross-domain links** | Verify deal → contract → invoice, account → tickets, etc., via `iw_cross_links` or domain tables. | ☐ |
| **6** | **Doc/email ingestion** | Wire document and email ingestion and entity linking to Spine (Flow B). | ☐ |
| **7** | **Entity 360 + THINK** | Connect Entity 360 to domain tables; wire THINK → action_proposals. | ☐ |
| **8** | **HITL + Act** | HITL queue and spine actions table; approve → Act → Spine update loop. | ☐ |
| **9** | **Domain dashboards** | Domain-specific dashboards with real data (no mocks); real-time signals; 60s load. | ☐ |
| **10** | **Expand per phase** | Phase 2–5: Engineering, Marketing, Legal, HR, Supply Chain, Support, Freelancers, Healthcare, Education, Automotive per checklist in `docs/SPINE_AS_FOUNDATION_ARCHITECTURE.md`. | ☐ |

---

## 3. Quick verification

After creation (step 1):

1. **Run migrations** (035, 037, 051, 053) on your Supabase project.
2. **Deploy BFF** (workflow Worker) so `/api/v1/workspace/initialize-spine` is live.
3. **Open app** → complete onboarding with a domain and at least one connected app.
4. **Check Supabase:** `tenant_spine_config` has a row for the tenant; `spine_schema_registry` has rows for that tenant (and optionally `audit_log` entry `spine.adaptive_init`).

Then proceed with step 2 (Depth Matrix), then 3, 4, etc., one by one.
