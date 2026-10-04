# Pipeline POST /v1/spine/work — in-process handler proof

**Date:** 2026-10-04  
**Branch:** `cursor/workbench-route-parity-a59a`

## What this proves

The consolidated Pipeline worker handles the same contract the Workbench BFF uses (`POST /v1/spine/work` with `{ work }` and `x-tenant-id`), not only the mock gateway on `:8786`.

## Proof

- `pnpm --filter ./services/pipeline exec vitest run src/work-ingestion-handler.test.ts` — 4/4 pass
- `node scripts/check-full-stack-wiring-proofs.mjs` — includes `pipeline-spine-work-canonical-handler`

## Boundary

- Uses mocked Neon SQL capture; does not write real `spine.work_records`.
- Does not prove Gateway HTTP proxy → Pipeline → Neon in one browser journey.
- Live readback remains `work-write-live.integration.test.ts` when `DATABASE_URL` is set.

## Verdict impact

Ledger surfaces remain **BLOCKED (mock only)** for browser journeys. Architecture block **Workbench mutations** documents in-process Pipeline handler coverage.
