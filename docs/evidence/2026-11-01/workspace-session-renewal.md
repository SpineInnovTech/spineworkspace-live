# Workspace session renewal — source and local evidence

Status: local implementation and validation; this document does not establish a production rollout or live renewal acceptance.

## Observed gap

The authenticated customer-zero probe ran after the app JWT's 15-minute expiry. The browser correctly omitted the expired `iw_session` cookie. `/api/auth/me` returned HTTP 200 with `authenticated: false`, while protected workspace reads returned 401. HTTP 200 alone was not evidence of an authenticated identity. The longer-lived Neon provider session did not previously renew a mounted workspace's app session.

## Behavior and authority

- The verified workspace layout mounts one renewal controller. It requests a fresh provider JWT 60 seconds before expiry and uses the existing server exchange. The direct credentialed, no-store `/token` request does not reuse the SDK's in-memory session object. The installed Better Auth JWT endpoint uses session middleware and signs a token on each request; production advancement still requires live verification.
- Timing claims decoded in the layout are advisory. The session route independently verifies the Neon JWT and active Gateway membership. Renewal is constrained to the mounted principal and tenant, refuses a conflicting signed browser selection, and cannot provision an organization or fall back to another membership.
- All three cookies retain the verified JWT's remaining lifetime. Expiry is checked again after membership lookup. A rejected identity, revoked membership, or changed selection returns no new cookies.
- One origin-wide Web Lock serializes app-session POST/DELETE writes, including explicit Neon entry, shared entry, and the compatibility callback. A non-secret storage generation marker, captured when the workspace mounts and checked inside the lock, prevents queued old renewals from running after logout or a newer explicit session change. The marker grants no authority and contains no identity or token.
- Automatic renewal requires Web Locks and usable local storage. Without either, it performs no provider or session exchange and asks for ordinary sign-in. Explicit sign-in/logout continue to work. Existing tabs running older bundles must reload to participate in this coordination.
- Requests are single flight, bounded to 15 seconds, and separated by at least 30 seconds. Automatic retry stops after three failures. A non-advancing/near-expiry token is treated as a failure rather than arming a tight loop. Hidden tabs wait for a visible/focus event.
- Logout and unmount cancel outstanding work; local logout drains its renewal before DELETE. A shared logout signal stops other mounted tabs. The origin-wide queue also orders an already-running exchange before a later explicit sign-in or DELETE.

## Design and user recovery

Routine renewal preserves the current route and unsaved work. Recovery after a sleeping tab's expiry refreshes identity and server-rendered state in place. It does not replay failed user writes. One accessible banner distinguishes a retryable outage from required sign-in and preserves the return destination. Recovery controls have 44px targets and foreground contrast.

A hard reload/new tab after the app cookie has expired still follows the existing server redirect to login. The existing Neon session may complete that entry without a new email code. This change only promises in-place renewal/recovery for an already-open authorized workspace; it does not bypass the layout's authentication gate.

## Validation and review

The focused tests cover expiry/wake recovery, unchanged token expiry, bounded retries/timeouts, refusal/revocation, no background provisioning, latest signed tenant/principal preference, logout/unmount, and cross-tab signals. Ordering tests hold renewal or logout exchanges in flight while another mutation queues, including a renewal queued before a logout event is processed. Unsupported browser coordination is tested separately from explicit sign-in.

Independent architecture/security review found stale-tab tenant, principal, and in-flight mutation races. The signed selection guard, shared mutation queue, and generation fence address those cases. Both asynchronous email-code focus assertions retain their original expectations and now wait for React's focus effect; the earlier release validation failure was a scheduling race.

Final required Web gate: typecheck passed and 947 tests passed across 70 files. Architecture boundaries, evidence checks, three authority-gate failure-propagation tests, and `git diff --check` passed. Independent review cleared the final source and separately reran all eight mutation-ordering tests.

Designer/user review used only local fixture data in the actual workspace layout at 1440px and 390px widths, covering provider outage and sign-in refusal. All four cases had one recovery banner, one token request, no horizontal overflow, no page errors, and zero scoped axe WCAG A/AA violations. The contrast check initially found low-contrast recovery links; foreground links corrected it. Screenshots were visually reviewed. Local artifacts: `/tmp/spine-renewal-visual/{503,401}-{1440,390}.png` and `proof.json`.

The native Chromium two-tab fixture also passed: it held a real workspace renewal exchange, queued the compatibility sign-in callback behind the same origin-wide lock, then released renewal. Events were `renewal-start`, `renewal-finish`, followed by both explicit callback exchanges from the development effect replay. Neither explicit write started early; the older tab then displayed the sign-in recovery banner. The final lock queue was empty and there were no page errors. Artifact: `/tmp/spine-renewal-visual/cross-tab-proof.json`.

An initial native fixture timeout was caused by warming the callback without a token, then using hash-only navigation, which retained the existing no-token effect. Diagnostics showed an empty lock queue and the unchanged no-token message. Forcing a fresh callback URL resolved the fixture issue; no production source change was needed. No live credentials, OTPs, cookies, tokens, or customer data are stored in this document or screenshots.

## Remaining live acceptance

After the reviewed release, use the authorized real account to verify token expiry advances while the workbench remains open, protected reads stay authenticated, a sleeping-tab recovery preserves its selected workspace, logout stays signed out, and changing account/workspace in another tab stops stale renewal. Then repeat the connected-data-to-workspace customer-zero readback; local fixtures are not proof of that live flow.
