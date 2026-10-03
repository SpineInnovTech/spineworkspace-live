# Workbench governed approve hot path (Salesforce)

**Date:** 2026-10-03  
**Branch:** `cursor/workbench-route-parity-a59a`  
**Profile:** Development Environment (in-process service bindings)

## Scope

Prove the Workbench **HTTP approve** route for `salesforce.account.update` uses the canonical **Govern prepare → Hermes execute** chain when `GOVERN`, `HERMES`, and `SERVICE_SECRET` are bound — **without** calling the Nango proxy.

## Proof

```text
pnpm --filter ./services/gateway exec vitest run src/workbench-capability-governed-approve.integration.test.ts — 2/2 pass
```

Assertions in test:

- `POST .../capability-plans/{id}/approve` returns `reconciled: true`, verification `reconciled`.
- Governed plans sign/verify with `SERVICE_SECRET` (approve succeeds with **no** `NANGO_SECRET_KEY` bound).
- Nango `proxy` mock **not** called.
- Provider transport (LOADER seam) received one dispatch.
- Projection `CACHE.delete` invoked for **exactly** the keys from `projectionCacheKeysForWorkbenchClosure` (route, workspace, capability, entity) — sorted parity assertion; no duplicate route delete.

Related: `workbench-governed-dispatch.integration.test.ts` (dispatch helper only); `services/conformance` execution-chain 14/14.

## Boundary

- In-process only; deployed Workers + real Salesforce/Nango credentials not exercised.
- Non-Salesforce workbench capabilities still require Nango for prepare/approve signing and execution.
- Browser observation of cache invalidation → refreshed projection not recorded.
- Ledger **CAP-WORKBENCH** remains **BLOCKED** until live deploy + end-user journey proof.
