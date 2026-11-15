# Runtime alignment baseline (R0)

**Branch:** `feat/runtime-alignment-g22`  
**Base:** `dev` @ `a45d83aa5` (canon merge)  
**Date:** 2026-10-06

## Commands

| Check | Result |
| --- | --- |
| `pnpm fabric:check` | PASS (equivalence + config-fabric 17 tests after lens manifests) |
| `pnpm --filter @spineworkspace/gateway test` | 498 pass, 2 pre-existing failures in `gateway.test.ts` (~395) |
| `apps/web` `proxy.test.ts` | 48 pass (pre-R3a); extended in R3a |

## Notes

- G-22 Worker boot load was **not** present at baseline; shadow boot added in R1.
- Gateway pre-existing failures documented; not introduced by runtime alignment.
