# Handoff — 2026-10-08T1145Z — identity trust fail-closed

**Agent:** Cursor Grok 4.7
**Branch:** `fix/many-to-many-tenant-membership` (includes `9be5c642d` plus uncommitted identity-trust fixes)
**Profile:** Development Environment
**Deployed:** unchanged. Cloudflare prod not deployed. D1 migration 023 not applied. Store and platform workers not redeployed.

## Declaration

I have read the SpineInnovLabs constitutional documents.

## Done this pass

- Store rejects unsigned bearers. HS256 uses `OAUTH_HS256_SECRET`. RS256 is accepted only for the configured Descope project JWKS. Machine path requires `x-store-assertion`; a swapped `x-tenant-id` is `TENANT_MISMATCH`.
- Platform `verifyCredential` calls Gateway `/api/v1/workbench/actor` and returns 503 when no Gateway origin is configured. `AUTH_SHARED_SECRET` has no source fallback.
- Marketplace connections route under `apps/web/src/app` uses `requireMarketplaceBffAuth` and `assertedConnectionsTenant`.

## Proof

- `pnpm exec vitest run services/store/src/store.test.ts apps/platform/lib/server/credential.test.ts --config vitest.config.ts` — 17/17 pass
- `pnpm exec vitest run lib/marketplace/connections-tenant.test.ts --config apps/web/vitest.config.ts` — 3/3 pass
- `pnpm exec tsc --noEmit -p services/store/tsconfig.json` — clean

## Not done

- Redeploy Store or platform. T1–T3. Prod.
- Apply migration 023.

## Next

1. Commit and PR to `dev` when asked.
2. Redeploy TEST Store only when asked, with `OAUTH_HS256_SECRET` and `DESCOPE_PROJECT_ID` bound, then prove an unsigned bearer is 401.
3. Restore Descope management health before T1.

**Invariant:** no verified membership → no tenant authority → no tenant-scoped read, write, or execution.
