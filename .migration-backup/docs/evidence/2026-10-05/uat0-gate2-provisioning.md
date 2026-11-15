# UAT-0 Gate 2 provisioning (2026-10-05 IST) — post-reclaim

**Repo tip at start:** `f3ae8f16cc9ae8a2d2ed1be8cb308fd5e4da2bd0` (origin/main after PR #311)  
**Machine:** Nirmals-MacBook-Air (`a4d844ca-e500-4a24-a4ff-d4925129fdc4`)  
**Gate 1:** remains **UNPINNED** — no UAT-0 / P0-6 freeze YAML generated or rewritten this session.

## Checklist

| Step | Status | Notes |
| --- | --- | --- |
| 1. Checkout @ `f3ae8f16c` | **VERIFIED** | `main` == `origin/main` @ `f3ae8f16cc9ae8a2d2ed1be8cb308fd5e4da2bd0` |
| 2. Live Worker `spineworkspace-spine-test` | **VERIFIED** | Deployed via wrangler OAuth `--env test`. Version `7536b0af-e6fc-4654-ac8c-8b037c44009e`. workers.dev URL live. |
| 3. D1 test id `a57dcbee-1fe6-4e10-bad7-f2a1283ca2a1` | **VERIFIED** | CF name `integratewise-spine-test`. Core context-fetch tables present (`entity_spine`, `tenant_view_registry`, `context_gateway_assertion_nonces`, …). No `d1_migrations` table; full 0001 dept schema still debt (non-blocking for boot/C03 auth). |
| 4. Deploy `context-fetch-test` | **VERIFIED** | Version `8b3cf339-c2ab-4176-90b1-0514d04a5d44`. Bindings: DB test D1, SPINE→`spineworkspace-spine-test`, PIPELINE→`pipeline-test`, VECTORIZE `spineworkspace-knowledge`, assertion→`CONTEXT_FETCH_ASSERTION_SECRET_TEST`. |
| 5. Assertion secret isolation | **VERIFIED** | Created Secrets Store secret **name** `CONTEXT_FETCH_ASSERTION_SECRET_TEST` (id `fa432ad7c0b74befb1eec3028f798f57`, store `1fd83fc5881e4cd296ae3c2fbe80693c`). Test wrangler for gateway + context-fetch now bind that **name**. Prod remains on `CONTEXT_FETCH_ASSERTION_SECRET`. **Values never logged.** |
| 6. Redeploy `gateway-test` (`CONTEXT_FETCH` → `context-fetch-test`) | **VERIFIED** | Version `abecdb56-737d-44c6-8a48-2025e4cce216`. Live `CONTEXT_FETCH`→`context-fetch-test`; assertion store name `CONTEXT_FETCH_ASSERTION_SECRET_TEST`. Commented missing env.test targets that blocked deploy (`connector-sync-test`, `workflow-test`, staging admin/billing/tenants, `folder-watcher-test`, mcp-pool/marketplace/integration-management test names). |
| 7. Refresh worker inventory | **VERIFIED** | `scripts/worker-inventory.deployed.txt` = **95** names (includes spine-test + context-fetch-test; excludes deleted legacy + ephemeral proof). |
| 8. Full test-lane `release:check` | **VERIFIED** | `pnpm run release:check -- --environment test` exit 0; includes context-fetch + gateway CONTEXT_FETCH isolation checks. |
| 9. Live signed context-fetch C03 +/- | **VERIFIED** | Ephemeral proof worker (deleted after): **positive** test lane accepted TEST-signed assertion (HTTP 500 `CONTEXT_FETCH_FAILED` after auth — missing proof entity, not auth). **negative** prod `spineworkspace-context-fetch` rejected TEST assertion with `GATEWAY_ASSERTION_INVALID` (401). |

## Worker reclaim

See `uat0-gate2-worker-reclaim.md` (+ JSON sidecar).

| Metric | Value |
| --- | ---: |
| Inventory before | 97 |
| Deleted (DELETE_SAFE) | 4 |
| After deletes | 93 |
| After provision (spine-test + context-fetch-test) | 95 |
| Free slots after (cap 100) | 5 |

**Deleted:** `integratewise-core-ai-chat`, `integratewise-marketplace-installation-dev`, `integratewise-mcp-pool-dev`, `integratewise-task-management-test`  
**Kept (re-verified):** `integratewise-think` (custom domain + traffic), `integratewise-loader-staging` / `integratewise-store-staging` (live `connector-test` bindings), `integratewise-anthropic-mcp-prod` / `integratewise-perplexity-mcp-prod` (prod-named MCP; no spineworkspace twin in inventory).

Hard-keep never touched: `integratewise-spine-test`, `integratewise-hermes-test`, `integratewise-signals-test`.

## Remaining drift / debt (non-blocking for Gate 2 VERIFIED)

- Live `gateway-test` `SPINE` still `integratewise-spine-test` while `context-fetch-test` `SPINE` is `spineworkspace-spine-test` (both share D1 id `a57dcbee-…`).
- Several gateway `[env.test]` service targets remain commented (missing live workers) — restore when those workers exist.
- D1 test schema: no `d1_migrations` tracking; department entity tables from 0001 not fully applied.

## Gate posture

| Gate | Status |
| --- | --- |
| Gate 1 | **UNPINNED** (explicit; no freeze written) |
| Gate 2 | **VERIFIED** — workers live, bindings correct, assertion isolation in place, C03 +/- pass, release:check test green |

## Evidence / artifacts

- This file
- `docs/evidence/2026-10-05/uat0-gate2-worker-reclaim.md` / `.json`
- Inventory: `scripts/worker-inventory.deployed.txt` (95 entries, no secrets)
- Wrangler test secret_name patches: `services/context-fetch/wrangler.toml`, `services/gateway/wrangler.toml`
- Local logs (Mac, not committed): `/tmp/gate2-reclaim/*`
