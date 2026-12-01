# Backend Readiness Report (2026-11-27)

**Repository:** `SpineInnovTech/spineworkspace-live` (`main` @ `41ce4cf80` + Stage 1 Adaptive Spine updates)  
**Audit Date:** 2026-11-27  
**Scale:** L0 Designed · L1 Implemented · L2 Contracted · L3 Wired · L4 Reachable · L5 Functional · L6 Proven

---

## 1. Executive Summary & Live Gate Baseline

| Gate / Check | Status | Notes |
| :--- | :--- | :--- |
| **Platform Contract (`check-platform-contract.mjs`)** | **PASS** | `spineworkspace-platform-contract.v2` — 137 operations, 258 exact / 191 prefix handlers, 43 pre-auth routes, 48 SDK routes. |
| **Deployment Ownership (`check-deployment-ownership.mjs`)** | **PASS** | 25 managed units (19 backend release targets, 6 frontend), 17 deployers, **34 unmanaged `wrangler.toml` configs** (including bundled workers and unregistered critical services). |
| **Gateway Service Bindings (`verify-gateway-bindings.mjs`)** | **FAIL (Exit 1)** | 27 code-required bindings: `default` (dev) **27/27**; `test` **26/27** (missing `DEV_MCP`); `prod` **26/27** (missing `SCHEMA_AI`, commented out until deployed). |
| **Owner Schema Tests (`production-owner-schema.test.mjs`)** | **PASS (17/17)** | Covers D1/PG preflight, verify, drift checks, and Hyperdrive origin pinning. `115_spine_tenant_context.sql` registered in `MANIFEST` (with `114` documented as conditional pre-Base-Schema-v1 move). |
| **CI / Release Authority** | **DEGRADED** | CircleCI credits exhausted, GitHub Actions workflows inactive, Workers Builds disconnected, Vercel blocked. All current live deployments are manual `wrangler` pushes. |

---

## 2. Core Runtime Path Readiness

### 2.1 Gateway (`services/gateway`) — **L4 (L5 partial)**
- **One Auth (`resolveIdentityPrincipal`)**: Verifies Neon Auth JWKS (`NEON_AUTH_URL`), Clerk fallback, or Lovable Cloud token (`ADR-2026-11-27-01` designates Neon Auth as canonical; Clerk/Descope superseded).
- **`/api/v1/workbench/actor`**: Enforces human session (`403 human_session_required` for `host` role), resolves primary workspace server-side.
- **`/api/v1/onboarding/schema`**: Bridges to `SCHEMA_AI` (`services/schema-ai`) in **dev** and **test** (`PR #889`), returning `503 schema_service_unavailable` in **prod** until `spineworkspace-schema-ai` is deployed and bound.
- **Health & Legacy Auth Drift**:
  - `GET /health/ready` returns `503 degraded` in prod because `HUB_CONTROLLER` (`hub-controller-api`) answers `404`.
  - Legacy `/api/auth/{register,login,me}` still fall through the `/api` catch-all to `HUB_CONTROLLER`.

### 2.2 Adaptive Spine & Schema Process (`packages/spine-schema`, `services/schema-ai`, `services/spine`, `services/pipeline`)
- **Two-Phase Lifecycle Implemented**:
  1. **Initial Provisioning (Base Spine Schema v1)**: `createInitialBaseTenantSchema()` / `ensureInitialBaseSchemaVersion()` provisions the identical canonical Base Spine Schema v1 (`account`, `contact`, `conversation`, `decision`, `document`, `meeting`, `memory`, `policy`, `signal`, `task`, `work_item`, domain `personal`, empty capabilities) for every newly created user or organization.
  2. **Propagation-Driven Adaptation**: `propagateDataAndAdaptTenantSchema()` / `propagateAndPersistSchemaVersion()` (`POST /schema/versions/propagate`) adapts tenant schemas dynamically as data arrives from connectors, MCP tools, or webhooks while preserving `INVARIANT_BASE_FIELDS`.
- **Neon PostgreSQL (`long-lake-80169625` via Hyperdrive `41b0649f...`)**:
  - `114_spine_field_definitions_legacy_081.sql` and `115_spine_tenant_context.sql` verified locally (`45/45` on PG16 + pgvector).
  - **Pending Production Actions**: Apply `114` (if `081` exists), `115` (`spine.current_tenant_id()`), and Adaptive Spine Base Schema v1 DDL; create non-owner runtime role + `FORCE ROW LEVEL SECURITY` + `SET LOCAL app.tenant_id` in query helpers.
  - PG `112_managed_connection_intents` and `113_managed_connection_revocations` remain unapplied in prod (divergent from D1 `044`).

### 2.3 Key Service Readiness Matrix (46 `services/*`)

