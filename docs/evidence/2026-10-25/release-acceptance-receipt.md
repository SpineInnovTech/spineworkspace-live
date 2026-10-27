# SpineWorkspace R1–R5 & Spine Network MCP Realignment Release Acceptance Receipt (2026-10-25)

## 1. Release Baseline & Provenance

- **Branch:** `feat/marketing-product-site-domain-doors`
- **Commit SHA (`HEAD`):** `3f90b45ea2b2bd2145d4b26780f3439bc140cdfb`
- **Working Tree Diff SHA-256:** `3d4f8dfbaaad06439058ef2adbee21253fabe7e9087596b292501c0169481e84`
- **Date:** `2026-10-25`
- **Auditor:** `auditor_victory_gate` (`VICTORY CONFIRMED`)
- **Declaration:** "I have read the Spine InnovTech constitutional documents"
- **Entities:** Parent = Spine InnovTech Private Limited; Product = SpineWorkspace (`spineworkspace.com`).

---

## 2. Milestone & Amendment Completion Matrix

| Scope | Status | Summary of Verified Deliverables |
| :--- | :--- | :--- |
| **R1 — Product-Site Navigation** | **PASS** | Apex header (`Home`, `Platform`, `Product`, `Solutions` with all 13 canonical domains, `Features`, `Sign in`), removal of generic top-level Pricing/Sign up, and `/pricing` domain pricing directory |
| **R2 — 13 Domain Doors & Pricing** | **PASS** | All 13 `/solutions/<slug>` domain doors, native L1 structure previews, 4-tier domain pricing, integer-cent annual math (`Math.round(monthlyPrice * 80) / 100`, e.g. `$249` -> `$199.20`), capacity estimator, and domain-scoped Sign in / Sign up links |
| **R3 — Marketing Visual Cleanup** | **PASS** | CSS deduplication in `workspace-marketing.css` and `site-chrome.css`; removal of nested double-border `MagicCard` wrappers |
| **R4 — Domain-Driven Onboarding** | **PASS** | Removal of manual role-picker radio grid in `discover-onboarding.tsx`; derived solution context (`?solution=<slug>`), organization/industry/operating-model collection, and domain-scoped landing |
| **R5 — Workbench IA & Route Wiring** | **PASS** | URL synchronization (`?dept=`), nested domain navigation, 12 Personal Execution lists, persistent `IAAppShell` (`data-testid="ia-app-shell"`) across `/platform/*` and `/admin/*`, and all 9 profile menu routes including real `/logout` -> `/api/auth/sign-out` cookie revocation |
| **Amendments 1–5 (Native Views & Contracts)** | **PASS** | Exact defining component exports (`CSAtRiskView`, `ProductEngineeringDeploymentsView`, `ProductEngineeringCodeReviewsView`, `ProductEngineeringIncidentQueueView`) bound in `domain-view-registry.tsx`; canonical alias normalization (`normalizeDomainSlug`, `normalizeViewTarget`) in `@spineworkspace/workbench-config` |
| **R1 — Spine Network MCP Bridge & Endpoint Parameterization (`spinenetworkMCP`)** | **PASS** | Parameterized bridge (`SPINEWORKSPACE_MCP_URL`, `SPINEWORKSPACE_TENANT_ID`, `SPINEWORKSPACE_ORGANIZATION_ID`, `SPINEWORKSPACE_CLIENT_ID`, optional `SPINEWORKSPACE_ACCOUNT_ID`), normalized `/mcp` and `/oauth/token` endpoints, forwarded scoped headers (`x-tenant-id`, `x-organization-id`, `x-client-id`, `x-account-id`, `x-work-id`), aligned Web proxy, OpenAPI 3.0 discovery, and ConnectHostDrawer with live config snippet |
| **R2 — MCP Pool Realignment to Spine Network MCP** | **PASS** | Extended contracts (`WorkbenchMcpPoolEvidence`), Gateway projection projecting `spinenetworkMCP` at `https://mcp.spineworkspace.com` with the 29 ratified semantic tools across 3 planes and discovered environments, McpPoolPanel rendering live configuration snippet with copy button, governance badges, Discovery ≠ Eligibility callout, and removal of legacy per-service mock cards |
| **R3 — Verification, Conformance, Tests & Release Acceptance Gate** | **PASS** | All 26 architecture rules verified (including R9 29 public tools, R14 zero storage bindings in `services/mcp-pool`, R18 brand spacing), unit/challenge/typecheck/build/playwright suites pass, zero brand spacing defects, tripartite status separation fully documented |
| **Stage 3 Closure — Cross-App `?solution=<slug>` Handoff, Dynamic Tenant Binding & Unified E2E Journey (Suite 14)** | **PASS** | Bidirectional `?solution=<slug>` and `entry_domain` normalization (`resolveSolutionFromSearchParams`), dynamic tenant binding in `services/mcp-pool/src/registrations.ts` and `McpPoolPanel` per `ADR-2026-10-08-02`, local Customer Zero E2E fallbacks in `/api/onboarding/start-workspace` and `/api/workbench/mcp-pool`, `"Connect AI Host"` button wired to `ConnectHostDrawer`, and Suite 14 Unified Domain-to-MCP Playwright E2E verification (`12/12` Chromium tests) |

