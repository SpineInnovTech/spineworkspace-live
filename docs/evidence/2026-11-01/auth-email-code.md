# Email-code sign-in

Date: 2026-11-01. Status: implemented locally; deployment and live UI acceptance pending.

## User need and implemented behavior

The returning-user test rejected the supplied password on the existing production
build. This does not establish that the product password flow is broken or that
the account was newly created. The user explicitly asked to use the verification
email through their Gmail connector. Do not reset or replace that account's password
to complete the test.

The login screen now offers **Sign in with an email code** alongside its existing
password flow. The pinned Neon Better Auth adapter includes `emailOTPClient` and
exposes `emailOtp.sendVerificationOtp` with `type: sign-in`, followed by
`signIn.emailOtp`. The code path uses these existing provider operations.

Sending a code does not create a workspace session. Successful code verification
must still obtain the provider's signed JWT and pass the existing server session
exchange and membership checks. The original destination and tenant chooser remain
intact. The password-session bridge is unmounted while the explicit email-code
flow handles exchange, preventing two independent exchange attempts.

The form binds a challenge to the submitted email, supports pasted six-digit codes,
focuses code entry and error messages, and waits 30 seconds before a resend. Changing
the address clears the entered code without bypassing the cooldown. Provider errors
are replaced by generic messages rather than exposing account existence. A successful
identity verification followed by a failed workspace exchange can be retried without
reusing the one-time code. An unavailable code endpoint leaves password sign-in
available.

## Verification

The focused auth suite passes 20 tests, including six added cases for code sign-in,
submitted-email binding, unavailable-provider privacy, rejected-code refusal,
workspace-exchange retry and tenant selection. Web typecheck passes. These checks use
provider fixtures and do not establish live email delivery or account access.

Browser fixtures exercised the actual login component at 1440px and 390px: email
entry, code focus, resend cooldown and rejected-code feedback. Captures were
visually inspected; neither viewport overflowed, the changed form had no scoped
axe violations, and no browser exceptions occurred. The first visual check caught
insufficient error-text contrast; the new alert now uses readable foreground text
with its error border and background. Evidence is retained locally under
`/tmp/spine-auth-code-visual/` and explicitly uses a fictional address and code.

The release owner separately confirmed that the deployed provider accepted a
`sign-in` code request and delivered an email bearing the corrected SpineWorkspace
name. Code verification, the signed-token endpoint, workspace session exchange and
authenticated workspace identity all returned successful responses. That browser/API probe is distinct from the new UI's post-publication
acceptance. No password, email code, session cookie or recipient is retained in this
evidence note.

Trace: SPINE-UI → SPINE-VERIFY → SPINE-OPS.
