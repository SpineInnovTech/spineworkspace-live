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

## Cross-application handoff (`packages/session/src/handoff.ts`)

One application cannot validate another's session: `packages/session` binds each cookie to the credential's SHA-256, so
the destination needs a credential the Gateway will accept. The handoff contract carries a **reference**, never a
credential, and never a bearer in a URL.

| Property | Implementation |
| --- | --- |
| Lifetime | 60 s default, and never beyond the credential's own expiry (`min(now+60, credentialExpiresAt)`) |
| Audience | exact origin, regex-constrained to `https://<label>.spineworkspace.com`; compared as an exact string |
| Single use | `DELETE ... RETURNING` in one D1 statement, so two concurrent redemptions cannot both succeed |
| Reference | 32 random bytes, hex — no actor, tenant or token encoded in it |
| Credential binding | the reference is bound to the credential's SHA-256 at issue; redemption must present the same digest, so a cookie carrying a different credential cannot be redeemed (`credential-binding-mismatch`) |
| Tenant | redemption must present the destination's own verified tenant; a different one is `wrong-tenant` |
| Revalidation | redemption **requires** a trusted-authority callback for membership and entitlement; `revoked-membership`, `missing-entitlement` and `credential-invalid` refuse, and an authority that throws is `unavailable` |
| Human only | `subject: "human"`; a host credential is refused at issue and at redemption |
| Failure | every refusal throws a typed `HandoffError`; nothing degrades to a default tenant |
| Storage | operational D1 (`auth_handoffs`, migrations 285 and 286) — no new database or Worker |
| Housekeeping | `purgeExpired(now)` sweeps unredeemable references; an expired lookup does not consume a row |

25 tests, in two files. `handoff.test.ts` covers expiry, replay, concurrent redemption, wrong destination, wrong
audience, unknown reference, non-human subject, malformed binding, credential expiry at issue and at redemption,
tenant binding to the record, credential-binding mismatch, cross-tenant redemption, revoked membership, missing
entitlement, an authority that answers "no", and an authority that cannot answer. `handoff.d1.test.ts` runs the
shipped 285/286 migrations against SQLite and proves the binding round-trip, one-winner concurrent redemption, the
expiry guard and the sweep against real SQL rather than a mock.

### The gap the contract cannot close

A valid reference does not by itself give the destination a usable credential. Redemption yields
`{actorId, tenantId, workspaceId, credentialBinding}`; the credential must arrive through Clerk's supported
multi-domain mechanism or an approved server-side exchange. Until one of those is configured, the handoff is a
**correct contract with no credential transport** - stated rather than papered over.

Two consequences worth stating plainly. The reference is consumed **before** revalidation runs, so a failed or
unreachable authority burns it: the destination must start a new handoff rather than retry. And the revalidation
callback is supplied by the caller, so a caller that passes a permissive one has not implemented this contract - the
Gateway route must be the thing that constructs it.
