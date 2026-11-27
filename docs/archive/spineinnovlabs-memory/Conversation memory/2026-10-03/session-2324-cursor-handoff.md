# Handoff — 2026-10-03 (Workbench BFF ↔ Gateway HTTP governed approve)

**Branch:** `cursor/workbench-route-parity-a59a`  
**Commit:** `80222004`

## Changes

- Gateway integration: `gateway.fetch` + JWT on workbench capability-plan approve (Govern → Hermes, 3/3 tests).
- BFF vitest: asserts `Authorization: Bearer` from `iw_session` on upstream fetch.
- `apiFetch`: surfaces `error` field (e.g. `projection_not_authorized`) on failed responses.
- Playwright suite 11: Skills denial test; `.first()` for reconciled memory strict-mode.

## Proof

- `pnpm --filter ./services/gateway exec vitest run src/workbench-capability-governed-approve.integration.test.ts` — 3/3
- `pnpm --filter ./apps/web exec vitest run app/api/v1/workbench/[...path]/route.integration.test.ts` — 2/2
- Playwright `11-workbench-capability-approve.ui.ts` — 2/2

## Verdict

FULL-STACK WIRING NOT YET PROVEN (0/15 surfaces PROVEN).

## Next

- Point Cloud Agent / preview at real gateway wrangler dev with Govern/Hermes bindings for browser SF approve.
- Live signed session + Hyperdrive spine reads for WB-HOME, MYWORK, TASKS, WB-WORK.
- Extend governed capability registry beyond `salesforce.account.update`.
