# Production fixture removal — L1 sales/marketing + Twin signal feed

**Date:** 2026-10-03  
**Branch:** `cursor/workbench-route-parity-a59a`  
**Profile:** Development Environment (local)

## What changed

Removed hardcoded customer/deal/lead rows from production UI components:

- `apps/web/components/workbench/twin-signal-feed.tsx` — no mock Acme signals; live projection signals only.
- `apps/web/components/l1/salesops/views/pipeline-view.tsx` — no mock pipeline stages/deals when projection is empty.
- `apps/web/components/views/marketing/views/leads-view.tsx` — projection-hydrated leads or governed empty state.
- `apps/web/components/workbench/sales-workbench.tsx` — empty placeholders instead of fake opportunities.
- `apps/web/components/projections/canvas-surface.tsx` — record-driven canvas; no demo KPI/account cards.
- `apps/web/components/views/command-center-view.tsx` — governed empty modules; no Acme/TechCorp account grid or fake alerts.
- Root script `pnpm run check:governed-wiring-bindings` — wrangler GOVERN/HERMES declaration check.

## Proof

```text
pnpm --filter ./apps/web exec vitest run components/l1/production-fixture-guard.test.tsx — 5/5 pass
pnpm --filter ./apps/web exec vitest run components/workbenches/fixture-surfaces-empty.test.tsx — pass
pnpm run check:governed-wiring-bindings — OK
```

## Boundary

Does not prove live Neon rows on Work routes. Remaining demo copy may exist in test fixtures and placeholder example strings in agent UI.

## Trace

SPINE-UI — governed empty states on L1 surfaces.
