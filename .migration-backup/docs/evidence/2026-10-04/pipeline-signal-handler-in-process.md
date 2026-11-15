# Pipeline POST /v1/spine/signal/canonical — in-process handler proof

**Date:** 2026-10-04  
**Branch:** `cursor/workbench-route-parity-a59a`

## What this proves

Notifications acknowledge (`PATCH /api/spine/signals/:id`) ultimately POSTs `{ signal }` to Pipeline `/v1/spine/signal/canonical`. The consolidated Pipeline worker handles that route in-process (not only mock `:8786`).

## Proof

- `pnpm --filter ./services/pipeline exec vitest run src/signal-ingestion-handler.test.ts` — 2/2 pass
- `node scripts/check-full-stack-wiring-proofs.mjs` — includes handler suite with work + signal tests

## Boundary

Mocked Neon SQL; no live `spine.signal_records` readback in browser.

## Related

- `scripts/check-customer-zero-local-proofs.mjs` restarts mock gateway before Playwright so suite 09 does not flake on stale mutated seed.
