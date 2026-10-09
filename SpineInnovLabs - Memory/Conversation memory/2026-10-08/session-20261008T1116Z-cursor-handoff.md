# Handoff — 2026-10-08T1116Z — many-to-many tenant membership

**Agent:** Cursor Grok 4.7
**Branch:** `fix/many-to-many-tenant-membership` (cut from even `dev` `891254f75`)
**Profile:** Development Environment
**Deployed:** unchanged. Cloudflare prod not deployed. D1 migration not applied.

## Declaration

I have read the SpineInnovLabs constitutional documents.

## Done this pass

- Membership association: `tenant_users.id` is the row; `principal_id` is the person. Unique `(tenant_id, principal_id)` and `(tenant_id, email)`.
- Migrations: `sql-migrations/d1/023_tenant_users_principal_membership.sql` and `services/tenants/migrations/0011_tenant_users_principal_membership.sql`. Existing rows keep their id; `principal_id` is backfilled from that id.
- `ensureVerifiedTenantMembership` returns an explicit result. Gateway sign-in returns 503 when a required projection write fails.
- Readers updated on Gateway (sign-in, legacy JWT, workspace, universal entry, twin handoff, workspace profile, auth signup/login), One Access, RBAC, and the tenants service.
- Tests use the real per-tenant email unique key. One principal holds owner and member roles in different tenants. Removal and revocation drop the active row.

## Not done

- Commit / PR (not requested).
- Apply the migration to TEST or production D1.
- Unsigned JWT, platform-session development secret, marketplace `x-tenant-id`.
- Flow D certification, Work-scoped Context Assembly, generic multi-tenant UAT.
- T1–T3 GO. Cloudflare prod. Slice 6.

## Proof

- types tenant-membership + tenant-authority: 20/20 pass.
- gateway membership/migration/workspace/entry/descope/profile: 56/56 pass.
- gateway auth-me, oauth, cors: 19/19 pass.

## Next

1. Commit/PR to `dev` when asked. Do not merge-up until asked.
2. Apply migration 023 on TEST D1 only when asked, then prove one principal in two live tenants.
3. Close the remaining identity-trust bypasses before Flow D UAT.

**Invariant:** compiled configuration defines platform behavior; runtime bindings define each tenant's authorized estate. Customer Zero is an ordinary tenant only when it is a verified membership.
