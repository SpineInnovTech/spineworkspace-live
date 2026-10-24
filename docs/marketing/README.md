# Marketing canon (agents)

**Host map:** `HOST-MAP.md`

**Current presentation decision — 24 October 2026:** The founder explicitly superseded the older verbatim-copy/header constraint: use Magic UI component styling, reduce the header to Product / Solutions / Pricing and one CTA, and remove word walls across all 28 public pages. Keep existing destinations, real forms, source/approval boundaries and Spine branding. Current authority: `apps/marketing/lib/site-structure.ts`, `route-content.ts`, `marketing-positioning.ts` and the page components. Earlier long-form content is historical reference. [Current verification](../evidence/2026-10-24/website-navigation.md).

**Public spelling (current founder content master):** SpineWorkspace. Technical package names, domains, resource names, and identifiers retain `spineworkspace`. Historical canon and ADR titles are not rewritten by this public-copy update.

**Split (two sites, two repos — updated 2026-10-16):**

- **Corporate site** — separate "spine marketing" repo at `https://spineinnovtech.spineworkspace.com`: who we are, what we are, the company introduction, the full product catalog, blog, and platform essays. Owned by **Spine InnovTech** (parent company; legal entity Spine InnovTech Private Limited).
- **`apps/marketing` in this monorepo** — the **Spine Workspace product site** on `spineworkspace.com`: speaks for the product — what it is, the solutions it gives, the defensible moat, pricing, integrations, and contact. The thirteen domain roots and their login routes are owned by `apps/web`, on its existing Worker. The company story and product catalog stay on the corporate site; the product site attributes the company and links back to it.

Read before changing `apps/marketing`:

1. `POSITIONING-DIFFERENTIATION.md` — the primary difference and why it is defensible (source for narrative/copy).
2. `APPS-MARKETING-CONTENT.md` — locked copy for apex + fifteen lens doors.
3. `MARKETING-CLAIM-VALIDATION-GATE.md` — what may be claimed on the site.
4. `../canonical/UI-DOCTRINE.md` — Activation Hub in-bench (not pre-login).

Implementation:

- `apps/marketing/app/page.tsx` and `components/product-home.tsx` — apex product presentation.
- `apps/marketing/lib/site-structure.ts`, `route-content.ts`, `marketing-positioning.ts` — concise public language, navigation and destinations.
- `apps/marketing/components/workbench-showcase.tsx` — one public gallery of actual routed Workbench captures; no alternate dashboard implementation.
- `apps/marketing/lib/workbench-screenshots.ts` and the current provenance manifest — reviewed dashboard, canvas, table, pipeline and editable-draft captures.
- `apps/marketing/app/globals.css` and `components/product-site.css` — shared-token foundation and one component stylesheet.
- `packages/workbench-config` — existing thirteen-domain catalog, entry paths and workspace pricing.
- `apps/web/app/(public)/_components/solution-landing.tsx` — domain features, actual view, pricing and login.
- `apps/marketing/middleware.ts` — apex ownership, compatibility aliases and safe app shortcuts. Identity, API and MCP hosts keep their actual owners.

Retired lens doors, reconstructed dashboards, duplicate preview wrappers and obsolete catalogs are preserved in Git history. They are no longer active product implementations.

Continuity: `node scripts/marketing-sync-supermemory.mjs` when configured.
