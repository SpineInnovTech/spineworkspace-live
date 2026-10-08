# Performance excavation — Phase 1–2 (local)

**Date:** 2026-10-08  
**Scope:** Gateway Hyperdrive client reuse, parallel D1 hydration COUNTs, Next.js package import optimization.

## Changes

1. **`services/gateway/src/spine-postgres.ts`** — Reuse one `pg.Client` per Hyperdrive connection string per isolate (no per-query `connect()`/`end()`). Evict pool entry on connection errors. `resetHyperdriveClientPoolForTests()` for vitest.
2. **`services/gateway/src/workspace-spine.ts`** — Partition and memory hydration COUNT queries run via `Promise.all` (was serial loops).
3. **`apps/web/next.config.mjs`** — `experimental.optimizePackageImports` for lucide-react, recharts, date-fns, @radix-ui/react-icons.
4. **`apps/web/components/iw/views/work.tsx`** — Removed `import * as Icons from 'lucide-react'`; named imports only.
5. **`sql-migrations/100_spine_entities_lower_entity_type_index.sql`** — Functional index for `lower(entity_type)` hot read (apply in Neon/Hyperdrive target; not run here).

## Proof

```text
pnpm --filter @spineworkspace/gateway exec vitest run src/spine-postgres.test.ts — 9/9 pass
```

Boundary: No load test; Hyperdrive pool metrics not captured in prod. Migration not applied to any database in this session. Image SSR (#5/#7) unchanged.

Trace: SPINE-PROJ, SPINE-OPS, SPINE-UI
