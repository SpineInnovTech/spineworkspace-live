# Public host map (Spine Workspace marketing vs parent)

| Host | What it is |
|------|------------|
| `https://spineinnovlabs.spineworkspace.com` | **Spine InnovLabs** — parent marketing: product list, company, blog, platform copy. |
| `https://spineworkspace.com` | **Spine Workspace apex** — short landing only (`apps/marketing`). |
| `https://{lens}.spineworkspace.com` | Sign-in door for that work lens (`apps/marketing`), then My Work in the app. |
| `https://app.spineworkspace.com` | Authenticated workspace shell after sign-in. |
| `https://auth.spineworkspace.com` | One Access sign-in / sign-up. |

**Navigation rules**

- InnovLabs “Spine Workspace” product entry → `https://spineworkspace.com` (leave the parent host).
- InnovLabs solution / lens CTAs may link directly to `https://{lens}.spineworkspace.com`.
- Apex footer → `https://spineinnovlabs.spineworkspace.com`.

Implementation: `config/public-sites.yaml` (SSOT) defines `environments`, `flags`, and `url_rules` (if/then/else). Resolved at build/runtime by `apps/marketing/lib/resolve-public-site-urls.ts` → `public-site-urls.ts` → `workspace-lenses.ts`. InnovLabs marketing repo mirrors `config.yaml`.

Full login/signup funnel (both repos, One Access, session exchange): [`PUBLIC-MARKETING-AUTH-FLOW.md`](./PUBLIC-MARKETING-AUTH-FLOW.md).

**InnovLabs link target (prod):** `url_rules.spine_innovlabs_site` uses `public_url` until `CANONICAL_REDIRECTS_ENABLED` (or `SPINE_INNOVLABS_CANONICAL_LIVE`) is truthy, then `canonical_url` (`spineinnovlabs.com`).

## Outside this map (ops + workbench)

1. **DNS** — `spineinnovlabs.spineworkspace.com` → InnovLabs marketing deploy; `spineworkspace.com` and public lens labels → `apps/marketing`; `app.spineworkspace.com` → workbench shell.
2. **Services lens vs Support projection** — `service.spineworkspace.com` marketing door copy is correct (Services / professional services). Workbench-config still aliases `service` → `support` (`domain-estate.ts` `WORK_ALIASES`; `view-bindings.ts` notes service manifest is shadowed by support). Auth return `?projection=support` for that host until a dedicated `service` projection is registered end-to-end (estate, hosts, manifest, tests).
