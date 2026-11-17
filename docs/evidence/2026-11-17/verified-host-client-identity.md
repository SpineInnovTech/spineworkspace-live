# Verified host-client identity through One Auth (2026-11-17)

**Status:** Proven locally. Not deployed. No production data written.

**Trace:** SPINE-AUTH, SPINE-ECO, SPINE-MEM, SPINE-GOV, SPINE-SEC

**Founder decision applied:** register Hermes as a verified host client in One Auth; resolve the host only
from an authenticated, registered client binding and never from a host name in the request; keep the
initiating person, the executing host and the submitting client distinct, with separation of duties
still keyed on the person.

## What changed

| Layer | Change |
| --- | --- |
| One Auth (`services/mcp-connector/src/lib/oauth-auth-server.ts`, new `lib/host-client-binding.ts`) | Every access token now carries `client_id`, the submitting OAuth client (RFC 9068). `host_adapter` and `host_binding_id` are minted only when the tenant has exactly one active `tenant_integrations` row with `metadata.kind = "host_client_binding"` and `metadata.oauth_client_id` equal to this client, and its `provider_config_key` is a registered adapter. Machine grants with no person never get a bound host. The binding is re-resolved on every refresh, so a revoked binding drops the host at the next refresh, within the one-hour token lifetime. The legacy Grok client-id rule is unchanged. |
| Host registry (`config/hosts/host-adapters.json`) | `hermes` adapter added: `ai-agent`, auth `one-auth-oauth:host-client-binding`, no secret references. |
| Gateway (`services/gateway/src/index.ts`, `trust-headers.ts`) | Both OAuth MCP routes (`/tools`… and the `/mcp` proxy) forward the verified `client_id` claim as `x-oauth-client-id`. A caller-supplied `x-oauth-client-id` is stripped (`GATEWAY_TRUST_HEADERS`). |
| MCP Connector (`handlers/tools.ts`, `index.ts`, `continuity-bridge.ts`, `host-observation.ts`) | The actor carries `oauth_client_id`, either from a directly verified token or from the private Gateway channel. Host observation envelopes carry it in `metadata.oauth_client_id`. The `store_in_spine` receipt adds `submitted_by_client_id`, an additive change to the output schema. `host` remains the verified host or `null`. |
| Pipeline (`services/pipeline/src/host-observation-staging.ts`) | Review candidates record `initiated_by_user_id` (the person), `executing_host_id` (the verified host or `null`) and `submitted_by_client_id`. `reported_host` stays a separate, unverified label. `requested_by` stays the person, so G-41 self-approval refusal still applies to the human who initiated the action, not to the host. |
| Platform catalog (`apps/platform/lib/catalog/provisioned-catalog.generated.ts`) | Regenerated: adds the `hermes` host. It also catches up the Spine Dev MCP registration (`c5ce5e3d6b`), which had already left the committed catalog stale on `main`/`dev`. The pinned server count changes from 91 to 92. |
| Journey test (`tests/integration/host-observation-journey.test.ts`) | Stale fixture repaired: the mock token lacked `iss`, `aud` and `exp`, which have been required since `6854b40617a` (2026-11-02), so all 7 cases had been failing. The test now also asserts all four identities on the receipt, envelope, review candidate and approval record. |

The approval record for a host observation is now the review candidate after decision:
`requested_by` names the initiating person, `metadata.executing_host_id` the verified host,
`metadata.submitted_by_client_id` the client and `approved_by` the approving person. The audit row's
`decided_by` also records the approver.

## Proof (commands run in this worktree)

