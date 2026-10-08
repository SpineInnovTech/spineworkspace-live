# Sign-in membership — Customer Zero is not the fallback

**Date:** 2026-10-08
**Lane:** code on `docs/test-lane-certification-evidence`. Not deployed.

## Rule

Authenticated principal → verified membership → that tenant.

- Zero memberships → no tenant (`TENANT_REQUIRED`). Never `iw-customer-zero`.
- One membership → that tenant, including Customer Zero when it is the membership.
- Many memberships → selected tenant only if it is in the set; otherwise `TENANT_SELECTION_REQUIRED`.
- Email domain is not a tenant. `x-tenant-id` / `x-user-id` confirm only.

## Tree proof

| Check | Result |
| --- | --- |
| `packages/types` `tenant-authority.test.ts` | 17/17 |
| `apps/web` `session-identity.test.ts` | 7/7 |
| gateway `descope-auth` + `tenant-membership-profile` + host-key + `auth-me` | 19/19 |

## Not proven

Deployed TEST/prod gateway. T1–T3 live certification.
