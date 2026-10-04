# Workbench capability approve → browser rehydration (mock gateway)

**Date:** 2026-10-03  
**Branch:** `cursor/workbench-route-parity-a59a`  
**Profile:** Development Environment (local mock gateway + Next.js BFF)

## Scope

Prove the browser path **Skills propose → capability plan approve → compose memory rehydration** on Customer Zero local:

1. `POST /api/v1/workbench/capabilities/:id/invoke` via Next BFF → mock gateway
2. `POST /api/v1/workbench/capability-plans/:id/approve` via BFF → mock gateway marks reconciled
3. `router.refresh()` reloads SSR compose; Memory slot shows reconciled org-memory excerpt

## Proof

```text
pnpm --filter ./apps/web exec vitest run app/api/v1/workbench/\[...path\]/route.integration.test.ts — 2/2 pass
pnpm --filter ./apps/web exec vitest run components/projections/work-region-slots.test.tsx — 11/11 pass
pnpm exec playwright test -c tests/playwright/playwright.config.ts suites/11-workbench-capability-approve.ui.ts --project=ui — 1/1 pass
pnpm exec playwright test -c tests/playwright/playwright.config.ts suites/10-work-l1-hydrate.ui.ts --project=ui — 6/6 pass (regression)
```

## Boundary

- Mock gateway only — not Govern→Hermes→provider (see gateway integration tests for that chain).
- Live deployed gateway + signed production session unproven.
- Ledger **CAP-WORKBENCH** remains **BLOCKED** until live provider loop is evidenced.
