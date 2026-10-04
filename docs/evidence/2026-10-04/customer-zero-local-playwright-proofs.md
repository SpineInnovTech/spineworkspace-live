# Customer Zero local Playwright proofs (mock gateway)

**Date:** 2026-10-04  
**Branch:** `cursor/workbench-route-parity-a59a`  
**Environment:** Cloud Agent VM — web `:3000`, mock gateway `:8786`

## Commands

```bash
export IW_GATEWAY_URL=http://127.0.0.1:8786
export NEXT_PUBLIC_IW_API_URL=http://127.0.0.1:8786
pnpm exec playwright test tests/playwright/suites/09-spine-business-context.ui.ts --project=chromium
pnpm exec playwright test tests/playwright/suites/10-work-l1-hydrate.ui.ts --project=chromium
pnpm exec playwright test tests/playwright/suites/11-workbench-capability-approve.ui.ts --project=chromium
```

Or bundled:

```bash
pnpm run check:customer-zero-local-proofs
```

**Host alignment:** Playwright `baseURL` and session cookies must use the same host (`localhost:3000`, not `127.0.0.1:3000`). Mismatch caused 403 denial tests to send no `iw_session` cookie while happy-path reads still passed.

## Results (this session)

| Suite | Tests | Result |
| --- | ---: | --- |
| `09-spine-business-context.ui.ts` | 10/10 | pass — Tasks, My Work, Home, Queue, Notifications + reload rehydration + 403 denied UI |
| `10-work-l1-hydrate.ui.ts` | 6/6 | pass — tickets, leads, CS accounts, cockpit + 403 denied |
| `11-workbench-capability-approve.ui.ts` | 2/2 | pass — Skills approve rehydration + bearer denial |
| `check:customer-zero-local-proofs` (bundled) | 18 Playwright + in-process | pass — 2026-10-04 after localhost cookie + `force-dynamic` business-context fix |

## Boundary

Mock gateway only. Ledger rows remain **BLOCKED (mock only)** until signed session + live Hyperdrive/Neon readback. `DATABASE_URL` unset — live continuity write probe skipped.
