# G-24 service relational store wiring — local proof

**Branch:** `feat/g24-service-relational-store-wiring`  
**Scope:** `services/spine` canonical tenant registration on KPI/Signal/Work reads.

## Commands

```text
pnpm --filter @spineworkspace/adapters exec vitest run  → 14/14 pass
pnpm --filter @spineworkspace/spine exec vitest run     → 35/35 pass
pnpm --filter @spineworkspace/spine exec tsc --noEmit   → clean
node scripts/check-architecture-boundaries.mjs          → R24 pass
```

## Scope boundary (this PR)

Most workbench SQL remains on the legacy tagged-template surface (`workbenchPostgresSql`).
This slice proves the first real runtime consumer of `RelationalStoreAdapter` and enforces
the initial Plane-3/vendor boundary; it does **not** claim full service migration or live
cross-provider portability.

## Not proven

- Live Supabase Postgres second-host parity (G-24 closure)
- Full migration of tagged-template workbench SQL off `workbenchPostgresSql`

## Trace

SPINE-CTX · SPINE-OPS — gap register G-24 (PARTIAL)
