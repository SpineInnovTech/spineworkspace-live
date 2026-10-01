# Platform and Administration section ledger

Date: 2026-10-01
Trace: SPINE-UI
Status: Proven locally

## What changed

Sidebar Platform links now use the section id the page config understands.
Older paths (`/platform/connectors`, `/platform/mcp`, `/platform/memory`, and the
other aliases) resolve to the same module. Platform and Administration pages
render one list per section. Invented metric cards are no longer shown.

## Proof

`pnpm --filter @spineworkspace/web exec vitest run lib/platform/section-routes.test.ts` — 3/3 pass

`pnpm --filter @spineworkspace/web exec tsc --noEmit --incremental false` — clean

Browser on `http://localhost:3000/platform/mcp`: Inspect on the first row shows
“Inspection requested for Spine Context Server (mcp-spine-core).” Filtering for
“hermes” leaves Hermes Dispatcher. `/admin/users` renders Users & Member Directory.
`/platform/connectors` resolves to Integration Manager. Rows are marked Catalog
unless the gateway returned live connections.

## Boundary

Work domain views were already registered. This pass does not add new Layer-1
domain components. Catalog rows are not a live inventory. No deployment.
