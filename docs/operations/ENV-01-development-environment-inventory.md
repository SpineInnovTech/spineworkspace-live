# ENV-01 — Development environment inventory

**Card:** ENV-01 (read-only infrastructure inventory and development configuration preparation)
**Status:** BLOCKED — configuration defect proven and guarded; resource provisioning not possible from this environment
**Source SHA:** `9f19c017e5cb3cbc1bce5336da0d8e0cb425a91d` (`dev`)
**Board commits:** `03e6214` (V1 execution board), `9f19c01` (AUTH-01 JWT hardening)
**Scope:** read-only. No Cloudflare resource was created, modified, rebound or deployed.

---

## 1. What was verified, and how

| Claim | Method | Result |
| --- | --- | --- |
| Named environments do not inherit top-level binding blocks | `wrangler deploy --env dev --dry-run` | PASS — Wrangler warns for `vars`, `kv_namespaces`, `d1_databases`, `hyperdrive`, `services`, `ai` and resolves **"No bindings found."** |
| A bare `wrangler deploy` publishes the production Worker | `wrangler deploy --dry-run` (no `--env`) | PASS — resolves Worker `spineworkspace-gateway` with 33 production binding entries |
| `[env.dev]` declares only a name | `services/gateway/wrangler.toml` | PASS — `[env.dev]` contains `name` and nothing else |
| Live Cloudflare resource inventory | — | **NOT VERIFIED** — no `CLOUDFLARE_API_TOKEN` in this environment |

The dry-run is the authoritative source for the first two rows: it is Wrangler's own
resolution of the file, not an inference from reading it.

## 2. The defect

`services/gateway/wrangler.toml` keeps its shared blocks at the top level. Those
top-level blocks are the **production** configuration: the top-level `name` is
`spineworkspace-gateway`, and the top-level D1, Hyperdrive, KV and Worker targets are
byte-identical to `[env.prod]`.

Because Wrangler does not inherit those blocks into named environments, the file has
two distinct problems:

1. **`[env.dev]` is an empty shell.** `spineworkspace-gateway-dev` resolves with zero
   vars and zero bindings. It cannot serve a request: no `NEON_AUTH_URL`, no
   `ENVIRONMENT`, no `ALLOWED_ORIGINS`, no D1, no Hyperdrive, no KV, no sibling Workers.
2. **A bare `wrangler deploy` is a production publish.** It targets the production
   Worker name with production data bindings, while the top-level `vars` carry
   `ENVIRONMENT = "dev"` and the development Neon Auth issuer. That combination —
   production data with development identity — is the most dangerous state in the file.

`scripts/release/deploy-platform.sh` already refuses `dev` as a remote target, so the
release path cannot reach either problem. Only a direct `wrangler deploy` can.

## 3. Gateway binding inventory

| Binding | Top level (bare deploy) | `[env.dev]` | `[env.test]` | `[env.prod]` |
| --- | --- | --- | --- | --- |
| Worker name | `spineworkspace-gateway` | `spineworkspace-gateway-dev` | `gateway-test` | `spineworkspace-gateway` |
| Routes | none | none | `gateway.test.` + `auth.test.` | `gateway.` + `auth.` |
| D1 `DB` | `spineworkspace-spine-cache` | **absent** | `spineworkspace-spine-test` | `spineworkspace-spine-cache` |
| Hyperdrive `HYPERDRIVE` | `41b0649f…` | **absent** | `833d7d40…` | `41b0649f…` |
| KV (6 namespaces) | prod IDs | **absent** | test IDs | prod IDs |
| Service bindings | 25 prod Workers | **absent** | ~20 test Workers | 28 prod Workers |
| `ai` | present | **absent** | present | present |
| `vars` | dev-flavoured | **absent** | complete | complete |

`[env.test]` and `[env.prod]` are complete and internally consistent. `[env.dev]` is the
only incomplete environment.

## 4. Fleet dev-lane inventory

Only 11 of the ~30 services declare `[env.dev]` at all. Of those, several resolve to the
wrong target:

| Service | `[env.dev]` name | Assessment |
| --- | --- | --- |
| `gateway` | `spineworkspace-gateway-dev` | correct name, no bindings |
| `agent-registry` | `spineworkspace-agent-registry-dev` | correct name |
| `marketplace-installation` | `spineworkspace-marketplace-installation-dev` | correct name |
| `schema-ai` | `spineworkspace-schema-ai-dev` | correct name |
| `session-logs` | `spineworkspace-session-logs-dev` | correct name |
| `workbench` | `spineworkspace-workbench-dev` | correct name |
| `integration-management-mcp` | `spineworkspace-integration-management-mcp` | **production name** |
| `mcp-pool` | `spineworkspace-mcp-pool-test` | **points at the TEST Worker** |
| `provider-management-mcp` | `spineworkspace-provider-management-mcp-test` | **points at the TEST Worker** |
| `spine` | `spineworkspace-live` | non-standard name, not `-dev` |
| `task-management` | `SCHEDULER` | **not a Worker name** (a binding name) |

