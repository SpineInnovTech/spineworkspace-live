# Evidence: release:check test-lane blockers (2026-10-05)

## Goal
Unblock UAT-0 Gate 2 preflight by making `pnpm run release:check -- --environment test --service <core>` exit 0 for mcp-connector, intelligence, hermes, and pipeline. Gateway remains an explicit promotion path.

## Changes (align validators/bindings with live wrangler + inventory)
1. **mcp-connector prod identity** — `scripts/release/validate-platform-deployment.sh` expected `spineworkspace-mcp-connector`; live `services/mcp-connector/wrangler.toml` `[env.prod] name = "mcp-connector-prod"` (also in `scripts/worker-inventory.deployed.txt`). Updated comment + `MCP_PROD_WORKER`. Same stale canonical updated in `scripts/check-worker-identity.mjs` (`mcp-connector` → `mcp-connector-prod`). Did **not** rename the Cloudflare prod worker or rewrite gateway mesh bindings that still reference the legacy inventory name.
2. **intelligence test isolation** — `[env.test]` `CAPABILITY_GOVERN` → `govern-test`; `HERMES` → `spineworkspace-hermes-test` (matches hermes wrangler `[env.test]`).
3. **portable grep** — replaced `rg` in `validate-platform-deployment.sh` and `deploy-platform.sh` with `grep -Eq` / `grep -nE` / `grep -q` so cimg/node CI works without ripgrep.
4. **gateway CONTEXT_FETCH** — **BLOCKED**. Test and prod both bind `spineworkspace-context-fetch`. No `context-fetch-test` in inventory; `services/context-fetch/wrangler.toml` has no `[env.test]`. Documented in gateway wrangler; did not invent a worker.

## Verification (local Mac, Asia/Calcutta / IST)

Base tip: `c9aba1c02` (origin/main).

| Command | Result |
|---|---|
| `pnpm run release:check -- --environment test --service mcp-connector` | exit 0 |
| `pnpm run release:check -- --environment test --service intelligence` | exit 0 |
| `pnpm run release:check -- --environment test --service hermes` | exit 0 |
| `pnpm run release:check -- --environment test --service pipeline` | exit 0 |
| `pnpm run release:check -- --environment test --service gateway` | exit 1 — shared `service=spineworkspace-context-fetch` |

## Remaining blocker
- **Gateway test isolation**: needs a real `context-fetch` test worker (wrangler `[env.test]` + inventory entry) before retargeting `[env.test].CONTEXT_FETCH`. Out of scope for this PR per “do not invent a Cloudflare worker”.

## Out of scope
- No UAT-0 / P0-6 freeze YAML edits
- No live Cloudflare publish (`dry_run=false`)
- No invented Work/goal/user IDs
