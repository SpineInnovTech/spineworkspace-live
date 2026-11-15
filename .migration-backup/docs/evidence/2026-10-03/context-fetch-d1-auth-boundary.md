# Context-fetch D1 authorization boundary — repair evidence

**Date:** 2026-10-03  
**Branch:** `cursor/workbench-route-parity-a59a`  
**Status:** Proven locally (in-process)

## What was broken

- `resolveActiveTenant` selected `id` and `slug` from `tenants`, but migrations `0001`/`0002` define only `tenant_id` and `tenant_slug`.
- Integration tests failed with `no such column: id` at the first tenant lookup during `authorize`.
- After the tenant fix, the node:sqlite harness failed on mixed `?` / `?N` placeholders in `loadRelated` (datatype mismatch / column index out of range).

## What changed

- `services/context-fetch/src/resolve-active-tenant.ts` — canonical tenant lookup.
- `services/context-fetch/src/index.ts` — `loadRelated` uses indexed placeholders throughout.
- `services/context-fetch/src/d1-context-fetch.integration.test.ts` — D1 `?N` expansion for node:sqlite.
- `services/context-fetch/migrations/0003_customer_zero_tenant_and_views.sql` — UPDATE uses `tenant_slug` instead of legacy `id`.

## Proof

```text
pnpm --filter ./services/context-fetch test — 63/63 pass
```

Suite includes the full shipped-migration-set D1 authorization-boundary matrix (tenant/role isolation, record policy, relationship frontier, freshness, hot-memory isolation, gateway assertion replay, Neon anchor binding).

## Boundary

- Deployed `spineworkspace-context-fetch` worker not redeployed or smoke-tested against prod D1 in this session.
- Live Neon SPINE binding paths were exercised via test doubles only.
