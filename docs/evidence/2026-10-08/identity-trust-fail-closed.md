# Evidence — identity trust fail-closed (2026-10-08)

Redaction-first. No secret values.

## Scope

Close the remaining identity-trust contradictions on `fix/many-to-many-tenant-membership` after the many-to-many membership commit:

- Store bearer tokens are signature-checked before claims are read.
- Store machine calls require `x-store-assertion` (HMAC of the tenant, audience `spineworkspace-store`, expiry). `x-tenant-id` cannot select a different tenant.
- Platform credentials are resolved by Gateway `/api/v1/workbench/actor`. Missing Gateway configuration fails closed. The source-literal session secret fallback is gone.
- Marketplace `src/app/api/marketplace/connections` uses the authenticated tenant. `?tenant=` may only match it.

## Proof

| Check | Result |
| --- | --- |
| Store, token authority, platform credential vitest | 24/24 pass |
| Marketplace tenant assertion vitest | 3/3 pass |
| Gateway membership, external workspace, migration 023 vitest | 15/15 pass |
| `tsc --noEmit -p services/store/tsconfig.json` | clean |
| `node scripts/check-architecture-boundaries.mjs --strict` | pass |

Covered rejects: unsigned JWT, wrong HS256 issuer, wrong audience, expired JWT, Descope issuer for another project, expired store assertion, tenant-a assertion presented as tenant-b, missing principal, revoked membership, Gateway unset, Gateway unreachable.

## Not proven

- Workers were not redeployed. TEST and production still run the previous Store and platform builds.
- Descope management health and T1–T3 remain NO-GO.
- A holder of `SERVICE_SECRET` can still mint a store assertion until it expires.
- D1 migration 023 is still not applied.

## Invariant

Verified principal and verified membership produce the tenant. A header, query parameter, or unsigned token does not.
