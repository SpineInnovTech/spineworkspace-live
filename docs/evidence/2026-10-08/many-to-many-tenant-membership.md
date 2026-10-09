# Evidence — many-to-many tenant membership

**Date:** 2026-10-08
**Branch:** `fix/many-to-many-tenant-membership` (from even `dev` / `main` `891254f75`)
**Canon:** `docs/canonical/adr/ADR-2026-10-08-02-dynamic-tenant-binding-fabric.md`
**Trace:** SPINE-AUTH · SPINE-SEC

## What this proves

D1 `tenant_users` can represent one principal in more than one tenant.

- `id` is the membership row. `principal_id` is the verified person.
- Unique keys are `(tenant_id, principal_id)` and `(tenant_id, email)`.
- Migration `sql-migrations/d1/023_tenant_users_principal_membership.sql` copies existing rows, sets `principal_id` from the old row id, then accepts a second membership for the same principal and email.
- `ensureVerifiedTenantMembership` returns `{ ok: true }` or `{ ok: false, code: "MEMBERSHIP_SYNC_FAILED" }`. A rejected write does not leave an active membership row. Gateway sign-in returns 503 when that projection is required and the write fails.
- The same principal can be owner in one tenant and member in another. Updating one role leaves the other row in place.
- Deleting a membership removes that tenant only. Setting `status` to `revoked` removes it from the active set.
- First-org provisioning does not mint a tenant when the principal already has several memberships.
- Gateway, One Access, RBAC, and the tenants service read membership by `(tenant_id, principal_id)`, with `id` still matched so rows written before the column existed keep resolving.

## Local proof

- `@spineworkspace/types` `tsc --noEmit`: clean.
- `@spineworkspace/types` tenant-membership + tenant-authority: 20/20 pass.
- Gateway membership, migration, workspace, universal entry, demo harness, Descope, profile: 56/56 pass.
- Gateway auth me, OAuth, CORS: 19/19 pass.

## What this does not prove

- The migration has not been applied to TEST or production D1.
- Cloudflare production was not deployed.
- Unsigned JWT acceptance, the platform-session development secret, and marketplace trust of `x-tenant-id` are unchanged.
- Flow D lifecycle and Work-scoped Context Assembly are not certified.
- Generic multi-tenant UAT against live tenants was not run.
- Gateway `tsc --noEmit` was not re-baselined in this pass.

## Redaction

No tokens, tenant secrets, or unredacted screenshots.
