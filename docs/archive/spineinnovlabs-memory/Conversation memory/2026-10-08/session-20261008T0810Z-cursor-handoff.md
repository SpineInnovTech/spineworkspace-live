# Cursor handoff — 2026-10-08T0810Z

## Declaration

I have read the SpineInnovLabs constitutional documents.

## What this session did

Identity lock stays in the tree only. It is not live until commit + deploy. Architecture-boundary and public-host tests still only prove the tree.

Sign-in membership is now fail-closed in the tree:

1. Authenticated principal
2. Verified membership (`tenants` claim and/or `tenant_users` rows)
3. That tenant — never Customer Zero as a default, never the first of many

## Files

- `packages/types/src/tenant-authority.ts` — `membershipTenantIdsFromClaims`, `resolveActiveTenantFromMembership`
- `apps/web/lib/auth/session-identity.ts` — email domain is not a tenant
- `services/gateway/src/descope-auth.ts` — selected tenant only if it is in the membership set
- `services/gateway/src/tenant-membership-profile.ts` — D1 1:N, no `LIMIT 1`
- `services/gateway/src/index.ts` — `TENANT_SELECTION_REQUIRED` when many memberships and none selected
- `services/gateway/src/auth.ts` — `/auth/me` no longer overwrites JWT membership with the first D1 row

## Proof (tree only)

- `pnpm exec vitest run packages/types/src/tenant-authority.test.ts` — 17/17
- `pnpm --filter @spineworkspace/web exec vitest run lib/auth/session-identity.test.ts` — 7/7
- `pnpm --filter @spineworkspace/gateway exec vitest run src/descope-auth.test.ts src/tenant-membership-profile.test.ts src/descope-host-key-tenants.test.ts src/auth-me.test.ts` — 19/19

These do not prove the deployed gateway.

## Still open

- Not committed. Not deployed.
- Live TEST/prod gateway still runs the previous identity + membership code until deploy.
- Customer Zero JIT stamp remains for a verified CZ membership (`ensureCustomerZeroMembership`).
- Cloudflare inventory names (`integratewise-hermes-test`, …) untouched.
- Slice 6/7 not started.
- T1–T3 live proofs still blocked.

## Do not

- Deploy prod
- Commit unless asked
- Treat Customer Zero as the product default
- Rename Cloudflare resource IDs in git
