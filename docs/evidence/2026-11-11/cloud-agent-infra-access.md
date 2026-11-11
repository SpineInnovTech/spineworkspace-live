# Cloud agent infrastructure access and dev deploy credential routing

Date: 2026-11-11 · Trace: SPINE-OPS, SPINE-SEC · Redaction: names and statuses only; no values.

## Changes

1. `scripts/check-test-deployment-access.mjs` resolved every release target's
   TEST lane as `env.test`. The release planner (`releaseEnvironment()` in
   `scripts/release/circleci-release-plan.mjs`) deliberately maps
   `mcp-gateway` TEST to `env.staging` (production `env.production`), and its
   validator requires the `-staging` suffix. The preflight therefore aborted
   with `preflight_configuration_failed` / `invalid_test_target` before any
   read. It now reuses `releaseEnvironment()`, so both share one lane model.
   No `env.test` was added to `apps/mcp-servers/wrangler.toml`: that would have
   introduced a second, unplanned Worker identity.
2. `deploy-dev-live → deploy-release` had no context, and the CircleCI project
   has no environment variables, so a live non-production publish had no
   Cloudflare credential. It now uses the restricted `spineworkspace-dev`
   context. `release-validate` receives none, mirroring the Vercel dev rule.
   Dry runs are unchanged, so a missing context cannot break them.

## Proof (run in a Claude Code cloud session)

- Access-check suite: 13/13 pass. The new mcp-gateway case fails (12/13) with the old resolver.
- `scripts/circleci/required-gates.test.mjs`: 10/10 pass, including the new credential-boundary test.
- Deployment-policy, evidence, publish-dev, production-boundary, gate-parity
  and access-check suites together: 107/107 pass; `check:deployment-policy` passes.
- Live read-only preflight (Cloudflare account token and Infisical MCP, both
  proxy-injected) now completes instead of aborting:
  - vault: all 5 assertion keys `vault_access_verified`
  - D1 and Queues: `read_verified`, none missing
  - Workers: 28 TEST Workers absent, including `spine-mcp-gateway-staging`
  - KV: the mcp-gateway staging namespace is absent
  - configuration issues: none

CircleCI inventory by name (API read): the project has no environment variables.
Contexts: `spine-production` (Cloudflare and GitHub), `spineworkspace-vercel-dev`
(Vercel), and `circleci-agents` (empty and unused). `spineworkspace-dev` does not exist yet.

## Boundary

- No deployment, pipeline trigger or CircleCI mutation was performed.
- `deploy-dev-live` fails until an owner creates `spineworkspace-dev` with a
  dev-scoped `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID` from `iw-providers`.
- The preflight now reports `preflight_blocked`. That reflects the actual state:
  the TEST Worker fleet and the mcp-gateway staging KV are not deployed. It is
  not a fault in the check.
- Pages `VITE_*` project variables are still unset; Pages builds are not covered here.
