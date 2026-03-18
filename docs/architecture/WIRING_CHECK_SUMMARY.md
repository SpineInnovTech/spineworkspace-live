# Spine Wiring Check Summary

**Checked:** Against [SPINE_AS_FOUNDATION_ARCHITECTURE.md](SPINE_AS_FOUNDATION_ARCHITECTURE.md) and codebase.  
**Outcome:** Request path, BFF Spine-only behaviour, and frontend API align with the doc. Entity 360 and THINK tenant scoping are implemented; Flow A/B/C wiring is documented in HARDENING_AND_WIRING.

**Consolidated hardening + wiring:** For a single table of hardening (Spine-only, tenant-scoped) and wiring status across onboarding → daily sync and the cognitive loop, see [HARDENING_AND_WIRING.md](HARDENING_AND_WIRING.md).

---

## 1. Gateway route table ✅

**Source:** `services/gateway/src/index.ts` — `ROUTES` array; first matching prefix wins.

| Path prefix                                                                                                       | Target       | Verified |
| ----------------------------------------------------------------------------------------------------------------- | ------------ | -------- |
| `/api/v1/workspace`                                                                                               | BFF          | ✅       |
| `/api/v1/cognitive/hitl`, `/api/v1/cognitive/evidence`, `/api/v1/cognitive/audit`                                 | BFF          | ✅       |
| `/api/v1/connector`, `/api/v1/connectors`                                                                         | CONNECTOR    | ✅       |
| `/api/v1/pipeline`, `/api/v1/cognitive/spine`                                                                     | PIPELINE     | ✅       |
| `/api/v1/intelligence`, `/api/v1/cognitive/think`, govern, act, signals, twin, insights, agents, context-to-truth | INTELLIGENCE | ✅       |
| `/api/v1/knowledge`, `/api/v1/cognitive/memories`                                                                 | KNOWLEDGE    | ✅       |
| `/api/v1/analytics`                                                                                               | BFF          | ✅       |
| `/stream`, `/ws`, `/sse`                                                                                          | BFF          | ✅       |

CORS allows: `Authorization`, `Content-Type`, `x-tenant-id`, `x-idempotency-key`, `x-correlation-id`, `x-view-context`, `x-approval-token`. Gateway forwards request (path unchanged) to the target Worker.

---

## 2. Frontend API client ✅

**Source:** `apps/web/src/lib/api-client.ts`.

- **Base URL:** `VITE_API_BASE_URL` (Gateway).
- **Headers:** `Authorization: Bearer <token>`, `x-tenant-id`, `x-view-context`; optional `x-idempotency-key`, `x-approval-token`.
- **Workspace:** `getTenantConfig` → `GET /api/v1/workspace/tenant-config`; `dashboard(domain)` → `GET /api/v1/workspace/dashboard?domain=...`; `initialize` → `POST /api/v1/workspace/initialize`; `initializeSpine` → `POST /api/v1/workspace/initialize-spine`.
- **Cognitive:** `cognitive.evidence(entityId)` → `GET /api/v1/cognitive/evidence/${entityId}`; `hitlQueue` → `GET /api/v1/cognitive/hitl/queue`; `hitlAction(actionId, decision)` → `POST /api/v1/cognitive/hitl/queue` with `{ action_id, decision, reason }`; `act(actionId, approvalToken)` → `POST /api/v1/cognitive/act/execute` with `approvalToken` header.

All documented workspace and HITL/evidence paths are present and consistent with the architecture.

---

## 3. BFF (workflow) — Spine-only wiring ✅

**Source:** `services/workflow/src/index.ts`.

