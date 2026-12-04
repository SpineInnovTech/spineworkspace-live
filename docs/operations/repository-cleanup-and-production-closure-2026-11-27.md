# SpineWorkspace-Live — Repository Cleanup & Production Closure Report (2026-11-27)

**Repository:** `SpineInnovTech/spineworkspace-live` (`main` @ `41ce4cf80` + Phases 1–7 & cleanup closure edits)  
**Companion Repositories:** `NirmalPrinceJ/account-success` (`main` @ `dc8030a`), `NirmalPrinceJ/Platform-ui-wireframe`, `NirmalPrinceJ/Spineworkspace-ui-wire` (`main` @ `0ec7bc9`)  
**Authority:** `ADR-2026-11-26-05`, `ADR-2026-11-27-01`, `ADR-2026-11-27-02`

---

## 1. Executive Summary & Readiness Assessment

Repository consolidation and cleanup under `ADR-2026-11-26-05` has been brought to source-level closure, and all 7 implementation phases (Adaptive Spine, Backend Readiness, Dual Profiles, Unified MCP Registry, Platform UI Mapping & Capability Client, Account Success Capability SDK Refactoring, and 13-Domain Remix Blueprint) are preserved and verified at the code and contract-gate level.

| Phase / Track | Implementation State | Production Operational Proof |
| :--- | :--- | :--- |
| **0. Repository Consolidation & Cleanup** | **Source-verified closed** (6 apps, 0 component baseline drift, 32/32 architecture boundaries, 8/8 boundary ledger tests, Workers redirect gate, Vercel CI gate parity) | CI/CD automation & remote branch pruning pending live pipeline restoration |
| **1. Adaptive Spine (Two-Phase Lifecycle)** | **Code-verified** (`115_spine_tenant_context.sql`, `createInitialBaseTenantSchema`, `propagateDataAndAdaptTenantSchema`, `ensureInitialBaseSchemaVersion` multi-user inheritance verified) | **P0.1 / P0.3 blocked**: `spineworkspace-schema-ai` prod Worker + Neon Base Schema v1 + non-owner RLS role |
| **2. Backend Readiness Audit** | **Complete** (`docs/operations/backend-readiness-report-2026-11-27.md`, 46 services audited; `HUB_CONTROLLER` retired from `/health/ready`) | Live Worker health/deploy parity pending P0.1–P0.4 |
| **3.1. Dev Execution Profile (Profile 1)** | **Code-verified** (`UnifiedMcpRegistry` `"dev"` profile separation, 94 `mcp-global.json` entries, `render-agent-configs --check`) | Live internal MCP/secret connectivity proof needed |
| **3.2. Customer Runtime Profile (Profile 2)** | **Code-verified** (`services/mcp-pool` `providers.list`/`providers.health`, `approve_action` descriptions, connector contracts) | Live external org activation & revocation proof needed |
| **3.3. Unified MCP Registry & SDK** | **Code-verified** (`UnifiedMcpRegistry`, `spine.registry.discover()`, `spine.invoke()`, 12 registry categories) | Live multi-tenant/role invocation proof needed |
| **4 & 5. Platform UI Mapping & Wiring** | **Mapping & client verified** (`platform-ui-wireframe-capability-map.md`, `platform-capability-client.ts`) | Full screen-by-screen UI wiring against `apps/platform` needed |
| **6. Account Success Workbench** | **Code & build verified** (`account-success` `capability-registry.ts` + `projection.functions.ts`, client+SSR Vite build) | Browser-based external customer E2E journey needed |
| **7. Domain Workbench Expansion** | **Blueprint-only** (`domain-workbench-remix-blueprint.md`, `DOMAIN_APPS` `remixBlueprint` metadata) | Deferred until P0s + Account Success E2E proof complete |

---

## 2. Before-and-After Repository Inventory

