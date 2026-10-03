# Workbench BFF ↔ Gateway HTTP governed approve

**Date:** 2026-10-03  
**Branch:** `cursor/workbench-route-parity-a59a`  
**Profile:** Development Environment / Customer Zero local mock

## What this proves

1. **Gateway HTTP ingress** — `gateway.fetch` with RS256 JWT reaches `POST /api/v1/workbench/capability-plans/:id/approve` and completes Govern → Hermes → provider dispatch (in-process bindings), matching the surface the Next.js BFF forwards to.
2. **BFF session forward** — `/api/v1/workbench/*` promotes `iw_session` cookie to `Authorization: Bearer …` on upstream fetch (vitest assertion).
3. **Browser denial** — Skills propose with `iw_session=denied-token` surfaces `projection_not_authorized` via BFF 403 + `apiFetch` error text (Playwright).

## Commands

```text
pnpm --filter ./services/gateway exec vitest run src/workbench-capability-governed-approve.integration.test.ts — 3/3 pass
pnpm --filter ./apps/web exec vitest run app/api/v1/workbench/\[...path\]/route.integration.test.ts — 2/2 pass
pnpm exec playwright test -c tests/playwright/playwright.config.ts suites/11-workbench-capability-approve.ui.ts --project=ui — 2/2 pass
```

## Boundary

- BFF still targets mock gateway `:8786` in Cloud Agent dev; HTTP test uses real gateway handler code, not `mock-gateway.mjs`.
- Live deployed gateway + signed prod session + Neon rehydration remain unproven.
