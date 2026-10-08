# Session handoff — tenant + principal membership pair (P0 Slices 1–5)

**Date:** 2026-10-08  
**Branch:** `docs/test-lane-certification-evidence` (WIP, uncommitted)

## Model (founder-confirmed)

One tenant, many users. Principal id and tenant id are both mapped from verified membership. Headers confirm only. Do not mint `tenant_${userId}`.

## Done this continuation

- Fail-closed remaining live CZ / `"system"` substitutions on canvas SSE, workflow initialize, spine discovery actor, intelligence swarm/act/queue, knowledge triage, pipeline identity resolve, task-management invoke, canonical work owner.
- Canvas stream reads tenant from session (`getTenantId`), not `x-tenant-id || iw-customer-zero`.
- Work create owner is JWT `sub`, not `principal-demo` / env default.
- Intelligence signal queue: empty tenant is skipped (never `"default"`); govern/proposal stamps the bound `payload.user_id`, never `system-*`.

## Proof

See `docs/evidence/2026-10-08/p0-tenant-user-membership-pair.md`.

- Gateway + Descope tests 94/94
- Store 8/8
- Types + tenancy 19/19
- Web work + proxy 5/5
- Architecture boundaries: pass

## Next

1. Do not deploy prod. Do not start Slice 6/7.
2. Remaining holes: Store trusts Bearer presence + stamped tenant header; Class F CZ fixtures; admin display still names Customer Zero; `@spineworkspace/tenancy` does not declare `@spineworkspace/types` in package.json (test alias only).
3. T1/T2/T3 remain blocked (`UAT_BEARER`, Neon).
4. Commit only when asked.

## Invariant

No authenticated membership → no tenant authority → no tenant-scoped read/write/execution.