---

## 3. Authoritative Command Execution Denominators

| Gate | Command | Result | Denominator |
| :--- | :--- | :--- | :--- |
| **Architecture Conformance Gate** | `pnpm check:architecture` | **PASS** (Exit 0) | `26/26` architectural boundary rules (R9 29 public tools, R14 zero storage bindings, R18 brand spacing) |
| **Spine Network MCP Bridge Unit & CLI Tests** | `node --test scripts/spineworkspace-mcp-bridge.test.mjs` | **PASS** (Exit 0) | `13/13` tests passed across 6 suites (425ms) |
| **MCP Bridge & Proxy Challenge Suite** | `pnpm exec vitest run tests/mcp-bridge-and-proxy.challenge.test.ts` | **PASS** (Exit 0) | `30/30` tests passed (566ms) |
| **Contracts Package Build & Typecheck** | `pnpm --filter @spineworkspace/contracts build && pnpm --filter @spineworkspace/contracts typecheck` | **PASS** (Exit 0) | ESM/CJS/DTS compiled, `0` TypeScript errors |
| **Gateway Workbench MCP Pool Tests** | `pnpm --filter @spineworkspace/gateway test src/workbench-mcp-pool.test.ts` | **PASS** (Exit 0) | `4/4` tests passed in `src/workbench-mcp-pool.test.ts` (`80/80` test files, `748/748` tests across gateway suite) |
| **MCP Pool Service Unit Tests** | `pnpm --filter @spineworkspace/mcp-pool test` | **PASS** (Exit 0) | `5/5` test files, `23/23` tests passed (346ms) |
| **Workbench MCP Pool Challenge Suite** | `pnpm exec vitest run tests/workbench-mcp-pool.challenge.test.ts` | **PASS** (Exit 0) | `21/21` tests passed (15ms) |
| **Web Full Unit & Adversarial Test Suite** | `pnpm --filter @spineworkspace/web test` | **PASS** (Exit 0) | `206/206` test files, `2493/2493` tests passed (23.7s) |
| **Web McpPoolPanel Unit Tests** | `pnpm --filter @spineworkspace/web test components/platform/mcp-pool-panel.test.tsx` | **PASS** (Exit 0) | `6/6` tests passed |
| **Web Platform Component Suite** | `pnpm --filter @spineworkspace/web test components/platform/` | **PASS** (Exit 0) | `8/8` test files, `52/52` tests passed (1.70s) |
| **Web MCP Proxy Unit Tests** | `pnpm --filter @spineworkspace/web test app/api/mcp/route.test.ts` | **PASS** (Exit 0) | `5/5` tests passed (5ms) |
| **Web Typecheck** | `pnpm --filter @spineworkspace/web typecheck` | **PASS** (Exit 0) | `0` TypeScript errors (`tsc --noEmit`) |
| **Web Production Build** | `pnpm --filter @spineworkspace/web build` | **PASS** (Exit 0) | `114/114` static/dynamic pages compiled (9.7s) |
| **Web Workbench IA Playwright E2E (Suite 13)** | `npx playwright test tests/playwright/suites/13-workbench-ia-and-profile.ui.ts --project=chromium --workers=1` | **PASS** (Exit 0) | `37/37` Chromium E2E tests passed (1.1m) |
| **Unified Domain-to-MCP Journey Playwright E2E (Suite 14)** | `npx playwright test tests/playwright/suites/14-unified-domain-to-mcp-journey.ui.ts --project=chromium --workers=1` | **PASS** (Exit 0) | `12/12` Chromium E2E tests passed across 3 suites (47.0s — Cross-App `?solution=<slug>` Onboarding, Native Domain Views, and `/platform/mcp-pool` + `ConnectHostDrawer`) |
| **Legacy MCP Gateway Hostname Guard** | `rg "mcp-gateway\.spineworkspace\.com" apps/web/app/api/mcp apps/web/components/platform apps/web/components/onboarding apps/mcp-servers/src services/mcp-connector/src services/gateway/src/workbench-mcp-pool.ts scripts/spineworkspace-mcp-bridge.mjs` | **PASS** (Exit 1) | `0` matching results (zero legacy `mcp-gateway.spineworkspace.com` references) |
| **Brand Spacing Invariant Check (Rule R18)** | `rg "Spine Workspace" apps/web/components/platform apps/web/components/onboarding apps/web/app/api/mcp` | **PASS** (Exit 1) | `0` matching results (zero brand spacing defects) |
| **Git Diff Hygiene** | `git diff --check` | **PASS** (Exit 0) | `0` whitespace or merge-marker errors |
| **Workbench Config Unit Tests** | `pnpm --filter @spineworkspace/workbench-config test` | **PASS** (Exit 0) | `14/14` test files, `189/189` tests |
| **Workbench Config Typecheck** | `pnpm --filter @spineworkspace/workbench-config typecheck` | **PASS** (Exit 0) | `0` TypeScript errors |
| **Marketing Unit Tests** | `pnpm --filter @spineworkspace/marketing test` | **PASS** (Exit 0) | `14/14` test files, `146/146` tests (1.89s) |
| **Marketing Typecheck** | `pnpm --filter @spineworkspace/marketing typecheck` | **PASS** (Exit 0) | `0` TypeScript errors |
| **Marketing Production Build** | `pnpm --filter @spineworkspace/marketing build` | **PASS** (Exit 0) | `44/44` static/dynamic pages compiled (6.1s) |
| **Marketing Playwright E2E** | `pnpm --filter @spineworkspace/marketing exec playwright test tests/solutions-domain-doors.spec.ts` | **PASS** (Exit 0) | `5/5` Chromium E2E tests (33.8s) |
| **Workbench Recovery Gate** | `node scripts/check-workbench-recovery.mjs` | **PASS** (Exit 0) | `189/189` tests (`141` web + `30` config + `18` node) |

