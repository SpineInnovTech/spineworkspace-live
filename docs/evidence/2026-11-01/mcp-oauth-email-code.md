# MCP OAuth email-code sign-in

Status: local source and validation evidence. A production rollout and real ChatGPT callback are separate acceptance steps.

## Problem and bounded repair

The app's email-code login did not establish the separate OAuth browser session on `auth.spineworkspace.com`. The MCP authorization flow used its own password-only `/oauth/login` form. The app session is host-only and its post-auth destination is restricted to workspace paths; neither boundary is bypassed by this change.

The existing OAuth transaction now supports email-code request, verification, resend, and a separate password form. Successful identity verification still returns to the original consent transaction. The original client, redirect URI, client state, PKCE challenge, requested scopes and consent nonce remain server-owned. Login does not mint an OAuth authorization code or grant.

## Identity and request boundaries

- GET login establishes a signed, host-only, HttpOnly, SameSite=Lax browser cookie scoped to `/oauth/`, bounded by the transaction's original ten-minute expiry. POST additionally requires the matching transaction nonce, exact request Origin and a bounded form body. Password sign-in uses the same browser binding.
- The server binds each requested email to the transaction. Code verification ignores submitted email, tenant, client and redirect hints. The signed Neon identity's email must match that stored email; active D1 membership determines the workspace. Missing, revoked or ambiguous memberships fail closed.
- The code flow first calls Neon `/email-otp/check-verification-otp` with type `sign-in`. It requires HTTP success and `success: true` before calling `/sign-in/email-otp` with the same code. The installed Better Auth implementation checks that the user exists. This prevents using the OAuth flow as an unknown-account signup path while preserving the product's existing signup configuration.
- Provider session cookies stay server-side and are exchanged through `/token` when needed. The JWT is verified against Neon before the separate opaque OAuth browser session is issued. No app cookies, provider cookies, passwords, OTPs or JWTs are copied into browser-visible markup, URLs, logs or local storage.
- A server-side 30-second cooldown applies across transaction reloads/method changes and the same email across transactions. Each transaction permits at most three sends and five verification attempts. KV counters add friction; they are not an atomic global rate limiter. Neon retains authoritative code expiry, consumption and provider rate/attempt limits. Provider calls have ten-second timeouts.
- Error text does not expose provider account-existence messages. Failed verification preserves the email and transaction, never the entered code/password. Changing email during a cooldown remains in email-entry mode, so the shown address cannot differ from the address being verified.

## Designer and user review

The server-rendered UI uses separate email/code/password forms, readable permission context, mobile sizing, 48px controls, focus outlines, focused errors, code autocomplete/paste, a disabled resend countdown and a no-JavaScript recovery note. It says permissions will be reviewed next rather than claiming the AI app is connected.

Independent Chromium rendering covered fourteen states at 1440px and 390px: email, code, invalid code, password, password error, expired link and long email. All fourteen had zero scoped WCAG A/AA/2.1 AA violations, no horizontal overflow and no clipped text in visual review. Resend countdown, spaced-code paste and transaction/nonce form fields also passed. Artifacts: `/tmp/spine-oauth-login-review/proof.json` and screenshots in that directory. These renders use fixtures.

A native form check found that `Referrer-Policy: no-referrer` made Chromium send `Origin: null`, which the strict login handler correctly rejected before contacting Neon. Both response header and HTML meta policy now use `same-origin`. A second native browser probe observed the correct same-origin Origin while intercepting the POST before any provider call. Cross-origin signup links still receive no referrer. The Origin/cookie/nonce checks were retained. Artifact: `/tmp/spine-oauth-origin-proof.json`.

## Validation

- MCP Connector typecheck and all 427 tests across 26 files passed, including the prior 404 tests and 23 new email-code cases.
- The existing authorization-code/PKCE suites retain their assertions and now obtain the real login form's cookie/nonce before posting.
- Independent security review ran 103 focused tests across the three OAuth suites and found no remaining blocker in the reviewed source.
- Gateway typecheck and 37 OAuth/metadata tests passed; architecture boundaries, evidence checks and `git diff --check` passed.
- The release lead confirmed the actual Neon provider sequence using the authorized existing account: send 200, existing-user check 200 with `success: true`, same-code sign-in 200, then signed JWT retrieval 200. Sanitized artifact: `/tmp/spine-oauth-otp-provider-proof.json`. No credentials are retained in this evidence.

The actual-handler local browser test passed at 15:39:44 UTC: GET login 200 → email-code request POST 200 → authorized Gmail code → verification POST 302 → GET consent 200, displaying "Authorize MCP Connection" and an Authorize button. The release lead deliberately did not click Authorize. Sanitized artifact: `/tmp/spine-local-oauth-real-provider-proof.json`.

That harness (`/tmp/spine-oauth-otp-handler.mts`) imports the actual login/consent handlers and uses real Neon fetch/JWKS, synthetic in-memory transaction/client/membership, local-only cookies, and disabled registration/grant/token endpoints. The execution workspace requires its existing HTTPS proxy for Node requests; the temporary harness uses an undici ProxyAgent configured from the environment, without logging proxy credentials. An initial direct Node request timed out; no production transport change was made. This passing browser proof establishes form submission, provider cookie-to-JWT extraction and transaction continuity, not production membership, OAuth consent completion or ChatGPT connectivity.

## Explicit limits and next acceptance

The current authorized account resolves one workspace. Multiple memberships without a verified tenant selector remain denied; this patch does not introduce a chooser or invent a tenant. The existing-user precheck does not change Neon signup settings. Request/verification limits use the existing KV and provider protections rather than introducing a new service.

After publishing the reviewed release, the real ChatGPT flow must request the narrow `continuity:observe` scope during registration and authorization, complete the new OAuth sign-in, display the intended workspace and scopes on consent, return to ChatGPT, and read back an explicitly reviewed connected record in the workspace. A local cookie or successful provider OTP alone does not prove that production journey.
