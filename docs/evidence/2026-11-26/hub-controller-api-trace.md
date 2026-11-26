# `hub-controller-api`: readiness failure and a live legacy authentication path (2026-11-26)

P0 from ADR-2026-11-26-03: find the actual consumers of `hub-controller-api`, then repair or retire it. This note
records the trace. Read-only: code reading, plus three unauthenticated `GET` probes. Nothing was changed.

## What it is

- Worker `hub-controller-api`, live since 2026-10-13.
- Its source is `packages/api`. That code last changed 2026-11-01 and has no test or prod environments.
- It binds D1 `spineworkspace-spine-cache` (`782ba037…`), the edge store that 25 Workers share.
- It implements its own password registration and login. `packages/api/src/auth.ts` issues HS256 JWTs with its own
  `JWT_SECRET`, with no `iss` claim, and keeps users in a `users` table.

## How production reaches it

`services/gateway/src/index.ts`:

1. **Unmatched `/api` paths.** `["/api", "HUB_CONTROLLER"]` is the last entry of the route table, so every `/api/*` path
   without a more specific route goes to `hub-controller-api`. The binding is the same in dev, test and prod
   (`services/gateway/wrangler.toml`).
2. **Authentication on the catch-all.** Paths outside the public set pass Gateway authentication first. The code says
   so ("hub-controller-api is not an unauthenticated bypass"). The unauthenticated bypass that the archived audit
   described is closed.
3. **The public auth set skips authentication by design.** It includes three legacy paths, which no specific route
   claims, so they fall through to `hub-controller-api` unauthenticated:
   - `/api/auth/register` (and with a trailing `/`);
   - `/api/auth/login` (and with a trailing `/`);
   - `/api/auth/me`.
4. **Readiness.** `HUB_CONTROLLER` is on the Gateway's readiness probe list. The Worker answers 404 on the probe, so
   `/health/ready` reports `degraded`.

**Live confirmation.** `GET https://gateway.spineworkspace.com/api/auth/me` with no credentials returns
`401 {"error":"Unauthorized"}`. That is the legacy Worker's own response. The Gateway's `/api/v1/auth/me` returns
`401 {"error":"Missing or invalid Authorization header"}`.

## Risk

- **A parallel authentication system is live** (ADR-2026-11-26-03 forbids it). Anyone can `POST /api/auth/register`
  through the Gateway. That creates a row in the shared `spineworkspace-spine-cache` D1 and mints a legacy token. The
  register call was not exercised, because it would write to production.
- **No escalation into Gateway-protected routes.** Legacy tokens have no `iss`, and the Gateway's `verifyJWT` rejects a
  missing or foreign issuer whatever the secret. They are also signed with `JWT_SECRET`, not `OAUTH_HS256_SECRET`.
- **Unknown:** whether the Worker is also reachable on its `workers.dev` URL, which would expose its other routes
  directly, and how much traffic it receives. Both need the Cloudflare account's observability or settings.

## Consumers in this repository

| Caller                                                | Path                                             | Reaches `hub-controller-api`?       |
| ----------------------------------------------------- | ------------------------------------------------ | ----------------------------------- |
| `apps/web/lib/hooks/use-authenticated-user.tsx`       | same-origin `/api/auth/me` on the Workbench host | No: it is the Workbench's own route |
| `apps/marketing/scripts/capture-launch-workbench.mjs` | mocks `/api/auth/me` in a capture script         | No                                  |
| Gateway readiness                                     | probe                                            | Yes; source of `degraded`           |

Nothing in this repository calls the Gateway's legacy `/api/auth/*`, or relies on another non-v1 `/api` path served by
`hub-controller-api`. Callers outside the repository (old Lovable builds, scripts) can only be seen in traffic logs.

## Proposed repair (needs founder approval: it changes production authentication routing)

1. **Gateway.** Take the five legacy `/api/auth/*` paths out of the public auth set, and answer them `410 Gone`, pointing
   to `/api/v1/auth/*`. Add tests.
2. **Gateway.** Take `HUB_CONTROLLER` off the readiness probe list, so `/health/ready` reflects the services that are
   actually required.
3. **Traffic first.** Read 7 days of `hub-controller-api` request logs before deciding on the `/api` catch-all and the
   Worker itself. With no legitimate traffic, remove the catch-all (unmatched `/api/*` becomes a Gateway 404), disable
   the Worker's `workers.dev` route, then retire the Worker. The rows it wrote stay in D1 until a separate data
   decision.
4. **Release.** Steps 1 and 2 need a Gateway release, as a controlled deploy with markers. The rollback is the previous
   version (`2ce44436`).
