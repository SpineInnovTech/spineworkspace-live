# Customer Zero readiness probe

**Date:** 2026-10-03 (updated)
**Status:** Tenant + view registry provisioned on prod D1; context-fetch v2 live; entity hydration pending
**Trace:** SPINE-OPS · SPINE-MEM · SPINE-AUTH
**Branch:** `main`

## Prod D1 (`spineworkspace-spine-cache`) for `iw-customer-zero`

| Item | State | Implication |
|---|---|---|
| `tenants` row | **PRESENT** (`id=iw-customer-zero`, `tenant_id=iw-customer-zero`, `status=active`) | `context:fetch` authorize no longer fails `TENANT_NOT_FOUND` for canonical tenant id |
| `tenant_spine_config` row | PRESENT (`autoPromote:true`, `requiresApproval:[risk]`) | Explicit tenant governance exists; promoter auto-approves non-risk, never AI-origin |
| `workspaces` row | PRESENT (`ws-iw-customer-zero`, production) | FK parent for snapshot writes exists |
| `tenant_view_registry` rows | **2** (`accounts`, `tickets`, active) | Renewal-risk minimum views registered; fetch can authorize projections |
| `entity_spine` rows | 0 | Edge hydration pending (expected pre-C01) |
| `org_memory` rows | 12 approved + 3 staging | Continuity assembler (approved-only) has material |

## Code alignment (main)

- `services/context-fetch/src/resolve-active-tenant.ts` — hybrid lookup by
  `tenant_id`, `id`, or `slug`; canonical id preferred for view registry key
- `services/context-fetch/migrations/0003_customer_zero_tenant_and_views.sql` —
  idempotent reprovision script
- `scripts/provision-customer-zero-context-fetch.mjs` — wrangler apply helper

## Remaining operator steps

1. Populate pre-flight freeze vendor fields from One Access (support provider
   mandatory confirmation).
2. Hydrate `entity_spine` + relationships via Pipeline (not manual inserts).
3. Gateway redeploy to wire `CONTEXT_FETCH` binding (worker v2 live; routing operator-held).
4. Run C01/C14 live harnesses with real CRM + support + communication bindings.

## Proof

```text
D1 tenants WHERE id='iw-customer-zero' → tenant_id=iw-customer-zero, status=active
D1 tenant_view_registry WHERE tenant_id='iw-customer-zero' → accounts, tickets (active)
D1 tenant_spine_config → 1 row (autoPromote:true, requiresApproval:[risk])
D1 org_memory GROUP BY governance_state → approved:12, staging:3
pnpm exec vitest run services/context-fetch/src/resolve-active-tenant.test.ts — 2/2 pass
Cloudflare D1 API apply 2026-10-03 — UPDATE tenants + INSERT 2 view rows
```

## Boundary

D1 tenant/view provision is live; context-fetch worker v2
(`14507084-dc01-40d2-bc92-a31e05b96e62`) verified with `resolveActiveTenant`
in live script. Gateway CONTEXT_FETCH wiring and live C01/C14 traces remain
open. C00–C14 are not PRODUCTION PROVEN.
