# Workbench demo spine seed → projection (2026-10-24)

**Goal:** No UI mockups — seed **Spine fabric** demo data and prove Workbench **projects** it (L1 tables, goals ribbon, compose envelope).

**Agent declaration:** Spine InnovTech constitutional documents read; continues goals go-live work.

## Two lanes

| Lane | Spine write | Workbench read | Tenant |
| --- | --- | --- | --- |
| **Local dev** | Mock gateway in-memory seeds (aligned with UAT fixture ids) | `IW_GATEWAY_URL=http://127.0.0.1:8786` | `tenant-demo` |
| **TEST** | `seed-demo-tenant.ts` (D1) + `seed-demo-tenant-neon.ts` (Neon cz-test) | `gateway.test.spineworkspace.com` + Descope session | `tenant-demo-uat-acme` |

Customer Zero Neon seed (`sql-migrations/081_neon_workbench_spine_v1_seed.sql`) remains a separate lane for `iw-customer-zero`; this evidence tracks the **labeled DEMO UAT** fixture.

## Commands

```bash
# Local — start mock gateway, then verify compose + goals + pipeline entities
node .cursor/mock-gateway.mjs
node scripts/workbench/seed-spine-demo-and-verify.mjs --local-verify

# TEST — edge + Business Context (requires wrangler OAuth + UAT_NEON_TEST_URL; never print URLs)
pnpm exec tsx scripts/uat/seed-demo-tenant.ts --oauth
UAT_NEON_TEST_URL=… pnpm exec tsx scripts/uat/seed-demo-tenant-neon.ts --apply

# Or orchestrator
node scripts/workbench/seed-spine-demo-and-verify.mjs --seed-d1 --seed-neon

# After seed, point web at test gateway and walk renewal-risk view
UAT_BEARER=<descope jwt> pnpm exec tsx scripts/uat/dry-run-demo-tenant.ts \
  --gateway-url https://gateway.test.spineworkspace.com
```

Full runbook: [docs/operations/seeded-uat-demo-tenant.md](../../operations/seeded-uat-demo-tenant.md).

## What Workbench should show (TEST after seed)

- **Work → Account Success → accounts:** Northwind / Globex / Initech (DEMO labels).
- **Renewal-risk package view:** active focus Northwind (from `active_work_context`).
- **Goals ribbon:** GRR goal evaluation when gateway returns `/api/v1/spine/goals/context` (Neon after `--apply`, or mock gateway locally).
- **Support tickets L1:** pipeline entities or spine mirrors per view config.

## Local mock alignment (code)

- `.cursor/mock-gateway.mjs` — account-success compose seeds three DEMO accounts; `/api/v1/spine/goals/context` and `/api/v1/spine/organization/profile` match gateway shape.
- `scripts/workbench/seed-spine-demo-and-verify.mjs` — orchestration + `--local-verify`.

## Proof burden

| Check | Status |
| --- | --- |
| Mock goals + compose routes | Implemented in repo |
| `--local-verify` with gateway running | Run operator-side |
| D1 + Neon seed on TEST | Run operator-side (secrets not in repo) |
| Browser Work route with IronBee | Pending when MCP available |

## Boundary

- Does **not** deploy Workers or apply migration `107` on prod.
- Does **not** replace formal Customer Zero acceptance — DEMO tenant only.
- Mock gateway is **local contract proof**, not production Spine authority.

**Trace:** SPINE-UI, SPINE-CTX, SPINE-PROJ
