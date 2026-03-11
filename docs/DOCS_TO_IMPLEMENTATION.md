# Docs → Implementation Map

> **Purpose:** Map architecture and checklist items from the docs to exact code locations and implementation status. Use this to implement or verify each item.

**Doc sources:** [SPINE_AS_FOUNDATION_ARCHITECTURE.md](SPINE_AS_FOUNDATION_ARCHITECTURE.md), [ADAPTIVE_SPINE_CREATION_AND_NEXT_STEPS.md](ADAPTIVE_SPINE_CREATION_AND_NEXT_STEPS.md). **Duplicate audit:** [DUPLICATES_AUDIT.md](DUPLICATES_AUDIT.md) — duplicate files and overlapping docs.

**Adaptive Spine end-to-end:** Every action from **onboarding through daily sync** must be driven by the tenant's Spine schema + Depth Matrix. See SPINE_AS_FOUNDATION_ARCHITECTURE.md § **"Adaptive Spine End-to-End: Onboarding to Daily Sync"** for the full 12-step chain and which steps are done (✅) vs not yet (⏳). Delivering real value requires the whole chain to be Spine-based.

---

## 1. Implemented (docs ↔ code in sync)

| Doc requirement | Where implemented | Notes |
|-----------------|-------------------|--------|
| **Onboarding persists tenant Spine config** | `services/workflow/src/index.ts`: `initializeWorkspace()`, `getTenantSpineConfig()`, `getTenantSpineConfigJson()` | POST `/api/v1/workspace/initialize` upserts `tenant_spine_config`; GET `/api/v1/workspace/tenant-config` returns it. |
| **BFF dashboard scoped by tenant config** | `services/workflow/src/index.ts`: `getDashboard()` | Uses `getTenantSpineConfigJson`; `effectiveDomain` from first tenant domain when `domain` empty; response has `tenant_domains`. |
| **Projection restricted to tenant domains** | `services/workflow/src/index.ts`: `getProjection()` | Returns 400 if `dept` not in `tenant_config.domains`; response can include `tenant_domains`. |
| **Readiness only for tenant domains** | `services/workflow/src/index.ts`: `getReadiness()`, `TENANT_DOMAIN_TO_READINESS_KEY` | Builds `allowedKeys` from `tenant_spine_config.domains`; response includes `tenant_domains`. |
| **Initialize-spine endpoint** | `services/workflow/src/index.ts`: `/api/v1/workspace/initialize-spine` → `initializeAdaptiveSpine()` | Seeds domain observations; frontend calls via `workspace.initializeSpine()` in `apps/web/src/lib/api-client.ts`, `App.tsx`, `spine-client.tsx`. |
| **HITL queue + approve/deny** | `services/workflow/src/index.ts`: `getApprovalQueue()`, `handleApproval()`; `services/act/src/index.ts`: `/execute` | Queue from Supabase `actions`; Act reads `action_proposals`, GOVERN check, CONNECTOR execute, pipeline re-ingest. |
| **Depth Matrix (12 departments)** | Doc: [SPINE_DEPTH_MATRIX.md](SPINE_DEPTH_MATRIX.md) | Referenced by canonical registry and BFF `DOMAIN_SPINE_CONFIG`. |
| **Canonical registry (loader)** | `services/loader/src/pipeline-stages.ts`: `CANONICAL_FIELDS` (and related) | Per ADAPTIVE_SPINE; expanded for Sales/Finance/CSM. |

---

## 2. Not yet implemented (doc → where to implement)

| Doc requirement | Implement in | What to do |
|-----------------|--------------|------------|
| **Deploy migrations 033, 035, 037, 045, 046, 047, 050, 051, 053** | Supabase (run migrations) | Apply in order; verify `tenant_id TEXT` and `record_spine_field_observation` / `compute_spine_completeness` exist. |
| **Harden pipeline/loader: tenant Spine config** | `services/loader/` (`pipeline.ts`, `pipeline-stages.ts`), `services/normalizer/` | ✅ Implemented: Loader fetches `tenant_spine_config.domains` (optional SUPABASE_* env), passes `allowedDomainKeys` to 8-stage pipeline; S3 Filter skips when `envelope.meta.domain` not in allowed list. Normalizer filter stage fetches tenant config, skips when `_entity_type` not in allowed set for tenant's domains. |
| **Entity 360 scoped by tenant config** | `services/workflow/src/views.ts`: `buildAccount360View()`; normalizer `readEntity360Projection`; Supabase `007_entity360.sql` | In BFF views: get tenant config (e.g. call tenant-config or add Supabase to views env); only fetch Spine entity types that exist for tenant's domains. In normalizer: same—filter by tenant domains/entity types. |
| **THINK → proposals tenant-scoped** | `services/think/src/engine.ts`, `services/think/src/actions.ts` | Optional: when creating situations/proposals, validate `entity_type`/domain against tenant config (e.g. fetch tenant-config from BFF or Supabase if Think has it). |
| **Cross-domain links** | Spine / normalizer / `iw_cross_links` | Verify deal→contract→invoice, account→tickets, etc.; see SPINE_AS_FOUNDATION_ARCHITECTURE § Cross-Domain Connections. |
| **Doc/email ingestion → Spine** | Flow B pipeline: ingestion → extraction → entity linking | Wire document and email ingestion and entity linking to Spine (`context_extractions`, entity links). |
| **Domain dashboards (no mocks)** | `apps/web`: workspace/domain UI; BFF already returns `tenant_domains` | Drive module list and content from `tenant_domains` / GET tenant-config; replace mocks with Spine/tenant-aware data; real-time signals and 60s load. |
| **Loader → Normalizer → Spine E2E** | End-to-end test / runbook | Follow [LOADER_NORMALIZER_SPINE_VERIFICATION.md](LOADER_NORMALIZER_SPINE_VERIFICATION.md); verify field activation (P1/P2, ENRICH/SIGNAL) and observations update `spine_schema_registry`. |

