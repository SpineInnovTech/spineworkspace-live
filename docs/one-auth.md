# One Auth (`apps/one-auth`)

Independently deployable identity application: `auth.spineworkspace.com`, Worker `spineworkspace-one-auth`.

## States, kept separate

| State | What is true |
| --- | --- |
| Implemented | Landing page, sign-in redirect, sign-out, destination registry, config, Worker/OpenNext packaging, build scripts |
| Configured | Wrangler `env.prod` / `env.test`, two Cloudflare Workers Builds bindings, release unit, release-plan target |
| Verified | 15/15 across `destinations.test.ts` (4), `complete-sign-in.test.ts` (7), `gateway.test.ts` (4) |
| Implemented | `app/callback/route.ts`: credential -> Gateway actor -> tenant/role context -> signed application session -> validated redirect |
| **Not** working | Sign-out clears this app's cookie only; the Clerk session itself is not ended, so signing out here re-signs-in at Clerk |
| Blocked | `CLERK_SECRET_KEY` in Infisical returns 403 from `api.clerk.com`, so user/org administration (sign-up, invitations, org creation) cannot run |

## How the callback establishes a session

`lib/complete-sign-in.ts` is the whole decision in one pure function:

1. no credential -> `401`, no cookie;
2. `resolveActor` asks the Gateway (`/api/v1/workbench/actor`) with the bearer token - the app never verifies JWTs itself,
   because a second verifier would be a second identity authority;
3. `resolveSwitchContext` requires a tenant and a known role -> otherwise `403`, no cookie;
4. the session is signed by `@spineworkspace/session` with purpose `spine:one-auth:session`, bound to the credential's
   SHA-256, and never outlives the credential (`expiresAt = min(now + 1h, credentialExpiresAt)`);
5. the redirect destination comes from the exact-origin registry, and the credential is not carried into the URL.

15 tests cover the refusals: missing credential, rejected credential, missing tenant, unknown role, expired credential,
unregistered destination, reuse of a session with a different token, and a Gateway error message that must not contain
the token.

## Redirect safety

`lib/destinations.ts` holds an exact-origin allowlist. A lookalike host, `https://cs.spineworkspace.com@evil.test`,
`http://`, a protocol-relative `//evil.test`, or a path-only value all fall back to the default destination rather than
being echoed back. This is the open-redirect guard for the whole estate's sign-in.

## Build state

`next build` and `tsc --noEmit` have **not** run for this app: `pnpm` is not installed on this host, so its dependencies
(`next`, `react`, `@spineworkspace/session`) were never linked. Tests run against workspace sources through
`vitest.config.mts`. Treat the app as compiled-by-test, not built, until an install and `build:cf:test` run somewhere
that has pnpm.
