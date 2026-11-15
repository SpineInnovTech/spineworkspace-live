# Creamy load, then full sync in 12 hours

Date: 2026-11-13. Source only. No Worker deploy and no migration apply.

## What was checked

- `pnpm exec vitest run services/connector-sync/src/initial-data.integration.test.ts services/connector-sync/src/readiness.test.ts services/gateway/src/auth-signup.test.ts` — passed inside the combined 5-file run (48 tests).
- `pnpm --filter @spineworkspace/web exec vitest run lib/account-success/signup-to-continuity.test.ts components/onboarding/workspace-initial-data.test.tsx app/api/onboarding/start-workspace/route.test.ts app/api/onboarding/start-workspace/route.adversarial.test.ts app/api/onboarding/start-workspace/tenant-selection.test.ts` — journey 3, banner 17, start-workspace 43 passed.
- `pnpm --filter @spineworkspace/gateway exec tsc --noEmit` — clean.
- `pnpm --filter @spineworkspace/types exec tsc --noEmit` — clean.

## What this shows

Signup records a creamy plan and a full-sync time 12 hours later. A unique authorized connection can be admitted as a creamy extract. A sweep before those 12 hours does not queue another sync. Opening the workspace still succeeds when admission has no connection.

## Not proven

- A live provider extract written into Spine.
- A projection of that extract on a workbench route.
- The connector-sync Worker still has the previous delay until an approved publish. Wrangler vars are source only.