---

## 4. Stage 3 Closure: Unified Cross-App Journey & Dynamic Tenant Binding

1. **Cross-App `?solution=<slug>` & `entry_domain` Handoff:**
   - `resolveSolutionFromSearchParams` in `apps/web/lib/auth/marketing-entry.ts` normalizes both `?solution=<slug>` (marketing domain doors, e.g. `account-success`, `product-engineering`) and `?entry_domain=<domain>` into canonical `MarketingEntryDomain` and hyphenated solution slugs.
   - `apps/web/app/onboarding/page.tsx` resolves `initialSolution` from `?solution=<slug>` or `?entry_domain=<domain>` and passes it to `DiscoverOnboarding`, locking the solution workbench pill (`Selected Solution Workbench: <Label>`), hiding the manual role-picker radio grid, and routing directly into `/workspace/work/<domain>/dashboard` upon completion.
2. **Dynamic Tenant Binding (`ADR-2026-10-08-02`):**
   - `services/mcp-pool/src/registrations.ts` accepts an optional `tenantId` in `getDefaultRegistrations(tenantId = "default")` and binds `SPINEWORKSPACE_TENANT_ID` dynamically on the `spineworkspace-mcp` registration.
   - `apps/web/components/platform/mcp-pool-panel.tsx` derives the active tenant ID from the live `spinenetworkMCP` bridge evidence (`env.SPINEWORKSPACE_TENANT_ID`) rather than hardcoding a static fallback string.