The dev lane is therefore unconfigured fleet-wide, not only at the Gateway. The Gateway
is the most complete dev configuration in the repository and it is still empty.

## 5. Development dependency graph

What a functional `spineworkspace-gateway-dev` requires, in dependency order:

```
identity      NEON_AUTH_URL          dev Neon Auth project (square-cloud-14153916)
              OAUTH_ISSUER           dev issuer, distinct from auth.spineworkspace.com
              OAUTH_RESOURCE         dev resource, distinct from mcp.spineworkspace.com
              DESCOPE_PROJECT_ID     dev project, distinct from P3KIm…

data          D1  DB                 dev database, not spineworkspace-spine-cache
              Hyperdrive HYPERDRIVE  dev Neon branch pool, not 41b0649f…
              KV  RATE_LIMITS        dev namespace
              KV  SESSIONS           dev namespace
              KV  CONNECTOR_STATUS   dev namespace
              KV  SIGNAL_CACHE       dev namespace
              KV  METRICS            dev namespace
              KV  OAUTH_STATE_KV     dev namespace

runtime       ai                     AI binding
              CANONICAL_REGISTRATION_TARGET  must reference the dev Hyperdrive id

services      SPINE, PIPELINE, PIPELINE_MEMORY_REVIEW, AGENT_RUNTIME, INTELLIGENCE,
              CONNECTOR, MCP_CONNECTOR, CONNECTOR_SYNC, KNOWLEDGE, BFF,
              WEBHOOK_INGRESS, MCP_POOL, MARKETPLACE_INSTALLATION, HUB_CONTROLLER,
              ADMIN, BILLING, TENANTS, FOLDER_WATCHER, HERMES, GOVERN, CONTINUITY,
              CONTEXT_FETCH, INTEGRATION_MANAGEMENT_MCP
              PROJECTION_AUTHORITY / PROJECTION_AUDIENCE  (co-hosted entrypoints)
```

Each service target must be a `-dev` Worker. Binding any production Worker breaks
isolation; binding a `-test` Worker couples the dev lane to the test lane.

## 6. Deployment prerequisites for ENV-02

ENV-02 (isolated Development Gateway deployment) must not start until all of these hold:

1. A Cloudflare API token with read access is available to the operator, so the
   inventory in §3–§4 can be confirmed against live resources rather than the file.
2. Dev D1, Hyperdrive, six KV namespaces and the dev Neon Auth project exist and are
   recorded with their real identifiers.
3. Every service in §5 has a deployed `-dev` Worker, or is explicitly declared out of
   scope for the dev lane.
4. `[env.dev]` declares its own `vars`, `kv_namespaces`, `d1_databases`, `hyperdrive`,
   `services` and `ai` blocks.
5. `node scripts/gateway/dev-isolation-guard.mjs` exits 0.
6. A deployment marker and TLS verification are defined for the dev hostname.
7. A real QA token is accepted by the dev Gateway and rejected by test and prod.

## 7. Guard added by this card

`scripts/gateway/dev-isolation-guard.mjs` encodes the verified semantics above and fails
closed. It reports three classes of problem:

- **missing requirements** — a required binding kind or var absent from `[env.dev]`
- **production references** — a dev binding or identity var that resolves to production
- **deployment hazards** — the top-level block being the production Worker

Current result on `9f19c01`: **14 missing requirements, 0 production references,
1 deployment hazard, exit 1.** The zero in the middle is the point: dev is not dangerous
today, it is inert. It becomes dangerous the moment someone copies production identifiers
into `[env.dev]` to make it work, which is why the guard checks both directions.

Run it with `pnpm run check:gateway-dev-isolation`. It is deliberately **not** wired into
the default CI chain yet: the repository is in the failing state by design until dev
resources exist, and a permanently red gate trains people to ignore it. Add it to CI in
the same change that provisions the resources.

## 8. Cross-environment identity observation (AUTH-01)

Running the guard against the `test` environment surfaced a pre-existing identity
sharing that belongs to AUTH-01's cross-environment rejection requirement:

