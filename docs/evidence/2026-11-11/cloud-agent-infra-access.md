# Hosted fleet close-out: production-only release targets

Date: 2026-11-11 · Trace: SPINE-OPS, SPINE-SEC · Redaction: names, counts and statuses only; no values.

## Decision

The founder reaffirmed the 2026-11-03 model: production is the only hosted
Worker fleet. TEST Workers are not recreated. Live remote dev publication is
retired rather than completed. Pre-production evidence is fixtures, CI and
Vercel Preview on `dev`; hosted acceptance follows the held, reversible
production release.

Considered and rejected: rebuilding an isolated hosted dev fleet (KV, D1,
Neon branch with Hyperdrive, roughly a dozen Workers with secrets and
cross-service bindings). It doubles drift surface for a pre-customer platform.
Its one benefit, hosted authenticated acceptance before production, is
covered by the release hold and rollback.

## What was left over from the retired model

| Leftover | Effect | Resolution |
| --- | --- | --- |
| `check-test-deployment-access.mjs` inventoried `env.test` lanes | Reported 28 retired Workers and 1 KV as "missing"; before an earlier fix it aborted on mcp-gateway (`env.staging`) | Now `check-release-target-access.mjs`: production lanes via the planner's `releaseEnvironment()`, refusing release sets that `validateReleaseTargetConfigs(..., "prod")` rejects |
| `deploy_environment=dev` described as supported for gateway/intelligence/pipeline | Pipeline and intelligence have no `env.dev`. Gateway `env.dev` is a bare name that `check:gateway-dev-isolation` marks "Do not publish". `deploy-platform.sh` does not exist | `publishDev()` refuses live publication (dry runs still validate); config text corrected |
| `spineworkspace-dev` context (earlier commit in this PR) | Would have fed credentials to a path that cannot publish safely | Removed. A test asserts no dev workflow job receives any context |

## Proof (run in a Claude Code cloud session)

- Live read-only production preflight (Cloudflare account token and Infisical
  MCP, both proxy-injected): `preflight_passed`
  - 22 release targets
  - Workers 34/34 present, D1 4/4, KV 7/7, Queues 14/14
  - 5/5 assertion keys `vault_access_verified` in `iw-providers` prod
  - no production binding targets a `-test`, `-dev` or `-staging` Worker
- Live Worker inventory (names only): 52 unsuffixed (production) Workers; no core `-test` or `-dev` Workers.
- Suites: access check 13/13, publish-dev, publish-production-boundary and required-gates (84 combined), plus the policy/evidence/release-plan suites listed in the commit.

## Boundary

- No deployment, pipeline trigger or CircleCI mutation was performed.
- Target presence does not show that the deployed versions match the candidate,
  that bindings or secrets are equal, or that schemas, Hyperdrive, R2 or
  Vectorize are ready.
- Integration Management is not a registered release target, consistent with the
  separate release-coverage audit. Adding it is out of scope here.
- Root `deploy:*:dev` package scripts remain and now fail closed with the retirement message.
