# Pipeline Gateway path normalization (Workbench BFF parity)

**Date:** 2026-10-04  
**Branch:** `cursor/workbench-route-parity-a59a`

## Problem

Apps/web BFF posts to `/api/v1/pipeline/v1/spine/work` and `/api/v1/pipeline/v1/spine/signal/canonical`. Gateway forwards that path unchanged to the Pipeline worker, but handlers were registered only on `/v1/spine/*`. Mock gateway `:8786` implemented the prefixed path; deployed Gateway→Pipeline would miss canonical Work/Signal routes.

## Fix

`normalizeGatewayPipelinePath()` rewrites `/api/v1/pipeline/v1/...` → `/v1/...` at Pipeline fetch entry.

## Proof

- `gateway-path-normalize.test.ts` — 3/3
- `work-ingestion-handler.test.ts` — includes Gateway-prefixed POST (5/5 total)
- `signal-ingestion-handler.test.ts` — includes Gateway-prefixed POST (3/3 total)
- `node scripts/check-full-stack-wiring-proofs.mjs` — OK

## Boundary

Does not prove live Neon or browser readback; enables deployed Gateway→Pipeline contract match.