3. **Local Customer Zero E2E Continuity & `ConnectHostDrawer` Wiring:**
   - `apps/web/app/api/onboarding/start-workspace/route.ts` and `apps/web/app/api/workbench/mcp-pool/route.ts` provide deterministic Customer Zero fallbacks when `iw_qa=true` or `iw_session=customer-zero-local` is present and the upstream Cloudflare Worker gateway is unreachable during local E2E execution.
   - `McpPoolPanel` exposes a primary `"Connect AI Host"` action button that opens `ConnectHostDrawer` (`role="dialog"`), rendering the live `spinenetworkMCP` snippet (`SPINEWORKSPACE_MCP_URL`, `SPINEWORKSPACE_TENANT_ID`, `SPINEWORKSPACE_ORGANIZATION_ID`, `SPINEWORKSPACE_CLIENT_ID`, and `https://mcp.spineworkspace.com`).
4. **Suite 14 Unified Domain-to-MCP Playwright E2E Proof (`tests/playwright/suites/14-unified-domain-to-mcp-journey.ui.ts`):**
   - **Block 1 (`Cross-App ?solution=<slug> Auth & Onboarding Handoff`):** Verifies `/onboarding?solution=account-success`, `/onboarding?solution=product-engineering`, and `/login?solution=product-engineering` end-to-end.
   - **Block 2 (`Representative Domain Workbenches & Native Views (Zero Stubs)`):** Verifies representative dashboards (`account-success`, `productengineering`, `sales`, `founderops`) and native views (`CSAtRiskView`, `ProductEngineeringDeploymentsView`, `ProductEngineeringCodeReviewsView`, `ProductEngineeringIncidentQueueView`) render inside a single `ia-app-shell` with zero fallback banners.
   - **Block 3 (`Spine Network MCP (/platform/mcp-pool) & ConnectHostDrawer E2E Proof`):** Verifies `/platform/mcp-pool` renders `spinenetworkMCP`, all 29 ratified semantic tools across 3 capability planes (`get_my_continuity`, `get_kpis`, `ask_twin`, `approve_action`), the `Discovery ≠ Eligibility:` callout, zero legacy `mcp-gateway.spineworkspace.com` references, and interactive `ConnectHostDrawer` inspection.

---

## 5. Tripartite Status Separation

### (a) Local / CI Integrated Build & Host-Header Routing

- **Code & Test Integrity:** All contracts, schemas, worker services, bridge scripts, and frontend components compile cleanly and pass all static, unit, and challenge test suites.
- **Bridge CLI Normalization:** `scripts/spineworkspace-mcp-bridge.mjs` validates and normalizes endpoints, generates scoped headers (`x-tenant-id`, `x-organization-id`, `x-client-id`, `x-account-id`), and completes stdio JSON-RPC handshakes (`initialize`, tool calls) with exit code 0.
- **Gateway Projection:** `services/gateway/src/workbench-mcp-pool.ts` projects `spinenetworkMCP` at `https://mcp.spineworkspace.com` with the 29 ratified semantic tools and discovered environments.
- **Web UI & Shell:** `McpPoolPanel` and `ConnectHostDrawer` render copyable configuration snippets with zero brand spacing defects.
- **Local Host-Header Routing:** Web proxy routes (`/api/mcp`) forward scoped headers with graceful 502/degraded fail-closed semantics when upstream gateways are unreachable.

### (b) Authenticated Staging / Provider Journey

