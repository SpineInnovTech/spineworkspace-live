# Account Success signup to the next session

Date: 2026-11-13. Source only. No Worker deploy and no D1 apply.

## What was checked

- `pnpm --filter @spineworkspace/web exec vitest run lib/account-success/signup-to-continuity.test.ts components/onboarding/discover-onboarding.test.tsx components/l1/account-success/dashboard.test.tsx components/domain-views/dashboard-recovery.test.tsx` — 4 files, 49 tests passed.
- `pnpm --filter @spineworkspace/web exec vitest run app/api/onboarding/start-workspace/route.test.ts app/api/onboarding/start-workspace/route.adversarial.test.ts app/api/onboarding/start-workspace/tenant-selection.test.ts` — 3 files, 43 tests passed.
- `pnpm --filter @spineworkspace/gateway exec vitest run src/lovable-cloud-auth.test.ts` — 16 tests passed.
- `pnpm --filter @spineworkspace/gateway exec tsc --noEmit` — clean.
- `pnpm --filter @spineworkspace/workbench-config exec tsc --noEmit` — clean.

## Local route

Against the local web app and mock gateway, a fixture session whose profile was Customer Success called `POST /api/onboarding/start-workspace` with role `tam`, entry domain `technical-account-success`, and responsibility `tam`. The response was HTTP 200 with that projection, that responsibility, and next path `/workspace/work/technical-account-success/dashboard`. The same role `cs-manager` with responsibility `tam` returned HTTP 400 `work_role_invalid`.

Both dashboard routes responded HTTP 200 with that session. The populated mock still returns seeded account rows, so this call did not exercise the empty-home render in the browser.

## Not proven

- Migration `sql-migrations/d1/041_lovable_identity_bindings.sql` was not applied.
- No production or preview Worker was published.
- A click-through of the responsibility screen was not captured.
- Rollback is reverting this commit. Nothing was written to a live database.
