# API Server

[Back to index](../README.md)

## Purpose

A small Express 5 backend that serves the mobile app. It handles sign-in, keeps sessions and push-notification tokens in the Replit Postgres database, and turns Spine Gateway responses into the mobile API contract. It does not own business data.

## Preview and runtime

- Preview path: `/api` (local port 8080). The production health check is `/api/healthz`.
- Workflow: `artifacts/api-server: API Server` runs `pnpm --filter @workspace/api-server run dev`, which builds with esbuild (`artifacts/api-server/build.mjs`) and starts the bundle.

## Routes

All routes are mounted under `/api` from `artifacts/api-server/src/routes/index.ts`.

| Area | Routes | File |
| --- | --- | --- |
| Health | `GET /healthz` | `artifacts/api-server/src/routes/health.ts` |
| Auth | `GET /login`, `GET /callback`, `GET /logout`, `GET /auth/user`, `POST /mobile-auth/token-exchange`, `POST /mobile-auth/logout` | `artifacts/api-server/src/routes/auth.ts` |
| Mobile Gateway | `GET /mobile/workspace/summary`, `GET /mobile/connections`, `GET /mobile/governed-work`, `GET /mobile/governed-work/approvals/{planId}`, `POST /mobile/governed-work/approvals/{planId}/{approve\|reject}` | `artifacts/api-server/src/routes/mobileGateway.ts` |
| Push | `GET`, `POST`, `DELETE /mobile/push-tokens`; `POST /mobile/webhooks/gateway-approval` | `artifacts/api-server/src/routes/mobileGateway.ts` |

The full contract is `lib/api-spec/openapi.yaml`. Do not hand-write an API reference; read the spec.

## Main source folders

- `artifacts/api-server/src/app.ts` — Express app, middleware
- `artifacts/api-server/src/middlewares/authMiddleware.ts` — loads the session from the `sid` cookie or a Bearer token
- `artifacts/api-server/src/lib/auth.ts` — session storage helpers
- `artifacts/api-server/src/lib/gateway.ts` — Gateway calls, correlation IDs, failure classification
- `artifacts/api-server/src/lib/expoPush.ts` — Expo push sending and risk thresholds
- `artifacts/api-server/src/__tests__/mobileGateway.integration.test.ts` — integration tests

## Environment

| Variable | Use |
| --- | --- |
| `DATABASE_URL` | Postgres connection (provided by Replit) |
| `ISSUER_URL`, `REPL_ID` | Replit OIDC sign-in |
| `IW_GATEWAY_URL`, `GATEWAY_URL`, `NEXT_PUBLIC_GATEWAY_URL`, `NEXT_PUBLIC_IW_API_URL` | Gateway base URL, checked in that order |
| `GATEWAY_WEBHOOK_SECRET` | Shared secret for the approval webhook |
| `EXPO_ACCESS_TOKEN` | Optional Expo push access token |
| `MOBILE_WEB_ALLOWED_HOSTS` | Allowed hosts for the mobile web sign-in return |

If no Gateway URL is set, the mobile endpoints answer with `state: "unavailable"` instead of failing.

## How to run

```bash
pnpm --filter @workspace/api-server run dev        # build and start
pnpm --filter @workspace/api-server run typecheck
```

See also [Authentication](../architecture/auth.md) and [Push alerts and approvals](../architecture/push-alerts-and-approvals.md).
