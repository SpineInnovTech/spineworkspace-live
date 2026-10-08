# Evidence — Dynamic Tenant Binding Fabric

**Date:** 2026-10-08
**Branch:** `fix/dynamic-tenant-binding-fabric`
**Canon:** `docs/canonical/adr/ADR-2026-10-08-02-dynamic-tenant-binding-fabric.md`
**Trace:** SPINE-AUTH · SPINE-CAP · SPINE-GOV · SPINE-DOC

## What this proves

The product path is the generic tenant lifecycle, not a first-customer special case.

- One Access resolves tenant from verified membership. Multi-tenant principals must select. Empty membership is `TENANT_REQUIRED`, not Customer Zero.
- `ensureVerifiedTenantMembership` projects any verified Descope tenant into D1. It does not stamp `customer_zero:true`, `enterprise`, or Twin entitlement for a named tenant.
- Base Workbench and primary workspace resolution run for every tenant, including `iw-customer-zero` when that id is the membership.
- Twin handoff uses `tenants.plan` / `settings.twin_enabled` for every tenant. Customer Zero is not a bypass.
- Descope mapping no longer stamps `organizationId = spineworkspace` for Customer Zero.
- `FORBIDDEN_TENANT_FALLBACKS` remains a denylist of silent substitutions. It is not a product branch that treats Customer Zero as a different architecture.

## Local proof

- Gateway: 43/43 on membership sync, Descope mapping, workspace, Base Workbench, demo harness, universal-entry gateway isolation.
- Web session identity: 7/7.
- Tenant authority: 17/17.

## What this does not prove

- Live T1–T3 on TEST (Descope management health still unreachable).
- Multiple independently provisioned live tenants, revoked connections, or cross-tenant UAT.
- Cloudflare production deploy.
- Schema change of D1 `tenant_users.id` (currently a principal primary key; identity-layer M:N is the Descope `tenants` claim plus explicit selection).

## Redaction

No tokens, tenant secrets, or unredacted screenshots.
