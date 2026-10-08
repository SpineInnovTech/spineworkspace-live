# T1 — TEST lane UAT evidence (2026-10-07)

**Certification SHA:** `690d9a35de2c1ea192cd4dd0feb27dbeaeb55834`  
**Live gateway revision (loopback deploy):** `5d8509f1-ed3b-43e2-b54b-5e4214ed8a1e`  
**Tier posture:** **NO-GO** — mandatory dry-run steps require a valid session (`UAT_BEARER` or `DEMO_AUTH_SECRET` aligned on `gateway-test`)

## Completed (in-repo + operator deploy)

| Gate | Evidence | Result |
| --- | --- | --- |
| Projection / fabric alignment | `t1-fabric-check-post-pa-loopback.log`, `t1-fabric-check-post-alignment.log` | **PASS** — `SPINE_ENV=test pnpm fabric:check`; no external `PROJECTION_AUTHORITY` binding |
| Deploy readiness | `t1-deploy-readiness-post-pa-loopback.json` | **PASS** — `ready_for_deploy_attempt: true` (PA omitted; loopback documented in `verify-gateway-bindings.mjs`) |
| Gateway deploy | `t1-gateway-test-deploy-projection-align.log`, `gateway-deployment-record.json` | **PASS** — version `5d8509f1-ed3b-43e2-b54b-5e4214ed8a1e`; `enable_ctx_exports` loopback path |
| Revisions (partial) | `p0-6-test-runtime-revisions-final.json`, `p0-6-test-runtime-revisions-post-loopback-deploy.json` | **9/9** prior archive + post-deploy gateway pin |
| Seed counts | `t1-seed-demo-tenant-counts-post-loopback.log` | **PASS** — demo tenant rows present; CZ fingerprint unchanged |
| Operator Descope project id | `t1-operator-descope-cf-check.md` | **PASS** — `P3KIm…` matches `config/environments/test.yaml` |
| UAT dry-run `demo` (no auth) | `t1-dry-run-demo-persona-live-2051.json` | **0 PASS / 0 FAIL / 10 BLOCKED** — no token in agent shell |
| UAT dry-run `demo` (demo-harness, prior) | `t1-dry-run-demo-persona-post-loopback.json` | **FAIL** — worker rejected token (`Invalid Descope session token`); **`DEMO_AUTH_SECRET` mismatch or unset locally** |

## Blockers (T1 GO)

1. **Session for dry-run** — Export `UAT_BEARER` (Descope session JWT for `P3KIm…` project) after **`DESCOPE_MANAGEMENT_KEY` rotation** in Infisical, **or** align local `DEMO_AUTH_SECRET` with the worker secret on `gateway-test` and re-run demo-harness dry-run.
2. **Live re-proof after `5d8509f1`** — Prior matrix (`t1-dry-run-demo-persona.json`) showed **503 PROJECTION_AUTHORITY** and continuity gaps; loopback deploy is intended to clear (1); **mandatory steps not re-run with valid auth on this revision**.

## Commands (operator)

```bash
unset CLOUDFLARE_API_TOKEN
pnpm run release:deploy -- --environment test --service gateway --allow-wrangler-warnings
pnpm exec tsx scripts/uat/seed-demo-tenant.ts --oauth --counts
UAT_BEARER=<jwt> pnpm exec tsx scripts/uat/dry-run-demo-tenant.ts --gateway-url https://gateway.test.spineworkspace.com
DEMO_AUTH_SECRET=<worker-secret> pnpm exec tsx scripts/uat/dry-run-demo-tenant.ts --gateway-url https://gateway.test.spineworkspace.com
```

## Boundary

TEST lane only; not staging→main release. Overall TEST **GO** requires this tier **GO** plus T2/T3 evidence.
