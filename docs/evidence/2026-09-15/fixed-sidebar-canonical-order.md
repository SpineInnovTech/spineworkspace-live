# Fixed sidebar canonical section order — 2026-09-15

## Change

The live sidebar (`apps/web/components/shell/ia-sidebar.tsx`, mounted via
`ia-app-shell.tsx`) now renders the locked canonical section hierarchy:

```
Home → My Work → Communications → Personal → Work → Platform → Administration
```

- **Connected Ecosystem** renders as a labeled subsection inside the Platform
  section (was a competing top-level section).
- **Plan & Usage** (commercial items: plan-usage, subscription, upgrade)
  renders as a labeled subsection inside the Administration section (was a
  "Commercial" subgroup under a combined "Platform & Administration" umbrella).
- The single "Platform & Administration" umbrella section is split into two
  top-level sections, Platform and Administration, matching the fixed-sidebar
  doctrine.
- `WORKBENCH_NAVIGATION_GROUPS` in
  `packages/workbench-config/src/generated/navigation.ts` is updated to the
  same structure: no top-level `connected-ecosystem` or `commercial` groups;
  ecosystem items carry `group: "ecosystem"` inside the platform group and
  commercial items carry `group: "commercial"` inside administration.

## Why it matters

- The sidebar is the fixed shell grammar. Rendering Connected Ecosystem and
  Plan & Usage as top-level product areas contradicted the doctrine: Connected
  Ecosystem is a shared platform capability that supplies permitted context
  and actions to Work projections; Plan & Usage is workspace administration.
- Internal navigation resolution ≠ visible sidebar grouping. The
  `profile.navigation` contract (`common` / `work` / `ecosystem` / `platform`)
  is unchanged — the resolver still tags items; only the visible grouping moved.
  No cross-service contract migration was needed.

## Proof

- `pnpm --filter @integratewise/web typecheck` — clean (0 errors)
- `pnpm --filter @integratewise/workbench-config typecheck` — clean
- `vitest run src/navigation.test.ts` (workbench-config) — 10/10 pass
- `vitest run projection-profile-resolver.test.ts` (projection-engine) — 21/21
- `vitest run department-provider.test.tsx domain-view-shell.test.tsx
  projection-route-loader.test.ts` (web) — 30/30
- Generated `WORKBENCH_NAVIGATION_GROUPS` top-level ids verified:
  home, my-work, recent-work, favorites, communications, personal, work,
  platform, administration — no `connected-ecosystem`/`commercial` top-level.

## Boundary — what this does NOT prove

- Does not reconcile the spreadsheet importer with committed generated
  artifacts — `check:generated-spreadsheets` remains a known red gate
  (see `navigation-importer-drift.md` and TRACEABILITY.md tooling gap).
- Does not change Work route resolution or L1 domain projection behavior.
- Does not change `profile.navigation` resolver fields — visual nesting only.
- The generated navigation file was mutated by hand: the importer is stale and
  cannot reproduce it (see drift note). Recovery from an accidental
  `git checkout HEAD` overwrite is recorded in `navigation-importer-drift.md`.
