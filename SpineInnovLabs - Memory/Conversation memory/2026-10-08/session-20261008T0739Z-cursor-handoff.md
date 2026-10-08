# Session handoff — remaining P0 Slice 2/3 holes (membership pair)

**Date:** 2026-10-08  
**Branch:** `docs/test-lane-certification-evidence` (WIP, uncommitted)

## Model (founder-confirmed)

One tenant, many users. Principal id and tenant id are both mapped from verified membership. Headers confirm only. Do not mint `tenant_${userId}`.

## Done this continuation

- Store JWT-first: Bearer must decode to `sub` + `tenant_id`/`tenantId`; `x-user-id` / `x-tenant-id` confirm only; forged headers 403 `PRINCIPAL_MISMATCH` / `TENANT_MISMATCH`; non-JWT Bearer 401; service-secret path uses bound tenant header.
- `getSharedRequestHeaders` no longer sends `X-Tenant-Id` from `NEXT_PUBLIC_TENANT_ID`.
- Gateway client and stored session read tenant from JWT claims, not `iw_tenant_id`.
- One Access sign-in/up no longer writes `iw_tenant_id`.
- Platform `verifyCredential` uses JWT membership claims; no env tenant grant; no `usr_*` mint. API keys bind tenant from the key record.
- Spine-network client omits empty tenant/user headers; hooks no longer initialize from `NEXT_PUBLIC_TENANT_ID`.
- Workspace-store runtime defaults are empty strings, not `tenant-demo` / `local-user`.
- Tenancy package declares `@spineworkspace/types`. Vitest alias config added because lockfile was not updated.

## Proof

See `docs/evidence/2026-10-08/p0-tenant-user-membership-pair.md`.

- Gateway + Descope tests 94/94
- Store 12/12
- Types 11/11 + tenancy 8/8
- Web work + proxy 5/5
- Architecture boundaries: pass

## Next

1. Do not deploy prod. Do not start Slice 6/7.
2. Remaining: Class F CZ fixtures; admin mock table still names Customer Zero as an org row; `pnpm install` for tenancy→types once JFrog routing is ready.
3. T1/T2/T3 remain blocked (`UAT_BEARER`, Neon).
4. Commit only when asked.

## Invariant

No authenticated membership → no tenant authority → no tenant-scoped read/write/execution.
