# Marketing canon (agents)

**Host map:** `HOST-MAP.md`

**Split (two sites, two repos — updated 2026-10-16):**

- **Corporate site** — separate "spine marketing" repo at `https://spineinnovtech.spineworkspace.com`: who we are, what we are, the company introduction, the full product catalog, blog, and platform essays. Owned by **Spine InnovTech** (parent company; legal entity Spine InnovTech Private Limited).
- **`apps/marketing` in this monorepo** — the **SpineWorkspace product site** on `spineworkspace.com`: speaks for the product — what it is, the solutions it gives, the defensible moat, pricing, integrations, and contact. It also serves the per-lens sign-in doors on `*.spineworkspace.com`. The company story and product catalog stay on the corporate site; the product site attributes the company and links back to it.

Read before changing `apps/marketing`:

1. `POSITIONING-DIFFERENTIATION.md` — the primary difference and why it is defensible (source for narrative/copy).
2. `APPS-MARKETING-CONTENT.md` — locked copy for apex + fifteen lens doors.
3. `MARKETING-CLAIM-VALIDATION-GATE.md` — what may be claimed on the site.
4. `../canonical/UI-DOCTRINE.md` — Activation Hub in-bench (not pre-login).

Implementation:

- `apps/marketing/lib/workspace-lenses.ts` — lens hosts, copy, auth return URLs.
- `apps/marketing/components/workspace-landing.tsx` — `spineworkspace.com` apex.
- `apps/marketing/components/lens-auth-door.tsx` — `{lens}.spineworkspace.com` doors.
- `apps/marketing/middleware.ts` — apex path guard, lens auth redirects, misrouted work hosts → 404.

Legacy `marketing-route.tsx` / `workspace-homepage.tsx` remain in tree but are **not** routed from apex.

Continuity: `node scripts/marketing-sync-supermemory.mjs` when configured.
