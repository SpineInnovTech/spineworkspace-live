# Gateway handoff routes — issue and redeem

Date: 2026-12-02
Status: Proven locally (routes, contract wiring, typecheck, suite); Blocked (credential establishment, entitlement source, D1 application)
Trace: SPINE-SEC → SPINE-OPS

Turns the handoff contract from PR #901 into Gateway routes. It does **not** make cross-application sign-in work end to
end: the destination still cannot obtain a credential from a reference, and no per-application entitlement source is
wired.

## Routes

| Route | Method | Responsibility |
| --- | --- | --- |
| `/api/v1/auth/handoff/issue` | POST | Validate exact destination, refuse host/guest, bind the reference to the server-derived credential digest, return an opaque reference and its expiry |
| `/api/v1/auth/handoff/redeem` | POST | Re-verify the presented credential, consume the reference atomically, re-check membership, return the canonical actor |

`GET /api/v1/workbench/actor` and `GET /api/v1/entry` already existed and were reused rather than reimplemented.

## The digest is derived, never accepted

`deriveHandoffCredential(request)` reads the bearer (or `Cf-Access-Jwt-Assertion`) the Gateway itself verified, decodes
its `exp`, and computes `credentialBinding` from the credential. A `credentialBinding` / `credential_binding` field in
the request body is ignored, and a test proves it: issuing with a body that offers a different digest still binds the
reference to the verified credential, so that wrong digest cannot redeem it (`credential-binding-mismatch`).

No credential and no digest ever appears in a response.

## What "revalidation" actually is here

`redeemHandoff` requires a revalidator, and the route supplies one that:

1. re-reads the actor from the request the Gateway just verified — a reference cannot name a different actor than the
   credential presenting it (`revoked-membership` if it tries);
2. refuses `host` and `guest` memberships;
3. checks the destination entitlement **when an entitlement source is configured**.

No entitlement source is wired yet, so the route runs in membership-only mode and says so: both responses carry
`entitlement_source: "membership"` (or `"entitlements"` when a source is supplied). An entitlement source that throws or
returns `null` is `503 entitlement_source_unavailable` / `handoff_unavailable`, never a pass.

## Ordering, measured

| Situation | Behaviour | Why |
| --- | --- | --- |
| Credential cannot be verified at redeem | `401 credential-invalid`, **reference not consumed** | Nothing was authorised, and the client may retry with a fresh credential |
| Revalidation cannot answer (entitlement source down) | `503 unavailable`, **reference burned** | A reference that survives a failed authority check is one an attacker can retry |
| Replay of a redeemed reference | `400 not-found` | `DELETE … RETURNING` already removed it |

## Measured

| Check | Command | Result |
| --- | --- | --- |
| Route tests | `cd services/gateway && npx vitest run src/auth-handoff.test.ts` | **15/15** |
| Gateway typecheck | `npx tsc --noEmit` | **0 errors** |
| Gateway suite | `npx vitest run` | **1827 passed**, 5 skipped, 11 todo, 161 files |
| Contract suite (unchanged) | `cd packages/session && npx vitest run` | 25/25 |
| Migrations 285/286 | applied to SQLite in `packages/session/src/handoff.d1.test.ts` | 4/4 |

Covered refusals: non-allowlisted destination (including `cs.spineworkspace.com.evil.test` and a case variant), host
credential, non-JSON body, missing entitlement, unavailable entitlement source, replay, wrong audience, cross-tenant,
credential the Gateway no longer accepts, revoked membership, missing entitlement at redeem, malformed reference.

## Not done

- **No credential establishment.** The destination receives `{actor_id, tenant_id, workspace_id, roles}` and no
  credential. Clerk multi-domain configuration and the server-side exchange are untouched, so "no repeated sign-in"
  is not achieved.
- **No browser-cookie flow.** Both routes require a verifiable bearer/assertion because the digest is derived from it. A
  browser holding only an application cookie cannot call issue until the session→credential mapping exists.
- **No entitlement source.** `entitlementsFor` is unset in the deployment; the routes label themselves
  `entitlement_source: "membership"`.
- **No D1 application.** Migration 286 is validated against SQLite, not applied to any Cloudflare D1 database. Until it
  is, `issue` fails with `handoff_store_unavailable` only if `env.DB` is missing; with 285 applied but not 286, the
  insert fails on the missing column and the route returns a typed handoff error rather than a 500.
- **No expiry sweep scheduled.** `purgeExpired` exists; no cron invokes it.
- No deployment, no live Clerk acceptance, no authenticated journey.
