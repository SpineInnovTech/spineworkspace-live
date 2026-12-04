# SpineWorkspace Information Architecture

**Status:** Active
**Last updated:** 2026-10-03

> **Partial supersession (2026-11-15, record S-08):** the business-projection lists in §1 predate the
> founder-locked domain shell IA of 2026-10-26. For the 13 canonical domain shells, use
> [`DOMAIN-SHELL-IA-FULL-PARITY-V2.md`](DOMAIN-SHELL-IA-FULL-PARITY-V2.md); for business domains, roles and
> the full view inventory, use [`45-`](45-DOMAIN-ROLE-AND-SUPER-ROLE-REGISTRY.md) and
> [`43-`](43-WORKBENCH-MASTER-REGISTRY.md). Hostname topology and middleware sections remain active.

This document captures the subdomain topology, Common Sidebar structure,
Work region composition, and the middleware that connects entry hostnames
to non-authoritative projection hints.

It is a companion to `docs/canonical/UI-DOCTRINE.md` (the fixed sidebar
doctrine) and `docs/canon/ACCESS_AND_PROFILES.md` (the four access
profiles).

---

## 1. Subdomain topology

`apps/web` is the single common shell for every business subdomain.
Platform destinations (`auth`, `connector`, `platform`, `mcp`,
`marketplace`, `admin`) are linked external applications with distinct
deploys.

**Routing law:** the business subdomains are not separate products — they
are projections over the same SpineWorkspace runtime. For canonical
business subdomains, the subdomain label **is** the projectionId:

```
hostname → host normalization → canonical projectionId
  → tenant + workspace → role + department + industry
  → projection manifest → authorized views → authorized Spine context
  → allowed capabilities → Workbench
```

Canonical business projections (subdomain = projectionId):

| Subdomain                                      | Projection                  | Notes                |
| ---------------------------------------------- | --------------------------- | -------------------- |
| `founder.spineworkspace.com`                   | `founder`                   | Founder workspace    |
| `sales.spineworkspace.com`                     | `sales`                     | Sales execution      |
| `marketing.spineworkspace.com`                 | `marketing`                 | Marketing operations |
| `finance.spineworkspace.com`                   | `finance`                   | Finance operations   |
| `product.spineworkspace.com`                   | `product`                   | Product management   |
| `account-success.spineworkspace.com`           | `account-success`           | Customer success     |
| `technical-account-success.spineworkspace.com` | `technical-account-success` | TAS overlay          |
| `business-intelligence.spineworkspace.com`     | `business-intelligence`     | BI analytics         |
| `campaigns.spineworkspace.com`                 | `campaigns`                 | Campaign management  |
| `knowledge-management.spineworkspace.com`      | `knowledge-management`      | Knowledge management |
| `revops.spineworkspace.com`                    | `revops`                    | Revenue operations   |
| `support.spineworkspace.com`                   | `support`                   | Support operations   |
| `brandstore.spineworkspace.com`                | `brandstore`                | Brand store          |
| `book-of-records.spineworkspace.com`           | `book-of-records`           | Book of records      |
| `ops.spineworkspace.com`                       | `ops`                       | IT/infra operations  |

Additional registered projections (routable, not in the canonical list):

| Subdomain                               | Projection           | Notes                       |
| --------------------------------------- | -------------------- | --------------------------- |
| `founderops.spineworkspace.com`         | `founderops`         | Founder operations (legacy) |
| `operations.spineworkspace.com`         | `operations`         | Business operations         |
| `productengineering.spineworkspace.com` | `productengineering` | Product & engineering       |
| `content.spineworkspace.com`            | `content`            | Editorial & brand           |
| `humanresources.spineworkspace.com`     | `humanresources`     | People operations           |
| `legal.spineworkspace.com`              | `legal`              | Legal & compliance          |
| `personal.spineworkspace.com`           | `personal`           | Personal workspace          |

Normalization aliases (legacy shorthand → canonical projectionId):

| Subdomain                        | Projection               | Notes                  |
| -------------------------------- | ------------------------ | ---------------------- |
| `cs.spineworkspace.com`          | `account-success`        | CS alias               |
| `businessops.spineworkspace.com` | `operations`             | Business ops alias     |
| `service.spineworkspace.com`     | `support`                | Service alias          |
| `engineering.spineworkspace.com` | `productengineering`     | Engineering alias      |
| `acme--sales.spineworkspace.com` | `sales` (tenant: `acme`) | Tenant-projection form |

Reserved labels (never projection hints): `www`, `app`, `api`, `auth`,
`platform`, `docs`, `staging`, `dev`, `gateway`, `mcp`, `admin`,
`connector`, `marketplace`, `onboarding`, `activation`, `orgmemory`,
`portfolio`, `changelog`, `blog`.

---

## 2. Hostname resolution chain

```
Browser request
  → apps/web/middleware.ts
    → resolveSubdomainFromHost(hostname)     [lib/workspace/subdomain.ts]
      → parseEntryHostname(hostname)          [@spineworkspace/workbench-config]
    → strips client-supplied entry headers    [anti-spoofing]
    → sets x-iw-projection-hint               [non-authoritative]
    → sets x-iw-tenant-slug-hint              [non-authoritative]
  → (workspace)/layout.tsx
    → reads PROJECTION_HINT_HEADER from headers()
    → passes as departmentSlug to DepartmentProvider
  → DepartmentProvider
    → resolves projection profile via Gateway
    → provides department + workViews + profile to IASidebar
  → IAAppShell
    → IASidebar renders 6 fixed sections
    → [main] renders catch-all Work view via ProjectionRouteRuntime
```

