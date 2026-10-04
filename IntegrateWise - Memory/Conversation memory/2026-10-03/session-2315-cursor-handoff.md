# Handoff — 2026-10-03 (support ticket Spine read wiring)

**Branch:** `cursor/workbench-route-parity-a59a`  
**Commit:** `ea263593`

## Changes

- `apps/web/hooks/use-spine-entities.ts`: wired to `/api/spine/entities` with `mapSpineEntityRow`; batch + counts hooks fetch in parallel.
- `.cursor/mock-gateway.mjs`: `GET /api/v1/pipeline/entities` with Customer Zero ticket fixtures (`SUP-1042`, `SUP-1043`).
- Playwright suite 10: asserts ticket subject + number on `/workspace/work/tickets`.
- Ledger WB-WORK evidence column updated; evidence artifact added.

## Proof

- vitest `hooks/use-spine-entities.test.ts` — 1/1
- Playwright `10-work-l1-hydrate.ui.ts` — 3/3

## Verdict

FULL-STACK WIRING NOT YET PROVEN (mock-local ticket read only).

## Next

- Signed `iw_session` + deployed gateway Hyperdrive for real D1 ticket partition.
- Govern → Hermes → reconcile → browser rehydration on workbench approve.
- Extend `canDispatchViaGovernedChain` beyond Salesforce-only; mock entity types for leads/ops as needed.
