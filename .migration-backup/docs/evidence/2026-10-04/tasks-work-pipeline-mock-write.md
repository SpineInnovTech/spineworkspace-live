# Tasks work status — Pipeline canonical POST (mock gateway)

**Date:** 2026-10-04  
**Branch:** `cursor/workbench-route-parity-a59a`

## What changed

- BFF `PATCH /api/spine/work/:workId` default write path: load row from `GET /api/v1/spine/work`, build `CanonicalWorkPayload`, POST `/api/v1/pipeline/v1/spine/work`.
- Mock gateway implements Pipeline POST contract and mutates `MOCK_SPINE.work` (same readback as prior PATCH mock).
- `IW_WORK_WRITE_MODE=patch` preserves legacy spine PATCH forward.

## Why it matters

Aligns Customer Zero task mutations with the canonical invariant (all Work writes through Pipeline) without claiming live Neon proof.

## Proof run

```bash
pnpm --filter ./apps/web exec vitest run lib/spine-work-canonical.test.ts app/api/spine/work/[workId]/route.integration.test.ts
node scripts/check-customer-zero-local-proofs.mjs   # with :3000 + :8786 (restart mock after .cursor/mock-gateway.mjs changes)
```

## Boundary

- No `DATABASE_URL` — not PROVEN on Core Spine.
- No governance gate on status change.
- Ledger rows remain BLOCKED (mock only).
