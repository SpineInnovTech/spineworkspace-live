# ADR-2026-11-03-01 — Neon Auth is product login; Descope is host-credential scope; Clerk path retires

- **Status:** Accepted (2026-11-04) — founder-confirmed during the platform
  publish-readiness pass; see `docs/plans/2026-11-04-platform-publish-readiness-scope.md`.
  **Partially superseded (2026-12-02):** the customer-facing login authority is Clerk per
  `ADR-2026-12-02-04`; Neon Auth becomes transitional compatibility pending an approved
  migration. The Descope host-credential scope and the no-token-carried-tenancy rule
  remain in force.
- **Date:** 2026-11-03
- **Resolves:** register Q-1 / G-28 (`docs/canonical/17-IMPLEMENTATION-ALIGNMENT-AND-GAP-REGISTER.md`)
- **Related:** `00-SPINEWORKSPACE-SPINEINNOVLABS-CANON.md` ("One Auth", plane 1), no-stub rule (`08-STUB-AND-VERIFICATION-POLICY.md`), `docs/evidence/2026-11-03/gap-analysis.md` §5

## Context

`services/gateway/src/` carries three identity code paths: `clerk-auth.ts`,
`descope-auth.ts` + `descope-callback.ts`, and Neon Auth principal handling
(`auth.ts`, `neon-auth-principal.test.ts`). `apps/mcp-servers/src/gateway/request-context.ts`
verifies Neon Auth JWTs first, then falls back to legacy JWKS issuers and to a Descope
access-key exchange for host principals. `apps/web` depends on `@clerk/nextjs` and
`@supabase/*` alongside Neon Auth.

The 2026-11-01/02 release sessions decided, without writing it down: keep Neon Auth for
this release; treat `Descope` in login code as a compatibility alias; the
`fix/clerk-replace-descope` branch (three ERROR previews) is abandoned. The canon
requires one authentication authority and forbids modules that are neither Implemented,
Planned (stub manifest) nor Deprecated (notice + replacement).

## Decision

1. **Neon Auth is the product login authority** for `apps/web` and for every user-session
   path through the gateway. A user session is a Neon Auth JWT; tenant and role come from
   the gateway's `tenant_users` membership projection, never from the token (already
   enforced in `request-context.ts`).
2. **Descope remains in scope for one thing only:** per-host machine credentials
   (`iw-host-<host>` access keys exchanged for a session JWT) and legacy JWKS issuers
   listed in `JWKS_URL`. It is not a login path. `descope-auth.ts` / `descope-callback.ts`
   carry a Deprecated notice naming this scope and the condition for deletion: when every
   production host principal has been re-issued as a gateway-native service token (`st_`).
3. **The Clerk path is Deprecated now and deleted after the YC proof.** `clerk-auth.ts`
   gets a Deprecated notice pointing at Neon Auth; `@clerk/nextjs` is removed from
   `apps/web` in the same change that deletes the file. No new code may import either.
4. **Supabase client packages in `apps/web` follow the same rule** as Clerk unless a
   non-auth use is documented; this ADR does not decide that use and asks for it to be
   listed.

## Consequences

- One login path to demo, test and document. J1 of the YC proof exercises exactly this path.
- Host integrations keep working during the proof window; the Descope exchange is reachable
  only when `DESCOPE_PROJECT_ID` is set and the token is opaque.
- Two files gain a Deprecated header; one dependency is scheduled for removal. No behaviour
  changes in this ADR.
- Register G-28 moves to "decided, retirement in progress" when this ADR is Accepted.

## Not decided here

- The `iw-customer-zero` access-profile branch in `request-context.ts` (register amendment
  2026-10-08): the profile should derive from membership or claims, not tenant id. Separate
  change after the proof.
- Whether `JWKS_URL` legacy issuers (Stack) are still exercised by any live principal.