| Endpoint                                                        | Behaviour                                                                                                                                                                                                                                | Tenant config                    |
| --------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------- |
| `GET /api/v1/workspace/tenant-config`                           | `getTenantSpineConfig(env, tenantId)` → reads `tenant_spine_config` from Supabase; returns `domains`, `active_ctx`, `schema_version`, `depth_matrix_snapshot`, `connected_connectors`.                                                   | N/A (this is the config source). |
| `GET /api/v1/workspace/dashboard`                               | `getDashboard` → `getTenantSpineConfigJson`; `effectiveDomain` from `domain` param or first of `tenant_config.domains`; response includes `tenant_domains`.                                                                              | ✅ Scoped by tenant config.      |
| `GET /api/v1/workspace/projection/:dept`                        | `getProjection` → `getTenantSpineConfigJson`; if `tenantDomains.length > 0` and `dept` not in `tenantDomains`, returns **400** with `tenant_domains`.                                                                                    | ✅ Enforced.                     |
| `GET /api/v1/workspace/readiness`                               | `getReadiness` → `getTenantSpineConfigJson`; `allowedKeys` from `tenant_config.domains` via `TENANT_DOMAIN_TO_READINESS_KEY` (CSM→CUSTOMER_SUCCESS, etc.); readiness buckets only for those domains; response includes `tenant_domains`. | ✅ Scoped.                       |
| `POST /api/v1/workspace/initialize`                             | `initializeWorkspace` → upserts `tenant_spine_config` with `activeCtxToDomains(activeCtx)`, `depth_matrix_snapshot`, `connected_connectors`.                                                                                             | ✅ Persists tenant Spine config. |
| `POST /api/v1/workspace/initialize-spine`                       | `initializeAdaptiveSpine` → seeds domain-specific schema observations (e.g. `record_spine_field_observation`) per `DOMAIN_SPINE_CONFIG`.                                                                                                 | ✅ Spine-only seed.              |
| `GET /api/v1/cognitive/hitl/queue`                              | `getApprovalQueue` → Supabase `actions` + `signals`, `tenant_id`, `status = 'pending_approval'`.                                                                                                                                         | ✅ Tenant-scoped.                |
| `POST /api/v1/cognitive/hitl/queue`                             | `handleApproval` → body `{ action_id, decision }`; updates action and triggers ACT.                                                                                                                                                      | ✅                               |
| `GET /api/v1/cognitive/evidence` (and `.../evidence/:entityId`) | `getEvidence` → `audit_log` by `tenant_id`, optional `entity_id` / `entity_type`.                                                                                                                                                        | ✅ Tenant-scoped.                |
| `GET /api/v1/cognitive/audit`                                   | `getAuditLog` → tenant-scoped audit.                                                                                                                                                                                                     | ✅                               |

`getTenantSpineConfigJson` is the single helper for tenant config; used by dashboard, projection, and readiness. `DOMAIN_SPINE_CONFIG` includes SALES, FINANCE, CUSTOMER_SUCCESS, etc.; `TENANT_DOMAIN_TO_READINESS_KEY` maps CSM→CUSTOMER_SUCCESS, ENGINEERING→PRODUCT_ENGINEERING, SUPPORT→SERVICE, PROJECTS→BIZOPS; other tenant domains (e.g. SALES, FINANCE) use identity (`|| d`), and those keys exist in `DOMAIN_SPINE_CONFIG`, so readiness is correct.

---

## 4. Loader & Normalizer — tenant Spine config ✅

- **Loader** (`services/loader/src/pipeline.ts`): When `SUPABASE_*` env is set, fetches `tenant_spine_config.domains` and uses `getTenantAllowedDomainKeys()` so pipeline filters by tenant’s allowed domains.
- **Normalizer** (`services/normalizer/src/index.ts`): Fetches `tenant_spine_config.domains` and restricts allowed entity types per tenant; drops messages when `_entity_type` is not in the tenant’s allowed set.

Both are consistent with “resolve tenant_id → tenant Spine config; restrict to tenant’s schema/depth”.

---

## 5. Entity 360 and THINK ✅

- **Entity 360** (`services/workflow/src/views.ts` — `buildAccount360View`): Resolves tenant Spine config and restricts entity types/domains via `getTenantAllowedAccount360EntityTypes()` when SUPABASE\_\* is set. BFF `getDashboard` uses `getAllowedEntityTypesForTenant()` so dashboard entities are tenant-scoped.
- **THINK**: Tenant validation implemented: `services/think` uses `getAllowedEntityTypes(tenantId)` from tenant_spine_config; `createProposedActions` filters by tenant's allowed entity types. See HARDENING_AND_WIRING §7.

---

## 6. API route doc sync ✅

`docs/API_ROUTES.md` is derived from the gateway `ROUTES` and matches the current code (path prefix → target).

---

## Summary

| Area                                                                              | Status                                             |
| --------------------------------------------------------------------------------- | -------------------------------------------------- |
| Gateway path → Worker                                                             | ✅ Matches doc                                     |
| Frontend API paths and headers                                                    | ✅ Matches doc                                     |
| BFF tenant-config, dashboard, projection, readiness, initialize, initialize-spine | ✅ Spine-only and tenant-scoped                    |
| BFF HITL queue, approval, evidence, audit                                         | ✅ Wired and tenant-scoped                         |
| Loader / Normalizer tenant Spine filtering                                        | ✅ Implemented when Supabase env set               |
| Entity 360 tenant filtering                                                       | ✅ Done (buildAccount360View + getDashboard)       |
| Flow A / B / C wiring                                                             | ✅ Documented in HARDENING_AND_WIRING (Flow table) |
| API_ROUTES.md                                                                     | ✅ In sync with gateway                            |

**Conclusion:** Wiring is correct and matches the Spine-as-foundation architecture. Entity 360 tenant filtering and THINK tenant check are implemented (see [HARDENING_AND_WIRING.md](HARDENING_AND_WIRING.md) §1 and §7). Flow A/B/C request paths and truth boundary are documented in HARDENING_AND_WIRING (Flow A, B, C table).
