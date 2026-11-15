# Browser session renewal: local readiness

This source change is verified with fixtures on 2026-11-10. It has not been published. Production, provider applications and hosted identity settings remain untouched.

## Implemented boundary

Web remains the canonical browser cookie owner and Neon remains the identity issuer. Platform never issues an identity token. The browser-only `@spineworkspace/sdk/browser-session` entry coordinates exact configured frontend origins through `/auth/session-bridge`. It is deliberately absent from the SDK root export, keeping Workers and other headless consumers free of DOM dependencies.

Bridge requests contain only an action, random request ID and expected user/tenant/workspace IDs. Responses contain status, the same scope, and expiry when verified. Unknown fields, foreign windows/origins, mismatched scope and unexpected responses are rejected. No credential is transported through messages, URLs or localStorage. Web permits framing only by explicitly configured origins; the bridge response is private and not cached.

Renewal requests a fresh issuer JWT, validates its signature/issuer/audience/lifetime, preserves the signed prior tenant preference, and independently asks Gateway for current human membership and the exact workspace before setting the HTTP-only session cookie. The tenant preference persists beyond the short JWT lifetime so a sleeping tab can recover; it is a restrictive signed selection, not authority. Missing selection after logout fails closed. Expiry timing is advisory; Gateway owns authorization.

Web's mutation queue serializes cookie exchanges across its tabs and embedded owners. Logout cancels/drains renewal, checks the current scope inside that queue, clears the cookie and completes provider sign-out before releasing the queue. A stale frontend cannot log out a newer identity. Platform retires only old host-only cookies after the canonical owner confirms logout, avoiding a later write against a newly established shared-domain session.

The scheduler uses one in-flight request, bounded backoff and an explicit foreground wake. Recovery refreshes data in place; it does not replace the open Work URL or clear component drafts. If fresh identity is required, the bounded Web handoff returns to the current approved Console path/query/hash on the configured Console origin. No arbitrary origin or credential-bearing return parameter is accepted.

## Verification

- SDK: 81 tests pass, including all 70 existing governed/Platform/Neon client tests and 11 browser transport tests. ESM, CommonJS and declarations build; SDK types pass.
- Focused Web auth/renewal/proxy/session tests: 322 pass across 22 files. The wider auth folder run reports 324 passes and two pre-existing auth-entry-layout assertions expecting `lg:w-1/2` while the unchanged hero uses `lg:w-[44%]`; these are not suppressed or counted as passing.
- Platform renewal, session boundary and return handoff: 17 tests pass. Web and Platform typechecks pass. Focused Web auth lint passes without warnings.
- A real browser runs isolated copies of the actual Web session exchange/bridge and Platform shell against a loopback synthetic RSA issuer/JWKS and Gateway. No QA identity bypass, real provider credentials, or external browser requests are used. Nine assertions pass with zero page errors; the receipt is [session-renewal-browser.json](./session-renewal-browser.json).
- The browser verifies expiry recovery, preserved Work path/query/draft, parallel-tab delayed renewal versus logout, current membership denial, issuer refusal, workspace mismatch, stale-scope logout, exact return handoff and absence of credential transport/storage.
- The standalone Neon adapter Web production build passed before the renewal additions. The new runtime entries compile in the actual two-origin browser fixture. Final combined production build remains a separate checkpoint; local disk headroom was insufficient to start that build safely during this proof.

## Configuration and limits

Set Web's `PLATFORM_CONSOLE_URL` to the exact Console origin. Additional approved same-site frontend origins may be listed in server-only `SESSION_BRIDGE_ALLOWED_ORIGINS`; no wildcard is accepted. Platform derives its auth owner from the configured `ONE_ACCESS_LOGIN_URL`. The shared-cookie domain, issuer URL and Gateway authority must already agree. These source changes do not provision production configuration.

This bridge targets same-site frontends such as `app.spineworkspace.com`, the Platform subdomain and approved Account Success/TAM custom subdomains. A direct `lovable.dev` embedding is cross-site: existing SameSite=Lax cookies and browser third-party storage rules prevent transparent shared-cookie authentication. Use an approved same-site custom domain or a frontend-owned server/BFF with an explicit verified identity handoff. The bridge does not weaken cookies or send bearer credentials to overcome that boundary. Restricted browsers without Web Locks/storage fail closed and offer sign-in recovery.

Browser coordination is not server-side token revocation. A previously issued valid JWT can remain usable until expiry unless the managed issuer provides a server-authoritative revocation/session check. Gateway still verifies JWT validity and current durable membership on each request, so membership revocation is independently enforced. No new token issuer, KV revocation fiction, or claim of instantaneous issuer-JWT revocation was introduced. Hosted Neon server patch state and live session behavior remain unverified.