The hostname requests context; it never grants context. Tenant identity,
user identity, role, department authorization, and workspace authority are
resolved server-side by OneAuth (identity) and the Gateway
(tenant/workspace/grants).

---

## 3. Common Sidebar — 6 fixed sections

Implemented by `components/shell/ia-sidebar.tsx` (`IASidebar`).

The sidebar is fixed in its primary structure. Only the Work section
adapts per subdomain. Visibility is permission- and entitlement-aware.

| Section        | Source                                                                           | Adapts per subdomain?          |
| -------------- | -------------------------------------------------------------------------------- | ------------------------------ |
| Home           | `profile.navigation.common` (group: home)                                        | No                             |
| My Work        | `profile.navigation.common` (group: my-work)                                     | No                             |
| Communications | `profile.navigation.common` (group: communications)                              | No                             |
| Personal       | `profile.navigation.common` (group: personal)                                    | No                             |
| Work           | `profile.navigation.work`                                                        | Yes — dynamic projection views |
| Platform       | `profile.navigation.platform` (group: platform) + `profile.navigation.ecosystem` | No                             |
| Administration | `profile.navigation.platform` (group: administration + commercial)               | No                             |

Platform nests Connected Ecosystem as a subsection. Administration nests
Plan & Usage (commercial) as a subsection.

---

## 4. Workspace shell

Implemented by `components/shell/ia-app-shell.tsx` (`IAAppShell`).

- Desktop sidebar (collapsible, w-64 / w-16)
- Mobile drawer (w-64, overlay)
- Top bar with department indicator + Teleport (Cmd+K)
- Content area (`<main>`)
- Status bar footer (Spine Fabric, Canonical DB, Operational DB, MCP Pool, Auth)

---

## 5. Work region composition

The Work region composes Views plus optional Canvas / Skills / Agents /
Workflows / Twin-OODA slots. Empty slots are omitted — no placeholder panels.

| Section   | Status      | Implementation path                                                                 |
| --------- | ----------- | ----------------------------------------------------------------------------------- |
| Views     | Implemented | `ProjectionRouteRuntime` → `WorkRegionSlots` → `DomainViewShell`                    |
| Canvas    | Implemented | Slot when `ViewManifest.canvas` is non-empty or `view.kind === "canvas"`            |
| Skills    | Implemented | Slot from resolved profile `skills` (descriptor list; governed execute separate)    |
| Agents    | Implemented | Slot from resolved profile `agents`                                                 |
| Workflows | Implemented | Slot from resolved profile `workflows`                                              |
| Twin-OODA | Implemented | Slot from `interactionPolicy.controls` + shell `WorkspaceOODABar` when controls > 0 |

---

## 6. Projection registry

Each projection is registered in
`apps/web/lib/projection-registry/registry.ts` with a full
`ProjectionManifest`: views, skills, agents, workflows, context assembly,
AI model bindings, capability refs, role rules, industry rules, and
donor sources.

The machine-checkable estate inventory lives in
`packages/workbench-config/src/domain-estate.ts` (founder multi-subdomain
map). `entry-hosts.ts` and `apps/web/lib/projection-registry/hosts.ts`
derive reserved + projection labels from that inventory so the web proxy
and Gateway cannot drift apart.

Alias normalization examples: `cs` → `account-success`,
`businessops` → `operations`, `service` → `support`,
`engineering` → `productengineering`.

Audit: `node --experimental-strip-types scripts/inventory/audit-domain-estate.mjs`.

---

## 7. Middleware

Implemented by `apps/web/middleware.ts`.

- Runs on all routes except `/api`, `/_next/*`, `/auth`, `/.well-known`,
  and static files.
- Parses the `Host` header via `resolveSubdomainFromHost`.
- Strips client-supplied entry-context headers (`STRIPPED_ENTRY_HEADERS`)
  to prevent spoofing.
- Sets `x-iw-projection-hint` and `x-iw-tenant-slug-hint` as
  non-authoritative request headers.
- Does not redirect, rewrite, or block — it only annotates the request.

---

## 8. Deploy-time configuration

Observed DNS state (zone exports 2026-09-17; full reconciliation in
`docs/evidence/2026-09-18/dns-subdomain-inventory.md`):

- `*.spineworkspace.com → cname.vercel-dns.com` — a **Vercel wildcard**
  covers every projection subdomain. New projections need no per-subdomain
  deploy step; the middleware + `lib/workspace/subdomain.ts` resolution is
  the operative mechanism. 15 projections also have explicit records.
- Distinct platform deploys on this domain: `platform` (Vercel),
  `aigateway` (Cloudflare AI Gateway), `omniroute` (Cloudflare Tunnel).
- `auth`, `connector`, `mcp`, `marketplace`, `admin`, and the internal
  labels currently have **no explicit record** — they fall through to the
  web app and resolve as canonical hosts. `auth` lives on
  `spineworkspace.com` (→ gateway Worker); the other platform deploys are
  either elsewhere or unprovisioned at DNS level.
- `spineworkspace.com` carries the ops plane: internal services behind one
  Cloudflare Tunnel (`postgres`, `redis`, `couchdb`, `infisical`, …), a
  single-VPS A-record set, Clerk/MS365/SES mail auth.
- Anomaly: `omniroute.spineworkspace.com.spineworkspace.com` is a nested
  record that looks like a zone error — flagged for cleanup.

A CNAME resolving is deployment-declared, not runtime-verified.
