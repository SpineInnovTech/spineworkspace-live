# Workbench Hermes → Pipeline promotion (in-process)

**Date:** 2026-10-03  
**Branch:** `cursor/workbench-route-parity-a59a`  
**Profile:** Development Environment (local vitest)

## Claim

After Workbench governed Salesforce approve, Hermes hands a reconciled outcome to Pipeline via `POST /v1/promotion/execution-outcome`, which enqueues an `execution_outcome` normalize job — same promotion gate as `services/conformance` EXEC-CHAIN-01.

## What changed

- `services/gateway/src/test/governed-workbench-harness.ts` binds `PIPELINE` on Hermes with a shim around `promoteExecutionOutcome`, uses a shared `executionContext` for `waitUntil`, and exports `settleHermesWaitUntil`, `promotionQueue`, and `promotionCache` for assertions.
- Approve integration asserts promotion envelope continuity chain (`plan_hash`, `crm.account.update`, entity/correlation anchors) and Pipeline-side projection invalidation (`promotionCache.deleted`).
- `scripts/check-governed-wiring-bindings.mjs` requires Hermes `PIPELINE` + `GOVERN` + `CONNECTOR` in `wrangler.toml`.

## Normalizer gate (Workbench envelope)

`workbench-governed-promotion-normalizer.integration.test.ts` feeds the queued promotion message from a governed approve into `handleExecutionOutcome`:

1. Without `DATABASE_URL`: held at `sectorize_write_failed` / `neon_unavailable` (not `promotion_envelope_invalid`).
2. With mocked Neon + `ContinuityRunCanonicalWriter`: `write()` invoked with `intent_source: hermes-execution-outcome`, plan correlation id, reconciled state — no quarantine.

## Proof commands

```bash
pnpm --filter ./services/gateway exec vitest run \
  src/workbench-capability-governed-approve.integration.test.ts \
  src/governed-playwright-gateway.integration.test.ts \
  src/workbench-governed-dispatch.integration.test.ts \
  src/workbench-governed-promotion-normalizer.integration.test.ts

pnpm --filter ./services/gateway exec vitest run src/workbench-governed-dispatch.test.ts
```

Results (2026-10-03): normalizer bridge 2/2; governed suite 6/6 + dispatch unit 4/4 pass.

## Boundary

- Queued promotion is not a completed canonical Spine write (downstream normalizer consumer).
- Production Hermes Worker must declare a live `PIPELINE` service binding; this evidence is harness-only.
- Ledger production surfaces remain **BLOCKED** (no signed live session).
