# Twin act → Govern prepare → Hermes (Salesforce)

**Date:** 2026-10-03  
**Branch:** `cursor/workbench-route-parity-a59a`  
**Profile:** Development Environment (local / in-process)

## What changed

- `@spineworkspace/capability` now owns `dispatchViaGovernedChain` (shared with Gateway Workbench).
- Intelligence `/v1/twin/act` with `draft_only: false` uses the Hermes chain when:
  - `action_key` is `salesforce.account.update` or `salesforce_account_update`
  - `CAPABILITY_GOVERN`, `HERMES`, and `SERVICE_SECRET` are bound
  - Parameters include a Salesforce `accountId` (or Salesforce-shaped `entity_id`) and field payload
- Legacy path remains: in-process `GOVERN /v1/check` → `ACT /execute` for other action keys.

## Proof

```text
pnpm --filter @spineworkspace/capability exec vitest run src/governed-service-dispatch.test.ts — 5/5 pass
pnpm --filter ./services/gateway exec vitest run src/workbench-governed-dispatch.test.ts src/workbench-governed-dispatch.integration.test.ts — 3/3 pass
pnpm --filter ./services/intelligence exec vitest run src/think/twin-governed-act.integration.test.ts — 1/1 pass
```

## Boundary

- Deployed Intelligence worker bindings unproven; TWIN-ACT ledger row remains BLOCKED.
- Most Twin `action_key` values still use ACT bypass; only Salesforce account update maps to Hermes today.
- No Workbench rehydration or live browser Twin journey in this evidence.
