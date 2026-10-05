# UAT-0 Gate 4 — Customer Zero workspace identity (2026-10-05 IST)

**Captured:** 2026-10-05 21:53 IST
**Repo SHA (main tip):** `f3ae8f16cc9ae8a2d2ed1be8cb308fd5e4da2bd0`
**Machine:** Nirmals-MacBook-Air (`a4d844ca-e500-4a24-a4ff-d4925129fdc4`)
**CF account:** `a1bbbb12a32cdbb68dd170b09fe8b5f3`
**Method:** Cloudflare API via MCP `execute`. Read-only `SELECT` on D1 (`/d1/database/{id}/query`), plus a literal scan of deployed Worker bundles (`/workers/scripts/{name}/content/v2`). The scan returns only counts and short, redacted code snippets. Repo code read on main. **No secrets are in this evidence. No writes were made to D1 or Workers.**

## Gate posture

| Gate | Status |
| --- | --- |
| Gate 1 | **UNPINNED** (no freeze YAML written) |
| Gate 2 | **VERIFIED** (prior evidence) |
| Gate 3 | **PARTIAL**: dual SPINE (`spineworkspace-spine-test` / `integratewise-spine-test`) and hermes name drift, unchanged |
| **Gate 4** | **BLOCKED**: tenant identity is VERIFIED, but `workspace_id` is a **CONFLICT** with no single authoritative value |
| UAT-0 freeze | **NOT CREATED** |

## Evidence priority applied

1. Live DB: test-lane D1 `a57dcbee-1fe6-4e10-bad7-f2a1283ca2a1` (CF name `integratewise-spine-test`, wrangler alias `spineworkspace-spine-test`). The prod cache D1 `ed1f534a-…` (`integratewise-spine-cache`) and canonical test D1 `7ed968b2-…` (`integratewise-canonical-spine-test`) were read for cross-reference only.
2. Deployed code: `gateway-test` version `abecdb56-737d-44c6-8a48-2025e4cce216` (deployed 2026-10-05 21:30:39 IST) and `context-fetch-test` version `8b3cf339-c2ab-4176-90b1-0514d04a5d44` (deployed 2026-10-05 21:29:28 IST).
3. Repo: migrations, `packages/types`, gateway source.

A live authenticated API probe (`GET /api/v1/workbench/actor` on `auth.test.integratewise.ai`) was **not** run. It needs a real Customer Zero session token (Descope or CF Access). That gap is listed below as a follow-up.

## Live D1: test lane (`a57dcbee-…`)

| Query | Result |
| --- | --- |
| `tenants WHERE id/slug/tenant_id LIKE '%customer-zero%'` | 1 row: `id=iw-customer-zero`, `tenant_id=iw-customer-zero`, `name="Customer Zero"`, `slug=customer-zero`, `plan=enterprise`, `status=active`, created 2026-08-17 16:14:48 UTC |
| `tenants` total | 4 (`iw-customer-zero`, `integratewise`, `integratewise-founder`, `test-tenant`) |
| `workspaces WHERE tenant_id/id LIKE '%customer-zero%'` | **0 rows** |
| `workspaces WHERE id IN ('ws-iw-customer-zero','iw-customer-zero')` | **0** |
| `workspaces` (all) | 3 rows, all `Default` UUID workspaces for the other 3 tenants. **Customer Zero has no workspace row.** |
| `tenant_connections` GROUP BY tenant/workspace | `iw-customer-zero` / **`workspace_id=iw-customer-zero`**: 224 rows, healthy/active |
| `tenant_integrations` | `iw-customer-zero` / `workspace_id=NULL`: 52 rows, active |
| `entity360_cache` | `workspace_id=iw-customer-zero`: 1 row |
| `operational_entity_cache`, `operational_projection_cache` | 0 rows |
| `entity_spine` (context-fetch row-policy target) | **0 rows** (no `attributes_json.workspaceId` to compare) |
| `tenant_view_registry` (CZ) | `accounts`, `tickets` are active. rowPolicy = `workspace_and_principal`, `workspaceField=workspaceId` (updated 2026-10-05 20:57 IST) |
| `tenant_users` (CZ) | 3 active (1 owner, 2 admin). Principals are deferred to Gate 5 |
| `tenant_spine_config` (CZ) | **0 rows** in test lane (only tenant `45076c1f-…` has one) |

## Cross-reference D1

