# T1 — Projection Authority (TEST inline resolvers)

**Date:** 2026-10-07  
**Branch:** `docs/test-lane-certification-evidence` (WIP)

## Problem (runtime)

Live `gateway-test` returned **503** `PROJECTION_AUTHORITY_UNAVAILABLE` on projection compose/profile steps when co-hosted resolvers were reached only via:

- broken self-service binding `gateway-test#AuthorityResolver` / `#AudienceResolver`, or
- `ctx.exports` loopback not available at runtime.

This is a **deployment/binding** issue, not config-fabric / `effective_traits`.

## Fix (in repo)

1. **`services/gateway/wrangler.toml` `[env.test.vars]`**
   - `PROJECTION_INLINE_RESOLVERS = "true"` — invoke co-hosted `AuthorityResolver` / `AudienceResolver` entrypoints in-process on the same worker when service bindings are absent.

2. **Removed `[env.test.services]` `PROJECTION_AUDIENCE`** self-binding to `gateway-test#AudienceResolver` (same failure mode as PA self-bind).

3. **`scripts/verify-gateway-bindings.mjs`** — allow `PROJECTION_AUDIENCE` missing on test (with PA), documented alongside inline/loopback.

4. **Removed** unfinished `services/gateway/src/access-policy.ts` (deferred until T1 GO).

## Local proof

```text
node scripts/verify-gateway-bindings.mjs — PASS
pnpm --filter @spineworkspace/gateway exec vitest run src/gateway.test.ts -t projection — PASS
```

## Live dry-run (2026-10-07T17:23Z, **before** resolver-order patch deploy)

Artifact: `t1-dry-run-descope-live-2026-10-07T1723Z.json`

| Area | Result |
|------|--------|
| Descope vault + OTP session | PASS (`probe-descope-mgmt` ok, `auth/me` 200) |
| Context fetch / pipeline | PASS (steps 7–9) |
| Projections 5/5b/5c/6 | **FAIL 503** `PROJECTION_AUTHORITY_UNAVAILABLE` |
| Entry 1b Northwind continuity | **FAIL** — `decision=resume` but `active_entity_id=null` (D1 drift; re-seed) |

Debug log `H5` confirms projection failure is PA unavailable, not auth (`sessionId` 2b7267).

## Code follow-up (in repo, needs deploy)

`projectionAuthorityPorts`: when `ENVIRONMENT=test` (or `PROJECTION_INLINE_RESOLVERS`), use **loopback → in-process resolvers → env binding** so broken `gateway-test#*` bindings are skipped.

## Live proof (pending operator deploy)

Deploy failed in agent shell: Cloudflare API **“No access to the specified service”** for `gateway-test` (token scope).

Operator:

```bash
cd services/gateway
# Use account token with Workers deploy on gateway-test
pnpm exec wrangler deploy --env test --config wrangler.toml
```

Then T1:

```bash
set -a && source .envrc.local && set +a
eval "$(bash scripts/uat/load-identity-from-vault.sh)"
pnpm exec tsx scripts/uat/run-dry-run-with-descope-otp.ts \
  --gateway-url https://gateway.test.spineworkspace.com
```

Record worker **version id** and dry-run JSON under `docs/evidence/2026-10-07/`.

## Success criteria

- No mandatory dry-run step **503** `PROJECTION_AUTHORITY_UNAVAILABLE`.
- Continuity step **1b** PASS (separate CONTINUITY binding — trace if still FAIL after PA green).

## Boundary

Does not enable `effective_traits` runtime enforcement. Does not deploy `projection-test` as external PA (TEST lane remains co-hosted on gateway).
