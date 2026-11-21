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