| DB | Finding |
| --- | --- |
| Prod cache `ed1f534a-…` | `tenants`: `iw-customer-zero`, `name="IntegrateWise"`, `slug=integratewise`, active. `workspaces`: **two** CZ rows, `ws-default` (2026-06-04) and `ws-iw-customer-zero` (2026-06-09). `tenant_connections`: `workspace_id=iw-customer-zero` (5 healthy) |
| Canonical test `7ed968b2-…` | 3 tables (`spine_entities`, `spine_timeline`, `spine_relationships`). No workspace column. `spine_entities` has 13 rows for `iw-customer-zero` |

## Deployed runtime resolution (gateway-test bundle)

The deployed `gateway-test` bundle contains `resolveCustomerZeroProfile()`, which returns:

```text
tenant_id: CUSTOMER_ZERO_TENANT_ID   // "iw-customer-zero"
org_id:    "org-iw-customer-zero"
team_id:   "team-iw-customer-zero"
```

For a Descope host principal (no email), the bundle sets `org_id="org-iw-customer-zero"` and `team_id=undefined`.

Deployed workspace derivation for each route:

| Route | Expression | CZ human principal → | CZ host principal → |
| --- | --- | --- | --- |
| `/api/v1/context:fetch` (assertion claim `workspaceId`) | `profileTeamId \|\| profileOrgId` | **`team-iw-customer-zero`** | `org-iw-customer-zero` |
| `/api/v1/workbench/actor` | `profileTeamId \|\| profileOrgId \|\| tenantId` | **`team-iw-customer-zero`** | `org-iw-customer-zero` |
| workbench capabilities / template-instances / projections | same pattern | **`team-iw-customer-zero`** | `org-iw-customer-zero` |
| governed dispatch `deriveWorkspaceId()` fallback (empty workspaceId only) | `wsp_<tenant>` | n/a (workspaceId set) | n/a |
| platform discovery `workspaceIdFromTenant()` | `wsp_<tenant>` | `wsp_iw-customer-zero` | `wsp_iw-customer-zero` |

Literal counts in deployed bundles:

| Worker | `ws-iw-customer-zero` | `team-iw-customer-zero` | `org-iw-customer-zero` | `iw-customer-zero` |
| --- | --- | --- | --- | --- |
| `gateway-test` | **0** | 1 | 2 | 10 |
| `context-fetch-test` | 0 | 0 | 0 | 0 (workspace comes only from the signed gateway claim) |
| `spineworkspace-spine-test` / `integratewise-spine-test` | 0 | 0 | 0 | 0 |
| `iw-agent-runtime-test` / `webhook-ingress-test` / `mcp-connector-test` | 0 | 0 | 0 | 6 / 1 / 1 |
| `govern-test`, `twin-orchestrator-test` | 0 | 0 | 0 | 0 |

**One Access** (`services/one-access`, wrangler names `one-access` / `one-access-test`) is **not deployed**: CF returned error 10007 for both. One Access resolution currently runs inside `gateway-test`. In the repo, `one-access` `/resolve` accepts a caller-supplied `workspaceId` and does not look it up. It is not an authority for the workspace id.

**context-fetch enforcement:** `context-fetch-test` filters `entity_spine` rows with `json_extract(attributes_json,'$.workspaceId') = <claim.workspaceId>`. The deployed gateway sends `team-iw-customer-zero`. No test-lane row stores that value anywhere, and `entity_spine` is empty. So the workspace scoping that will actually apply to the freeze is untested.

## Candidate workspace ids: where each appears

| Candidate | Test D1 `workspaces` | Test D1 data rows | Prod cache `workspaces` | Deployed gateway-test emits | Repo |
| --- | --- | --- | --- | --- | --- |
| `ws-iw-customer-zero` | **absent** | absent | present | **never** | `services/tenants/migrations/0004_customer_zero.sql`, 2026-10-03 readiness doc (prod) |
| `iw-customer-zero` | absent | `tenant_connections` (224), `entity360_cache` (1) | absent | only as fallback when team/org are empty | `scripts/p0-6-d1-freeze-candidates.mjs` reads `tenant_connections.workspace_id` |
| `team-iw-customer-zero` | absent | absent | absent | **yes** (CZ human principals) | `services/gateway/src/customer-zero.ts` |
| `org-iw-customer-zero` | absent | absent | absent | yes (CZ host principals) | `services/gateway/src/index.ts` |
| `ws-default` | absent | absent | present | never | — |
| `wsp_iw-customer-zero` | absent | absent | absent | platform discovery only | `platform-discovery.ts` |

