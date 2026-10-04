# Workbench Salesforce governed dispatch

**Date:** 2026-10-03  
**Branch:** `cursor/workbench-route-parity-a59a`

## Change

When the Gateway worker binds `GOVERN`, `HERMES`, and `SERVICE_SECRET`, approving a `salesforce.account.update` plan calls `dispatchViaGovernedChain` instead of direct Nango proxy:

1. `POST /v1/capability/prepare` (semantic `crm.account.update`)
2. `POST /v1/approvals` when policy requires approval
3. Hermes `POST /execute`

Plan signing still uses the Nango secret from prepare time. Other capabilities remain on the Nango adapter until extended.

Wrangler: `GOVERN` → `spineworkspace-govern` service binding added alongside existing `HERMES`.

## Proof

```text
pnpm --filter ./services/gateway exec vitest run src/workbench-governed-dispatch.test.ts src/workbench-governed-dispatch.integration.test.ts src/workbench-capabilities.test.ts — 18/18 pass
```

## Boundary

- CAP-WORKBENCH remains **BLOCKED**: no browser journey, no deployed Worker proof, Slack/Gmail/etc. still bypass Hermes.
- Twin act still uses ACT worker (`TWIN-ACT` row unchanged).
