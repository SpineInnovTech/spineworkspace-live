# Handoff — workbench role denial + governed capability registry (2026-10-03)

**Branch:** `cursor/workbench-route-parity-a59a`  
**Verdict:** FULL-STACK WIRING NOT YET PROVEN

## Changes

- `workbench-capability-governed-role-denial.integration.test.ts` — member JWT → 403 on another user's SF plan.
- `GOVERNED_WORKBENCH_CAPABILITY_IDS` in `packages/capability/src/governed-service-dispatch.ts`.

## Proof

Gateway denial suite 22/22 (includes role + tenant integration tests).

## Next

Extend `GOVERNED_WORKBENCH_CAPABILITY_IDS` with next semantic capability + Hermes adapter; live Neon session for ledger PROVEN rows.
