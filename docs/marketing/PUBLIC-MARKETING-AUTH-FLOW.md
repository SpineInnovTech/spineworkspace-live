# Public marketing and One Access auth funnel

**Status:** BINDING (operational)  
**SSOT:** `config/public-sites.yaml`  
**Related:** [`HOST-MAP.md`](./HOST-MAP.md), [`../canon/PLATFORM-URL-BINDINGS.md`](../canon/PLATFORM-URL-BINDINGS.md)

## Repos and deploys

| Surface | Repository | Deploy | Hosts |
| --- | --- | --- | --- |
| Parent company marketing | `spineinnovlabs-marketing` (external) | Cloudflare Worker + static `out/` | `spineinnovlabs.spineworkspace.com` → `spineinnovlabs.com` |
| Workspace public marketing | `spineworkspace-live` / `apps/marketing` | Pages / Worker | `spineworkspace.com`, `{lens}.spineworkspace.com` |
| One Access (login/signup) | `spineworkspace-live` | **Target:** `apps/auth` on `auth.*` · **Product pages today:** `apps/web` (`/login`, `/signup`, `POST /api/auth/session`) |
| Workspace shell | `spineworkspace-live` / `apps/web` (+ workbench BFF) | Pages / Worker | `app.spineworkspace.com` |

InnovLabs mirrors `public-sites.yaml` as `config.yaml` and generates `lib/generated/site-urls.json` at build time. No runtime API between repos.

## Visitor funnel

1. **Discover** on InnovLabs or Workspace apex / lens door (static HTML).
2. **Authenticate** on `auth.spineworkspace.com` — Descope flow `sign-up-or-in` (same flow for sign-in and sign-up).
3. **Exchange session** on the app host — `POST /api/auth/session` validates the Descope JWT and sets httpOnly `iw_session`.
4. **Work** on `app.spineworkspace.com` (and projection hosts after routing). Lens doors pass `return=` → `/workspace/my-work?projection=<lens>`.

### Middleware (`apps/marketing`)

- Apex: `/login`, `/signup` → `AUTH_ORIGIN` (302).
- Lens: `/` = door UI; `/login` → `lensSignInUrl(label)`; `/workspace/*` → `SPINE_WORKSPACE_APP`.
- `spineinnovlabs` subdomain → 404 (parent is another Worker).

### InnovLabs Worker

- `/login`, `/signup` → `AUTH_ORIGIN` (302).
- `/onboarding` → auth login with `return=` → app onboarding welcome.
- `/workspace` → `SPINE_WORKSPACE_APP`.
- `/request-access` → `/contact?intent=access`.
- Header “Sign in” → `${AUTH_ORIGIN}/login`.

## Auth-host convergence checklist

| Step | Owner | Notes |
| --- | --- | --- |
| DNS `auth.*` → One Access deploy | Ops | Gateway also attaches `auth.*` for OAuth/OIDC callbacks — separate from HTML UI. |
| Dedicated `apps/auth` Pages/Worker target in CI | Platform | `PAGES_TARGET=auth` runs **build-only** (dry-run) until static/OpenNext output is wired. |
| Session exchange on auth vs app | Product | **Implemented:** `auth.*` `/login` and `/signup` hand off to `app…/auth/callback#token=` → `POST /api/auth/session` on app. |
| Marketing `return=` query param | Product | **Implemented:** `@spineworkspace/contracts` `pickReturnFromSearchParams` / `normalizeReturnTo` on web login, signup, and callback. |
| `NEXT_PUBLIC_DESCOPE_PROJECT_ID` per lane | Ops | TEST gateway may use P3KIm; web build must match for that lane. |
| Logout | Product | **Implemented:** workspace shell clears session (`clearSession` → `DELETE /api/auth/session`) and Descope logout when configured; redirects to `auth.*` login. |

## Navigation loop

- `navigation.innovlabs_product_cta` → Workspace apex.
- `navigation.workspace_footer_parent` → InnovLabs site URL (`url_rules.spine_innovlabs_site`).

Evidence for deploy wiring: `docs/evidence/2026-10-07/platform-url-bindings-p2-plan.md`.
