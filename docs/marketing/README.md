# Marketing canon (agents)

**Host map:** `HOST-MAP.md`

**Public spelling (founder instruction, 18 Oct 2026):** Spine Workspace. Technical package names, domains, resource names, and identifiers retain `spineworkspace`. Historical canon and ADR titles are not rewritten by this public-copy update.

**Split (two sites, two repos — updated 2026-10-16):**

- **Corporate site** — separate "spine marketing" repo at `https://spineinnovtech.spineworkspace.com`: who we are, what we are, the company introduction, the full product catalog, blog, and platform essays. Owned by **Spine InnovTech** (parent company; legal entity Spine InnovTech Private Limited).
- **`apps/marketing` in this monorepo** — the **Spine Workspace product site** on `spineworkspace.com`: speaks for the product — what it is, the solutions it gives, the defensible moat, pricing, integrations, and contact. It also serves the per-lens sign-in doors on `*.spineworkspace.com`. The company story and product catalog stay on the corporate site; the product site attributes the company and links back to it.

Read before changing `apps/marketing`:

1. `POSITIONING-DIFFERENTIATION.md` — the primary difference and why it is defensible (source for narrative/copy).
2. `APPS-MARKETING-CONTENT.md` — locked copy for apex + fifteen lens doors.
3. `MARKETING-CLAIM-VALIDATION-GATE.md` — what may be claimed on the site.
4. `../canonical/UI-DOCTRINE.md` — Activation Hub in-bench (not pre-login).

Implementation:

- `apps/marketing/lib/workspace-lenses.ts` — lens hosts, copy, auth return URLs.
- `apps/marketing/app/page.tsx` — apex/lens route selection and positioning metadata.
- `apps/marketing/components/product-home.tsx` — current apex homepage, inside `ProductFrame`.
- `apps/marketing/components/workspace-preview.tsx` — eight-view illustrative preview.
- `apps/marketing/lib/marketing-positioning.ts` — shared product name, hero copy, doctrine, and entry links.
- `apps/marketing/components/lens-auth-door.tsx` — `{lens}.spineworkspace.com` doors.
- `apps/marketing/middleware.ts` — apex path guard, lens auth redirects, misrouted work hosts → 404.

Legacy `workspace-landing.tsx`, `marketing-route.tsx`, and `workspace-homepage.tsx` remain in tree but are **not** routed from apex.

Continuity: `node scripts/maintenance/marketing-sync-supermemory.mjs` when configured.
