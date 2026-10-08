# Seeded UAT demo tenant (TEST lane only)

A repeatable, clearly-labelled **demo fixture tenant** that lets any-user signup →
onboarding → Work → renewal-risk be walked on the TEST lane **without** Customer Zero
data and **without** deciding the CZ canonical workspace_id (Gate 4 A/B/C stays on hold).
This is not formal UAT-0 and does not freeze anything.

| Item | Value |
| --- | --- |
| Principal / user id | `demo-uat-acme` (`owner@demo-uat-acme.example`) |
| Tenant | `tenant-demo-uat-acme` — derived by the real `provisionExternalWorkspace` |
| Workspace | `ws-tenant-demo-uat-acme` — created by onboarding provisioning |
| Label | "Acme Robotics — DEMO (Seeded UAT fixture)" |
| Fixture markers | ids prefixed `demo-uat-acme-`; metadata/attributes `{"is_demo":true,"source":"uat_seed"}`; `source`/`source_tool` = `uat_seed` |
| D1 | `integratewise-spine-test` / `a57dcbee-…` only (hard-guarded) |

## Commands (repo root, OAuth wrangler)

```bash
pnpm exec tsx scripts/uat/seed-demo-tenant.ts --oauth            # seed (idempotent)
pnpm exec tsx scripts/uat/seed-demo-tenant.ts --oauth --counts   # per-table counts
pnpm exec tsx scripts/uat/seed-demo-tenant.ts --oauth --reset    # delete ONLY tenant-demo-uat-acme rows
pnpm exec tsx scripts/uat/seed-demo-tenant.ts --print-sql        # inspect domain SQL
# Provision through the HTTP onboarding route instead of the function
# (needs a gateway with DEMO_AUTH_SECRET; gateway-test does not have one today):
DEMO_AUTH_SECRET=… pnpm exec tsx scripts/uat/seed-demo-tenant.ts --oauth --provision=gateway --gateway-url <url>

# Any-user dry run (step table JSON)
pnpm exec tsx scripts/uat/dry-run-demo-tenant.ts --gateway-url https://gateway.test.spineworkspace.com --no-auth
UAT_BEARER=<descope session jwt> pnpm exec tsx scripts/uat/dry-run-demo-tenant.ts --gateway-url https://gateway.test.spineworkspace.com
```

`--oauth` drops `CLOUDFLARE_API_TOKEN` (the env token has no D1 scope) so wrangler uses OAuth.

## Guards (`scripts/uat/test-lane-d1.ts`)

- D1 name **and** uuid pinned to the test D1 and re-verified via `wrangler d1 info`; the prod D1 uuid is denylisted.
- Refuses `--env prod|production`, `ENVIRONMENT/CLOUDFLARE_ENV=prod*`, any prod gateway host.
- Every write statement is linted: must contain the demo tenant literal, must not mention
  `iw-customer-zero`, and every DELETE must carry a predicate.
- Each run prints a Customer Zero fingerprint (row counts) before/after and fails if it changes.

## What is seeded

Provisioning (real code): `tenants`, `tenant_users` (owner), `workspaces`, `tenant_spine_config`.
Domain fixtures (direct SQL — no API exists yet): 3 accounts (Northwind at-risk, health 38,
renewal in 21 days; Globex watch; Initech healthy), 3 renewals, 3 health signals, 1 SLA ticket,
1 contact, 1 goal + 1 KPI (GRR target 92%, current 87.5%), work item + task, links,
`entity_spine` mirrors, `spine_relationships`, `source_links`, `tenant_view_registry`
(`accounts`, `tickets`; package `demo-uat-renewal-risk`), `active_work_context`
(focus Northwind), `decide_data` goal/kpi.

`--reset` also clears runtime rows written under the demo tenant (e.g. `view_context_snapshots`).
