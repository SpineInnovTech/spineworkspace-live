# Session handoff — 2026-11-13T22:57Z

## Goal

Match the platform console center to the published design language at https://hello-cot-70061976.figma.site/ on `cursor/pixel-perfect-platform-df70`.

## Done

Live directory rows use the 14px console line. Tenant, release, and declared-host names use the panel title. Identifiers use the 14px mono line.

## Proof

- `pnpm exec vitest run` in `apps/platform` — 116 files, 798/798.
- `pnpm exec tsc --noEmit` in `apps/platform` — clean.
- Local stylesheet render: `/opt/cursor/artifacts/console-directory-rows-1440.png`. That is not an authenticated open.

## Boundary

Shared table headers stay 12px. JSON documents, schema value chips, step marks, and the draft editor stay dense. Signed-in routes were not opened. Verdict remains PARTIALLY COMPLETE. No deploy.

## Next

Open the signed-in Control, entity graph, developer, activation, and Integrations screens in light and dark. Read the CircleCI gate when a token is available.
