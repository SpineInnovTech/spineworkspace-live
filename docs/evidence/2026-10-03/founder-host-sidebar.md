# Founder host map and common sidebar

**Date:** 2026-10-03
**Trace:** SPINE-UI · SPINE-PROJ
**Status:** Proven locally

## What the founder named

External Work hosts: account-success, technical-account-success, businessops,
finance, sales, marketing, content, service, productengineering, personal,
humanresources, legal, support (`suppport` normalized), founderops, ops.

Common: auth, onboarding / activation, connector, platform, mcp, marketplace,
admin.

Internal: docs, brandstore, orgmemory, portfolio, changelog, blog, admin.

`businessops` and `service` stay aliases of `operations` and `support`.
`brandstore` is founder-internal and still a Work projection so the donor
host keeps resolving. `admin` is one common-control host.

Sidebar item stays **Connected Ecosystem**. `marketplace.spineworkspace.com`
is the acquisition host. Administration now includes Admin (`/admin`) and
Paywall (`/admin/paywall`, plan-usage ledger) beside Plan & Usage.

## Sidebar

`COMMON_NAV_ITEMS` is what every subdomain renders for Home, My Work,
Communications, and Personal. Labels match the founder list: Activity Feed,
Documents Shared, Knowledge Base, Brainstorming Sessions.

Headless Chrome on `http://127.0.0.1:3000/workspace/home` (Next pointed at
`https://gateway.spineworkspace.com`, not the mock gateway) contained every
common, Platform, and Administration link, including Admin and Paywall.
Section toggles did not hydrate in that session (aria-expanded stayed false).
Vitest click coverage still passes.

Artifact: `/opt/cursor/artifacts/common-sidebar-founder-hosts.png`

## Account 360

The domain view uses the authorized compose when `ProjectionDataProvider`
has a payload. An injected fixture no longer replaces that payload. The deep
link API runs the same mapper and only moves the requested account to the
header.

`GET /api/workbench-projection?view=account-360&account=acme-corp` against the
live gateway returned 403 `The server projection profile is not permitted.`
No session was available, so matching KPI cards on both routes is unproven.

Follow-up: `/workspace/accounts/acme-corp` was stuck on "Loading account…"
because that copy waited for a client effect that never ran. The deep link
now compiles on the server. Both routes' first HTML contain "Access denied"
and "The server projection profile is not permitted."

## Proof

- workbench-config domain-estate + sidebar-nav: 16/16
- apps/web sidebar, shell, account projection, slots: 18/18
- projection-engine mapper: 11/11
