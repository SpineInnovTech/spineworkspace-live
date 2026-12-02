# ADR-2026-12-02-01: The Platform Console admits every organization member, read-only unless owner or admin

**Status:** Accepted (founder direction, 2026-12-02)
**Supersedes:** decision 3 ("Who may sign in") of ADR-2026-11-20-01, and the "Access" cell for `apps/platform`
("Organization founders (owners) and admins only") in ADR-2026-11-25-01 decision 2. "Opens without onboarding"
in that cell stands. Every other decision of ADR-2026-11-20-01 stands:
the Console's own sign-in at `/login`, One Auth as the identity authority, Gateway-resolved membership and
role on every request, the separate host-only session, the 8-hour absolute lifetime, recent sign-in for
changes, demotion ending access, and no new identity system.
**Console of record:** `apps/platform` on `platform.spineworkspace.com` (founder decision 2026-12-02: the
Lovable app `NirmalPrinceJ/archive-to-app-bridge-85` stops deploying to the `spineworkspace-platform` Worker).

## Context

ADR-2026-11-20-01 limited Console sessions to organization owners and admins and sent everyone else to the
Workbench. The Console's designs and the Pure Platform checklist now need people who are not admins to see
the platform state that their work depends on: connections, readiness, context freshness, the approval
queue. Today they can see none of it. Admins remain the only people who should change the organization.

## Decision

1. **Who may sign in.** Any active member of an organization, as verified by the Gateway, receives a Console
   session for that organization. A person with several organizations chooses one, and the Gateway
   re-verifies that choice, as before.
2. **Two Console profiles.** The Console keeps deriving its profile only from Gateway-verified roles
   (`profileFromGatewayRoles`): `owner` or `admin` becomes `admin`; every other role becomes `member`.
   The Console never accepts a role from the browser.
3. **What a member may do.** A `member` reads the Console. Every change (any method other than GET, HEAD or
   OPTIONS) requires the `admin` profile **and** a sign-in within the last 15 minutes. A member who tries
   a change gets 403 with the reason "Requires an organization owner or admin".
4. **Admin-only reads.** These areas stay admin-only even for reading, because they expose people, money or
   credentials: Organization Admin (Organization & Workspaces, Members & One Access, One Auth & Security,
   Billing & Metering), API Keys & Service Principals, and Webhooks & Deliveries. Members see them in the
   navigation with a lock and an explanation, never their data.
5. **Platform owners are unchanged.** Only an `admin` on a tenant in `SPINE_PLATFORM_OWNER_TENANTS` reaches
   the Control Board (`requirePlatformOwner`). A member is never a platform owner.
6. **Approvals.** A member sees the approval queue and plan summaries. Deciding still requires the Gateway's
   owner-or-admin check (`workspace_approval_decide`), so the Console shows the shared decision card only to
   admins.

## Consequences

- `apps/platform/lib/server/session.ts` stops refusing the `member` profile; a single write guard enforces
  decision 3 for every mutating route and server action; the admin-only areas in decision 4 check the profile
  on the server, before any read.
- The Console sign-in copy changes from "Administrator sign-in" to "Sign in to the Platform Console".
- Gateway reads must already be tenant-scoped and role-checked (they are: the Console never widens authority).
  Members can see only what the Gateway returns for their role.
- Tests cover: a member signs in and reads; a member's change is refused with 403; a member never reads the
  decision 4 areas; an admin's change without a recent sign-in is refused; demotion from admin to member
  removes write access on the next request.

## Not decided here

- Finer roles than admin and member (for example Editor rights to create drafts). Those need Gateway roles
  first; the Console will not invent them.
