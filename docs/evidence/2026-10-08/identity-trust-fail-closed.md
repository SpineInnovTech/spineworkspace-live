# Evidence — identity trust fail-closed (2026-10-08)

Redaction-first. No secret values.

## Scope

Close the identity-trust contradictions on `fix/many-to-many-tenant-membership` after the many-to-many membership commit:

- Store bearer tokens are signature-checked before claims are read. HS256 is bound to `OAUTH_ISSUER` + `OAUTH_RESOURCE`. RS256 is accepted only for the configured Descope project **and** its expected audience (`DESCOPE_AUDIENCE`, default the project id).
- Store machine calls require `x-store-assertion` (HMAC of the tenant, audience `spineworkspace-store`, expiry). `x-tenant-id` cannot select a different tenant.
- Platform credentials are resolved by Gateway `/api/v1/workbench/actor`. The platform profile is derived from Gateway-verified membership roles: only `owner`/`admin` reach `admin`; a plain member is `member` and cannot disconnect tenant-wide shared connections. Missing Gateway configuration fails closed. The source-literal session secret fallback is gone.
- Marketplace `src/app/api/marketplace/connections` uses the authenticated tenant. `?tenant=` may only match it.

## Proof

| Check | Result |
| --- | --- |
| Store, token authority, platform credential vitest | 27/27 pass |
| Platform connections DELETE + profile mapping vitest | 10/10 pass |
| Marketplace tenant assertion vitest | 3/3 pass |
| Gateway membership, external workspace, migration 023 vitest | 15/15 pass |
| `tsc --noEmit -p services/store/tsconfig.json` | clean |
| `pnpm --filter @spineworkspace/platform exec tsc --noEmit` | 1 pre-existing error in `packages/config/src/expand-config-fabric.ts` (TS2322); none in touched files |
| `node scripts/check-architecture-boundaries.mjs --strict` | pass |

Covered rejects: unsigned JWT, wrong HS256 issuer, wrong audience, expired JWT, Descope issuer for another project, Descope token for another application audience, `DESCOPE_AUDIENCE` mismatch, expired store assertion, tenant-a assertion presented as tenant-b, missing principal, revoked membership, Gateway unset, Gateway unreachable. Covered grants: only owner/admin membership disconnects shared connections; member and legacy-operator DELETE are 403.

## Not proven

- Workers were not redeployed. TEST and production still run the previous Store and platform builds.
- Descope management health and T1–T3 remain NO-GO.
- A holder of `SERVICE_SECRET` can still mint a store assertion until it expires.
- D1 migration 023 is still not applied.
- Platform roles are derived at sign-in; mid-session role changes are not re-checked.

## Invariant

Verified principal and verified membership produce the tenant and the authority. A header, query parameter, unsigned token, or default profile does not.