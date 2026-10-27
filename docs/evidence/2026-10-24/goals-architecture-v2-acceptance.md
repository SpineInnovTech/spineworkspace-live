# Goals-Based Architecture v2 — acceptance evidence (initial integration)

**Date:** 2026-10-24
**ADR:** ADR-2026-10-24-01
**Spec:** `docs/canonical/39-GOALS-BASED-ORGANIZATION-ARCHITECTURE.md`
**Trace:** SPINE-KPI, SPINE-DOC, SPINE-UI

## What was integrated (code)

| Area | Artifact | Status |
|---|---|---|
| Canon + contract map | `39-*`, `GOALS-CONTRACT-OWNER-MAP.md`, G-25 | Integrated |
| Schema types | `packages/spine-schema/src/goals-based-architecture.ts`, `goal-progress.ts` | Integrated |
| Neon DDL | `sql-migrations/107_goals_based_organization.sql` | Integrated |
| Spine API | `/api/v1/spine/organization/profile`, `/api/v1/spine/goals`, `/api/v1/spine/goals/context` | Integrated |
| Pipeline derivation | `services/pipeline/src/goals/*` (derivation, Neon persistence, KPI hook, remeasurement handler) | Integrated |
| Canvas contract | `packages/context-contracts/src/goals-canvas.ts` | Integrated |
| Workbench UI | `WorkbenchScopedContextRibbon` on DomainViewShell + S1/S2 surfaces; `WorkContextRail` reads `goalsContext`; Account 360 detail panel | Integrated |

## Automated proof (local)

```text
pnpm --filter @spineworkspace/spine-schema test -- goal-progress
pnpm --filter @spineworkspace/pipeline exec vitest run src/goals/goal-evaluation-derivation.test.ts
```

## §16.2 matrix — disposition

| Gate | Disposition |
|---|---|
| Organization-first entry | **Proven locally** — owner-only profile POST; member inherit via read-only GET (integration tests) |
| Different operational flows | **Integrated** — `primary_category` product \| services on profile contract |
| Metric correctness | **Proven locally** — `goal-progress.test.ts` (TTV 50% case) |
| Role and tenant isolation | **Proven locally** — `tests/goals-architecture-v2.acceptance.test.ts` denial cases |
| Grounded Twin | **Proven locally** — `goalsContext` on bundle; context-fetch loads via Spine binding; Twin coerce passes through |
| Verified execution + goal closure | **Pending** — requires Live Hermes readback receipt (existing G-05 path) |
| Product §14.1 / Services §14.2 E2E | **Pending** — fixture scenario documented; not Live-certified |

## Boundary

No production deployment performed. No customer data used. Synthetic tenant IDs in tests only.

## Open items

- Live certification of AS/TAS shared Work + second-tenant denial on deployed Customer Zero (§14.1 / §14.2).
- Production Neon migration 107 + deploy verification (see `goals-go-live-checklist.md`).

## Go-live wiring (2026-10-24 follow-up)

| Path | Behavior |
|------|----------|
| Signals queue | `goal_remeasurement_requested` → Pipeline `POST /v1/spine/goals/remeasure` |
| Pipeline scheduled | `drainGoalRemeasurementOutbox` after work-retry drain |
| Platform UI | `OperatingProfileSetup` in Activation hub → `POST /api/spine/organization/profile` |
| Profile bootstrap | Default objective goal + metric target on first profile save |
| Product shell | Ribbon + context on DomainViewShell (13 domains), S1/S2, account-scoped `accountId` |
