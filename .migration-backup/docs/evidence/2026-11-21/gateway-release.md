# Gateway release from main, and PostgreSQL owner schema pg-113

Date: 2026-11-21. Founder-approved direct release from a Claude Code cloud session (CI runners
unavailable, as on 2026-11-20).

## Schema (approved: pg-113 only)

- Read-only preflight with the release planner against the production Hyperdrive origin
  (`ep-polished-meadow-awdoz02w`, `neondb`), over Neon's HTTPS SQL endpoint: all 6 PostgreSQL owner
  migrations were absent, all D1 owner migrations applied, nothing refused.
- Restore point first: Neon branch `br-wandering-butterfly-aws6yg7c` from `br-empty-dream-aw2o2h90`
  at LSN `0/AFC8528`.
- Applied `pg-113-canonical-intake-receipts` only (hash-pinned; planner-parsed statements; one
  transaction, `lock_timeout 5s`). Planner readback for `gateway`: `READY_NO_CHANGES`.
- Still absent, not approved: pg-100, pg-110, pg-111 (both), pg-112 (pipeline, intelligence).
- Evidence: [pg-113-applied.json](pg-113-applied.json).

## Gateway

- `spineworkspace-gateway` `4985c026` (2026-11-10) -> `b5bb5afc` from `main` `215edf8c`.
- Gates: `release:check`, deployment policy, architecture, Gateway tests (1731 passed), dry run.
- After release: `verify-deployment.sh` (strict), web smoke, platform smoke, both MCP endpoints.
- The platform smoke on `main` (since `ac831f32`) checks the new Console sign-in on
  platform.spineworkspace.com, whose frontend is still the 2026-11-10 build; it fails with or
  without this release. The gate used the smoke from `ac831f32~1`, which matches the deployed
  frontend and passed before and after.
- First attempt was rolled back automatically by that smoke; the local deployment record was
  restored before the second release.
- Rollback: `wrangler rollback 4985c026-d455-4ac6-8515-0032ab707444 -c services/gateway/wrangler.toml --env prod`.

## Live result

Connections and organization installations answer (200). Access grants answer
`503 access_grants_unavailable` (fail closed): they need `TENANTS_GATEWAY_ASSERTION_SECRET` on the
Gateway, the matching `CONTEXT_GATEWAY_ASSERTION_SECRET` on Tenants, and a Tenants release.

## Access grants: Tenants schema, shared secret, Tenants release, Gateway fix (later the same day)

Founder-approved in sequence after the release above.

- Tenants D1 owner schema on `782ba037` (Gateway membership database): 52 objects (13 tables, 14
  indexes, 23 triggers on the new tables only) and `tenants.operator_revision INTEGER NOT NULL DEFAULT 0`.
  D1 Time Travel bookmark taken first. SQL from `production-tenants-schema.mjs`'s own
  `reviewTenantsInventory()` over a fresh preflight (schema hash checked), one D1 request; the
  apply step's CI-only guard was not spoofed. Readback: nothing missing.
- One new random assertion secret, set as `CONTEXT_GATEWAY_ASSERTION_SECRET` on Tenants and
  `TENANTS_GATEWAY_ASSERTION_SECRET` on the Gateway. Not stored anywhere else.
- Tenants released from `main` `215edf8c` (`75e052a4` live since 2026-10-23 -> `98c3439d`), with
  `tenants-version` preflight and source check (`production-candidate-<sha>` message), Gateway
  health, web and platform smoke, and a membership read.
- Access grants still failed: 29 Gateway subrequests used `redirect: "error"`, which Workers rejects
  when the Request is built (confirmed in workerd at the Gateway's compatibility date). Fixed on
  `main` `43accac0` (`redirect: "manual"`, guard test) and the Gateway released again
  (`3bb509fe` -> `6a8d6887`), same checks. Access grants, API keys and domain roles now answer 200.
- The same `redirect: "error"` pattern remains in apps/platform, govern, intelligence, pipeline,
  signals, hermes, connector, web, marketing and packages/connectors.
- Receipt: [tenants-and-gateway-fix-receipt.json](tenants-and-gateway-fix-receipt.json).

## Redirect fix in the remaining Workers code (later the same day)

- `a088b29c` on `main`: `redirect: "manual"` in govern, signals, hermes, intelligence, pipeline,
  connector, packages/connectors, apps/platform, apps/web and apps/marketing (37 files);
  apps/vercel-connect left alone (Vercel Node runtime). New `pnpm check:workers-redirect-mode`.
- Released from `main` (only change since 2026-11-20 for these services): govern, signals, hermes;
  gateway health, web and platform smoke, both MCP endpoints passed.
  Receipt: [redirect-fix-release-receipt.json](redirect-fix-release-receipt.json).
- Still to release with the fix: pipeline and intelligence (pg-100 to pg-112 not approved),
  connector (vault secrets), and the platform, web and marketing frontends (asset upload).
- Pre-existing test failures, unchanged by this work: apps/platform `provisioned-catalog`,
  apps/web `m2-onboarding-stress-challenge` (4).
