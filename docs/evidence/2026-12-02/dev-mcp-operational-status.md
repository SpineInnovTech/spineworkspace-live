# Developer toolchain — operational readback, 2026-12-02

Scope: the developer MCPs that the developer-profile instruction says should be recovered,
integrated and made operational. This records what is actually deployed and callable, not what a
registry entry or a README claims.

## What was read

- Cloudflare Workers list and deployments for account `3b815e3cd31a7ce892c2c65ea8873387`
  (`mcp__cloudflare__workers_legacy_scripts_list`, `workers_deployments_list`,
  `workers_secrets_list`). Secret **names** only; no value was read.
- `services/*/wrangler.toml`, `services/mcp-pool/wrangler.toml`,
  `config/capabilities/mcp-global.json`, `config/deployments/deployment-ownership.json`
  at `0872d2999`.
- Infisical `dev` and `prod` secret **names** for the project (key names printed only, values
  never read).

## Findings

| Claim | Reality |
| --- | --- |
| Dev MCP is "implemented, not deployed" (registry `state_reason`, README, instruction doc) | `spineworkspace-dev-mcp` is deployed: 8 deployments, latest `2026-11-28T09:38:58Z` at 100% traffic. |
| Dev MCP would work once bound | It has no runner: `DEV_RUNNER_URL` is empty, `DEV_RUNNER_SECRET` is not bound. Every runner-backed tool fails closed with `runner_unavailable`. |
| The Pool binding must be added | `services/mcp-pool/wrangler.toml` already declares `[[services]] binding = "DEV_MCP"` at top level and in `[env.dev]`, `[env.test]`, `[env.prod]`. |
| No public endpoint | True and unchanged: no route, `workers_dev = false`. |
| Recovered services are current | All four Workers are behind their source: dev-mcp deployed 2026-11-28 (source 2026-12-02), deployment-mcp 2026-11-24 (source 2026-11-26), provider-management-mcp prod 2026-10-23 plus `-prod` 2026-10-14 (source 2026-11-28), integration-management-mcp prod/test 2026-10-25 (source 2026-11-28). |
| Bitbucket is the canonical source | `bitbucket-pipelines.yml` exists and runs the required gates, but no Bitbucket credential exists in Infisical (`dev` 74 names, `prod` 135 names, zero Bitbucket/Atlassian), and the clone's only remotes are GitHub. The canonical source is not reachable from this environment. |
| `.mcp.json` covers the developer toolchain | It declares 12 servers and none for Bitbucket; `spine-network` and `iw-spine` are two entries for the same `https://mcp.spineworkspace.com/mcp` endpoint. |

Bound secret names on `spineworkspace-dev-mcp`: `CLOUDFLARE_API_TOKEN`,
`DEV_MCP_INGRESS_SECRET`, `OPENROUTER_API_KEY`, `SERVICE_SECRET`.

## Change in this commit

The runner's pull-request creation was GitHub-only (`api.github.com` + `GITHUB_TOKEN`). It now
follows the source of record:

- `RUNNER_GIT_PROVIDER=bitbucket` opens a draft pull request through
  `POST https://api.bitbucket.org/2.0/repositories/{workspace}/{repo}/pullrequests`, using a
  Bearer access token, or Basic auth when `BITBUCKET_USERNAME` accompanies an app password.
- `github` remains the default, so the mirror flow is unchanged.
- The Bitbucket repository argument must match `workspace/repository`; anything else is refused
  before a request is made.
- Bitbucket access tokens (`ATBB…`) join the scrubber's credential patterns, and the runner's
  startup deletes both Bitbucket variables from the child environment as it already did for
  `GITHUB_TOKEN`.

Registry and deployment-ownership prose were corrected to the readback above.

## Proof

- `cd services/dev-mcp && ./node_modules/.bin/vitest run` — 33 passed (2 files), including three
  new runner cases: Bitbucket Bearer PR, Basic app-password plus the compare-link fallback, and
  the repository-slug refusal.
- `cd services/dev-mcp && ./node_modules/.bin/tsc --noEmit` — clean.
- `node --check services/dev-mcp/runner/runner.mjs` — clean.

## Not proven

- No tool was invoked through the MCP Pool or any ingress: none is provisioned, and the runner
  does not exist, so an authenticated end-to-end call is impossible today.
- No Bitbucket call was made: no credential is available. The Bitbucket path is proven against a
  stubbed fetch only.
- The deployed Worker runs the 2026-11-28 build, not this commit. Redeploying it needs approval
  and would still not make code tools work without a runner.
- Secret values were never read; only names are recorded here.
