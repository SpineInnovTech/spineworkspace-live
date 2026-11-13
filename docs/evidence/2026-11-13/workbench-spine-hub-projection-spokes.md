# Spine hub, projection spokes

Date: 2026-11-13. Source only. No Worker deploy and no migration apply.

Decision: `docs/canonical/adr/ADR-2026-11-13-01-spine-hub-projection-spokes.md`.

## What was checked

- `pnpm exec vitest run packages/types/src/workbench-projection.test.ts packages/projection-engine/src/assemblers/entity-assembler.test.ts` — 2 files, 12 tests passed.
- `pnpm --filter @spineworkspace/web exec vitest run components/projections/projection-route-runtime.test.tsx` — 4 tests passed.
- `pnpm --filter @spineworkspace/types exec tsc --noEmit` — clean.
- `pnpm --filter @spineworkspace/gateway exec tsc --noEmit` — clean.

## What this shows

The contract names Spine Fabric as the hub and Gateway as the access boundary. `projection.updated` carries only the projection ids the engine named. A view re-reads when its id is in that list. Provider acknowledgement does not re-read a view. The gateway event stream sends a connected frame and a ping. It does not read Spine tables and it does not invent a rehydrate. Connector sync completion does not publish a projection event.

## Not proven

- A browser receiving `projection.updated` after a canonical promotion.
- A materialized projection store filled from the canonical outbox for every domain spoke.
