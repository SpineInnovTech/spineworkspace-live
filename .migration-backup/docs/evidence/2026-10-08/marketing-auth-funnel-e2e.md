# Marketing → One Access → app session funnel (2026-10-08)

## Scope

End-to-end URL and session contract between public marketing, `auth.*`, and `app.*`.

## Implemented

1. `packages/contracts/src/auth/return-to.ts` — `normalizeReturnTo`, `pickReturnFromSearchParams`, `safeReturnTo`
2. `apps/web` — login, signup, auth callback, post-auth destination
3. `apps/auth` — `/login`, `/signup` → Descope → `app…/auth/callback#token=`
4. Workspace shell sign-out — `clearSession`, Descope logout (when configured), redirect to `auth.*`
5. InnovLabs header — `platformSignInUrl` / `platformSignUpUrl` with `return=`

## Proof (local)

```text
pnpm --filter @spineworkspace/contracts exec vitest run src/auth/return-to.test.ts — 6/6
cd apps/marketing && pnpm exec vitest run middleware.test.ts — 8/8
pnpm --filter @spineworkspace/contracts build && pnpm --filter @spineworkspace/one-access-auth typecheck — clean
```

## Deploy (2026-10-08)

| Target | Result | Evidence |
|--------|--------|----------|
| `spineworkspace-web-test` (OpenNext CF) | **OK** | Version `50a5617e-408c-4c74-9aa0-06ef4915c6ed`; `pnpm --filter @spineworkspace/web deploy:cf:test` |
| InnovLabs marketing Worker (prod) | **OK** (prior session) | `spineinnovlabs.spineworkspace.com/login` → 302 → `auth.spineworkspace.com/login` |
| `apps/auth` → `auth.spineworkspace.com` | **Not deployed** | Host on gateway Worker; `GET /login` → **404** (API/OAuth plane, no HTML UI) |

Build fix for test web: extensionless import `./projection-coverage-contract` in `context-contracts` (webpack could not resolve `.js` suffix to `.ts`).

## Live smoke (curl)

```text
gateway.test.spineworkspace.com/health — 200
onboarding.test.spineworkspace.com/login — 200 (HTML)
sales.test.spineworkspace.com/login — 200 (HTML)
auth.spineworkspace.com/login — 404
spineinnovlabs.spineworkspace.com/login — 302 → auth.spineworkspace.com/login
```

## Not proven here

- Full browser Descope sign-in + `return=` handoff to `…/auth/callback`
- `auth.*` HTML from `apps/auth` (needs routing split or gateway HTML proxy + OpenNext/Pages publish)
- Cross-domain cookie behavior in production browsers
- Prod `app.spineworkspace.com` (Vercel `DEPLOYMENT_DISABLED` at time of check)