| Area | Before Closure | After Closure | Notes |
| :--- | :--- | :--- | :--- |
| **`apps/`** | 17 directories (6 canonical + 11 untracked ghost dirs from PR #864 / #877) | **6 canonical directories**: `admin`, `agentic-home`, `docs`, `marketing`, `platform`, `web` | Matches `ADR-2026-11-26-05` exactly; `audit-component-value` drift reduced from `11` to `0` |
| **Root ephemeral dirs** | `playwright-report/`, `test-results/`, `supabase/.temp/`, `Open-AutoGLM/`, `releases/` | Removed `playwright-report/`, `test-results/`, `supabase/` | Untracked `Open-AutoGLM/` and `releases/` preserved for manual archive review |
| **`services/`** | 46 directories | **46 directories** | All audited in `backend-readiness-report-2026-11-27.md` |
| **`packages/`** | 62 directories | **62 directories** | Includes `@spineworkspace/spine-schema`, `capability`, `sdk`, `workbench-config`, `operator-auth`, `design-system`, `model-gateway` |
| **`infra/`** | `aws/`, `config/`, `docker/`, `secrets/`, `README.md` | Unchanged | Consolidated in PR #876 |
| **`config/`** | 17 subdirectories + 8 root files | Unchanged | `product-surfaces.json` includes `platform-ui-wireframe` & `Spineworkspace-ui-wire` |
| **`contracts/`** | `frontend-pairing/`, `shared-workbench/`, `sync/` | Unchanged | Includes `contracts/frontend-pairing/environments/platform-ui-wireframe.json` |
| **`scripts/`** | 6 grouped subdirectories (`bootstrap/`, `inventory/`, `maintenance/`, `migrate/`, `smoke/`, `validate/`) + 174 top-level files | Same layout; `check-architecture-boundaries.mjs` & `vercel-ci/gates.json` fixed | Remaining top-level scripts (`build/`, `deploy/`, `reconcile/`) queued for next script batch PRs |
| **Local Git branches** | 22 local branches (including 6 merged into `main`) | **16 local branches** (`main`, `dev`, `staging`, + 13 unmerged feature/wip branches) | Deleted 6 merged branches; 13 unmerged branches retained for owner triage |

---

## 3. Component Classification Matrix

1. **Active and canonical**:
   - **Apps (6)**: `apps/web`, `apps/platform`, `apps/agentic-home`, `apps/admin`, `apps/marketing`, `apps/docs`
   - **Core Services**: `services/gateway`, `services/schema-ai`, `services/mcp-pool`, `services/mcp-connector`, `services/mcp-gateway`, `services/spine`, `services/store`, `services/continuity`, `services/knowledge`, `services/intelligence`, `services/govern`, `services/hermes`, `services/pipeline`, `services/connector`, `services/connector-sync`, `services/normalizer`, `services/loader`, `services/projection`, `services/context`, `services/context-fetch`, `services/tenants`, `services/one-access`, `services/admin`, `services/billing`, `services/webhook-ingress`, `services/task-management`, `services/signals`, `services/workflow`, `services/twin-orchestrator`, `services/capability`, `services/integration-management-mcp`, `services/marketplace-installation`, `services/provider-management-mcp`, `services/dev-mcp`, `services/deployment-mcp`
   - **Canonical Schema & Registry Packages**: `packages/spine-schema`, `packages/capability`, `packages/sdk`, `packages/workbench-config`, `packages/operator-auth`, `packages/design-system`, `packages/contracts`, `packages/projection-engine`, `packages/projection-contracts`, `packages/connector-contracts`
2. **Shared and reusable**:
   - `packages/types`, `packages/lib`, `packages/config`, `packages/config-fabric`, `packages/discovery-fabric`, `packages/memory`, `packages/context`, `packages/context-contracts`, `packages/model-gateway`, `packages/omni-router`, `packages/rbac`, `packages/tenancy`, `packages/connectors`, `packages/connector-utils`, `packages/provider-base`, `packages/handoff-adapters`, `packages/host-platform-connector`, `packages/cloudflare-adapters`, `packages/skills`, `packages/adk`, `packages/orchestrator`, `packages/agents` (via `intelligence` / `kernel`), `packages/analytics`, `packages/integration-tests`
3. **Legacy but still required (pending staged retirement)**:
   - `HUB_CONTROLLER` `/api` fallback route & `Env.HUB_CONTROLLER` binding in `services/gateway` (removed from `/health/ready`; `/api` catch-all preserved until route retirement PR)
   - `apps/web` Clerk files & `app.current_org_id` in `flow-a/029`–`030` (superseded by Neon Auth per `ADR-2026-11-27-01`, pending dedicated consumer check & retirement PR)
   - `DESCOPE_HOST_KEY_*` env refs in `config/hosts/host-adapters.json` (pending One Auth host OAuth migration)
   - `.github/workflows/deploy-*.yml` & `.github/workflows/aws-dev-deploy.yml` (recorded as open items in `check-deployment-ownership.mjs`)
4. **Superseded and safe to archive**:
   - `packages/db` ("Shared Supabase database connector" — superseded by Neon/Hyperdrive)
   - `packages/descope-mcp` (superseded by One Auth / Neon Auth)
   - `services/twin-local`, `services/huggingface-inference` (evaluate live bindings before archiving)
   - 13 unmerged local feature/wip branches after confirming no unmerged commits are still needed
5. **Duplicate and safe to consolidate**:
   - `packages/webhooks` (Worker inside `packages/`, overlaps `services/webhook-ingress`)
   - Legacy UI packages (`packages/ui`, `packages/knowledge-bank-ui`, `packages/one-access-ui`, `packages/platform-mfe`, `packages/auth-connectors-mfe`, `packages/auth-onboarding-mfe`, `packages/domain-shells`, `packages/workbenches`) into `packages/design-system` / domain packages per `docs/plans/2026-11-26-six-application-structure-inventory.md`
   - `config/hosts/host-adapters.json` duplicate `gemini` / `google-gemini` entries
6. **Unused and safe to remove (removed in this closure)**:
   - 11 untracked ghost `apps/*` directories (`activation`, `auth`, `connector`, `desktop`, `mcp-servers`, `mobile`, `one-access`, `one-access-console`, `platform-console`, `portfolio`, `vercel-gateway`) containing only stale `node_modules`/`.turbo`/`.tsbuildinfo` artifacts (and legacy Descope `.env.local` in `apps/auth`)
   - Ephemeral root artifact dirs (`playwright-report/`, `test-results/`, `supabase/.temp/`)
   - 6 merged local Git branches (`chore/prod-wrangler-account-bindings`, `feat/mcp-security-connectivity`, `fix/browser-host-redirects`, `fix/clerk-replace-descope`, `fix/d1-memory-schema`, `layout/pr2-apps-and-services`)
7. **Unverified and requiring dependency analysis**:
   - Remaining 174 top-level scripts in `scripts/` (queued for `build/`, `deploy/`, `reconcile/` batch moves)
   - Unmanaged Wrangler configs (`34` reported by `check-deployment-ownership.mjs`), `services/agent-registry`, `services/ai-provider-mcp`, `services/conformance`, `services/core-engine`, `services/folder-watcher`, `services/session-logs`, `services/telemetry`, `services/workbench`

---

## 4. Cleanup & Closure Changes Applied (2026-11-27)

1. **Adaptive Spine Multi-User Org Inheritance Verification**:
   - Added joining-member test in `services/schema-ai/src/schema-versions.test.ts` proving `ensureInitialBaseSchemaVersion` returns the organization's evolved v2 schema (`idempotent: true`) without resetting to Base Schema v1.
   - Added Gateway pass-through joining-member test in `services/gateway/src/onboarding-schema.test.ts` for both `GET ?provision=base` and `POST { action: "bootstrap" }`.
2. **P0.2 Source Fix (`HUB_CONTROLLER` Readiness Retirement)**:
   - Removed `{ name: "hub-controller", binding: "HUB_CONTROLLER", fetcher: env.HUB_CONTROLLER }` from `/health/ready` in `services/gateway/src/index.ts`.
3. **Ghost Directory & Branch Cleanup**:
   - Removed 11 untracked ghost `apps/*` directories and 3 ephemeral root directories (`playwright-report`, `test-results`, `supabase`).
   - Deleted 6 merged local Git branches.
4. **Architecture & CI Gate Fixes**:
   - Updated Rule `R1` in `scripts/validate/check-architecture-boundaries.mjs` to allow public `@spineworkspace/connectors/marketplace`.
   - Removed unledgered `@spineworkspace/context-contracts` imports from `apps/web/components/workbench/workbench-client-wrapper.tsx` (fixing `R25` violation) and re-sorted `config/governance/repository-boundary-ledger.txt` (`266` entries) to match the `scripts/smoke/` move from PR #882.
   - Updated `packages/model-gateway/src/free-models.ts` (`redirect: "error"` → `redirect: "manual"`) to pass `check-workers-redirect-mode.mjs`.
   - Reconciled `scripts/vercel-ci/gates.json` with `.circleci/config.yml` (`Architecture boundaries (hard gate)`).
5. **Source-Level P0.2, P1 & Capability Runtime Closure (Follow-up Batch)**:
   - Retired legacy `/api/auth/{register,login,me}` routes in `services/gateway/src/index.ts` to return `410 Gone` (`legacy_auth_retired`) without calling `HUB_CONTROLLER` (verified in `services/gateway/src/gateway.test.ts`).
   - Accounted for operator-only `DEV_MCP` in `scripts/smoke/verify-gateway-bindings.mjs` (`test` env now reports `27/27` covered; `prod` reports `26/27` with only `SCHEMA_AI` pending P0.1 deployment).
   - Isolated `services/context/wrangler.toml` top-level `ENVIRONMENT = "development"` from `[env.prod]` (`spineworkspace-context-worker`).
   - Expanded `packages/sdk/src/governed/registry.ts` with `actor.session.get`, `workspace.discovery.get`, `projection.profile.get`, `schema.adaptive.get`, and `schema.adaptive.propagate`, and verified strict Profile 1 vs Profile 2 + Adaptive Spine entity filtering in `packages/capability/src/unified-mcp-registry.test.ts`.
   - Fixed `apps/platform` test suite (`147/147` files, `899/899` tests passing) and `tsc --noEmit` (`0` errors after linking `@spineworkspace/types`), expanded `PLATFORM_COMPONENT_CAPABILITY_BINDINGS` to 11 Platform component groups, and wired `/api/v1/console/[resource]` (`route.ts`) through `resolveConsoleResourceCapability`.
   - Added `schema.adaptive.propagate`, `capability.activate`, `propagateWorkspaceSchema`, and a 12-step external customer journey test (`actor.session.get` → `schema.adaptive.get` → `capability.activate` → `mcp.pool.list` → `schema.adaptive.propagate` → `account.portfolio.list` / `account.context.get` → `twin.propose` → `governance.approvals.list` / `decide` → `governance.handoff.state` → `continuity.context.get` → joining member v2 schema inheritance) in `NirmalPrinceJ/account-success`.

---

## 5. Canonical Ownership & Profile Boundaries

- **Adaptive Spine Schema Authority**: `@spineworkspace/spine-schema` (`createInitialBaseTenantSchema`, `propagateDataAndAdaptTenantSchema`, `INVARIANT_BASE_FIELDS`) + `services/schema-ai` (`ensureInitialBaseSchemaVersion`, `propagateAndPersistSchemaVersion`) + `services/gateway` (`/api/v1/onboarding/schema`). Neon RLS tenant setting is canonically `app.tenant_id` via `spine.current_tenant_id()` (`sql-migrations/115_spine_tenant_context.sql`).
- **Unified MCP Registry & Capability Runtime**: `@spineworkspace/capability` (`UNIFIED_MCP_REGISTRY_CATALOG`, `UnifiedMcpRegistry` across 12 categories) + `@spineworkspace/sdk` (`spine.registry.discover()`, `spine.invoke(capabilityId, input)`).
- **Profile 1 (Dev Execution) vs Profile 2 (Customer Runtime)**:
  - **Profile 1 (`profile: "dev"`)**: Internal engineering MCPs (`config/capabilities/mcp-global.json`), `services/dev-mcp`, `services/deployment-mcp`, operator-gated `apps/admin`, and developer CI/secret refs. Never exposed to customer runtimes.
  - **Profile 2 (`profile: "runtime"`)**: Organization-scoped tenant `services/mcp-pool`, `packages/connectors`, `config/marketplace/*.json`, AI host connectors (`config/hosts/host-adapters.json`), `apps/platform`, `apps/agentic-home`, and domain Human Workbenches (`account-success`).

---

## 6. Verification & Readiness Evidence Matrix

| Check / Suite | Scope | Result |
| :--- | :--- | :--- |
| **`scripts/repository-boundary.test.mjs`** | Boundary ledger (`266` entries) | **8 / 8 pass** |
| **`scripts/validate/check-architecture-boundaries.mjs --strict`** | Rules R1–R31 + R25 | **32 / 32 pass** |
| **`scripts/validate/check-platform-contract.mjs`** | Gateway + SDK contract (`137` ops, `48` SDK routes) | **PASS** |
| **`scripts/validate/validate-frontend-pairing-contract.mjs`** | Frontend pairing (`27` ops) | **PASS** |
| **`scripts/validate/check-workers-redirect-mode.mjs`** | Workers `redirect: "manual"` compliance | **PASS** |
| **`scripts/vercel-ci/config.test.mjs`** | CircleCI ↔ `gates.json` parity | **8 / 8 pass** |
| **`scripts/inventory/audit-component-value.mjs` & test** | Component baseline (`114/114`, `drift: 0`) | **3 / 3 pass** |
| **`services/schema-ai`** | Base v1 + propagation + joining-member inheritance | **2 files / 13 tests pass**, `tsc` clean |
| **`services/gateway` (`onboarding-schema` + `gateway`)** | Schema bridge + `/health/ready` + `/api/auth/*` `410` | **2 files / 133 tests pass** |
| **`packages/capability`** | Dual profiles + Unified MCP Registry + governance | **41 files / 328 tests pass**, `tsc` clean |
| **`packages/sdk`** | Governed modules + `spine.registry` + `spine.invoke` | **6 files / 87 tests pass**, `tsc` clean |
| **`apps/platform`** | Full test suite + `11` bindings + `/api/v1/console/[resource]` | **147 files / 899 tests pass**, `tsc` clean |
| **`account-success`** | 12-step customer journey + client/SSR Vite build + sync lock | **18 files / 188 tests pass**, `tsc` clean, build & `verify-sync` PASS |

---

## 7. Remaining Live P0 Blockers & Next Execution Sequence

1. **P0.1 — Deploy `spineworkspace-schema-ai`** (`prod` & `test`), apply D1 migrations `0003`/`0004`, provision `SCHEMA_AI_INTERNAL_TOKEN`, and uncomment `SCHEMA_AI` in `services/gateway/wrangler.toml [env.prod]` (`verify-gateway-bindings.mjs` currently `27/27` dev, `27/27` test, `26/27` prod).
2. **P0.2 — Live Gateway Deployment**: Deploy updated `services/gateway` (with `/health/ready` `HUB_CONTROLLER` removed and `/api/auth/{register,login,me}` returning `410`) and complete `/api` catch-all retirement after consumer audit.
3. **P0.3 — Neon Base Schema v1 + `114`/`115` + Non-Owner RLS Role**: Execute approved `schema-prerequisites` workflow against Neon `br-empty-dream-aw2o2h90`.
4. **P0.4 — Restore Automated CI/CD Parity**: Restore CircleCI credits / release promotion pipeline and verify secret parity (`SERVICE_SECRET`, `APPROVAL_SIGNING_SECRET`, `CONTEXT_FETCH_ASSERTION_SECRET`, `TENANTS_GATEWAY_ASSERTION_SECRET`).
5. **Next Sequence (Live External Execution)**: Close P0.1–P0.4 → Prove Profile 1 live → Prove Profile 2 live with independent external org → Prove `UnifiedMcpRegistry` live → Run full `account-success` browser E2E journey against deployed Gateway → Freeze reference implementation → Remix remaining 12 domain Workbenches.
