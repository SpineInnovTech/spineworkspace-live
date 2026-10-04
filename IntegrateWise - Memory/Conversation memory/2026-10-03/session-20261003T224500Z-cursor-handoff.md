# Cursor handoff — 2026-10-03T22:45:00Z

**Branch:** `cursor/workbench-route-parity-a59a`

## Done

- Removed production fixtures: `twin-signal-feed`, `pipeline-view`, `leads-view`, `sales-workbench`.
- Added `production-fixture-guard.test.tsx` (3/3).
- Evidence: `docs/evidence/2026-10-03/production-fixture-removal-l1.md`.

## Verdict

**FULL-STACK WIRING NOT YET PROVEN** — 0/15 surfaces PROVEN; architecture blocks 4/22 PROVEN (~18%).

## Next

1. Signed `iw_session` + Hyperdrive for WB-HOME/MYWORK/TASKS/WB-WORK (non-mock).
2. Govern→Hermes hot path for non-Salesforce capabilities; drop Nango default on approve.
3. One provider outcome + browser rehydration proof.
