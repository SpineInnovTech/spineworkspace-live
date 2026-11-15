# AUTH-01 — Live One Access tenant acceptance (local + TEST-lane probes)

**Status:** Proven locally · TEST-lane sessions minted for two tenants · gateway **rejects** them (audience)
**Date:** 2026-10-09  
**Trace:** SPINE-AUTH · SPINE-CTX · SPINE-GOV · SPINE-TWIN

## Intent

Prove One Access → Gateway tenant authority → context path → governed Twin execution boundary for **more than one tenant** in automated tests, with honest TEST-lane dry-run output. Customer Zero / demo tenant are matrix members, not silent product defaults.

## Automated proof (local)

| Suite | Result |
|-------|--------|
| `services/gateway/src/context-fetch.test.ts` (tenant-a + tenant-b stamping, mismatch 403) | pass |
| `services/gateway/src/twin-machine-context.test.ts` (header mismatch + tenant-b forward) | pass |
| `services/gateway/src/platform-discovery.test.ts` (discovery does not call CONNECTOR.fetch) | pass |
| `services/gateway/src/workbench-capability-governed-tenant-denial.integration.test.ts` (JWT tenant-b vs tenant-a plan) | pass (run from `services/gateway`) |
| `services/intelligence/src/think/twin-governed-act.test.ts` (503 unbound, 409 cross-tenant) | pass |
| `services/intelligence/src/think/twin-act-governed-http.integration.test.ts` (+503 without bindings, ACT not called) | pass |
| `node scripts/check-architecture-boundaries.mjs` | pass |

Commands (recorded):

```text
pnpm exec vitest run services/gateway/src/context-fetch.test.ts services/gateway/src/twin-machine-context.test.ts services/gateway/src/platform-discovery.test.ts services/intelligence/src/think/twin-act-governed-http.integration.test.ts services/intelligence/src/think/twin-governed-act.test.ts --config vitest.config.ts
cd services/gateway && pnpm exec vitest run src/workbench-capability-governed-tenant-denial.integration.test.ts
node scripts/check-architecture-boundaries.mjs
```

## Flow D — discovery read-only (TEST-lane)

Script: `scripts/uat/auth-01-discovery-readonly-probe.ts`

```text
pnpm exec tsx scripts/uat/auth-01-discovery-readonly-probe.ts --gateway-url https://gateway.test.spineworkspace.com
```

Result (no bearer): unauthenticated discovery → **401 PASS**; authenticated probe **BLOCKED** (needs Descope session via vault — `scripts/uat/load-descope-from-vault.sh`).

Unit proof: workspace discovery handler never invokes `CONNECTOR.fetch` (`platform-discovery.test.ts`).

## Seeded UAT dry-run (TEST-lane, no auth)

```text
pnpm exec tsx scripts/uat/dry-run-demo-tenant.ts --gateway-url https://gateway.test.spineworkspace.com --no-auth
```

All persona steps **BLOCKED** at 401 — expected without `UAT_BEARER` / demo harness secret. Aligns with gap notes in `docs/evidence/2026-10-07/test-env-e2e-gap-analysis.md` (auth/me, compiled config on test lane).

## TEST-lane matrix with minted sessions (2026-10-09)

Two Descope test-user sessions were minted on the vault project (management OTP). Token values
were not printed. Login ids: `owner@demo-uat-acme.example` (demo tenant) and
`uat-new-2026-10-09@spineworkspace.test` (second test user, distinct `sub`).

| Step | Demo tenant | Second test user |
|------|-------------|------------------|
| Session mint | ok | ok |
| `GET /api/v1/auth/me` | 401 `Invalid audience` (vault project id) | 401 same error |
| `GET /api/v1/workspace/discovery` | 401, body does not mention execute/hermes/invoke | 401, same |
| Seeded dry-run (`run-dry-run-with-descope-otp.ts`) | 13/13 FAIL at 401 | 13/13 FAIL at 401 |

Unauthenticated discovery remains **401 PASS** (`scripts/uat/auth-01-discovery-readonly-probe.ts`).
Gateway `/health` is **200**.

The TEST worker still names the retired Descope project in `services/gateway/wrangler.toml`
(`[vars]`, `[env.test.vars]`, `[env.prod.vars]`). Live `auth/me` rejects the vault project's
audience. That cutover is a deploy, and this pass did not deploy.

```text
pnpm exec tsx scripts/uat/run-dry-run-with-descope-otp.ts \
  --gateway-url https://gateway.test.spineworkspace.com --persona demo
pnpm exec tsx scripts/uat/run-dry-run-with-descope-otp.ts \
  --gateway-url https://gateway.test.spineworkspace.com --persona new
pnpm exec tsx scripts/uat/auth-01-discovery-readonly-probe.ts \
  --gateway-url https://gateway.test.spineworkspace.com
```

Identity resolution for the dry-run must use the vault `DESCOPE_PROJECT_ID`. With
`INFISICAL_TOKEN` set, `resolveAuthProviderProjectId()` reads TEST YAML, which still names
the retired project, and the management key then returns Descope `E111005`.

## Not proven

- TEST-lane tenant stamping, cross-tenant denial, or discovery JSON for an accepted session.
- T1–T3 certification, preview/prod deploy.
- G-26 compiled EffectiveConfig as the fleet default. MCP-01 republication.

## Boundary

Code status only. No production deploy. No Customer Zero promoted to default tenant semantics.