| Readiness Tier | Services | Key Notes / Blockers |
| :--- | :--- | :--- |
| **L4 — Reachable (Core Managed)** | `gateway`, `spine`, `signals`, `pipeline`, `connector`, `mcp-connector`, `knowledge`, `workflow`, `mcp-gateway`, `tenants`, `intelligence` | `gateway` `/health/ready` 503 (`HUB_CONTROLLER`); `connector`/`intelligence`/`iw-agent-runtime` R2 `FILES` unprovisioned in prod; `workflow-test` missing; `tenants-test` missing; `mcp-gateway` uses `[env.production]`/`[env.staging]` naming & retains Descope JWKS. |
| **L3–L4 — Wired / Partial (Managed or Critical Unmanaged)** | `govern`, `continuity`, `hermes`, `iw-agent-runtime`, `loader`, `connector-sync`, `mcp-pool`, `context-fetch`, `integration-management-mcp`, `marketplace-installation`, `deployment-mcp`, `provider-management-mcp`, `webhook-ingress`, `twin-orchestrator`, `session-logs`, `telemetry`, `admin`, `billing`, `store`, `ai-provider-mcp`, `folder-watcher`, `huggingface-inference` | `govern` needs live `SERVICE_SECRET` & `APPROVAL_SIGNING_SECRET`; `context-fetch` needs `CONTEXT_FETCH_ASSERTION_SECRET`; `mcp-pool` lacks `[env.test]`/`[env.prod]` blocks; `integration-management-mcp` & `marketplace-installation` are critical authorities yet unmanaged in `deployment-ownership.json`; `admin` is live with `admin.spineworkspace.com` outside config. |
| **L1–L3 — Local / Undeployed / Stubs** | `schema-ai`, `dev-mcp`, `task-management`, `agent-registry`, `one-access`, `projection`, `workbench`, `capability`, `core-engine`, `normalizer`, `context`, `conformance`, `twin-local` | `schema-ai` & `dev-mcp` not yet deployed to prod/test; `context` (`resolveContextFrame`) is a static stub whose `wrangler.toml` `production` block binds a test D1; `core-engine` is a health-only stub live on prod; `normalizer` is bundled into `pipeline`. |

### 2.4 Database & Migration Gaps
- **Covered**: 8 PG + 20 D1 in `production-owner-schema.mjs`; 21 additional D1 files across `production-{memory,continuity,tenants,managed-connections,pipeline-cache}-schema.mjs`.
- **Unregistered Service D1 Migrations (66+ files)**: `schema-ai` (`0003`, `0004`), `context-fetch` (`0001`–`0006`), `knowledge` (`0001`–`0005`), `mcp-connector` (`0001`–`0008`), `signals` (`0001`–`0002`), `projection/0001`, `deployment-mcp/0001`, `webhook-ingress/0001`, `workflow/0001`, `normalizer/0002`, `govern/d1_proposals.sql`, early `tenants`/`pipeline`/`intelligence`.
- **Test/Typecheck Blind Spots**: 8 services have tests without `"test"` scripts (`continuity`, `iw-agent-runtime`, `loader`, `twin-orchestrator`, `webhook-ingress`, `agent-registry`, `telemetry`, `twin-local`); 6 services lack `tsconfig.json` / `"typecheck"` (`connector-sync`, `loader`, `session-logs`, `store`, `telemetry`, `workflow`).

---

## 3. Prioritized Remediation Queue

### P0 — Unblock Full Platform & Domain Workbenches
1. **Deploy & Bind `schema-ai` (`prod` & `test`)**: Apply `0003`/`0004` to `spineworkspace-schema-ai`, provision `SCHEMA_AI_INTERNAL_TOKEN`, deploy `spineworkspace-schema-ai`, uncomment `SCHEMA_AI` in `services/gateway/wrangler.toml [env.prod]`, and replace `"to-be-created-schema-ai-test"` placeholder.
2. **Retire `hub-controller-api` & Fix `/health/ready`**: Return `410` on `/api/auth/{register,login,me}` and remove `HUB_CONTROLLER` from `/health/ready`.
3. **Apply Neon Base Schema v1 + `114`/`115` & Non-Owner RLS Role**: Run approved `schema-prerequisites` workflow against Neon `br-empty-dream-aw2o2h90`.
4. **Restore Automated CI/Deploy Pipeline & Secret Parity**: Re-enable CircleCI/Workers Builds and verify `SERVICE_SECRET`, `APPROVAL_SIGNING_SECRET`, `CONTEXT_FETCH_ASSERTION_SECRET`, and `TENANTS_GATEWAY_ASSERTION_SECRET`.
5. **Cut Over Lovable Frontends to Neon Auth / One Auth**: Eliminate separate Supabase/Clerk authorities on `platform.spineworkspace.com` and `cs.spineworkspace.com`.

### P1 — Hardening & Operational Completeness
6. **Register Critical Unmanaged Services**: Add `integration-management-mcp`, `marketplace-installation`, `schema-ai`, `admin`, and `billing` to `deployment-ownership.json`.
7. **Isolate `mcp-pool` & Provision `DEV_MCP`**: Add `[env.test]`/`[env.prod]` to `services/mcp-pool/wrangler.toml` and deploy `spineworkspace-dev-mcp`.
8. **Close `turbo test` / `turbo typecheck` Gaps**: Add missing `test` and `typecheck` scripts across the 14 partial services.
9. **Fix Fresh Local Mesh Migrations & `context/wrangler.toml`**: Fix failing `pipeline 0014`, `mcp-connector 0008`, `tenants 0004/0008/0010` and remove test D1 from `context/wrangler.toml` top-level `production` block.
