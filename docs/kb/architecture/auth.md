# Authentication

[Back to index](../README.md)

## Current state: Replit Auth in the API Server and mobile app

The API Server implements Replit Auth (OpenID Connect with PKCE) using `openid-client`.

- Web sign-in: `GET /api/login` → Replit → `GET /api/callback` → session stored in the `sessions` table and a `sid` cookie set. `GET /api/logout` ends it. `GET /api/auth/user` returns the signed-in user.
- Mobile sign-in: the app opens the Replit OIDC flow with `expo-auth-session`, then calls `POST /api/mobile-auth/token-exchange`. The server creates a session and returns a token. The app stores it in SecureStore (native) or sessionStorage (web) and sends it as a Bearer token. `POST /api/mobile-auth/logout` ends it.
- `artifacts/api-server/src/middlewares/authMiddleware.ts` accepts either the cookie or the Bearer token and sets `req.user`.

Files: `artifacts/api-server/src/routes/auth.ts`, `artifacts/api-server/src/lib/auth.ts`, `artifacts/spine-mobile/lib/auth.tsx`, `lib/db/src/schema/auth.ts`.

## The Next.js apps

The imported Workbench uses its own identity setup. `.migration-backup/apps/web/lib/auth/index.ts` is backed by Neon Auth (ADR-2026-11-03-01), with a Descope session provider for platform logout and MCP OAuth. `.migration-backup/apps/web/proxy.ts` requires a session on guarded routes and fails closed in production when identity configuration is missing. Older planning conversations name Clerk as the One Auth authority; the code in this snapshot does not.

## Planned: Clerk migration

The user chose to move the Replit-side sign-in from Replit Auth to Replit-managed Clerk. This is a separate queued task and is **planned**, not implemented. Until it merges, Replit Auth is the live mechanism for the API Server and mobile app.

## Rules that apply to every auth change

- Signed-in identity never grants admin or tenant authority. Workspace authority comes only from the Gateway (One Access). The API Server repeats this in every summary response.
- Replit must not become a second identity authority for the product. The Spine Platform's One Auth and One Access remain authoritative.
- Never log or display session tokens.
