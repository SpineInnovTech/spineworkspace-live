# Session handoff — 2026-11-13T22:50Z

## Goal

Match the platform console center to the published design language at https://hello-cot-70061976.figma.site/ on `cursor/pixel-perfect-platform-df70`.

## Done

Incident titles, recorded operator actions, workspace entity names, webhook receivers, acknowledged deliveries, activation steps, and HubSpot company grants use the panel title.

## Proof

- `pnpm exec vitest run` in `apps/platform` — 116 files, 796/796.
- `pnpm exec tsc --noEmit` in `apps/platform` — clean.
- Local stylesheet render: `/opt/cursor/artifacts/console-live-names-1440.png`. That is not an authenticated open.

## Boundary

Directory rows and table cells stay as they were. Signed-in routes were not opened. Verdict remains PARTIALLY COMPLETE. No deploy.

## Next

Open the signed-in Control, entity graph, developer, activation, and Integrations screens in light and dark. Read the CircleCI gate when a token is available.
