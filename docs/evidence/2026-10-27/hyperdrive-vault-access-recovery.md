# Hyperdrive binding and vault access recovery

Date: 2026-10-27. Base: dev merge `7e8ddabc125c1a1a824ebefeba576801d7d178f2`.
Trace: SPINE-AUTH → SPINE-OPS → SPINE-CTX.

## Changes and verified state

- Corrected Spine's production Wrangler Hyperdrive ID from the absent
  `61b606441e3946b59c8861154a315573` to the user-supplied
  `41b0649f6f274b589bccc9d2e6690637`. Cloudflare GET metadata confirms this config
  exists and the deployed `spineworkspace-spine` already binds it as `HYPERDRIVE`
  with `nodejs_compat`. This reconciles the repository with the live binding.
- Gateway already uses `pg.Client` with `HYPERDRIVE.connectionString`, bounded
  connection/query timeouts and `client.end()` in `finally`. No public SQL or
  schema-list endpoint was introduced from the sample.
- Installed official `@infisical/mcp@0.0.24` outside the checkout. The probe now
  accepts the existing managed binding `INFISICAL_API_TOEKN`, reports only its
  name, and can check the exact TEST database key through MCP with masked values.
  Only the necessary read tool is exposed. Unrelated service credentials do not
  enter the child process; proxy/CA configuration remains intact. Universal auth
  omits the unused access token, avoiding the official server's empty-token error.
- Corrected the earlier missing-token diagnosis: the managed binding exists and
  is marked ready. The scoped vault request still reports credential expiry.
  The user confirmed the replacement was saved inside Infisical, not in this
  Cloud Environment's binding. Neither this metadata nor the error establishes
  that the updated credential has reached the running environment.

## Verification

- `node --test scripts/lib/infisical-access.test.mjs`: **5 passed**, covering alias
  precedence, runtime credential boundaries, universal auth and sanitized failures.
- Gateway-configured Vitest run of `spine-postgres-client.test.ts`,
  `spine-postgres.test.ts`, and `relational-store-binding.test.ts`: **15 passed**.
- Spine `wrangler deploy --env prod --dry-run`: successful bundle with the
  supplied Hyperdrive ID; no upload or release.
- `node scripts/check-infisical-access.mjs --secret NEON_CZ_TEST_DATABASE_URL`:
  exit 3, `credential_expired`, stage `vault_request`, source
  `INFISICAL_API_TOEKN`. Error classification is bounded; it does not identify
  whether Infisical or the managed proxy produced the rejection.
- Read-only Cloudflare and Neon metadata: production origin is
  `ep-polished-meadow-awdoz02w-pooler.c-12.us-east-1.aws.neon.tech`; intended TEST
  origin is `ep-floral-mode-awdkcrir.c-12.us-east-1.aws.neon.tech`, project
  `long-lake-80169625`, branch `br-dawn-dew-aww7uyc1` (`cz-test`, archived), endpoint
  `ep-floral-mode-awdkcrir` (idle). The old TEST Hyperdrive reference
  `0a275ba61e2647efa1a47fd23dc96a35` does not exist.

## Initial blocker and continuation

**Resolved later on 2026-10-27:** the user applied the replacement to this Cloud
Environment. The scoped vault read now succeeds and isolated TEST Hyperdrive is
created and verified. See [follow-up evidence](test-hyperdrive-and-resource-reconciliation.md).
The observations below describe the initial blocked state, not the current state.

The replacement Infisical authentication credential must be applied to the running
Cloud Environment's secret binding. This session has read-only environment status
tools, not a setting-update tool. Do not retrieve the bootstrap credential from
the same vault that it is needed to unlock, or expose it in chat.

After the scoped read succeeds, validate that `NEON_CZ_TEST_DATABASE_URL` targets
the intended TEST endpoint, reconcile branch readiness, create the isolated TEST
Hyperdrive and replace the three TEST bindings. No TEST Hyperdrive, database
activation, SQL migration, Worker publication or end-to-end journey is proved by
this change. Earlier TEST-resource and frontend-publisher drafts remain separate
unfinished work. No rollback action is needed for a dry run; revert this commit
to undo its repository changes. Do not deploy the superseded missing binding.
