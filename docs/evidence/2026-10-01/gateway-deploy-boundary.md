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
- `validate-platform-deployment.sh --environment prod --service gateway` — `OK gateway -> spineworkspace-gateway`. The shared MCP Connector isolation check still fails on this tree (`mcp-connector-test` / `mcp-connector-prod` names). That failure predates this change and still blocks a real Gateway promotion until it is cleared.

## What this does not prove

- No Cloudflare publish was performed.
- Production traffic, bindings, and routes were not observed.
- The initial record stores null hashes, so the first explicit promotion is still allowed. After that promotion the record must be committed for later builds to skip.
