# Clerk sign-in cutover

Date: 2026-10-31

The workspace login and signup pages, the One Access app, and `POST /api/auth/session` now use Clerk (`@clerk/nextjs` and `@clerk/ui`). The target Clerk application is `app_3HIntXwl1yRQqdB23bmePNxcpdL`. `clerk init` was not run.

`origin/dev` had already moved product sessions to Neon Auth. This branch puts Clerk on that base. Gateway resolution uses Clerk when `CLERK_SECRET_KEY` is set, and otherwise keeps the Neon Auth verifier.

Not done in this change:

- Clerk CLI login, link, and `env pull`
- Removal of Neon Auth views, `@neondatabase/neon-js`, and `packages/types/src/neon-auth.ts`
- Removal of the Descope connector package, gateway `descope-auth.ts`, and historical Descope docs
- Production publication

Proof run locally:

- `pnpm --filter @spineworkspace/web exec vitest run app/api/auth/session/route.test.ts components/shell/account-menu.test.tsx proxy.test.ts m4-cookie-convergence.challenge.test.ts`
