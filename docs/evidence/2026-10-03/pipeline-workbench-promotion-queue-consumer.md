# Pipeline queue consumer — Workbench-shaped Hermes promotion

**Date:** 2026-10-03  
**Branch:** `cursor/workbench-route-parity-a59a`

## What was proven

1. `promoteExecutionOutcome` enqueues `execution_outcome`; the normalizer **queue consumer** acks and invokes `ContinuityRunCanonicalWriter.write` when `DATABASE_URL` is present (mocked Neon).
2. Consolidated Pipeline worker `POST /v1/promotion/execution-outcome` (service secret) accepts Workbench-shaped envelopes and the queued message drains through the same consumer path.
3. Aggregator: `node scripts/check-full-stack-wiring-proofs.mjs` runs bindings + conformance EXEC-CHAIN + pipeline + gateway governed suites.

## Command

```bash
pnpm --filter ./services/pipeline exec vitest run src/e2e/workbench-hermes-promotion-queue.integration.test.ts
pnpm --filter ./services/conformance exec vitest run src/execution-chain.test.ts
node scripts/check-full-stack-wiring-proofs.mjs
```

## Boundary

- Mocked `@neondatabase/serverless` and `ContinuityRunCanonicalWriter`; no live Neon row.
- Does not prove deployed Pipeline worker bindings or Hyperdrive rehydration in browser.
