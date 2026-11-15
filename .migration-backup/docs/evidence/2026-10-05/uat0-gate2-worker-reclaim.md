# UAT-0 Gate 2 worker reclaim (2026-10-05 IST)

**Repo tip:** `f3ae8f16cc9ae8a2d2ed1be8cb308fd5e4da2bd0`  
**Machine:** Nirmals-MacBook-Air (`a4d844ca-e500-4a24-a4ff-d4925129fdc4`)  
**Account:** IntegrateWise `a1bbbb12a32cdbb68dd170b09fe8b5f3`  
**Inventory before reclaim:** **97** scripts (Free plan create cap **100**)  
**Auth:** wrangler OAuth (`connect@integratewise.ai`) for writes; Gate 1 remains **UNPINNED**

## Hard keep (never deleted)

| Worker | Why |
| --- | --- |
| `integratewise-spine-test` | Live `gateway-test` `SPINE` binding |
| `integratewise-hermes-test` | Live `gateway-test` `HERMES` binding |
| `integratewise-signals-test` | Live `gateway-test` `SIGNALS` binding |
| All other gateway-test / prod service targets | Live bindings verified |

## Eligibility re-verification (candidates from uat0-gate2-provisioning.md)

Criteria (ALL required for DELETE_SAFE): no repo wrangler service binding; no inbound deployed service binding from scanned referrers; no routes/custom domains; no queue/cron/DO deps; no MCP/registry code refs (non-archive); no meaningful recent traffic (else KEEP).

| Candidate | Repo wrangler bind | Inbound live bind | Routes / domains | Cron / queues | 30d invocations (GraphQL) | Verdict |
| --- | --- | --- | --- | --- | --- | --- |
| `integratewise-think` | none | none | **custom domain `think.integratewise.ai`** | none | **8182** | **KEEP** (domain + traffic) |
| `integratewise-core-ai-chat` | none | none | none | none | 0 | **DELETE_SAFE** |
| `integratewise-anthropic-mcp-prod` | none | none | none | none | 0 | **KEEP** (prod-named MCP surface; prefer not reclaim while spineworkspace-* twin absent from inventory) |
| `integratewise-perplexity-mcp-prod` | none | none | none | none | **1** | **KEEP** (prod-named + residual invoke) |
| `integratewise-marketplace-installation-dev` | none (canonical wrangler uses `spineworkspace-marketplace-installation-dev`) | none | none | none | 0 | **DELETE_SAFE** |
| `integratewise-loader-staging` | none (wrangler test wants `spineworkspace-loader-staging`) | **`connector-test` LOADER** | none | none | 1 | **KEEP** (live connector-test dependency) |
| `integratewise-store-staging` | none (wrangler test wants `spineworkspace-store-staging`) | **`connector-test` STORE** | none | none | 0 | **KEEP** (live connector-test dependency) |
| `integratewise-mcp-pool-dev` | none | none inbound | none | none | 0 | **DELETE_SAFE** (outbound-only bindings) |
| `integratewise-task-management-test` | none | only from `integratewise-mcp-pool-dev` | none | none | 0 | **DELETE_SAFE after** mcp-pool-dev removed |

### Candidate snapshots (pre-delete)

See sidecar `uat0-gate2-worker-reclaim.json` for bindings/deployments captured via CF API.

## Delete plan (one at a time)

1. `integratewise-core-ai-chat`
2. `integratewise-marketplace-installation-dev`
3. `integratewise-mcp-pool-dev`
4. `integratewise-task-management-test` (after #3)

Target: reclaim **4** slots (97 → 93). Stop at 3–5.

## Deletion log

| # | Worker | Result | Post-delete count | Hard-keep OK |
| --- | --- | --- | ---: | --- |
| 1 | `integratewise-core-ai-chat` | deleted (wrangler OAuth) | 96 | yes |
| 2 | `integratewise-marketplace-installation-dev` | deleted | 95 | yes |
| 3 | `integratewise-mcp-pool-dev` | deleted | 94 | yes |
| 4 | `integratewise-task-management-test` | deleted (after #3 unbound it) | 93 | yes |

## Post-reclaim

- Free slots before: **3** nominal (100−97); create previously failed with 10037
- After 4 deletes: **93** scripts → **7** free
- After provisioning `spineworkspace-spine-test` + `context-fetch-test`: **95** scripts → **5** free
- Ephemeral `gate2-c03-assertion-proof` deployed then deleted (not retained)
