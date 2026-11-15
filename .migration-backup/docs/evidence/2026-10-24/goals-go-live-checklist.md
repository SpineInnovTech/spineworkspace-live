# Goals v2 — go-live checklist

**Date:** 2026-10-24
**Trace:** SPINE-KPI, SPINE-UI, SPINE-DOC

## Pre-deploy (platform)

1. Apply `sql-migrations/107_goals_based_organization.sql` on the target Neon branch (Customer Zero dev → staging → prod promotion train).
2. Confirm Gateway routes `/api/v1/spine/organization/profile`, `/api/v1/spine/goals`, `/api/v1/spine/goals/context` to Spine worker with `DATABASE_URL` bound.
3. Confirm Pipeline `DATABASE_URL` + `SIGNAL_QUEUE` binding; Signals consumer deployed with `PIPELINE` service binding.

## Work route matrix (no double ribbon)

| Route | Host | Ribbon placement |
|-------|------|------------------|
| `/workspace/work/{projection}/{view}` | `ProjectionRouteRuntime` → `WorkRegionSlots` + rail | One ribbon + KPI strip above slots when `activeContext` is available |
| `/workspace/work` (bare) | `UnifiedWorkbench` → S1/S2 only | One ribbon on active surface (Workbench or Canvas) |
| `/workspace/workbench` | `UnifiedWorkbench` | Same as bare `/workspace/work` |
| `DomainViewShell` | Tests / legacy shell composition | Ribbon when `activeContext` set — **not** mounted on the same page as Unified Workbench |

**Rule:** Never stack `ProjectionRouteRuntime` and `UnifiedWorkbench` on one page. S1 accepts optional `goalsContext` / `goalsAccountId` when a future host nests Unified Workbench under a projection bundle.

## Product E2E path (founder journey slice)

| Step | Surface | Expected |
|------|---------|----------|
| 1 | Platform → Activation / Connected Ecosystem | Owner saves **Operating profile** (product or services) |
| 2 | Same panel | **Operating Profile** stage → complete; default objective + goal + metric target seeded; **Goals v1 scope** note (API CRUD) when profile complete |
| 3 | My Work → any of **13 domain** Work routes | **GOAL · EVIDENCE · CONTROL** ribbon on projection host (`ProjectionRouteRuntime`) |
| 4 | Workbench / Canvas modes (Unified Workbench) | Same ribbon on S1/S2 |
| 5 | Context fetch | `goalsContext` on active bundle; rail shows primary goal title |
| 6 | KPI write → pipeline | `evaluateGoalsForCanonicalKpi` persists observation + evaluation |
| 7 | Work verify / reconciliation | `goal_remeasurement_requested` → Pipeline `/v1/spine/goals/remeasure` → outbox drain + re-eval |
| 8 | Twin | Pinned `goalsContext` in assembled context |

## Automated proof (local)

```text
pnpm --filter @spineworkspace/spine-schema build
pnpm --filter @spineworkspace/spine-schema test -- goal-progress
pnpm --filter @spineworkspace/pipeline exec vitest run src/goals
pnpm --filter ./apps/web exec vitest run \
  components/projections/domain-view-shell.test.tsx \
  components/projections/work-context-rail.test.tsx \
  components/projections/projection-route-runtime.test.tsx \
  components/workbench/surfaces/role-workbench-surface.test.tsx \
  components/workbench/workbench-scoped-context-ribbon.test.tsx
pnpm --filter @spineworkspace/web typecheck
```

## Visual QA (component session)

| Target | Status |
|--------|--------|
| Account Success Work route (`ProjectionRouteRuntime` ribbon) | **Proven locally** — vitest + typecheck |
| Unified Workbench S1/S2 ribbon + optional `goalsContext` props | **Proven locally** — vitest |
| Platform Activation + `GoalsV1ScopeNote` | **Implemented** — browser pass pending |
| IronBee release-gate (`tests/visual/release-gate.mjs`) | **Pending** — IronBee MCP not available in this agent session; run locally before `staging→main` |

## Deploy chain (code vs environment)

| Item | Code | Deployed |
|------|------|----------|
| Migration `107_goals_based_organization.sql` | Present in repo | Operator: apply on target Neon branch |
| Spine `goals-neon-routes` + profile bootstrap | Implemented | Operator: Gateway `/api/v1/spine/*` → SPINE binding |
| Pipeline remeasure + Signals `goal_remeasurement_requested` | Implemented | Operator: deploy pipeline + signals with bindings |
| Web BFF `/api/spine/goals-context`, `/api/spine/organization/profile` | Implemented | Ships with `apps/web` deploy |

## Demo spine seed → Workbench projection (no UI mockups)

Use labeled **DEMO UAT** fabric + verify Work reads it — see [workbench-spine-demo-seed.md](./workbench-spine-demo-seed.md).

```text
node .cursor/mock-gateway.mjs
pnpm run workbench:seed-spine-demo-verify   # local compose + goals + pipeline entities
pnpm exec tsx scripts/uat/seed-demo-tenant.ts --oauth
UAT_NEON_TEST_URL=… pnpm exec tsx scripts/uat/seed-demo-tenant-neon.ts --apply
```

**Proven locally (2026-10-24):** `workbench:seed-spine-demo-verify` — 4/4 checks pass against mock gateway.

## Prod external login → Workbench (companion)

See [prod-external-workbench-go-live.md](./prod-external-workbench-go-live.md) for Gate A/B scope, prod login probes, and `prod-gate-a-projection-smoke.ts`.

## Still requires live certification

- §14.1 AS/TAS shared Work loop with real Hermes readback (G-05)
- Second-tenant denial on deployed environment
- Migration 107 on production Neon

**Boundary:** Code status ≠ deployed status. Do not mark Release-ready until promotion train + live probes complete.