| Check | Result |
| --- | --- |
| `services/mcp-connector`: `npx vitest run` | 34/34 files, 504/504 tests pass |
| `services/mcp-connector`: `npx tsc --noEmit -p tsconfig.json` | exit 0, 0 errors |
| New One Auth binding cases (`oauth-code-binding.test.ts`, real handlers + SQLite) | 8 new cases pass: unbound client gets `client_id` but no host; bound client gets the host, keeps it on refresh and loses it after revocation; fails closed for an unregistered adapter, another tenant, another client, an inactive binding, two active bindings and a self-declared client name |
| Red check, binding cases against the original source | 2 of 8 fail as expected. The 6 fail-closed cases hold either way because they guard against regressions. |
| `store-in-spine-contract.test.ts` (validators populated from the real SDK discovery) | 6/6 pass, with `submitted_by_client_id` accepted by the advertised output schema |
| `host-observation-identity.test.ts` | 3/3 pass. A reported host that contradicts the verified host is still rejected. |
| `services/pipeline`: `host-observation-staging.test.ts` (reviewed production memory schema on SQLite) | 4/4 pass; red check 2/4 fail against the original source |
| `services/pipeline`: `npx vitest run` | 46 files pass, 13 skipped; 399 tests pass, 242 skipped. 1 file fails to load because of an environment issue (see below). |
| `services/pipeline`: `npx tsc --noEmit -p tsconfig.json` | exit 0 |
| `services/gateway`: `oauth.test.ts` + `trust-headers.test.ts` | 22/22 pass, including 4 new forwarding/stripping cases on both routes; red check: all 4 fail against the original source |
| `services/gateway`: `npx vitest run` | 1610 pass, 2 fail, 11 files fail to load. All failures are the environment issue below. |
| `services/gateway`: `npx tsc --noEmit -p tsconfig.json` | 0 errors in Gateway's own sources. 177 errors are in sibling services pulled in by imports, all from unresolved `hono`/`@neondatabase/serverless`/workspace packages (TS2307) and their cascading TS7006. |
| Root `npx vitest run tests/integration/host-observation-journey.test.ts` | 7/7 pass (0/7 at `HEAD` because of the stale fixture) |
| Root `npx vitest run apps/platform/lib/catalog/provisioned-catalog.test.ts` | 6/6 pass; `node scripts/catalog/build-provisioned-catalog.mjs --check` reports the catalog is current |
| `apps/web`: `lib/account-success/signup-to-continuity.test.ts` (reads the host registry) | 3/3 pass |
| `node scripts/check-architecture-boundaries.mjs` | All architecture boundaries pass (incl. R31 host adapter registrations) |
| `git diff --check`; first-line scan of every changed file | clean |

**Environment failures, classified:** `hono` and some workspace packages resolve into a sibling checkout's
`node_modules` where they are missing. This affects the Pipeline file `sectorize-canvas-read.test.ts`, the
Gateway webhook routing through `webhook-ingress`, and the Gateway integration/console files. Each is a
dependency failure, and none imports code changed here.

## Production, read-only

`spineworkspace-spine-cache` is the D1 database that MCP Connector `env.prod` binds as `DB`. It has
`tenant_integrations` with the same columns as the test fixture, and the table holds **0 rows**. After
deployment, every token will name its client and none will name a host until a tenant owner or admin
creates a binding.

## Rollout and rollback (L3: auth change)

- Every deployment order is safe because the change is additive. Old MCP Connector code ignores
  `x-oauth-client-id`. Old Pipeline code ignores the new metadata fields. Old Gateway code does not
  forward the client, so the receipt reports `submitted_by_client_id: null`.
- Before publishing, capture the current Worker versions for `spineworkspace-mcp-connector-prod`, the
  Gateway and the Pipeline. To roll back, redeploy those versions. Tokens minted with the extra claims stay
  valid for the old code, which ignores unknown claims. A `hermes` binding row is inert under old code,
  because old tokens never carry `host_adapter = hermes`.
- **Required after deployment:** a tenant owner or admin creates the Hermes binding. Hermes then signs in
  again so that its token carries `host_adapter = hermes`.

## Not proven / open

1. Not deployed. CircleCI cannot run (no plan credits), and publishing needs founder approval.
2. No binding exists. There is no binding API yet: creating one is either a reviewed one-row production
   write or a new owner/admin endpoint with an audit record.
3. `tenant_integrations` has no unique index. Gateway `integrations.ts` uses
   `ON CONFLICT (tenant_id, provider_config_key)`, which needs one; this latent defect predates this change.
   `activeHostExecutor` also reads an arbitrary row per tenant and provider. Both belong to the governed
   execution batch.
4. The trace-status lookup and the governed write (propose → approve → scoped authorization → execute →
   readback → reconcile) are not built yet.
