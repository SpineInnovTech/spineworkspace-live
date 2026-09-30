# Navigation importer drift — known tooling integrity gap — 2026-09-15

## Change

`tools/scripts/spreadsheet-importer/src/artifacts/navigation.ts` —
`workbenchGroupsSection` was updated to emit the locked canonical grouping:

- `platform` group = platform capability items + Connected Ecosystem items
  (uniform `CommonNavigationItem` shape so the mixed list resolves to
  `NavigationGroup<CommonNavigationItem>`).
- `administration` group = administration items + commercial items
  (Plan & Usage, Subscription, Upgrade).
- Top-level `connected-ecosystem` and `commercial` groups removed.

## Why it matters

Records the intended navigation grammar in the declared source so a future
reconciliation produces the correct structure. This commit is **intent only** —
the importer cannot currently reproduce the committed generated artifacts.

## The drift — what happened

- `pnpm run check:generated-spreadsheets` fails on all four generated
  artifacts. The importer source produces materially different output
  (e.g. a 7-item `COMMON_NAVIGATION` vs the committed 20-item list, stale
  roles/schema/coverage sections) than the committed generated files.
- The committed generated files are the **active operational input** —
  consumed by `profile.navigation` resolvers and covered by tests — but they
  are not the canonical source. The canonical source remains the
  spreadsheet/importer system, which is currently unable to reproduce the
  active artifact safely.
- During this work, a `pnpm run generate:spreadsheets` + `git checkout HEAD`
  cycle briefly destroyed the uncommitted generated `navigation.ts` that
  uncommitted `types.ts`/`navigation.test.ts` depended on. The exact prior
  working-tree content was recovered from unreachable git blob `6756508c`
  and the canonical delta re-applied on top; tests returned to 10/10.

## Proof

- `pnpm --filter @spineworkspace/spreadsheet-importer typecheck` — clean
- Importer `vitest run` — 5/5 pass
- `check:generated-spreadsheets` — **fails (pre-existing on all 4 artifacts;
  unchanged in kind by this commit)**

## Boundary — what this does NOT prove

- Does NOT make the importer reproducible. Full regeneration still cannot
  produce the committed artifacts; running it on the working branch would
  clobber them. Reconciliation (source data + importer logic + generated
  output + tests in one atomic change) belongs on a dedicated branch.
- Does NOT change runtime behavior — the sidebar reads `profile.navigation`
  resolvers, and `WORKBENCH_NAVIGATION_GROUPS` has no live consumers.
- Temporary guard rules live in `AGENTS.md` ("generated artifacts vs
  spreadsheet importer drift"); the gap row lives in `docs/TRACEABILITY.md`.
