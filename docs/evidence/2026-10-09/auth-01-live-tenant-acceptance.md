# AUTH-01 — Live One Access tenant acceptance (local + TEST-lane probes)

**Status:** Proven locally · TEST-lane partial (BLOCKED without `UAT_BEARER`)  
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

## Not proven

- Full multi-tenant live JWT matrix on `gateway.test.spineworkspace.com` (requires vault-backed Descope tokens for ≥2 tenants).
- T1–T3 certification, preview/prod deploy, payment-failure E2E as tenancy definition.
- G-26 compiled EffectiveConfig default fleet behavior.

## Boundary

Code status only. No production deploy. No Customer Zero promoted to default tenant semantics.
