# Marketing canon (agents)

**Host map:** `HOST-MAP.md`

**Split (2026-10-06):**

- **Spine InnovLabs** — parent marketing at `https://spineinnovlabs.spineworkspace.com` (also `spineinnovlabs - marketing` repo): company, product catalog, blog, platform essays, solutions narrative.
- **`apps/marketing` in this monorepo** — **SpineWorkspace only**: apex landing + per-lens sign-in doors on `*.spineworkspace.com`. No company catalog, no Account Brief homepage, no `/solutions/*` on apex.

Read before changing `apps/marketing`:

1. `APPS-MARKETING-CONTENT.md` — locked copy for apex + fifteen lens doors.
2. `MARKETING-CLAIM-VALIDATION-GATE.md` — what may be claimed on the site.
3. `../canonical/UI-DOCTRINE.md` — Activation Hub in-bench (not pre-login).

Implementation:

- `apps/marketing/lib/workspace-lenses.ts` — lens hosts, copy, auth return URLs.
- `apps/marketing/components/workspace-landing.tsx` — `spineworkspace.com` apex.
- `apps/marketing/components/lens-auth-door.tsx` — `{lens}.spineworkspace.com` doors.
- `apps/marketing/middleware.ts` — apex path guard, lens auth redirects, misrouted work hosts → 404.

Legacy `marketing-route.tsx` / `workspace-homepage.tsx` remain in tree but are **not** routed from apex.

Continuity: `node scripts/marketing-sync-supermemory.mjs` when configured.
