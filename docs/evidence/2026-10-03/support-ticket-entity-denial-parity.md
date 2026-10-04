# Support ticket entity read — tenant/role denial parity (mock-local)

**Date:** 2026-10-03  
**Profile:** Development Environment / Customer Zero local  
**Trace:** SPINE-AUTH → SPINE-CTX → SPINE-UI  

## What was broken

- `GET /api/spine/entities` used Clerk `gatewayFetch` for reads; Playwright `iw_session=denied-token` never reached the mock gateway.
- Support Workbench showed an empty queue on 403 instead of an explicit denied state.

## Fix

1. Entities route: `bearerFromRequestHeaders` + direct fetch to `/api/v1/pipeline/entities`; propagate 401/403 as `projection_not_authorized`.
2. Mock gateway: `Bearer denied-token` → 403 on `pipeline/entities`.
3. `use-spine-entities`: `spineEntitiesFetcher` + `loadStatus` (`denied` vs `unavailable`).
4. Support Workbench: denied copy aligned with Tasks/Queue.

## Proof (run on branch `cursor/workbench-route-parity-a59a`)

```text
pnpm --filter ./apps/web exec vitest run app/api/spine/entities/route.integration.test.ts hooks/use-spine-entities.test.ts — 5/5 pass
pnpm exec playwright test -c tests/playwright/playwright.config.ts suites/10-work-l1-hydrate.ui.ts --project=ui — 4/4 pass
```

## Boundary

- Deployed gateway + Hyperdrive ticket rows not exercised.
- Full-stack wiring ledger remains **NOT YET PROVEN** (mock-local slice only).
