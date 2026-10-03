# Cursor handoff — 2026-10-03T22:41:00Z

**Branch:** `cursor/workbench-route-parity-a59a`

## Done

- Added `workbench-capability-governed-approve.integration.test.ts`: Workbench HTTP approve for Salesforce account update runs Govern→Hermes, skips Nango proxy, reconciles, invalidates projection cache keys (1/1 vitest).
- Ledger CAP-WORKBENCH + Governance/Hermes block notes updated; evidence artifact added.

## Verdict

**FULL-STACK WIRING NOT YET PROVEN**

## Next

1. Live Neon spine reads + signed session (surfaces PROVEN).
2. Extend governed hot path beyond Salesforce; remove Nango default where semantic capability exists.
3. Browser proof of rehydration after governed approve.
