# P0 membership pair — one tenant, many users

**Date:** 2026-10-08
**Scope:** Slices 1–5 (code). Not a production deploy. Not T1/T2/T3 certification.

## Model

- Tenant is the isolation boundary.
- User is the principal.
- Cardinality is **1 tenant : N users** (`tenant_users`).
- Neither identifier is derived from the other.
- `x-tenant-id` / `x-user-id` confirm session values only.
- JWT `sub` is never a tenant id.
- Missing membership is 401/403, never Customer Zero, `tenant-demo`, `tenant_${userId}`, or `"system"`.

## This continuation (remaining Slice 2/3 holes)

- Store session path decodes JWT `sub` + `tenant_id`; header mismatch is 403; a non-JWT Bearer is 401. Service-secret machine path still uses the bound tenant header.
- Browser no longer sends `localStorage iw_tenant_id` or `NEXT_PUBLIC_TENANT_ID` as `x-tenant-id`. Gateway client confirms tenant from the access-token claim only.
- Platform credential exchange no longer grants tenant from env or mints `usr_*`. API keys resolve tenant from the key record.
- Workspace local journal defaults are empty, not `tenant-demo` / `local-user`.
- `@spineworkspace/tenancy` declares `@spineworkspace/types` (`workspace:*`). Lockfile not updated (JFrog routing not ready).

## Proof run this continuation

| Check | Result |
| --- | --- |
| `packages/types` tenant-authority | 17/17 pass |
| gateway `tenant-membership-profile` + Descope mapper | included in gateway 19/19 |
| `packages/tenancy` resolver (alias to types) | 8/8 pass |
| `pnpm --filter @spineworkspace/gateway exec vitest run src/gateway.test.ts src/descope-auth.test.ts` | 94/94 pass |
| `pnpm --filter spineworkspace-store-service exec vitest run src/store.test.ts` | 12/12 pass |
| `pnpm --filter @spineworkspace/web exec vitest run app/api/spine/work/route.integration.test.ts lib/gateway/proxy.test.ts` | 5/5 pass |
| `node scripts/check-architecture-boundaries.mjs` | all rules pass |

## Not proven

- Live sign-up → onboarding → host connection → Work on TEST (T1/T2 still blocked: `UAT_BEARER`, Neon).
- Class F tests/scripts may still pin Customer Zero as a fixture.
- Admin mock table still includes a Customer Zero org row (display fixture, not a grant).
- Slice 6 (sidebar) and Slice 7 (`default_current`) not started.
- No Worker deploy.
- `pnpm install` not run after tenancy `package.json` types declaration.

## Boundary

Code-only fail-closed wiring. Deployment status is unchanged.
