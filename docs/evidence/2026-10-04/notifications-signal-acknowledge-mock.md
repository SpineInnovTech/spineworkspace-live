# Notifications signal acknowledge — Pipeline canonical POST (mock)

**Date:** 2026-10-04  
**Branch:** `cursor/workbench-route-parity-a59a`

## What changed

- BFF `PATCH /api/spine/signals/:id` with `{ action: "acknowledge" }` → read spine signals → POST `/api/v1/pipeline/v1/spine/signal/canonical` with `status: acknowledged`.
- Notifications workbench calls BFF on row click / mark-all; mock gateway upserts `MOCK_SPINE.signals`.
- Playwright 09 adds reload readback for unread count.

## Proof

```bash
pnpm --filter ./apps/web exec vitest run lib/spine-signal-canonical.test.ts app/api/spine/signals/[signalId]/route.integration.test.ts
pnpm exec playwright test tests/playwright/suites/09-spine-business-context.ui.ts
```

## Boundary

Mock only; no live Neon; not PROVEN surface row. Governance not on acknowledge path.
