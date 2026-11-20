# ADR-2026-11-20-01: The Platform Console has its own administrator sign-in and session

**Status:** Accepted (founder direction, 2026-11-20)
**Amends:** ADR-2026-11-12-04 (Platform surfaces, hosts and Console wiring): the Console no longer
hands every sign-in to the Workbench. ADR-2026-11-16-01 decision 3 is unchanged: One Auth and One
Access remain the only identity and authorization authorities.
**Console of record:** `apps/platform` on `platform.spineworkspace.com`. Its sign-in page follows the
Figma "Spine Platform" `/login` design (`spineworkspace.figma.site/login`).

## Context

The Platform Console administers organizations: onboarding, members, roles, connections,
approvals, and, for platform operators, every tenant through the Control Board. It previously had no
sign-in of its own. It sent people to the Workbench's `/login` and then read the Workbench's shared,
domain-wide session. As a result:

- an administrator had to pass through the Workbench to reach the Console;
- anyone signed in to the Workbench with admin rights carried a live Console session too.

The founder directed that the Console is more important than the Workbench and needs a validated
administrator sign-in of its own.

## Decision

1. **Own sign-in page.** The Console signs administrators in at `/login` on its own host. Identity
   is still One Auth (Neon Auth). The page signs in with Neon Auth and then exchanges the signed One
   Auth credential with the Console server.
2. **Verification is unchanged.** The Console server verifies the credential against Neon Auth's
   published keys. The Gateway then resolves membership and role on every request
   (`/api/v1/workbench/actor`). The Console never decides identity, tenant or role itself.
3. **Who may sign in.** Only an organization `owner` or `admin` receives a Console session. A
   platform operator (an admin in a platform-owner tenant) lands on the Control Board. An
   organization admin lands on their organization's board and can never be sent to `/control`.
   Anyone else is refused and pointed to the Workbench. If a person belongs to several
   organizations, they choose one, and the Gateway re-verifies that choice.
4. **Separate, stricter session.**
   - **Host-only cookies.** `spine_console_session` (the credential) and `spine_console_state` (a
     signed state bound to that exact credential). Both are HttpOnly, Secure and `SameSite=Strict`
     and are never shared with the Workbench.
   - **Absolute lifetime of 8 hours from sign-in.** Renewal replaces the credential but never moves
     the sign-in time or the end.
   - **Recent sign-in for changes.** Changes (any method other than GET, HEAD or OPTIONS) require
     a sign-in within the last 15 minutes. Reading stays available for the whole session.
   - **Independent sessions.** Signing in to the Console does not sign anyone in to the Workbench,
     and signing out of the Console leaves the Workbench session alone.
   - **Demotion ends access.** A person who stops being an organization owner or admin loses Console
     access on their next request.
5. **No new identity system.** The Console stores no users or passwords. Password recovery, account
   creation and invitation acceptance stay on the Workbench (One Auth's existing pages).

## Consequences

- **Neon Auth must trust the Console's origin.** `https://platform.spineworkspace.com` must be on
  Neon Auth's trusted domains. On 2026-11-20 Neon Auth rejected that origin with `INVALID_ORIGIN`.
- **New binding.** `apps/platform` needs `NEON_AUTH_URL`, and the production release contract
  (`scripts/release/frontend-version.mjs`) now requires it for Platform versions.
- **Signing key reuse.** `IW_ONBOARDING_SECRET` also signs the Console session state, with its own
  purpose label (`platform-console-session-v1`).
- **API clients are unaffected.** A Bearer credential sent by an API client is verified by the
  Gateway as before. This record governs browser sessions.
- **Other frontends.** Lovable, Figma Make and other frontends may present the same sign-in design.
  To act on the Platform they still pair through `contracts/frontend-pairing/` and One Auth; their
  own logins, such as Figma Make's Payload users, confer no Platform authority.

## Not decided here

- Step-up methods beyond password re-entry, such as passkeys or one-time codes.
- Moving password recovery and invitations onto the Console host.
