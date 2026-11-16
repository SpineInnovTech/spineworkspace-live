# SpineWorkspace Authentication and Onboarding Service Map

## 1. Scope and authority

This map covers the authenticated entry lifecycle for SpineWorkspace:

- sign in;
- sign up and email verification;
- session exchange and renewal;
- organization selection;
- invitation review and acceptance;
- workspace onboarding;
- recovery;
- sign out and revocation.

Source authority:

- `SpineInnovTech/spineworkspace-live`
- branch `dev`
- audited baseline `ce1e95553a7cb87ddec971c5a71a0a00850fcf71`
- current source reviewed for this map:
  - `apps/web/components/auth/neon-auth-view.tsx`
  - `apps/web/components/auth/invitation-entry.tsx`
  - `apps/web/lib/spineworkspace/auth.ts`
  - `apps/web/components/onboarding/workspace-setup.tsx`
  - `services/gateway/src/auth.ts`
  - `services/gateway/src/universal-entry.ts`

This Vite package implements the product surfaces and audited client contracts. It does not contain
the authoritative repository's configured Neon Auth SDK or server-side BFF routes. Build success is
not authentication or onboarding acceptance.

## 2. Authority decision

- **One Auth / configured product identity provider** owns identity, verification, recovery, and
  primary sign-out.
- **`/api/auth/session` BFF** validates the identity credential and owns the HTTP-only
  `iw_session` product cookie.
- **Gateway + One Access + Tenants** resolve principal, memberships, organizations, workspaces, and
  effective policy.
- **Invitation owner** validates token, invited email, tenant, role, expiry, review hash, and
  accepted-once state.
- **Onboarding/Activation owner** persists organization profile, operating profile, starting
  composition, connection readiness, and resumable onboarding state.
- The browser never persists a canonical access token, tenant, workspace, role, domain grant, or
  onboarding completion.

Payload is not an identity or persistence owner for this flow.

## 3. Operation ledger

| Product operation         | Client contract                                                                                          | Retained owner                                  | Durable transition/readback                                               | Status                                                                                  |
| ------------------------- | -------------------------------------------------------------------------------------------------------- | ----------------------------------------------- | ------------------------------------------------------------------------- | --------------------------------------------------------------------------------------- |
| Sign in                   | Configured identity provider; legacy source also exposes `POST /api/v1/auth/login`                       | One Auth / verified provider                    | Verified identity credential, then product-session exchange               | Product UI implemented; configured-provider binding `CONTRACT_REQUIRED` in this package |
| Sign up                   | Configured provider email signup and verification; legacy source also exposes `POST /api/v1/auth/signup` | One Auth / verified provider                    | Verified identity, membership provisioning, then product-session exchange | Product UI implemented; provider verification binding `CONTRACT_REQUIRED`               |
| Establish product session | `POST /api/auth/session` with `{ credential, returnTo, requestedTenantId? }`                             | Auth BFF + Gateway                              | HTTP-only `iw_session`; validated safe `returnTo`                         | Source-evidenced; runtime unverified here                                               |
| Select organization       | Session exchange returns `tenant_selection_required` and server-provided tenant choices                  | Gateway + One Access + Tenants                  | Reissued product session for an active membership                         | UI pattern source-evidenced; multi-membership UI still required here                    |
| Read current principal    | `GET /api/v1/auth/me` or BFF session projection                                                          | One Auth + Gateway                              | Server-derived principal and membership profile                           | Source-evidenced; runtime unverified here                                               |
| Prepare invitation        | `POST /api/auth/invitation/prepare` with token and safe continuation                                     | Invitation BFF                                  | HTTP-only review context, no membership                                   | UI implemented; runtime unverified here                                                 |
| Review invitation         | `GET /api/auth/invitation`                                                                               | Invitation BFF + One Auth                       | Principal-bound review, challenge, review hash                            | Source-evidenced; full review rendering remains required here                           |
| Accept invitation         | `POST /api/auth/invitation` with challenge, principal, review hash, confirmation                         | Invitation owner + Tenants                      | Accepted-once membership plus safe continuation                           | Not yet exposed by this package's simplified review form                                |
| Save business profile     | `POST /api/onboarding/start-workspace`                                                                   | Onboarding/Activation + Tenants + Spine profile | Work profile receipt plus independent profile readback                    | Product UI implemented; readback verification remains required here                     |
| Read business profile     | `GET /api/spine/organization/profile`                                                                    | Spine profile owner                             | Persisted profile and source revision                                     | Not yet wired in this package                                                           |
| Discover workspace        | `GET /api/v1/workspace/discovery`                                                                        | Gateway + One Access                            | Authorized organization/workspace choices                                 | Source-evidenced; UI binding remains required here                                      |
| Recovery                  | Configured provider recovery; legacy source exposes `POST /api/v1/auth/reset-password`                   | One Auth / provider                             | Provider-confirmed recovery delivery and completion                       | UI implemented; provider delivery is not verified                                       |
| Sign out                  | `DELETE /api/auth/session`, then provider sign-out                                                       | Auth BFF + identity provider                    | Cookie invalidation, renewal stop, cached-authority invalidation          | Product UI implemented; provider sign-out binding remains required                      |

## 4. Production blockers

The entry lifecycle remains `PARTIAL` until:

1. the configured Neon Auth client and public identity URL used by the authoritative application are
   available to this runtime through approved configuration;
2. login and signup use the configured provider path rather than relying on the legacy Gateway
   password implementation;
3. email verification, recovery delivery, reset completion, and step-up are provider-confirmed;
4. `/api/auth/session` is mounted and sets an HTTP-only, secure, same-site product cookie;
5. zero-, one-, and multi-membership responses drive server-provided organization selection;
6. invitation review renders the server-returned organization, invited address, role, expiry, and
   accepted state before acceptance;
7. onboarding performs independent profile and workspace readback after persistence;
8. sign-out invalidates both the product session and configured provider session;
9. expired, revoked, unavailable, mismatched-tenant, changed-invitation, and retry states have
   automated tests;
10. an authenticated environment proves login through Workbench entry and logout through denial of
    the next protected request.

The audited legacy Gateway password handler uses a simple SHA-256 construction and its recovery
handler acknowledges requests without proving provider email delivery. Those handlers cannot
establish production readiness and must not displace the configured product identity provider.

## 5. Required acceptance tests

1. Anonymous entry cannot access a protected Platform, Console, Human Workbench, or Twin payload.
2. Sign-in success alone does not grant a tenant, domain, provider, tool, or action.
3. Invalid credentials do not reveal whether an account exists.
4. Zero memberships route to authorized onboarding.
5. One membership resolves directly.
6. Multiple memberships require selection from server-provided choices.
7. A forged tenant or workspace selection fails closed.
8. Invitation email mismatch, expiry, replay, changed review hash, and already-accepted states are
   distinct.
9. Self-selected title, role, or starting Workbench never grants authorization.
10. Founder/Business Owner switching appears only after One Access grants `canSwitchDomain`.
11. Standard users receive their assigned Workbench and no general-purpose switcher.
12. Platform administrator status does not grant business-domain access.
13. Sign-out removes the product session and the next protected request is denied.
14. Recovery and verification completion are confirmed by the identity provider, not by request
    acknowledgement.
15. Onboarding reload resumes from authoritative persisted state without duplicate organization,
    workspace, membership, connector, or activation records.
