# Platform Console — universal operator path (local L-level)

Date: 2026-11-25 · Branch: `cursor/platform-shell-keyboard-6359` · Trace: SPINE-UI, SPINE-GOV, SPINE-ECO

**Posture:** Console readiness is **tenant-agnostic**. The same routes, BFF contracts, and Gateway scopes apply to any authorized **admin** workspace session—not a single design-partner tenant. Local proofs use a **loopback fixture JWT** and mock gateway samples; they do not substitute production One Auth or live tenant data.

## Intended journey (Console operator, admin profile)

| Step | Surface | Route | Wiring class (matrix) |
| --- | --- | --- | --- |
| 1 | Platform Home (S026) | `/` | Board overview BFF; KPI strip overrides pending approvals + connections when readable |
| 2 | Live workspace signals | `/` (footer) | `GET /api/v1/board/overview` |
| 3 | Approval queue | Home rail + `/govern/approvals` | `GET /api/v1/govern/approvals` → Gateway Govern |
| 4 | Approval review | `/govern/approvals/[planId]` | Existing BFF + `ApprovalDecision` |
| 5 | Integration Manager | `/integrate` | Connection registry (L) |
| 6 | Screen catalog | `/screens`, `/screens?q=` | Static registry + deep links from Govern/Integrate |
| 7 | Govern traces (matrix 14) | `/govern/traces` | `GET /api/v1/governance-console/traces` → Governance owner (mock on loopback) |
| 8 | Govern audit | `/govern/audit` | `GET /api/v1/governance-console/audit` (mock) |
| 9 | Govern executions | `/govern/executions` | `GET /api/v1/governance-console/executions` (mock) |
| 10 | Connected hosts inventory | `/integrate/hosts` | Board `hosts` → `GET /api/v1/access/grants` (mock `access-grants.v1`) |
| 11 | Activation hub | `/integrate/activate` | `GET /api/v1/activation/runs`, `sources`, run detail (mock) |
| 12 | Workspace configuration | `/configuration` | `GET /api/v1/configuration-lifecycle/versions` (+ active, audit) via Board `configuration` (mock) |
| 13 | Capability discovery | `/configure/discovery` | `GET /api/v1/workspace/discovery` (`workspace-discovery.v1`, mock) |
| 14 | Knowledge search | `/context/knowledge` | Console `knowledge-search` → `GET /api/v1/knowledge/search` (mock) |
| 15 | Continuity console | `/context/continuity` | `GET /api/v1/continuity-console` (`continuity-console.v1`, mock) |
| 16 | Workspace schema record | `/configure/schemas` | Console `workspace-schema` → `GET /api/v1/onboarding/schema` (labeled mock). Canonical catalogue on the page stays package metadata |
| 17 | MCP inventory | `/capabilities/mcp-pool` | `GET /api/v1/mcp-inventory` (labeled mock; discovery not configured) |
| 18 | Developer usage | `/developers/usage` | `GET /api/v1/developers` (labeled mock; zero checks, delivery runtime unavailable) |
| 19 | Twin Home evidence | `/intelligence/twin` | `GET /api/v1/workspace-twin/signals` → `POST /api/v1/cognitive/twin/signals` (one admitted mock record, no inference) |
| 20 | Memory board | `/memory` | Board `memory` → `GET /api/v1/cognitive/memories` (one labeled approved note; not a promotion) |
| 21 | Knowledge board | `/knowledge` | Board `knowledge` → `GET /api/v1/knowledge/documents` (one labeled document; not an ingestion) |
| 22 | Pipelines | `/pipelines` | `GET /api/v1/pipeline-console` (one labeled observation; not canonical acceptance) |
| 23 | Entity graph | `/context/graph` | `GET /api/v1/context-graph` (two labeled admitted nodes and one recorded relationship) |
| 24 | Model routing | `/intelligence/routing` | `GET /api/v1/intelligence-console` (default policy disabled; no admitted route) |
| 25 | Usage | `/usage` | Board `usage` → `GET /api/v1/billing/usage/{tenantId}` (one labeled zero meter; not a live charge) |

## Govern mock chain (BFF ↔ mock gateway)

See [platform-console-govern-mock-chain.md](./platform-console-govern-mock-chain.md) — vitest proves `readApprovalQueue` and `readApprovalReview` accept `.cursor/mock-platform-console.mjs` envelopes.

Access grants / hosts chain: [platform-console-access-grants-mock-chain.md](./platform-console-access-grants-mock-chain.md).

Activation runs chain: [platform-console-activation-mock-chain.md](./platform-console-activation-mock-chain.md).

Configuration lifecycle chain: [platform-console-configuration-lifecycle-mock-chain.md](./platform-console-configuration-lifecycle-mock-chain.md).

Workspace discovery chain: [platform-console-workspace-discovery-mock-chain.md](./platform-console-workspace-discovery-mock-chain.md).

Knowledge search chain: [platform-console-knowledge-search-mock-chain.md](./platform-console-knowledge-search-mock-chain.md).

Continuity console chain: [platform-console-continuity-console-mock-chain.md](./platform-console-continuity-console-mock-chain.md).

Workspace schema chain: [platform-console-onboarding-schema-mock-chain.md](./platform-console-onboarding-schema-mock-chain.md).

MCP inventory chain: [platform-console-mcp-inventory-mock-chain.md](./platform-console-mcp-inventory-mock-chain.md).

Developer console chain: [platform-console-developer-console-mock-chain.md](./platform-console-developer-console-mock-chain.md).

