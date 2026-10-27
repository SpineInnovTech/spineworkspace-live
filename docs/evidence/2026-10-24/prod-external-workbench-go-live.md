# Production external login → Workbench (Account Success first projection)

**Date:** 2026-10-24
**Trace:** SPINE-AUTH, SPINE-UI, SPINE-PROJ
**GStack stage:** Think → Plan → Test → Ship (evidence) → Reflect

## Scope lock (Gate definitions)

| Gate | Environment | Persona | Milestone |
|------|-------------|---------|-----------|
| **A (primary)** | Production | Fresh external signup | Descope session → own tenant → **Account Success projection** (`projection=account-success`, accounts view) hydrates in Work — empty state is valid |
| **B (secondary)** | TEST lane only | Seeded DEMO owner (`tenant-demo-uat-acme`) | Northwind resume + compose entities — **not** seeded on prod D1 (guard in `scripts/uat/test-lane-d1.ts`) |

**Terminology:** First ship artifact is the **first projection** (Account Success), not “first Work host.” Hostnames (`account-success.spineworkspace.com`) are routing hints; success is `/workspace/work/account-success/*` or equivalent authorized compose on prod.

**Non-goals (v1):** Full renewal-risk Hermes loop, all 13 domains, mock gateway as prod proof, prod DEMO seed without ADR.

---

## Prod deploy inventory (code + operator verify)

| Layer | Worker / artifact | Repo config | Live version (operator) |
|-------|-------------------|-------------|-------------------------|
| Web | `spineworkspace-web` | [apps/web/wrangler.jsonc](../../apps/web/wrangler.jsonc) `env.prod` → `app.spineworkspace.com` + 20 work hosts | _fill after `wrangler deployments list`_
| Gateway | `spineworkspace-gateway` | [services/gateway/wrangler.toml](../../services/gateway/wrangler.toml) | _operator_
| Context | context-fetch prod binding | gateway `CONTEXT_FETCH` | _operator_
| Goals | Neon `107_goals_based_organization.sql` | [sql-migrations/107_goals_based_organization.sql](../../sql-migrations/107_goals_based_organization.sql) | _Neon branch apply status_
| Web secret | `IW_ONBOARDING_SECRET` | wrangler secret prod | _must exist for onboarding cookie_

---

## Auth entry probe (live HTTP) — 2026-10-24T21:35Z

| URL | HTTP | Notes |
|-----|------|-------|
| `https://gateway.spineworkspace.com/health` | **200** | Prod gateway reachable |
| `https://app.spineworkspace.com/login` | **200** | **Use for HTML login** (product Workbench) |
| `https://onboarding.spineworkspace.com/login` | **200** | Alternate onboarding host |
| `https://auth.spineworkspace.com/login` | **404** | OAuth/API plane — not HTML login (matches 2026-10-08 evidence) |
| `https://spineworkspace.com/login` | **200** | Marketing login entry |

**JWT audience (code):** Gateway trusted audience includes `app.spineworkspace.com` ([`services/gateway/src/index.ts`](../../services/gateway/src/index.ts) `PROJECTION_AUDIENCE` allowlist).

**Unauthenticated API:** `GET https://gateway.spineworkspace.com/api/v1/auth/me` → `{"error":"Missing or invalid Authorization header"}` (fail-closed).

**Workbench route (unauthenticated):** `GET https://app.spineworkspace.com/workspace/work/account-success/accounts` → **307** → `https://app.spineworkspace.com/login?next=%2Fwork%2Fdomains%2Fcustomer-success%2Faccounts` (login gate before projection; `next` uses customer-success domain alias).

---

## TEST lane API (T2)

**Agent environment:** `gateway.test.spineworkspace.com` did not resolve (DNS) from the certification runner — automated `dry-run-demo-tenant.ts` could not complete here.

**Operator commands (founder machine / VPN):**

```bash
# Unauthenticated contract (401/BLOCKED expected on protected steps)
pnpm exec tsx scripts/uat/dry-run-demo-tenant.ts \
  --gateway-url https://gateway.test.spineworkspace.com --no-auth --persona new
pnpm exec tsx scripts/uat/dry-run-demo-tenant.ts \
  --gateway-url https://gateway.test.spineworkspace.com --no-auth --persona demo

# Authenticated (preferred)
eval "$(bash scripts/uat/load-identity-from-vault.sh)"   # if configured
pnpm exec tsx scripts/uat/run-dry-run-with-descope-otp.ts \
  --gateway-url https://gateway.test.spineworkspace.com --persona new
pnpm exec tsx scripts/uat/run-dry-run-with-descope-otp.ts \
  --gateway-url https://gateway.test.spineworkspace.com --persona demo
```

**Gate B seed (TEST D1 only):** [`docs/operations/seeded-uat-demo-tenant.md`](../../operations/seeded-uat-demo-tenant.md).

---

## Prod Gate A API (T1)

**Script (new):** [`scripts/uat/prod-gate-a-projection-smoke.ts`](../../scripts/uat/prod-gate-a-projection-smoke.ts)

```bash
UAT_BEARER='<descope session jwt>' pnpm exec tsx scripts/uat/prod-gate-a-projection-smoke.ts --confirm-prod
```

Steps: `auth/me` → `entry` → `projections/profile` (account-success) → `projections/compose/account-success`.

**Status:** Not run in agent session (no `UAT_BEARER` in environment). **Pending** operator run after fresh signup or test user login.

---

## Prod browser (T3)

**IronBee DevTools MCP:** not available in this Cursor session (`ironbee-dt-browser` namespace absent). Per workspace rules, Cursor built-in browser was not used.

**Status:** **Pending** — founder/QA must run: app login → complete onboarding → `/workspace/work/account-success/accounts` (or post-login `next` target) with screenshot + console check.

---

## Automated proof (local) — T5

| Check | Result |
|-------|--------|
| `pnpm --filter @spineworkspace/spine-schema test` (incl. goal-progress) | **180/180 pass** |
| `pnpm --filter ./apps/web exec vitest run` projection-route-runtime, work-context-rail, workbench-scoped-context-ribbon | **8/8 pass** |
| `pnpm --filter @spineworkspace/web typecheck` | **clean** |

---

## Code vs deployed

| Check | Code status | Deployed status |
|-------|-------------|-----------------|
| Account Success projection route | Implemented | Browser/API proof required |
| External `provisionExternalWorkspace` | Implemented | Prod gateway |
| Goals ribbon + spine goals BFF | Implemented (WIP branch) | Neon 107 + spine routes operator |
| Gate B DEMO seed | TEST D1 scripts | TEST only |

---

## Release decision

| Gate | Status | Evidence |
|------|--------|----------|
| **A — prod external → Account Success projection** | **In progress / Pending** | Prod gateway + login URLs probed; API smoke script added; browser + `UAT_BEARER` smoke not run |
| **B — DEMO seeded (Northwind)** | **Pending on TEST** | Run authenticated dry-run + seed on founder machine; **not** on prod D1 |

**Traceability:** **Integrated** (code + local tests) — not **Release-ready** until Gate A browser + prod API smoke pass.

**Promotion train (2026-10-24):** Active branch `feat/marketing-product-site-domain-doors` with large WIP; open PR **#665** (`fix/recover-existing-workbench` → dev). Prod Worker deploy **not performed** (founder gate per AGENTS.md). Next: land workbench/auth fixes → `dev` → `staging` → `main` → `pnpm --filter @spineworkspace/web deploy:cf:prod` with evidence update.

**Neon 107:** Present in repo; **prod apply status unverified** — operator must confirm before goals ribbon is release-critical.
