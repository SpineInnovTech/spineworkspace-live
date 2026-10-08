# UAT-0 Gate 6 — Work / goal / KPI spine read path (2026-10-05 IST)

**Captured:** 2026-10-05 22:26 IST  
**Repo SHA (main tip / merge #318):** `a93ce068f530f221d8d179389656ad5d7b3b529b`  
**Machine:** Nirmals-MacBook-Air (`a4d844ca-e500-4a24-a4ff-d4925129fdc4`)  
**CF account:** `a1bbbb12a32cdbb68dd170b09fe8b5f3`  
**gateway-test version_id (post-redeploy):** `18a48093-735e-4b22-844f-a2153c235397` (deployed 2026-10-05 22:24:50 IST / 16:54:50Z; source SHA `a93ce068f…`)

**Method:** Read-only.
- Test-lane D1 `a57dcbee-1fe6-4e10-bad7-f2a1283ca2a1` (`integratewise-spine-test` / wrangler alias `spineworkspace-spine-test`) queried with `SELECT` / `PRAGMA` only via Cloudflare API.
- Repo code read on main for gateway, context-fetch, mcp-connector, workflow BFF, and neon-workbench KPI readers.
- Live redeploy of `gateway-test` from trimmed `[env.test]` wrangler (#318) with `--allow-wrangler-warnings` (GOVERN + intentionally commented missing test twins). **No workers invented.**

**Not done:** No D1/Neon/Worker writes. No freeze YAML. **No workspace_id invented.** No JWT_SECRET rotation. No live authenticated Work/goal API probe (needs a real session; Gate 4/5 still block identity→workspace).

## Gate posture

| Gate | Status |
| --- | --- |
| Gate 1 | UNPINNED (no freeze) |
| Gate 2 | VERIFIED (prior) |
| Gate 3 | PARTIAL (dual SPINE / hermes name drift) |
| Gate 4 | **BLOCKED**: workspace_id CONFLICT (PR #314) |
| Gate 5 | **PARTIAL**: founder VERIFIED; B1–B3 generic blockers; account_success/approver MISSING |
| **Gate 6** | **MISSING**: `entity_spine=0`; no goal/KPI rows on the Context Assembly / Business Context read paths; Work facade is demo/proof-only |
| UAT-0 freeze | **NOT CREATED** |

## 1. Live D1: `entity_spine` (Context Assembly target)

| Check | Result |
| --- | --- |
| `SELECT COUNT(*) FROM entity_spine` on `a57dcbee-…` | **0** |
| CZ filter `tenant_id='iw-customer-zero'` | **0** |
| Schema present | yes (`entity_spine_id`, `tenant_id`, `canonical_type`, `canonical_key`, `display_label`, `primary_workspace_id`, `attributes_json`, …) |

`context-fetch-test` row-policy filters `entity_spine` with `json_extract(attributes_json,'$.workspaceId') = <claim.workspaceId>`. With **0 rows** and Gate 4 workspace CONFLICT, Context Assembly cannot surface Work/goal/KPI for any tenant on the test lane.

## 2. Documented Work / goal / KPI **read** paths (from code on main)

### Path A — Context Assembly (Flow D / Work surface)

| Step | Component | Behavior | Test-lane status |
| --- | --- | --- | --- |
| 1 | Gateway `POST /api/v1/context:fetch` | Signs assertion; workspace claim = `profileTeamId \|\| profileOrgId` (CZ → `team-iw-customer-zero` / `org-iw-customer-zero`) | Binding live → `context-fetch-test` |
| 2 | `context-fetch` reads `entity_spine` (+ view registry / snapshots) | Workspace-scoped SELECT | **MISSING data** (`entity_spine=0`) |
| 3 | `resolveReadSnapshotObjectiveChain` (`services/context-fetch/src/context-plan.ts`) | Needs Objective/Goal related entities + KPI measures on attributes; returns null when chain incomplete | **MISSING** (no objective/goal entities in `entity_spine`) |
| 4 | KPI alignment projection | `KPI_DIMENSIONS` from entity attributes when present | **MISSING** (no rows) |

### Path B — MCP / host Business Context tools

| Tool | Implementation | SQL | Test-lane rows |
| --- | --- | --- | --- |
| `get_goals` | `services/mcp-connector/src/continuity-bridge.ts` | `spine_entities WHERE entity_type='goal'` | **0** |
| `get_kpis` | same | `spine_entities WHERE entity_type='kpi'` | **0** |
| `get_work` | same | `spine_entities WHERE entity_type='work'` | **2** CZ proof rows only (`ent_work_cz_storage_proof`, `ent_work_cz_hostkey_proof`) — not durable UAT Work |

Gateway routes `/api/v1/spine-network/*` → `MCP_CONNECTOR` (`mcp-connector-test`). Tools are reachable in principle; **goal/KPI payloads are empty**.

### Path C — Workflow BFF Strategic Hub (`GET /api/v1/workspace/goals`)

| Step | Component | Behavior | Test-lane status |
| --- | --- | --- | --- |
| 1 | Gateway ROUTES map `/api/v1/workspace` → `BFF` | Intended proxy to workflow Worker | **`BFF` binding commented** in `[env.test]` (#318) — target `workflow-test` **not live**; do not invent |
| 2 | `services/workflow/src/index.ts` `getGoalsAndMetrics` | Reads D1 `entities` (`type='goal'`) + `decide_data` (`type='goal'|'kpi'`) | Worker not bound on test gateway |
| 3 | Test D1 `decide_data` | Table exists; types present: `commitment`×2 only | **goal/kpi count = 0**; **no `entities` table** |

Even if BFF were restored, goal/KPI tables on this D1 are empty.

### Path D — Neon canonical KPI reader (spine workbench)

| Step | Component | Behavior | Test-lane status |
| --- | --- | --- | --- |
| 1 | Gateway `/api/v1/spine/*` → `SPINE` | Bound to `integratewise-spine-test` | Worker live |
| 2 | `services/spine/src/neon-workbench.ts` `GET /api/v1/spine/kpis` | Reads Neon `spine.kpi_records` (+ signal links) via Hyperdrive | Requires Neon test pool; **not probed with a session tonight**. Independent of D1 `entity_spine`. Gate 6 still **MISSING** for the Context Assembly / Work-goal spine path that UAT freezes on |

### Path E — Connected-ecosystem Work facade (read-only join)

`GET /api/v1/workbench/connected-ecosystem` (`services/gateway/src/connected-ecosystem.ts`) joins `tenant_integrations` + `active_work_context` + `spine_entities` / links. Live unauthenticated call returns 401. `active_work_context` has **1** CZ demo seed (`wrk-renewal-review-001` / `acct_demo_001`, cert-operator, expires 2026-12-31) whose entity is **not** in `entity_spine`. **Does not create Work; does not read goals/KPIs.**

## 3. Supporting inventory (test D1 `a57dcbee-…`)

| Table / slice | Count | Note |
| --- | --- | --- |
| `entity_spine` | **0** | Context Assembly target |
| `spine_entities` (all) | 874 | Mostly `ecosystem.*` |
| `spine_entities` CZ | 872 | Ecosystem projection, not `entity_spine` |
| `spine_entities` `entity_type='goal'|'kpi'|'objective'` | **0** | |
| `spine_entities` `entity_type='work'` | 2 | Proof seeds only |
| `decide_data` goal/kpi | **0** | |
| `active_work_context` | 1 | Demo seed for expired cert operator |
| `workspaces` (CZ) | 0 | Gate 4 CONFLICT unchanged |

## 4. Freeze field classification

| Field | Status | Value / note |
| --- | --- | --- |
| `spine.entity_spine_row_count` (test) | **VERIFIED empty** | 0 |
| `work.read_path` (Context Assembly) | **MISSING** | empty `entity_spine` |
| `goal.read_path` (context-fetch objective chain) | **MISSING** | no Objective/Goal entities |
| `goal.read_path` (mcp `get_goals`) | **MISSING** | 0 `spine_entities` goal rows |
| `kpi.read_path` (mcp `get_kpis` / decide_data / BFF) | **MISSING** | 0 rows; BFF unbound |
| `kpi.read_path` (Neon `spine.kpi_records`) | **UNPROBED** (separate plane) | not used to invent Gate 6 PASS |
| `workspace_id` for Work/goal scope | **BLOCKED** (Gate 4) | no invented id |
| UAT-0 freeze | **NOT CREATED** | |

## 5. Deploy note (this session)

- Merged PR #318 → `a93ce068f530f221d8d179389656ad5d7b3b529b` (normal `gh pr merge --merge`). CI at merge time was **UNSTABLE / pre-existing** (Netlify header/pages/redirect fails; Vercel account blocked / Hobby / author access; CircleCI gate still pending) — same class as #316.
- `pnpm deploy:gateway:test -- --allow-wrangler-warnings` (OAuth; API tokens lack Workers write). Warnings: top-level bindings absent on `env.test` including **GOVERN**, BFF, ADMIN, BILLING, TENANTS, FOLDER_WATCHER, MCP_POOL, MARKETPLACE_INSTALLATION — intentional omissions (#318). **No GOVERN/workflow workers invented.**
- New `gateway-test` version_id: **`18a48093-735e-4b22-844f-a2153c235397`**.
- Ops reminder only (not done): rotate `iw-agent-runtime-test` `JWT_SECRET` in Cloudflare dashboard/Secrets — **not rotated in this session**.

## 6. Recommended next

1. **Gate 4 decision** — pick a single authoritative `workspace_id` for Customer Zero (and generic tenants); seed `workspaces` + align gateway claim vs D1 rows. Blocks Gate 6 Context Assembly even after data exists.
2. **Host chain** — host connected → discover → schema → triage → Work still MISSING end-to-end (PR #317). Ecosystem data sits in `spine_entities` while context-fetch reads `entity_spine`.
3. **Principals** — Gate 5: name `account_success` + approver in Descope; finish B1–B3 if not already covered by #316 runtime; live `/workbench/actor` probe after workspace decision.
4. Optionally restore `workflow-test` (BFF) or fold goals into gateway/SPINE — **do not invent** the worker without a provision plan.
5. Populate or project goals/KPIs into `entity_spine` (or teach context-fetch a second honest source) before claiming Gate 6.

