# Evidence: context-fetch test-lane isolation (remediation part 2)

**Date:** 2026-10-05 (Asia/Calcutta / IST)  
**Branch:** `fix/context-fetch-test-isolation`  
**Base:** `da935564c` (PR #310 merge — part 1)  
**Scope:** Config-only wrangler + release validator. **No live Cloudflare publish.**  
**UAT:** Gate 1 remains **UNPINNED**. No UAT-0 / P0-6 freeze YAML edits.

## Goal

Make Gateway test-lane `release:check` green by implementing real isolation:

```
gateway-test → context-fetch-test → test D1 / test Spine / test Pipeline / isolated DO-memory / test Vectorize / assertion secret binding
```

Not:

```
gateway-test → context-fetch-test → production D1 / Spine / Pipeline
```

## Worker identity

| Env | Worker name | Declared in |
| --- | --- | --- |
| test | `context-fetch-test` | `services/context-fetch/wrangler.toml` `[env.test]` |
| prod | `spineworkspace-context-fetch` | `services/context-fetch/wrangler.toml` `[env.prod]` (unchanged) |
| gateway test | `gateway-test` → `CONTEXT_FETCH` = `context-fetch-test` | `services/gateway/wrangler.toml` `[env.test]` |
| gateway prod | `spineworkspace-gateway` → `CONTEXT_FETCH` = `spineworkspace-context-fetch` | unchanged |

`context-fetch-test` is **declared** in wrangler; it is **not** yet in `scripts/worker-inventory.deployed.txt` (not live-deployed this session).

## Binding targets (test vs prod)

| Binding | context-fetch-test | spineworkspace-context-fetch (prod) | Isolation |
| --- | --- | --- | --- |
| `DB` (D1) | `spineworkspace-spine-test` / `a57dcbee-1fe6-4e10-bad7-f2a1283ca2a1` | `spineworkspace-spine-cache` / `ed1f534a-df1e-4783-8a74-8d6d70d067ff` | disjoint IDs (existing test D1 used by gateway/pipeline/govern test) |
| `SPINE` | `spineworkspace-spine-test` | `spineworkspace-spine` | disjoint (matches `services/spine` `[env.test]` + mcp-pool test) |
| `PIPELINE` | `pipeline-test` | `spineworkspace-pipeline` | disjoint (existing inventory worker) |
| `VECTORIZE` | `spineworkspace-knowledge` | `integratewise-knowledge` | disjoint index names (knowledge-test already uses test index) |
| `MEMORY` (DO) | `ContextMemoryDO` on **context-fetch-test** | `ContextMemoryDO` on **spineworkspace-context-fetch** | worker-scoped DO namespace → isolated by worker identity |
| `CONTEXT_FETCH_ASSERTION_SECRET` | Secrets Store `1fd83fc5881e4cd296ae3c2fbe80693c` / secret name `CONTEXT_FETCH_ASSERTION_SECRET` | same store + secret name | binding declared; see secrets posture |

Gateway `[env.test]` also gained `CONTEXT_FETCH_ASSERTION_SECRET` (was prod-only) so gateway-test can sign assertions for context-fetch-test.

## Secrets posture

- **In-repo pattern:** test workers reuse the same Secrets Store id + secret **name** as prod for shared auth materials (e.g. gateway test `DESCOPE_MANAGEMENT_KEY`, `GATEWAY_CONNECTOR_AUTH_SECRET`). No separate `CONTEXT_FETCH_ASSERTION_SECRET_TEST` name exists in-repo.
- **Wired:** both `gateway-test` and `context-fetch-test` declare `[[env.*.secrets_store_secrets]]` for `CONTEXT_FETCH_ASSERTION_SECRET`.
- **Operator still must:** confirm the secret value remains **active** in the store and is attached when `context-fetch-test` / `gateway-test` are first deployed or settings-PATCHed. Wrangler binding does not create the secret value.
- **Not done this session:** no Secrets Store create/rotate; no live worker settings PATCH.

## Validator hardening

`scripts/release/validate-platform-deployment.sh` now always checks (even for non-gateway `--service`):

1. **context-fetch isolation** — `[env.test]` name = `context-fetch-test`, ≠ prod; test/prod binding targets disjoint; test must not bind prod Spine/Pipeline/`spineworkspace-context-fetch`.
2. **gateway CONTEXT_FETCH isolation** — test target must be `context-fetch-test`, must not be `spineworkspace-context-fetch`, must differ from prod.

Negative proof (temporary retarget to prod worker): release:check failed with both the dedicated CONTEXT_FETCH isolation FAIL and shared-binding FAIL; restored to green.

## Local verification (Mac, IST)

| Command | Result |
| --- | --- |
| `pnpm run release:check -- --environment test --service gateway` | **exit 0** |
| `pnpm run release:check -- --environment test --service mcp-connector` | exit 0 |
| `pnpm run release:check -- --environment test --service intelligence` | exit 0 |
| `pnpm run release:check -- --environment test --service hermes` | exit 0 |
| `pnpm run release:check -- --environment test --service pipeline` | exit 0 |
| `node scripts/verify-gateway-bindings.mjs` | PASS (23/23) |

## Still needs Cloudflare provision / deploy (Gate 2 path)

Config isolation is complete; **live** test lane still needs operator deploy (out of scope for this PR — no `dry_run=false` publish):

1. **Deploy** `context-fetch-test` — `wrangler deploy --env=test` from `services/context-fetch` (or approved MCP deploy path).
2. **Ensure** `spineworkspace-spine-test` is live (spine wrangler `[env.test]`). Inventory snapshot currently lists legacy `integratewise-spine-test`; gateway-test still binds that legacy name for its own `SPINE`. Context-fetch-test binds the wrangler-canonical `spineworkspace-spine-test`. If that worker is missing live, deploy spine `--env=test` (or retarget only after confirming identity — do not invent UUIDs).
3. **Bind** `CONTEXT_FETCH_ASSERTION_SECRET` on the live `context-fetch-test` (+ confirm `gateway-test` has it after next gateway-test deploy).
4. **Apply** D1 migrations for context-fetch against `spineworkspace-spine-test` if view/cache tables are not already present on that DB.
5. **Refresh** `scripts/worker-inventory.deployed.txt` after deploy (`check-worker-identity.mjs --refresh`) so inventory lists `context-fetch-test`.
6. **Redeploy** `gateway-test` so the live `CONTEXT_FETCH` service binding matches wrangler (`context-fetch-test`).

## Gate / UAT posture

- **Gate 1:** remains **UNPINNED** until this PR merges **and** full test-lane `release:check` stays green **and** real deploy of `context-fetch-test` (+ gateway-test retarget) lands.
- **Gate 2:** blocked on the provision/deploy list above after merge.
- **No** freeze YAML rewrite; **no** invented Work/goal/user IDs; **no** invented Cloudflare resource UUIDs (D1/Vectorize/Secrets Store ids reused from existing sibling test/prod wrangler).

## Out of scope

- Live Cloudflare publish
- UAT-0 / P0-6 freeze edits
- Renaming prod `spineworkspace-context-fetch`
- Resolving gateway-test's separate legacy `SPINE` → `integratewise-spine-test` vs `spineworkspace-spine-test` drift (pre-existing; not introduced here)