---

## 3. Ordered implementation checklist (by doc “Next Steps”)

Use this order when implementing from the docs.

| # | Step | Doc ref | Status | Implementation location |
|---|------|---------|--------|--------------------------|
| 1 | Apply migrations 035, 037, 051, 053 | ADAPTIVE_SPINE §2 step 1 | ☐ | Supabase project; run SQL from `sql-migrations/`. |
| 2 | Depth Matrix 12 departments | ADAPTIVE_SPINE §2 step 2 | ✅ | SPINE_DEPTH_MATRIX.md |
| 3 | Canonical registry | ADAPTIVE_SPINE §2 step 3 | ✅ | `services/loader/src/pipeline-stages.ts` |
| 4 | Loader → Normalizer → Spine | ADAPTIVE_SPINE §2 step 4, SPINE Phase 1 | ☐ | Loader + pipeline + normalizer + spine-v2; see LOADER_NORMALIZER_SPINE_VERIFICATION.md. |
| 5 | Harden pipeline/loader with tenant config (so sync is Adaptive Spine–only) | SPINE Phase 1; § Adaptive Spine End-to-End steps 4–6 | ✅ | Loader: `getTenantAllowedDomainKeys()`, S3 Filter skips by domain. Normalizer: `getTenantAllowedEntityTypes()`, filter stage skips by entity_type. Optional Supabase env; backward compatible when unset. |
| 6 | Cross-domain links | ADAPTIVE_SPINE §2 step 5 | ☐ | `iw_cross_links`, domain tables, views. |
| 7 | Doc/email ingestion + entity linking | ADAPTIVE_SPINE §2 step 6, SPINE Phase 1 | ☐ | Flow B: ingestion → extraction → Spine linkage. |
| 8 | Entity 360 + THINK (tenant-scoped) | ADAPTIVE_SPINE §2 step 7, SPINE Phase 2 | ☐ | `views.ts` `buildAccount360View`; normalizer; optional Think tenant validation. |
| 9 | HITL + Act loop (verify) | ADAPTIVE_SPINE §2 step 8, SPINE Phase 2 | ✅ | workflow `getApprovalQueue`/`handleApproval`; act `/execute`; ensure `actions` table and audit Spine-linked. |
| 10 | Domain dashboards (real data, 60s) | ADAPTIVE_SPINE §2 step 9, SPINE Phase 2 | ☐ | Frontend: use `tenant_domains`/tenant-config; replace mocks; BFF already returns scoped data. |
| 11 | Expand connectors Phase 2–5 | SPINE Phases 2–5 | ☐ | Per Depth Matrix: Engineering, Marketing, Legal, then HR, Supply Chain, Support, then verticals. |

---

## 4. Key file reference

| Area | File(s) |
|------|---------|
| BFF / tenant Spine config | `services/workflow/src/index.ts` (getTenantSpineConfigJson, getDashboard, getProjection, getReadiness, initializeWorkspace, initializeAdaptiveSpine) |
| Gateway routing | `services/gateway/src/index.ts` (`/api/v1/workspace` → BFF) |
| Frontend workspace API | `apps/web/src/lib/api-client.ts` (workspace.tenantConfig, dashboard, initializeSpine) |
| Onboarding → Spine init | `apps/web/src/App.tsx`, `apps/web/src/components/spine/spine-client.tsx` |
| Views (Entity 360, account-360) | `services/workflow/src/views.ts` (buildAccount360View, fetchFromSpine, etc.) |
| Think (proposals, fusion) | `services/think/src/engine.ts`, `services/think/src/fusion.ts`, `services/think/src/actions.ts` |
| Act (execute, pipeline re-ingest) | `services/act/src/index.ts` |
| Loader / canonical fields | `services/loader/src/pipeline-stages.ts`, pipeline.ts |
| Normalizer / Entity 360 | `services/normalizer/src/index.ts` (readEntity360Projection, refreshEntity360Entity) |
| Tenant config DB | Supabase table `tenant_spine_config` (migration 051) |

---

*Last updated to match SPINE_AS_FOUNDATION_ARCHITECTURE.md and ADAPTIVE_SPINE_CREATION_AND_NEXT_STEPS.md.*
