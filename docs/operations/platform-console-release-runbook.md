# Platform Console release runbook (direct, from a cloud session)

Use this runbook while GitHub Actions and CircleCI cannot run. It releases ONE Worker: the Platform
Console (`apps/platform`, Worker `spineworkspace-platform`, host `https://platform.spineworkspace.com`).
The founder approves it by asking for it in the session that runs it.

Background:

- The Console has its own administrator sign-in: ADR-2026-11-20-01.
- Neon Auth must trust `https://platform.spineworkspace.com`. It does as of 2026-11-20.

## Before you start

- Run the session on the cloud environment `spineworkspace-live`. It must provide `CLOUDFLARE_API_TOKEN`
  as an **environment variable**:
  - A Network secret is not enough, because it cannot be read as a variable.
  - A Lovable project secret does not reach this environment.
  - A running session never picks up a newly added variable. Start a new one.
- Never print or log the token or any other secret.
- Change ONLY `spineworkspace-platform`. No other Worker, DNS, route, Worker secret, D1, Neon or Neon Auth
  change.
- Do not run `next upgrade`. Next.js 16.4.1 can stop a build run by an AI agent with a
  "SecurityFatalError … known security vulnerability" interstitial; re-running the same command proceeds.

## Steps

1. **Environment**
   - `[ -n "$CLOUDFLARE_API_TOKEN" ] && echo set || echo missing`. Stop if missing.
   - `export CLOUDFLARE_ACCOUNT_ID=3b815e3cd31a7ce892c2c65ea8873387 WRANGLER_SEND_METRICS=false NEXT_TELEMETRY_DISABLED=1`
   - Verify the token on the **account** endpoint:
     `curl -s -H "Authorization: Bearer $CLOUDFLARE_API_TOKEN" https://api.cloudflare.com/client/v4/accounts/$CLOUDFLARE_ACCOUNT_ID/tokens/verify`
     must report `"status":"active"`. `/user/tokens/verify` rejects account-owned tokens, so do not use it.
   - If Node's fetch cannot reach Cloudflare, run the node scripts with `NODE_USE_ENV_PROXY=1`.
   - `export PLAYWRIGHT_EXECUTABLE_PATH=/opt/pw-browsers/chromium` when that path exists.
2. **Source:** `git fetch origin main && git checkout --detach origin/main`. Record `SHA=$(git rev-parse HEAD)`
   and check that the tree is clean.
3. **Install:** `pnpm install --frozen-lockfile`
4. **Preflight (read-only)**
   - `node scripts/release/frontend-version.mjs preflight platform`
   - `node scripts/release/frontend-routes.mjs snapshot /tmp/platform-routes.json platform`
   - Record the active version as `PREV` from `/accounts/$CLOUDFLARE_ACCOUNT_ID/workers/scripts/spineworkspace-platform/deployments`.
     On 2026-11-20 it was `bf20ebd6-b2d6-44dd-aeb0-96ec49dc0c07`.
5. **Build**
   - `pnpm exec turbo run build --filter="@spineworkspace/platform^..."`
   - `pnpm --filter @spineworkspace/platform build:cf:prod`
   - `pnpm exec wrangler deploy -c apps/platform/wrangler.jsonc --env prod --dry-run`. The dry run must list
     `env.NEON_AUTH_URL` and the `IW_ONBOARDING_SECRET` binding.
6. **Upload without traffic**
   - `TAG="${SHA:0:12}-console"`
   - `MSG=$(node scripts/release/frontend-version.mjs message "$SHA")`
   - `pnpm --filter @spineworkspace/platform exec opennextjs-cloudflare upload --env prod --tag "$TAG" --message "$MSG"`
   - `NEW=$(node scripts/release/frontend-version.mjs uploaded platform "$TAG" "$SHA")`. This asserts the
     required bindings. If it throws, stop; nothing is live yet.
7. **Activate**
   - Confirm the active version is still `PREV`.
   - `pnpm --filter @spineworkspace/platform exec wrangler versions deploy "$NEW@100%" --env prod --yes`
   - Confirm the active version is now `NEW`.
8. **Routes:** `node scripts/release/frontend-routes.mjs apply /tmp/platform-routes.json`. No change is expected.
9. **Verify live**
   - `node scripts/circleci/frontend-smoke.mjs platform prod`. Console pages must land on the Console's
     own `/login` with `next`, the sign-in must render configured, and the APIs must answer 401 without
     a session.
   - `https://platform.spineworkspace.com/login` must return 200.
   - Send a fake sign-in, POST `…/neondb/auth/sign-in/email` with `Origin: https://platform.spineworkspace.com`.
     It must return `INVALID_EMAIL_OR_PASSWORD`, not `INVALID_ORIGIN`.
10. **Rollback if any step from 7 on fails**
    - `pnpm --filter @spineworkspace/platform exec wrangler versions deploy "$PREV@100%" --env prod --yes`
    - Confirm the active version is `PREV` again.
    - `node scripts/release/frontend-routes.mjs restore /tmp/platform-routes.json platform`
11. **Evidence**
    - Write `docs/evidence/<date>/platform-console-release.md`: SHA, `PREV`, `NEW`, every check, and the
      rollback command.
    - Add a `docs/CHANGELOG.md` entry and run `node scripts/validate/check-evidence.mjs`.
    - Commit.
    - Fast-forward `main` and `dev` only if both are still at `SHA`; otherwise push a branch.

## After the release (the founder, with a real administrator account)

At `https://platform.spineworkspace.com/login`:

- A platform operator lands on `/control`.
- An organization admin lands on `/overview`, with onboarding, members, roles and connections.
- A non-admin account is refused.
- A change more than 15 minutes after sign-in asks for a new sign-in.
- Signing out of the Console leaves the Workbench signed in.
