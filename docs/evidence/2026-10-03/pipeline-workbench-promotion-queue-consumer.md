# Pipeline queue consumer — Workbench-shaped Hermes promotion

**Date:** 2026-10-03  
**Branch:** `cursor/workbench-route-parity-a59a`

## What was proven

`promoteExecutionOutcome` (Hermes HTTP promotion path) enqueues a message with `source_type: execution_outcome`. The Pipeline normalizer **queue consumer** (not a direct `handleExecutionOutcome` call) acks the message and invokes `ContinuityRunCanonicalWriter.write` when `DATABASE_URL` is present (mocked Neon in test).

## Command

```bash
pnpm --filter ./services/pipeline exec vitest run src/e2e/workbench-hermes-promotion-queue.integration.test.ts
```

## Boundary

- Mocked `@neondatabase/serverless` and `ContinuityRunCanonicalWriter`; no live Neon row.
- Does not prove deployed Pipeline worker bindings or Hyperdrive rehydration in browser.
