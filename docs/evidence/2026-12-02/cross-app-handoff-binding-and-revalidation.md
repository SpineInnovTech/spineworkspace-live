# Cross-application handoff — credential binding and redemption revalidation

Date: 2026-12-02
Status: Proven locally (contract, store, SQL); Blocked (credential transport, Gateway route, live Clerk)
Trace: SPINE-SEC → SPINE-OPS

Fills the two holes left by `11541f12d`, the handoff contract that landed earlier today. That contract minted a
short-lived, audience-bound, single-use reference and stopped there: a reference could be redeemed by any caller that
held it, for any tenant, with any credential, and nothing re-checked membership or entitlement at redemption. The
brief's acceptance list — credential-binding mismatch, cross-tenant request, revoked membership, missing entitlement,
unavailable Gateway — had no coverage because the contract had no seam for them.

## What changed

`packages/session/src/handoff.ts`:

| Addition | Why it matters |
| --- | --- |
| `credentialBinding` on the record, required at issue and at redemption | `packages/session` already binds a cookie to the credential's SHA-256. Without the same binding on the reference, a valid reference plus a cookie for a different credential would redeem. A malformed or absent digest is refused at issue. |
| `tenantId` required at redemption and compared to the record | The tenant comes from verified membership, never the browser; a mismatch is `wrong-tenant`, not a silently accepted redemption. |
| `revalidate` callback, required, returning `{ok, reason?}` | Membership and entitlement are checked at redemption, after the reference is consumed. `revoked-membership`, `missing-entitlement`, `credential-invalid` refuse; an answer that is not an affirmation is `unavailable`. |
| A throw from the authority becomes `unavailable` | An authority that cannot answer has not authorised anything. Fail closed, explicitly. |
| `purgeExpired(now)` on the store | Expired rows are not consumed by a failed lookup, so they would accumulate forever. The sweep removes them; no new Worker or cron was added. |

`sql-migrations/286_auth_handoffs_credential_binding.sql` adds the column forward-only (`DEFAULT ''`), because 285 may
already be applied somewhere. An empty binding can never equal a 64-hex digest, so a pre-286 row is unredeemable rather
than silently accepted — and every row expires within 60 seconds anyway.

## Deliberate consequence

The reference is consumed **before** revalidation. A revalidation failure or a Gateway timeout therefore burns the
handoff and the user must restart the flow. That is the fail-closed choice: a retryable reference that survives a
failed authority check is a reference an attacker can also retry.

The `revalidate` callback is supplied by the caller. Passing a permissive one implements nothing; the Gateway route —
not yet written — is where the real actor, membership and entitlement lookup must be constructed and where the
credential is exchanged through Clerk's supported mechanism.

## Measured

| Check | Command | Result |
| --- | --- | --- |
| Contract | `cd packages/session && npx vitest run src/handoff.test.ts` | 16/16 |
| SQL and store | `... npx vitest run src/handoff.d1.test.ts` | 4/4 — migrations 285+286 applied to SQLite; binding round-trips, exactly one of two concurrent redemptions wins, an expired row is not returned, the sweep removes it, a replay is `not-found` |
| Whole package | `cd packages/session && npx vitest run` | 25/25, 3 files |
| Types | `cd packages/session && npx tsc --noEmit` | clean |

The SQL suite runs the shipped migration text, not a hand-written table, so a drift between the migration and the store
fails the test.

## Not done

- No Gateway route issues or redeems a handoff. `POST /api/v1/auth/handoff` and its redemption counterpart do not exist,
  so this is a contract plus a store, not a working flow.
- No credential transport. Clerk multi-domain configuration and the server-side exchange are untouched; the destination
  still cannot obtain a credential from the reference alone.
- No live Clerk acceptance, no browser session, no deployment. Nothing was applied to any D1 database; migration 286 is
  a file in the repository.
- Launcher and destination session readers were deliberately not connected: the brief puts them after a working
  handoff, and the handoff is not working end to end yet.
- Operator privilege isolation is an authorization concern outside this contract; it is not covered by these tests.
