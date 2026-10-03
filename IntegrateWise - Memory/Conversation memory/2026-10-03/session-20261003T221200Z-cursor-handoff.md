# Cursor handoff — Twin act Hermes path + shared governed dispatch

**Session:** 2026-10-03T22:12:00Z  
**Branch:** `cursor/workbench-route-parity-a59a`

## Done

- Moved `dispatchViaGovernedChain` to `@spineworkspace/capability` (Gateway re-exports for stable imports).
- Twin `/v1/twin/act` execute mode: `salesforce.account.update` → `CAPABILITY_GOVERN` + `HERMES` when bound; legacy check → ACT for other keys.
- Intelligence wrangler: `CAPABILITY_GOVERN`, `HERMES` bindings (dev/test/prod sections).
- Proof: capability 5/5, gateway governed 3/3, intelligence twin integration 1/1.
- Evidence: `docs/evidence/2026-10-03/twin-act-governed-hermes.md`
- Ledger: Flow C, Twin block, TWIN-ACT row updated (still BLOCKED).

## Boundary

- FULL-STACK WIRING NOT YET PROVEN; 0/15 surfaces PROVEN.
- Deployed Intelligence/Gateway bindings unproven; no browser Twin journey.
- Workbench rehydration after Hermes still unproven end-to-end.

## Next

1. Authorized session + live Spine rows (WB-HOME, WB-MYWORK, WB-TASKS, WB-WORK).
2. Extend governed dispatch beyond Salesforce; wire Hermes reconciliation → projection invalidation in Workbench closure.
3. Real provider execution with Workbench rehydration evidence.

## Spine MCP audit

- None this session.
