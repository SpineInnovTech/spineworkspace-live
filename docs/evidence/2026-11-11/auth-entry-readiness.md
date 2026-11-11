# Authentication and invitation entry readiness

Related overall review: [UI/auth readiness](./ui-auth-readiness.md).

This is source and local-fixture evidence. No hosted identity, provider, paid CI, production deployment, or production database was used for this tranche.

## Journey and authority

- Auth portal links now reach existing Web identity entry and new invitation/consent destinations. Web origin and return intent are validated.
- Invitation links produced by the portal carry the invite in the URL fragment. Web removes it immediately and stores a signed, HttpOnly, 15-minute pending cookie. The provider/login callback receives only `/invitations/accept`.
- An explicitly configured `IW_ONBOARDING_SECRET` signs the pending cookie. There is no fallback signing secret. It preserves the approved Work destination through sign-in and explicit account switching.
- Invitation sign-in establishes issuer identity without automatically provisioning a separate organization. Ordinary first-user onboarding keeps the existing provisioning owner.
- Gateway and Tenants independently verify the issuer credential and require an explicit true `emailVerified` or `email_verified` claim. A signed email string, caller identity headers, an API key, or an internal service assertion cannot replace verified email.
- Preview returns the exact organization, email, role and `reviewHash`. Acceptance requires that digest. The owner checks reviewed fields, current tenant, pending status, original metadata and expiry at the atomic membership/audit write; it independently reads current membership and audit afterward.
- Consumed raw invitation tokens are removed; a hash and exact principal/audit receipt allow idempotent recovery after an interrupted response. A revoked membership is never restored by replay.
- Web independently verifies the accepted organization before setting its signed selection. Pending state survives an interrupted acceptance response and is removed only after the verified Console handoff, or expires after 15 minutes.
- Generic consent entry is a handoff to the authenticated Platform account consent inventory/revocation. It cannot create a consent grant from URL parameters. Registered MCP OAuth consent remains with the existing transaction/PKCE owner.

## Local verification

- Baseline invitation, session entry, return selection and Auth typechecks ran before changes.
- Actual SQLite invitation/entry tests: 25 passed, including commit-time role/name/metadata/expiry/tenant changes, wrong email, idempotent retry, revoked membership and audit rollback/readback.
- Gateway invitation adapter: 11 passed; root separately verifies the mounted pre-membership ingress with signed synthetic issuer credentials.
- Final Web invitation/session/handoff/component/proxy cohort: **199 passed across 10 files**, including bounded-return, pending-cookie, origin and referrer cases.
- Neon explicit verification-claim parsing tests pass. Auth, Web, Gateway, Tenants and Types typechecks pass. Changed Web source lint passes.
- Process-level loopback-only fetch guard: 2 passed, covering external fallback rejection and redirect escape prevention.
- Portable browser command: `node scripts/verification/auth-entry/run.mjs /absolute/evidence/path`.
- Final browser run: **8 groups passed, zero browser page errors**, exit 0. [Recorded receipt](./auth-entry-browser.json). Receipt: `/Users/nirmal/Documents/Codex/2026-11-09/gh-pr-checkout-794/outputs/auth-entry-browser-current-20261111/receipt.json`; screenshot: `invitation-console-work.png` in that directory. All fixture processes stopped and the disposable copy was removed.
- The actual Web and Platform browser journey proves signup with synthetic email verification → real first-workspace provisioning owner → selected organization → Integration Manager. The fixture derives `work_profile` from owner metadata and explicitly asserts the new membership has no work profile. Separate solution Workbench profile setup is outside this receipt.
- Invitation proof covers login with no unrelated organization creation; exact reviewed acceptance; same Work URL and selected workspace; canonical iframe renewal; wrong-email Switch account; changed-role rejection; membership-readback recovery without a second audit; expired invitation; and expired product-session reauthentication. The Work URL is preserved; this auth receipt does not claim a new business execution or provider effect.
- Browser and process fetch guards allowed only loopback. Next's external package-update checks were blocked. Initial fixture-only failures (Next dev startup and an ambiguous route-announcer locator) were diagnosed without changing product guards; the final run uses canonical fixture paths, warms signup before Platform, and retains a bounded single compiler restart if needed.

## Runtime limit

The hosted Neon JWT configuration was not inspected or changed. Its managed session user model exposes email verification, but a session model is not proof that the production JWT includes either accepted boolean claim. A deployment missing that claim will intentionally deny invitations; the hosted issuer must be configured and independently verified before claiming live readiness. These changes do not introduce another token issuer or consent authority.
