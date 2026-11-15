# core-engine refuses ungoverned execution — 2026-11-13

`services/core-engine` `POST /v1/execute` accepted any valid payload and answered `status: "completed"` with `applied: true`. It called neither Governance nor Hermes, read nothing back from a provider, and used the tenant `"default"` when the caller sent none. The route now answers `410` with the error code `ungoverned_execution_refused` for every call. `/health` is unchanged.

## What was checked

- `pnpm --filter @spineworkspace/core-engine test` — 4 passed. The route refuses with and without a tenant header, and refuses an unparseable body the same way. The response carries no `status`, `execution_id`, or `result`.
- `pnpm --filter @spineworkspace/core-engine typecheck` — clean.
- Repository search for callers of this route — none. The loader posts to `${CORE_ENGINE_URL}/events`, a path this service does not define, and no configuration file in the repository sets `CORE_ENGINE_URL`.
- `pnpm run check:architecture` — exit 0. `node --test scripts/release/circleci-release-plan.test.mjs` — 77 passed, including the assertion that `core-engine` is not a mapped release target.
- Read-only Cloudflare lookup of the Worker `spineworkspace-core-engine` — the deployed bundle contains the earlier `/v1/execute` route, the Worker is tagged production, and its `workers.dev` address is enabled.

## What this does not prove

- The deployed Worker is not changed by this commit. `core-engine` is outside the release plan, so the earlier route stays reachable until the Worker is updated, disabled, or deleted as a separate approved action.
- The deployed route was not called.
- What the loader's `CORE_ENGINE_URL` resolves to in a deployed environment was not established.
