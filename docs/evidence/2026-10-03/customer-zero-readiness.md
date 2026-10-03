# Customer Zero readiness probe (read-only)

**Date:** 2026-10-03
**Status:** Inventoried — provisioning checklist concrete
**Trace:** SPINE-OPS · SPINE-MEM
**Branch:** `cursor/spine-context-query-6413`

## Prod D1 (`spineworkspace-spine-cache`) for `iw-customer-zero`

| Item | State | Implication |
|---|---|---|
| `tenants` row | MISSING | `context:fetch` authorize fails closed (`TENANT_NOT_FOUND`) until provisioned |
| `tenant_spine_config` row | PRESENT (`autoPromote:true`, `requiresApproval:[risk]`) | Explicit tenant governance exists; promoter auto-approves non-risk, never AI-origin |
| `workspaces` row | PRESENT (`ws-iw-customer-zero`, production) | FK parent for snapshot writes exists |
| `tenant_view_registry` rows | 0 | View seed required before any fetch can authorize a view |
| `entity_spine` rows | 0 | Edge hydration pending (expected pre-C01) |
| `org_memory` rows | 12 approved + 3 staging | Continuity assembler (approved-only) has material |

## Cannots (verified, not assumed)

- Neon MCP authorizes the session but every `run_sql` returns HTTP 404
  (`mcp_auth` retried once per policy) — no direct Neon inspection from
  here.
- `spineworkspace-spine` has no workers.dev ingress (edge 404/1042),
  same as context-fetch — service-only by design, so the Neon read path
  can only be exercised through the gateway after the redeploy.
- Preflight hints confirm the eligible MCP surface (`apollo`,
  `pipedrive-openapi`, `gmail`, `google-calendar`, `iw-spine`) with
  CRM/communication connection candidates, but support (`hubspot`,
  `linear`) is ineligible/disabled there — One Access confirmation is
  mandatory before C01, and `communication.artifact_id` must be a
  permitted artifact handle, not a connection id.

## Operator provisioning checklist (derived, nothing invented)

1. Insert `tenants` row for `iw-customer-zero` (`tenant_id` set,
   `status='active'`).
2. Seed `tenant_view_registry` for the renewal-risk views (accounts +
   tickets minimum) with fetch/field/action/freshness contracts.
3. Hydrate `entity_spine` + relationships via the Pipeline (not manual
   inserts) so provenance and lineage hold.
4. Execute the gateway redeploy runbook
   (`gateway-redeploy-runbook.md`), then run C01 with One Access
   bindings for one real CRM + one real support + one permitted
   communication artifact.

## Proof

```text
D1 tenants WHERE tenant_id/slug = 'iw-customer-zero' → 0 rows
D1 tenant_spine_config → 1 row (autoPromote:true, requiresApproval:[risk])
D1 org_memory GROUP BY governance_state → approved:12, staging:3
D1 workspaces LIKE '%customer-zero%' → ws-iw-customer-zero
D1 tenant_view_registry / entity_spine counts → 0 / 0
Neon run_sql → HTTP 404 after mcp_auth (no project access)
curl spine workers.dev entity360 → edge 404/1042 (service-only)
node scripts/p0-6-preflight-hints.mjs → surface + candidates listed, support gated
```

## Boundary

Read-only recon; no rows written, no secrets accessed, no vendors
chosen. C00–C14 are not PRODUCTION PROVEN.
