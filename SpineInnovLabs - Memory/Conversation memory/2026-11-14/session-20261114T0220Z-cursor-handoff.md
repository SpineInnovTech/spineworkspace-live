# Session handoff — 2026-11-14T02:20Z

## What changed

Unsorted columns in the shared console table use the full muted color. Muted text at 60% opacity was 2.57:1 on a white card. Full muted text is 5.97:1 in light and 6.85:1 on the dark card. The active sort mark stays in the foreground.

## Proof

- `pnpm exec vitest run` in `apps/platform` — 121 files, 808/808
- `pnpm exec tsc --noEmit` in `apps/platform` — clean
- Local stylesheet: `/opt/cursor/artifacts/console-sort-marks-1440.png`

## Boundary

Signed-in routes were not opened. Published contract routes and discovery findings use this table. Verdict remains PARTIALLY COMPLETE. No deploy.

## Next

Open the signed-in Control, entity graph, developer, activation, and Integrations screens in light and dark.
