# Cursor handoff — Domain Shell IA sufficiency (13 domains)

**When:** 2026-10-26T11:23Z
**Agent:** Cursor
**Repo:** spineworkspace-live

## Goal
Make the 13 canonical domain Work menus Account-Success-sufficient (My Work / My Team / My Organization), with blank Dashboard + Canvas as user-maintained surfaces.

## Decisions
- Shared shell (Home, Recents, Communications, Personal, Twin, Platform, Admin, Profile, Settings) stays fixed for all domains.
- Only My Work / My Team / My Organization change by domain.
- Dashboard + Canvas are `status: "blank"` on every domain.
- Workbook **existing** + promoted **proposed** views fill depth; status is `existing` | `planned` (IA target, not runtime grant).
- Source of truth: `packages/workbench-config/src/domain-shell-ia.ts` (not hand-edited workbook catalog).

## Files
- Added `packages/workbench-config/src/domain-shell-ia.ts`
- Added `packages/workbench-config/src/domain-shell-ia.test.ts`
- Exported from `packages/workbench-config/src/index.ts`

## Proof
- `pnpm --filter @spineworkspace/workbench-config exec vitest run src/domain-shell-ia.test.ts` — 5/5 pass
- All 13 domains ≥ sufficiency floor (22); AS = 40 views across Work/Team/Org

## Boundary
- Does **not** wire L1 components, Gateway view policy, or projection manifests.
- Does **not** claim runtime availability for `planned` views.
- Twin remains shared nav; domain scoping is content/context, not separate Twin IA trees.

## Next
1. Wire sidebar Work group composition to `domainShellWorkMenu(projectionId)`.
2. Map `planned` → workbook sourceIds for implementation backlog.
3. Optionally refresh marketing `workbench-source-views.ts` from this IA.

## Trace
`SPINE-UI` · `SPINE-PROJ` · `SPINE-DOC`