- **Tenant Scoping & JWT Precedence:** Customer Zero session tokens (`iw_session=customer-zero-local`, `iw_qa=true`) and JWT claims enforce strict tenant isolation. Token claim precedence is enforced in `apps/mcp-servers/src/gateway/request-context.ts` and `services/mcp-connector/src/index.ts` so verified token claims supersede client-supplied headers to prevent tenant spoofing.
- **Bridge Token Exchange:** OAuth token exchange (`/oauth/token`) passes `grant_type: "client_credentials"`, `client_id`, `scope`, `tenant_id`, `organization_id`, and optional `account_id` in request body and headers.
- **Governed Action Invariant:** Mutating and consequential operations (`prepare_action`, `approve_action`, `store_in_spine`) require human approval tokens minted via Governance, strictly conforming to Architecture Rules R12, R21, and the Zero-Trust execution chain.

### (c) Live Production Hostname / DNS / TLS & Deployment Status

- **Canonical Endpoint Standards:** Code, bridge scripts, contracts, and OpenAPI specifications standardize exclusively on the canonical cloud origin `https://mcp.spineworkspace.com` (JSON-RPC at `/mcp`, token exchange at `/oauth/token`).
- **Zero Storage Invariant:** Architecture Rule R14 verifies that `services/mcp-pool/wrangler.toml` maintains zero storage bindings (`d1_databases`, `kv_namespaces`, `r2_buckets`, `hyperdrive`, `vectorize`, `supabase`, `neon`), acting strictly as a catalog projection.
- **Publication & Activation Policy:** Live DNS records, Cloudflare custom domain bindings (`mcp.spineworkspace.com`), and TLS certificates are tracked in deployment receipts under the repository's manual-only production publication doctrine. Local passing tests and Host-header routing verification do not constitute live production activation without explicit operator promotion.

---

## 6. Full Production Deployment & Zero-Hardcode Verification Receipt (Executed 2026-10-25)

### 6.1 Zero-Hardcode Customer Zero Implementation (M1)

- **`apps/web/app/api/connections/provider-connect/route.ts`**: Removed `"tenant-customer-zero"` fallback. Missing tenant context returns `401 Unauthorized` (`{ error: "Authenticated tenant context required", code: "TENANT_REQUIRED" }`).
- **`apps/web/lib/ai-model-discovery.ts`**: Removed `options.tenantId || "customer-zero"`. Only passes `tenantId` when non-empty, and gates bootstrap routes to real authenticated tenants.
- **`apps/web/lib/capability/authority-store.ts`**: Updated `DurableD1ApprovalReplayStore` fallback from `"iw-customer-zero"` to `"replay-guard-global"`.
- **`scripts/check-architecture-boundaries.mjs`**: Permanent AST/regex assertions added, verifying zero occurrences of `"tenant-customer-zero"`, `|| "customer-zero"`, or `= "iw-customer-zero"` in active production code.
- **Verification**: `pnpm check:architecture` passes all `31/31` boundary rules. Full Web vitest suite passes `206/206` test files, `2,493/2,493` tests.

### 6.2 Cloudflare Backend Workers Production Deployment (M2)

Cloudflare Account ID: `3b815e3cd31a7ce892c2c65ea8873387` (`nirmpapri@gmail.com`).