Twin signals chain: [platform-console-twin-signals-mock-chain.md](./platform-console-twin-signals-mock-chain.md).

Memory board chain: [platform-console-memories-mock-chain.md](./platform-console-memories-mock-chain.md).

Knowledge documents chain: [platform-console-knowledge-documents-mock-chain.md](./platform-console-knowledge-documents-mock-chain.md).

Pipeline console chain: [platform-console-pipeline-console-mock-chain.md](./platform-console-pipeline-console-mock-chain.md).

Context graph chain: [platform-console-context-graph-mock-chain.md](./platform-console-context-graph-mock-chain.md).

Intelligence console chain: [platform-console-intelligence-console-mock-chain.md](./platform-console-intelligence-console-mock-chain.md).

Billing usage chain: [platform-console-billing-usage-mock-chain.md](./platform-console-billing-usage-mock-chain.md).

## Local proof commands

```bash
cd apps/platform
pnpm exec vitest run \
  components/platform-home/platform-home-greeting.test.ts \
  components/platform-home/platform-home-metrics.test.ts \
  app/api/v1/govern/approvals/route.test.ts \
  lib/server/board/overview.test.ts \
  lib/server/board/overview-connections.test.ts \
  lib/server/board/gateway-mock-connections-chain.test.ts \
  lib/server/console/gateway-mock-govern-chain.test.ts
pnpm exec tsc --noEmit
```

## Browser proof (L-level, fixture session + mock gateway)

`pnpm exec playwright test --config tests/playwright/platform-console.config.ts` — suite: `15-platform-console-local-proofs.ui.ts` (**16/16** pass on loopback). See also [platform-console-universal-acceptance.md](./platform-console-universal-acceptance.md) and [platform-console-production-dv-runbook.md](./platform-console-production-dv-runbook.md).

Aggregate local proof:

```bash
node scripts/check-platform-console-local-proofs.mjs
```

Fixture flow: `scripts/mint-platform-console-fixture-jwt.mjs` (HS256, kid `platform-local-fixture-hs256`) → `POST /api/v1/auth/session` when `PLATFORM_CONSOLE_LOCAL_FIXTURE=1`, loopback Console, and `IW_GATEWAY_URL` points at mock `:8786`. Mock gateway must run current `.cursor/mock-workspace-identity.mjs` JWT mapping (`MOCK_GATEWAY_CONSOLE_JWT=1`); stale listeners on `:8786` cause `credential_rejected`. Playwright sets `IW_MOCK_GATEWAY_FORCE_RESTART=1`; gateway webServer uses `reuseExistingServer: !process.env.CI` so local runs can share a healthy `:8786`.

### Local mock path (L-level, 2026-11-25)

The mock gateway now serves Platform Console upstream reads:

| Gateway path | Purpose |
| --- | --- | --- |
| `GET /api/v1/govern/approvals` | Workspace approval queue (fixture plans, scope-checked) |
| `GET /api/v1/govern/approvals/{planId}` | Review-only plan projection (`mode: review_only`) for queue fixtures |
| `GET /api/v1/marketplace/connections` | Integration Manager connection registry samples |
| `GET /api/v1/marketplace/connections/{id}` | Connection detail for Integration Manager rail |
| `GET /api/v1/governance-console/{traces,audit,executions,…}` | Govern console views (fixture plans aligned with approval queue) |
| `GET /api/v1/access/grants` | Host client consent ledger samples for tenant host inventory |
| `GET /api/v1/activation/runs` (+ detail, `sources`) | Activation hub workspace runs and step pipeline |
| `GET /api/v1/configuration-lifecycle/*` | Workspace configuration versions + audit (Configuration board) |
| `GET /api/v1/workspace/discovery` | Configure → Discovery findings (navigation + capabilities) |
| `GET /api/v1/billing/usage/{tenantId}` | Usage board: one labeled zero meter for the session tenant |

```bash
node --test .cursor/mock-platform-console.test.mjs
bash .cursor/cloud-agent-start.sh
# Terminal: bash .cursor/cloud-agent-platform-dev.sh  → http://localhost:3002
```

Sign in through the Console login flow with the minted fixture credential when `IW_GATEWAY_URL=http://127.0.0.1:8786`. Home KPI `(live)` and the inspector rail should show **2** pending plans and **1 of 2** connections when Board overview resolves. Step 4 can use **`/govern/approvals/xpl_mock_console_1`** or **`xpl_mock_console_2`** against the mock Gateway review projection.

Gateway-only smoke (no Console session):

```bash
bash .cursor/cloud-agent-start.sh
curl -sS -H "authorization: Bearer customer-zero-local" \
  -H "x-tenant-id: tenant-demo" \
  -H "x-expected-workspace-id: workspace-tenant-demo" \
  http://127.0.0.1:8786/api/v1/govern/approvals/xpl_mock_console_1 | head -c 400
```

(`customer-zero-local` is a **mock gateway credential alias** in `.cursor/mock-workspace-identity.mjs`, not a Console product mode.)

Production D/V still requires deployed Gateway + Govern bindings and a real One Access session — not substituted by mock fixtures.

## Matrix alignment

- Rows 1–2, 12–14 remain **Connected (L)** — no change to D/V posture.
- Fixture columns on S026 main canvas stay labeled; KPI `(live)` suffix distinguishes Board-backed values.

## Open for D/V

- Govern production bindings (matrix PL-08).
- Vercel preview deploy (account block on 2026-11-25).
- Authenticated readback with real pending plans in a production or preview tenant (any entitled admin workspace).