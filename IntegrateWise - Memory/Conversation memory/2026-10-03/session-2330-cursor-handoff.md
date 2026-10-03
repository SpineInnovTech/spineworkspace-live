# Cursor handoff — 2026-10-03 (governed harness + TCP BFF hop)

**Branch:** `cursor/workbench-route-parity-a59a`  
**Verdict:** FULL-STACK WIRING NOT YET PROVEN (0/15 surfaces)

## Done this session

- Added `services/gateway/src/test/governed-workbench-harness.ts` (JWT, DB mock, Govern→Hermes chain, proposal builders).
- Refactored `workbench-capability-governed-approve.integration.test.ts` to use harness (3/3).
- Added `workbench-bff-hop.integration.test.ts`: Node HTTP server → `gateway.fetch`, client `fetch` with Bearer JWT (1/1).
- Ledger + changelog + evidence `docs/evidence/2026-10-03/workbench-bff-tcp-hop.md`.

## Proof

```bash
pnpm --filter ./services/gateway exec vitest run \
  src/workbench-capability-governed-approve.integration.test.ts \
  src/workbench-bff-hop.integration.test.ts
# 4/4 pass
```

## Next

- Optional: `apps/web` route integration with `IW_GATEWAY_URL` pointed at harness HTTP server (vitest `cloudflare:workers` alias if needed).
- Live browser path: real gateway URL + signed `iw_session` (not mock :8786).
- Extend governed capabilities beyond `salesforce.account.update`.

## Blockers unchanged

- Production Workbench surfaces remain BLOCKED (mock gateway / no live Spine rows).
- Deployed Govern→Hermes + provider reconcile loop unproven.