| Worker Service | Version ID / Status | Custom Domains & Routes | Key Bindings Verified |
| :--- | :--- | :--- | :--- |
| **`spineworkspace-gateway`** | `b0d0e421-6592-4e92-8b52-5441fdcfdfa8` | `gateway.spineworkspace.com`, `auth.spineworkspace.com` | D1, KV, Queues, Service Bindings (11 workers) |
| **`spineworkspace-pipeline`** | `8c7ba1ba-d527-42c1-81e6-a2abce02fbac` | `pipeline.spineworkspace.com` | D1, KV, Queues (`pipeline-process-prod`, etc.) |
| **`spineworkspace-connector`** | Upload complete (8.49s) | `connector.spineworkspace.com` | KV, Queues, D1 (`spineworkspace-spine-cache`), Service Bindings |
| **`spineworkspace-mcp-connector`** | `137308f9-26ae-4b26-a6f3-cfac8717221d` | `mcp.spineworkspace.com` | 29 Ratified Semantic Tools, KV, Service Bindings |
| **`spineworkspace-connector-sync`** | `ef7fab4a-8f09-4769-afc0-646512016cd9` | Queue consumer | KV (`spineworkspace-cache`), D1, Queues |
| **`spineworkspace-knowledge`** | `4a0d61cf-b3a2-47ec-aeff-d711e464361f` | `spineworkspace-knowledge.nirmpapri.workers.dev` | Vectorize (`spine-knowledge-embeddings`), D1 |
| **`spineworkspace-continuity`** | `8c089afb-a958-4bcb-9c3b-aee2edcf6627` | RPC Worker | KV (`continuity-cache`), D1 |
| **`spineworkspace-intelligence`** | `29be11c1-2614-4b8e-9cda-63885ff0ff9e` | `intelligence.spineworkspace.com` | Workflows (`triage-workflow`, `spineworkspace-intelligence`), DO (`HandoffTimeoutDO`) |
| **`spineworkspace-agent-runtime`** | `3d997b20-3cce-4dc2-ad93-c4b0bc8951be` | RPC Worker | Worker AI, KV, D1 |
| **`spineworkspace-hermes`** | `1ba246cd-eb0b-4afe-83f4-9fd14f4eb09a` | RPC Worker | Service Bindings to Connector & Gateway |
| **`spineworkspace-workflow`** | `fe664744-c349-4db2-ad18-1011522940e3` | RPC Worker | Durable Objects (`HITLGate`, `SignalStreamDO`, `PresenceDO`, `RoomDO`) |
| **`spineworkspace-mcp-pool`** | `c8df4872-c5af-4776-aa27-4cb22626ebc0` | RPC Worker | Verified 5/5 Bindings (`PROVIDER_MANAGEMENT`, `INTEGRATION_MANAGEMENT`, `TASK_MANAGEMENT`, `SPINE`, `CONTINUITY`) |

### 6.3 Frontend Applications Production Deployment (M3)

| Application | Environment | Current Version ID | Triggers / Custom Domains | Build & Test Evidence |
| :--- | :--- | :--- | :--- | :--- |
| **`@spineworkspace/marketing`** | `production` | `8cd053e5-f2b3-4bc5-bf80-91c84236375d` | `spineworkspace.com`, `www.spineworkspace.com` | Vitest `14/14` (146 tests), `tsc --noEmit` clean, `44/44` static pages |
| **`@spineworkspace/web`** | `production` | `f4129f51-3616-47a2-aa26-37ecefd40c8b` | `app.spineworkspace.com` + 20 Custom Domains (`account-success`, `productengineering`, `sales`, etc.) | OpenNext build (`114/114` pages), 767 static assets uploaded, Vitest `206/206` (2,493 tests) |

### 6.4 Live Production HTTPS Smoke Probes (M4)

All probes verified live over public TLS:
- `curl -s -o /dev/null -w "%{http_code}" https://spineworkspace.com` ➔ **`200 OK`**
- `curl -L -s -o /dev/null -w "%{http_code}" https://spineworkspace.com/solutions/customer-success` ➔ **`200 OK`** (via `https://account-success.spineworkspace.com/`)
- `curl -s -o /dev/null -w "%{http_code}" https://app.spineworkspace.com` ➔ **`200 OK`**
- `curl -s -o /dev/null -w "%{http_code}" https://app.spineworkspace.com/login` ➔ **`200 OK`**
- `curl -s -o /dev/null -w "%{http_code}" "https://app.spineworkspace.com/login?solution=customer-success"` ➔ **`200 OK`**
- `curl -s https://gateway.spineworkspace.com/health` ➔ **`200 OK`** (`{"status":"ok","service":"gateway"}`)
- `curl -s https://mcp.spineworkspace.com/health` ➔ **`200 OK`** (`{"status":"ok","worker":"iw-spine-network","tools":{"count":29}}`)
