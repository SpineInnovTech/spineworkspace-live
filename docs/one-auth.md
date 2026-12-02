# One Auth (`apps/one-auth`)

Independently deployable identity application: `auth.spineworkspace.com`, Worker `spineworkspace-one-auth`.

## States, kept separate

| State | What is true |
| --- | --- |
| Implemented | Landing page, sign-in redirect, sign-out, destination registry, config, Worker/OpenNext packaging, build scripts |
| Configured | Wrangler `env.prod` / `env.test`, two Cloudflare Workers Builds bindings, release unit, release-plan target |
| Verified | `apps/one-auth/lib/destinations.test.ts` 4/4 (open-redirect refusal, exact-origin allowlist, Clerk URL encoding) |
| **Not** working | `app/callback/route.ts` returns **501**: no session is minted because Clerk token verification is not wired there yet |
| **Not** working | Sign-out clears this app's cookie only; the Clerk session itself is not ended, so signing out here re-signs-in at Clerk |
| Blocked | `CLERK_SECRET_KEY` in Infisical returns 403 from `api.clerk.com`, so user/org administration (sign-up, invitations, org creation) cannot run |

## Why the callback refuses

Minting a cookie before verifying the Clerk token would create a session nobody checked. The verification pieces exist -
`services/gateway/src/clerk-auth.ts` verifies against the instance JWKS that `clerk.spineworkspace.com` publishes - but
they live in the Gateway, and this app must not grow a second verifier. The callback either calls the Gateway or imports
a shared verifier; until one of those is chosen, 501 is the honest answer.

## Redirect safety

`lib/destinations.ts` holds an exact-origin allowlist. A lookalike host, `https://cs.spineworkspace.com@evil.test`,
`http://`, a protocol-relative `//evil.test`, or a path-only value all fall back to the default destination rather than
being echoed back. This is the open-redirect guard for the whole estate's sign-in.
