# Handoff — 2026-10-03 (Workbench capability approve browser rehydration)

**Branch:** `cursor/workbench-route-parity-a59a`

## Changes

- BFF `apps/web/app/api/v1/workbench/[...path]/route.ts` forwards invoke/approve to gateway with session Bearer.
- Mock gateway capability plan invoke + approve; reconciled memory in compose payload.
- Work Skills `BindingRow`: Approve after propose, `router.refresh()`, optional `binding.execution`.
- Memory compose preview reads `content` field.
- Playwright suite 11 — propose → approve → reconciled memory visible.

## Proof

- vitest workbench BFF integration — 2/2
- vitest work-region-slots — 11/11
- Playwright 11 — 1/1; suite 10 — 6/6 regression

## Verdict

FULL-STACK WIRING NOT YET PROVEN (0/15 surfaces PROVEN; browser mock approve ≠ live Govern→Hermes→provider).

## Next

- Wire browser approve to real gateway Govern→Hermes path when bindings available locally.
- Signed `iw_session` + live Hyperdrive reads for work surfaces.
- Extend `canDispatchViaGovernedChain` beyond Salesforce-only.
