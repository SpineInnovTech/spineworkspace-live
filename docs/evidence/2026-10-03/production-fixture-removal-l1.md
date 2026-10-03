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

## Proof

```text
pnpm --filter ./apps/web exec vitest run components/l1/production-fixture-guard.test.tsx — 3/3 pass
pnpm --filter ./apps/web exec vitest run components/workbenches/fixture-surfaces-empty.test.tsx — pass
```

## Boundary

Does not prove live Neon rows on Work routes. Remaining demo copy may exist in unused views (`command-center-view.tsx`, `canvas-surface.tsx` demo blocks) and test fixtures.

## Trace

SPINE-UI — governed empty states on L1 surfaces.
