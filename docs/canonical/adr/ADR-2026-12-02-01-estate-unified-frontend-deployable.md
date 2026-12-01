# ADR-2026-12-02-01 — Estate unified frontend (one deployable)

**Status:** Accepted (founder, 2026-12-02)  
**Decider:** Founder (product)  
**Supersedes (deployment only):**

- [ADR-2026-11-25-01](ADR-2026-11-25-01-five-application-canonical-monorepo.md) — decision 2 (“each independently deployable”) for `apps/marketing`, `apps/platform`, `apps/agentic-home`, and `apps/docs`.
- [ADR-2026-11-26-05](ADR-2026-11-26-05-six-applications-canonical-structure.md) — decision 1 host rows for those four applications (hostname routing moves to one worker).

**Amends:** [ADR-2026-12-01-02](ADR-2026-12-01-02-frontend-estate-netlify-git-host.md) — Git preview sites follow the deployable split below, not one Netlify site per legacy `apps/*` folder.

**Related (unchanged):** [ADR-2026-12-01-01](ADR-2026-12-01-01-one-auth-clerk-single-sign-in-and-migration.md). Repository modules may stay in separate folders until Make merge completes; **publish boundaries** are what this ADR locks.

---

## Context

Figma Make already authors **one** Next.js application: shared shell, design system, and gateway client; **hostname** selects marketing, platform console, agentic home, and docs — not separate deployables. Shipping four independent Workers duplicated build cost, preview mounts, and package coupling without matching Make.

`apps/admin` carries operator-scoped secrets (`ADMIN_API_KEY`, `SPINE_DATABASE_URL`, `DATABASE_URL`, identity DB) documented in `apps/admin/README.md`. Co-locating those bindings with the public marketing surface or customer platform console would let a single SSR bug or hostname mis-route expose operator infrastructure to tenant traffic.

Sign-in mints `iw_session` for the product domain via Clerk. That secret must not share a Worker with the public estate bundle.

---

## Decision — publish boundaries

| Deployable | Code (current → target) | Hostnames | Secrets in Worker env |
|------------|-------------------------|-----------|------------------------|
| **Estate unified** | One Next.js app (Make target); merge `apps/marketing`, `apps/platform`, `apps/agentic-home`, `apps/docs` into one package (path TBD, e.g. `apps/estate`) | `spineworkspace.com`, `www`, `platform`, `ai`, `docs` | Gateway **public** client config only — **no** operator keys, **no** Clerk minting secret |
| **Admin** | `apps/admin` | `admin` (+ Cloudflare Access in front) | Operator + DB credentials — **isolated Worker** |
| **One Auth** | `apps/one-auth` (carve-out from `apps/web` per estate program) | `auth` | Clerk server secret, session minting — **isolated Worker** |
| **Human Workbench** | `apps/web` (out of scope for this merge) | `app` / work hosts per existing wrangler | Customer session consume — separate from One Auth **mint** |

Admin may continue to live in the **same monorepo** and the same Make **project** for UI authoring. It must **not** ship in the estate unified Worker bundle.

---

## Routing

1. One build artifact for the estate unified deployable.
2. Hostname → surface (same as Make preview mounts): apex/www → marketing; `platform` → console; `ai` → agentic home; `docs` → documentation.
3. Marketing and docs routes may be statically generated inside the unified app where appropriate.
4. Production publish remains Cloudflare Workers / OpenNext per existing hygiene unless a separate approved publish action says otherwise.

---

## Identity (O8)

[ADR-2026-11-26-01](ADR-2026-11-26-01-consolidation-and-final-state.md) still places default sign-in **screens** in `apps/web`. The estate program targets **One Auth** on `auth.` with Clerk ([ADR-2026-12-01-01](ADR-2026-12-01-01-one-auth-clerk-single-sign-in-and-migration.md)). Until O8 closes, do not claim a single canonical sign-in **path** in code; do claim a single sign-in **deployable** on `auth.` with no Clerk secret on the estate unified Worker.

---

## Consequences

1. **No** per-app Netlify / Git publish configs for marketing, platform, agentic-home, or docs once the unified package exists (`check:external-hosting` enforces).
2. **Git previews:** up to three linked sites — estate unified, admin, One Auth (when package exists) — not six.
3. Repository folders `apps/{marketing,platform,agentic-home,docs}` are **merge sources** until the unified app lands; do not treat them as four production Workers in new work.
4. `apps/web` stays a separate deployable; it is not part of the estate unified bundle.

---

## Migration (not complete in this ADR)

1. Make / founder prompt: scope, layout, delivery for unified app (founder-owned prompt update).
2. Repo: create unified app package; harvest four modules; retire duplicate shells and published-package-only wiring where inlined.
3. Wrangler: one worker config for estate hostnames; retain separate admin + auth workers.
4. Netlify (previews): one site for estate unified base directory when the package exists.

**Proof burden for “implemented”:** unified package builds; hostname acceptance on preview; admin and auth workers unchanged; operator secrets absent from estate worker `wrangler` / env schema.

**Trace:** SPINE-OPS, SPINE-UI, SPINE-AUTH, SPINE-SEC