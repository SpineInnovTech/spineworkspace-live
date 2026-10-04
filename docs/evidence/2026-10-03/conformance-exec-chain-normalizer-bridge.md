# Conformance EXEC-CHAIN-06 — normalizer gate bridge

**Date:** 2026-10-03  
**Branch:** `cursor/workbench-route-parity-a59a`

## What was proven

After the full governed loop (prepare → approve → Hermes execute → promotion queue), the queued `execution_outcome` message is accepted by `handleExecutionOutcome` and reaches the Neon availability gate (`sectorize_write_failed` / `neon_unavailable`), not `promotion_envelope_invalid`.

## Command

```bash
pnpm --filter ./services/conformance exec vitest run src/execution-chain.test.ts
```

## Boundary

No live Neon write; does not replace pipeline queue-consumer e2e or Workbench approve integration tests.
