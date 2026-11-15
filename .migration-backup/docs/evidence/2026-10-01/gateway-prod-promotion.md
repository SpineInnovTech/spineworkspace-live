# Gateway production promotion — 2026-10-01

## What shipped

- Worker `spineworkspace-gateway` deployed to production (Cloudflare account
  SpineWorkspace) from `services/gateway`.
- Version ID: `3a6510c3-ef14-4098-87c9-7b723cff0ace`
- Triggers deployed: `gateway.spineworkspace.com`, `auth.spineworkspace.com`
  (custom domains, unchanged targets).

## Release-gate fixes included

The promotion was blocked by three validator failures; all three were
accepted by the founder and fixed in this change.

1. `scripts/release/validate-platform-deployment.sh` — prod `*-prod` Worker
   suffix check FAIL → WARN (legacy naming accepted). 19 of 21 services'
   `[env.prod]` names lack the suffix, live custom domains point at the
   current names, and the rule appears in no canonical doc.
2. `services/mcp-connector/wrangler.toml` — `[env.prod] name` →
   `mcp-connector-prod` (the Platform Lock expectation; matches the binding
   `services/connector` already uses for prod; `mcp.spineworkspace.com` already
   targets that Worker).
3. `services/connector/wrangler.toml` — prod `INTEGRATION_MANAGEMENT`
   binding → `integratewise-integration-management-mcp-prod` (clears the
   test/prod shared-binding isolation failure).
4. `services/gateway/wrangler.toml` — prod `INTEGRATION_MANAGEMENT_MCP`
   binding → `integratewise-integration-management-mcp-prod` (same target;
   removes the dangling binding).

## Verification (real results)

- `pnpm run release:check` → `Release surface validation passed.`
- `pnpm run release:deploy -- --environment prod --service gateway --dry-run`
  → `Dry run completed without Wrangler configuration warnings; no Worker was
  published.`
- `pnpm run release:deploy -- --environment prod --service gateway
  --confirm-production` → `Uploaded spineworkspace-gateway (10.63 sec)`;
  triggers deployed; exit 0.
- `pnpm run release:verify` (STRICT=1) →
  `https://gateway.spineworkspace.com/health ... ✅`; exit 0.

## Rollback

- Config rollback: revert the 4-line diff (validator WARN line, two binding
  targets, one Worker name) — restores the prior gate and binding targets.
- Worker rollback: `pnpm exec wrangler rollback -c wrangler.toml --env prod`
  from `services/gateway` (previous Version IDs are listed by
  `wrangler deployments list -c wrangler.toml --env prod`), or re-run the
  promotion from the previous commit.

## Unresolved / notes

- `docs/operations/gateway-deployment-record.json` does not exist in the
  repository and no code references it; this artifact is the release record
  for this promotion.
- `spineworkspace-mcp-connector` (serves `mcp.spineworkspace.com`) is still
  bound by gateway/pipeline/twin prod configs but is no longer refreshed by
  mcp-connector's prod environment after the rename; those consumers pick up
  `mcp-connector-prod` only when their own configs are updated.
- No secrets appear in this artifact (redaction-first).