## Freeze field classification

| Field | Status | Value / note | Evidence |
| --- | --- | --- | --- |
| `tenant_id` | **VERIFIED** | `iw-customer-zero` | Test D1 `tenants.id = tenants.tenant_id`. Matches prod cache, `CUSTOMER_ZERO_TENANT_ID`, and the deployed gateway constant |
| `tenant status / activation` | **VERIFIED** | `active`, plan `enterprise` | Test D1 `tenants` |
| `tenant display name` (test lane) | **VERIFIED** (cross-lane drift) | `Customer Zero` | Test D1. Prod cache says `IntegrateWise`, repo migration says `SpineWorkspace (Customer Zero)` |
| `tenant slug` (test lane) | **VERIFIED** (cross-lane drift) | `customer-zero` | Test D1. Prod cache says `integratewise`, repo migration says `iw-customer-zero` |
| `workspace_id` (canonical) | **CONFLICT** | no authoritative value | Test D1 has no CZ workspace row. Data rows use `iw-customer-zero`. The deployed gateway emits `team-iw-customer-zero`. Only prod cache and repo carry `ws-iw-customer-zero` |
| `workspace display name` | **MISSING** | — | No test-lane `workspaces` row (prod cache `ws-iw-customer-zero` is named "Customer Zero") |
| `workspace status / type` | **MISSING** | — | No test-lane `workspaces` row |
| `tenant_spine_config` (CZ) | **MISSING** | — | 0 rows in test D1 |
| Live authenticated actor probe | **BLOCKED** | — | Needs a real CZ session token. Not run |

## Resolution

- **Do not freeze `ws-iw-customer-zero`.** It does not exist in the test-lane authority D1, and no deployed test-lane worker emits it. It exists only in the prod cache D1 and in repo docs and migrations.
- **Do not freeze `iw-customer-zero` as the workspace id** without a decision. Connection rows use it, but the deployed gateway never sends it for a CZ human session.
- **Do not freeze `team-iw-customer-zero`** without a decision. It is what the deployed runtime emits, but it is a hard-coded literal with no backing row in any D1.
- **Gate 4 = BLOCKED** on the canonical workspace id. No source wins: the live DB and the deployed config disagree.

### Decision options (not implemented; for the owner to choose)

1. **Tenant-scoped workspace = `iw-customer-zero`.** Change the gateway CZ profile so `team_id`/`org_id` resolve to `iw-customer-zero` (or stop sending team/org for CZ). Insert a test-lane `workspaces` row with `id=iw-customer-zero`. This matches the existing 224 `tenant_connections` rows.
2. **`team-iw-customer-zero` canonical.** Insert a `workspaces` row and re-key `tenant_connections.workspace_id`, `entity360_cache`, and future `entity_spine.attributes_json.workspaceId`.
3. **`ws-iw-customer-zero` canonical**, matching the repo migration and prod cache. Insert a test-lane `workspaces` row, change the gateway CZ profile `team_id`, and re-key connection rows.

All three need a test-lane `workspaces` row. All three also need `entity_spine` hydration whose `attributes_json.workspaceId` equals the chosen id, otherwise context-fetch returns nothing.

## Gate 3 name drift (unchanged, documented)

- D1 `a57dcbee-…`: CF name `integratewise-spine-test`, wrangler alias `spineworkspace-spine-test`, same UUID.
- `gateway-test` SPINE points to `integratewise-spine-test` (legacy); `context-fetch-test` SPINE points to `spineworkspace-spine-test`. Neither Spine worker bundle contains any CZ workspace literal, so neither is a workspace authority.
- `spineworkspace-hermes-test` is still MISSING; live traffic uses `integratewise-hermes-test`.

## Recommended next

1. Owner decision on the canonical workspace id (options above). Then seed the test-lane `workspaces` row and align the gateway CZ profile under a reviewed PR.
2. Re-run Gate 4 with an authenticated `GET /api/v1/workbench/actor` probe so the emitted `workspace_id` is proven live.
3. **Gate 5, principals:** pin the 3 active CZ `tenant_users` (1 owner, 2 admin) against Descope identities and the gateway `ensureCustomerZeroMembership` keying.
