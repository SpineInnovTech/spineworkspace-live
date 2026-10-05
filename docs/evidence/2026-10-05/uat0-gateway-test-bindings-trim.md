# UAT-0: gateway-test `[env.test]` service-binding trim (2026-10-05 IST)

**After:** PR #316 merge `dad1fc3668d87a4eeb4f5259c9bf6d04dc049cac`  
**Machine:** Nirmals-MacBook-Air (`a4d844ca-e500-4a24-a4ff-d4925129fdc4`)  
**Goal:** `pnpm deploy:gateway:test` / `release:check` can succeed without temp wrangler edits.

## Live probes (wrangler OAuth deployments list)

| Target in prior main wrangler | Live? | Action |
| --- | --- | --- |
| `connector-sync-test` | **YES** (version `0ca72b81-…`, created 2026-10-05T16:42:16Z) | **KEEP** |
| `workflow-test` | NO | comment `BFF` |
| `spineworkspace-admin-staging` / `integratewise-admin-staging` | NO (prod `spineworkspace-admin` / `integratewise-admin` exist) | comment `ADMIN` — do not bind prod |
| `*-billing-staging` | NO | comment `BILLING` |
| `*-tenants-staging` / `spineworkspace-tenants-test` | NO | comment `TENANTS` |
| `folder-watcher-test` | NO (`folder-watcher-prod` only) | comment `FOLDER_WATCHER` |
| `spineworkspace-mcp-pool-test` / `integratewise-mcp-pool-test` | NO (prod only) | comment `MCP_POOL` |
| `*-marketplace-installation-test` | NO (prod only) | comment `MARKETPLACE_INSTALLATION` |
| `spineworkspace-integration-management-mcp-test` | NO | **retarget** → `integratewise-integration-management-mcp-test` (**YES**) |

Kept active (already live): `pipeline-test`, `iw-agent-runtime-test`, `intelligence-test`, `connector-test`, `mcp-connector-test`, `knowledge-test`, `integratewise-spine-test`, `webhook-ingress-test`, `hub-controller-api-test`, `integratewise-hermes-test`, `continuity-test`, `integratewise-signals-test`, `twin-orchestrator-test`, `context-fetch-test`, self `gateway-test` projection entrypoints.

## Inventory

`scripts/worker-inventory.deployed.txt` — added `connector-sync-test` (was missing from Gate 2 snapshot because it was provisioned after Gate 2 reclaim).

## Ops reminder (NOT done in chat)

**Operator must rotate `iw-agent-runtime-test` `JWT_SECRET` in Cloudflare dashboard / Secrets Store** (Worker secret via dashboard or `wrangler secret put JWT_SECRET --name iw-agent-runtime-test` / `--env test`). Do not paste the value into chat, tickets, or evidence. Required because JWT_SECRET has no fallback auth path in `services/iw-agent-runtime`.

## Gate 6 (optional / started only)

| Check | Status |
| --- | --- |
| `entity_spine` row count on test D1 `a57dcbee-…` | deferred to probe below / still expected **0** from Gate 2 notes (dept schema debt) |
| Work / goal **read** path | **MISSING** on test lane (Gate 5 / host-discovery evidence: discover/schema/triage/Work read not wired for generic tenant; do not invent `workspace_id`) |

No freeze YAML. No invented workspace/user IDs.

## Gate 6 probe (this session)

| Check | Result (2026-10-05 ~22:20 IST) |
| --- | --- |
| `entity_spine` COUNT(*) on remote D1 `integratewise-spine-test` / `a57dcbee-1fe6-4e10-bad7-f2a1283ca2a1` | **0** |
| Work/goal read path | **MISSING** — no inventing `workspace_id`; see Gate 5 access-path evidence |

