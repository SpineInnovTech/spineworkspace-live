# Handoff — 2026-10-03 (governed approve without Nango)

**Branch:** `cursor/workbench-route-parity-a59a`

## Changes

- `workbench-capabilities.ts`: `resolvePlanSigningSecret` — governed SF plans use `SERVICE_SECRET`; approve no longer requires Nango when governed chain active.
- Integration test: second case proves approve with no `NANGO_SECRET_KEY`.
- Mock gateway: `PATCH /api/v1/pipeline/entity/:id` for support outbox sync (local).

## Proof

- `workbench-capability-governed-approve.integration.test.ts` — 2/2

## Verdict

FULL-STACK WIRING NOT YET PROVEN.

## Next

- Live signed session + Hyperdrive for work surfaces.
- Browser proof: approve → projection cache invalidation → visible rehydration.
- Expand `canDispatchViaGovernedChain` beyond Salesforce-only.
