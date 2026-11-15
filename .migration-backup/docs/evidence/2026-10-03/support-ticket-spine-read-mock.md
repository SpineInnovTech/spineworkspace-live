# Support ticket Spine read — mock gateway path

**Date:** 2026-10-03  
**Profile:** Development Environment (local mock gateway)  
**Status:** Proven locally — not live Neon / signed session

## What was broken

- `apps/web/hooks/use-spine-entities.ts` was a stub returning `data: []` for every entity type.
- Support L1 (`useSupportTickets`) therefore never showed ticket rows despite compose shell loading.
- Mock gateway served projection compose but not `GET /api/v1/pipeline/entities`.

## Fix

1. Wire `use-spine-entities` to `/api/spine/entities` (Next → gateway `pipeline/entities`) with metadata flattening via `mapSpineEntityRow`.
2. Mock gateway returns two Customer Zero ticket entities (`SUP-1042`, `SUP-1043`) with sanitized account name only.
3. Playwright suite 10 asserts ticket subject and number on `/workspace/work/tickets`.

## Proof commands

```text
pnpm --filter ./apps/web exec vitest run hooks/use-spine-entities.test.ts — 1/1 pass
pnpm exec playwright test -c tests/playwright/playwright.config.ts suites/10-work-l1-hydrate.ui.ts --project=ui — 3/3 pass
curl http://127.0.0.1:8786/api/v1/pipeline/entities?type=ticket — entities.length >= 1
```

## Boundary

- Live D1/Hyperdrive ticket rows and governed PATCH outbox sync remain unproven.
- Other L1 data layers (leads, ops, content) now fetch via the same hook but mock returns empty unless type=ticket.
