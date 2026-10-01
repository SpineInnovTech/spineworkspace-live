# Gateway deploy boundary

**Date:** 2026-10-01
**Trace:** SPINE-OPS
**Status:** Proven locally

## Rule

Gateway is a long-lived trust boundary. Application builds consume it; they do not recreate it. Only a deliberate Gateway change may produce a new Gateway deployment.

## What this change proves

- `scripts/gateway/deployment-guard.mjs` hashes Gateway source, bundled admin/billing/tenants, direct workspace packages, and gateway-named SQL migrations. Apps, docs, marketing, unrelated packages, and `pnpm-lock.yaml` are outside the hash.
- A matching `sourceConfigHash` in `docs/operations/gateway-deployment-record.json` prints `SKIP DEPLOY`. An empty recorded hash allows a deployment.
- `scripts/release/deploy-platform.sh --service core` no longer includes the Gateway. `--service gateway` runs the guard before validation and writes the deployment record only after a real publish.
- `scripts/detect-deploy-targets.sh` omits the Gateway for lockfile and unrelated package changes, and includes it for Gateway-surface paths.
- `.github/workflows/build.yml` and `.github/workflows/deploy-services.yml` do not select the Gateway. `.github/workflows/deploy-gateway.yml` is `workflow_dispatch` only, requires production confirmation and evidence, smokes `/health`, and rolls back when that smoke fails.

## Local checks

- `node --test scripts/gateway/deployment-guard.test.mjs` — 4/4 pass
- `node scripts/check-deployment-policy.mjs` — passed; no publishing workflow runs on push
- `scripts/detect-deploy-targets.sh` on a fixture: lockfile-only output has no `gateway`; a `services/gateway` change outputs `["gateway"]`; a `packages/types` change appends `gateway` to the non-gateway worker list
- `node scripts/gateway/deployment-guard.mjs --environment prod` — `DEPLOY` because the recorded prod hash is null (`inputCount` 442)
- `validate-platform-deployment.sh --environment prod --service gateway` — passed. Isolation reports `OK mcp-connector isolation (mcp-connector-test != spineworkspace-mcp-connector)`.

## MCP Connector identities

The isolation check no longer expects the retired pair `mcp-connector-test` / `mcp-connector-prod`. It expects the workers Wrangler and the Gateway mesh actually bind:

- test: `mcp-connector-test` on `mcp.test.spineworkspace.com`
- prod: `spineworkspace-mcp-connector` on `mcp.spineworkspace.com`

`spineworkspace-mcp-connector-prod` is not a live worker. Renaming prod to that name would orphan the worker Gateway already binds. The check still requires the two names to differ, their D1/KV/queue/service targets to be disjoint, no test binding to the prod worker, no prod binding to a `-test` worker, and distinct routes.

## Baseline promotion

Not performed. The deployment record stays null. A later explicit promotion still requires `--confirm-production`, a `/health` smoke, and a committed record before identical trees skip.

An earlier cloud-agent dry-run failed while resolving `zod` and `@spineworkspace/*` because that environment had not run `pnpm install`. That was not a Gateway source defect. After `bash .cursor/cloud-agent-install.sh`:

- `pnpm exec wrangler deploy --dry-run -c wrangler.toml --env prod` from `services/gateway` — exit 0
- Total Upload: 2162.02 KiB / gzip: 407.99 KiB
- Prod bindings present include `SPINE`, `HERMES`, `MCP_POOL`, and `MCP_CONNECTOR` → `spineworkspace-mcp-connector`
- `--dry-run: exiting now` — nothing published

Manual dry-runs from `services/gateway` must pass `-c wrangler.toml`. Without it, Wrangler selects the repo-root config, which has no prod environment. `scripts/release/deploy-platform.sh` already passes `-c`.

## What this does not prove

- No Cloudflare publish was performed.
- Production traffic, bindings, and routes were not observed.
- The initial record stores null hashes, so the first explicit promotion is still allowed. After that promotion the record must be committed for later builds to skip.
