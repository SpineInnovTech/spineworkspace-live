# Public host map (SpineWorkspace product site vs corporate site)

Two marketing sites, two repos, two purposes:

- **Corporate site** — separate "spine marketing" repo. Who we are, what we are, the
  company introduction, and the full product catalog. Owned by **Spine InnovTech**
  (the parent company; legal entity Spine InnovTech Private Limited).
- **Product site** — `apps/marketing` in this monorepo. Speaks for the **SpineWorkspace
  product**: what it is, the solutions it gives, and the defensible moat. Deployed on
  `spineworkspace.com`.

| Host | What it is | Repo |
|------|------------|------|
| `https://spineinnovtech.spineworkspace.com` | **Corporate site** — company profile, who/what we are, product catalog, blog, platform essays. | spine marketing (separate) |
| `https://spineworkspace.com` | **SpineWorkspace product site** — product, solutions, defensible differentiation, pricing, integrations, contact. | `apps/marketing` |
| `https://{lens}.spineworkspace.com` | Sign-in door for that work lens, then My Work in the app. | `apps/marketing` |
| `https://app.spineworkspace.com` | Authenticated workspace shell after sign-in. | `apps/web` |
| `https://auth.spineworkspace.com` | One Access sign-in / sign-up. | `apps/auth` |

**Navigation rules**

- Corporate "SpineWorkspace" product entry → `https://spineworkspace.com` (leave the corporate host).
- Corporate solution / lens CTAs may link directly to `https://{lens}.spineworkspace.com`.
- Product-site footer links back to the corporate site → `https://spineinnovtech.spineworkspace.com`.

Implementation: `config/public-sites.yaml` (SSOT) defines `environments`, `flags`, and `url_rules` (if/then/else). Resolved at build/runtime by `apps/marketing/lib/resolve-public-site-urls.ts` → `public-site-urls.ts` → `workspace-lenses.ts`. The corporate (Spine InnovTech) marketing repo mirrors `config.yaml`.

Full login/signup funnel (both repos, One Access, session exchange): [`PUBLIC-MARKETING-AUTH-FLOW.md`](./PUBLIC-MARKETING-AUTH-FLOW.md).

**Corporate-site link target (prod):** the corporate-site URL rule uses `public_url` until the canonical-redirect flag is truthy, then `canonical_url`. The config keys in `config/public-sites.yaml` still carry the legacy `spine_innovlabs_site` / `SPINE_INNOVLABS_CANONICAL_LIVE` spelling; renaming those identifiers is part of the Spine InnovTech mechanical sweep (NAME-03 in `docs/TRACEABILITY.md`), not a doc-only edit.

## Outside this map (ops + workbench)

1. **DNS** — `spineinnovtech.spineworkspace.com` → corporate marketing deploy; `spineworkspace.com` and public lens labels → `apps/marketing` (SpineWorkspace product site); `app.spineworkspace.com` → workbench shell.
2. **Services lens vs Support projection** — `service.spineworkspace.com` marketing door copy is correct (Services / professional services). Workbench-config still aliases `service` → `support` (`domain-estate.ts` `WORK_ALIASES`; `view-bindings.ts` notes service manifest is shadowed by support). Auth return `?projection=support` for that host until a dedicated `service` projection is registered end-to-end (estate, hosts, manifest, tests).