| Var | `[env.test]` | `[env.prod]` | Assessment |
| --- | --- | --- | --- |
| `NEON_AUTH_URL` | `ep-aged-tooth-awmhna1n…` | `ep-aged-tooth-awmhna1n…` | **identical** |
| `OAUTH_ISSUER` | `auth.test.spineworkspace.com` | `auth.spineworkspace.com` | distinct |
| `OAUTH_RESOURCE` | `mcp.test.spineworkspace.com` | `mcp.spineworkspace.com` | distinct |

`test` and `prod` resolve the same Neon Auth project (`long-lake-80169625`), so a token
minted in the test lane verifies against the production JWKS. The OAuth issuer and
resource are correctly separated, so the gap is confined to Neon Auth session tokens.

This is recorded, not changed. Separating it requires a dedicated test-lane Neon Auth
project, which is a resource change outside this card's read-only scope, and changing the
value without that project would break test authentication. It is a prerequisite for
AUTH-01's cross-environment rejection tests to be meaningful.

The top-level `OAUTH_ISSUER` and `OAUTH_RESOURCE` also equal the production values. They
are inert today because `[env.dev]` inherits nothing, but they are the values someone
would copy into `[env.dev]` to make it work — which is why the guard checks identity vars
in both directions.

## 9. AUTH-01 — the nine Gateway failures, classified and resolved

The board carried nine Gateway failures as "reproduced on baseline". They were not nine
defects. All nine were one stale-fixture problem, and all nine now pass.

**Root cause.** `verifyNeonAuthJwt` requires an `aud` claim: `audienceAllowed` returns
`false` when `aud` is absent, and the claim must equal the Neon Auth base URL or its
origin. Three test fixtures still minted session tokens without `aud`, so every token was
rejected before signature verification and the tests failed with `expected null`.

**Why the fixtures were wrong, not the verifier.** The canonical fixture in
`packages/types/src/neon-auth.test.ts` mints tokens with `aud: base` and passes. Real Neon
Auth session tokens carry `aud`. The verifier's requirement is correct; the three gateway
fixtures predated it.

**Fix.** Added `aud` to the three fixtures. No production code changed, and the verifier
was not weakened.

| File | Failures | Fix |
| --- | --- | --- |
| `src/neon-auth-principal.test.ts` | 1 | `aud: BASE` on both signed tokens |
| `src/identity-principal.test.ts` | 2 | `aud: authUrl` in the shared session fixture |
| `src/managed-connection-intents.integration.test.ts` | 6 | `aud: ISSUER` in the shared token fixture |

The signature-rejection test in `neon-auth-principal.test.ts` previously passed for the
wrong reason — it was rejected on the missing `aud` before the signature was ever checked.
With `aud` present it now genuinely exercises signature rejection.

**Result.** `pnpm --filter @spineworkspace/gateway test` → **1097 passed, 5 skipped,
0 failed** (1102 total). Baseline was 1088 passed / 9 failed.

## 10. Verification run for this card

| Check | Command | Result |
| --- | --- | --- |
| Dev isolation guard tests | `node --test scripts/gateway/dev-isolation-guard.test.mjs` | PASS 8/8 |
| Deploy guard tests | `node --test scripts/gateway/deployment-guard.test.mjs` | PASS 4/4 |
| Architecture gate | `pnpm run check:architecture` | PASS |
| Deployment policy | `pnpm run check:deployment-policy` | PASS |
| Contract parity | `pnpm --filter @spineworkspace/config-fabric test` | PASS 20/20 |
| Gateway typecheck | `pnpm --filter @spineworkspace/gateway typecheck` | PASS |
| Full Gateway suite | `pnpm --filter @spineworkspace/gateway test` | PASS 1097/1102, 5 skipped, 0 failed |
| Dev isolation guard (real config) | `pnpm run check:gateway-dev-isolation` | FAIL (expected — see §7) |
| Guard against `test` lane | `node scripts/gateway/dev-isolation-guard.mjs --environment test` | FAIL — 1 production reference (§8) |

## 11. Remaining dependencies

- **SEC-01** — exposed Neon `authenticator` credential rotation is unconfirmed. Blocked
  on incident-owner evidence; not addressed here.
- **ENV-01** — blocked on Cloudflare read access and dev resource provisioning (§6).
- **ENV-02** — not started; requires ENV-01 green.
- **AUTH-01** — JWT hardening landed in `9f19c01`; the nine baseline failures are
  resolved (§9). Environment-specific token verification and session revocation remain
  open. Cross-environment rejection is blocked on a dedicated test-lane Neon Auth project
  (§8): until `test` and `prod` stop sharing an issuer, a test token verifies in prod.
