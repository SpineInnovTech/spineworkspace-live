# Hermes → consolidated Pipeline worker (Workbench harness)

**Date:** 2026-10-03  
**Branch:** `cursor/workbench-route-parity-a59a`

## What changed

- Governed Workbench test harness: Hermes `PIPELINE` fetcher is the real `services/pipeline/src/index` worker (service-secret gate + `/v1/promotion/execution-outcome`).
- Hermes test: `submitPromotionToPipeline` queues `execution_outcome` through that worker.

## Commands

```bash
pnpm --filter ./services/hermes exec vitest run test/promotion-pipeline-worker.integration.test.ts
pnpm run check:full-stack-wiring-proofs
```

## Optional live Neon

```bash
DATABASE_URL='…' pnpm --filter ./services/pipeline exec vitest run src/e2e/continuity-write-live.integration.test.ts
```

Skipped when `DATABASE_URL` is unset (default CI / Cloud Agent).

## Boundary

No deployed Worker proof; ledger surfaces remain BLOCKED until signed session + Hyperdrive readback.
