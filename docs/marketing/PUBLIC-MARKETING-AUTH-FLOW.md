# Public marketing and app auth funnel

**Status:** Source contract; production handoff awaits the paired frontend release.  
**SSOT:** `config/public-sites.yaml` for public hosts; `apps/{marketing,web}/wrangler.jsonc` for frontend Worker routes.  
**Related:** [HOST-MAP](./HOST-MAP.md), [platform URL bindings](../canon/PLATFORM-URL-BINDINGS.md).

## Route ownership

| Surface | Owner | Hosts |
| --- | --- | --- |
| Parent company marketing | External corporate deploy | `spineinnovtech.com` and corporate aliases |
| Public product site and solution DomainDoors | `apps/marketing` | `spineworkspace.com`, `www`, and configured solution hosts |
| Product sign-in, onboarding, and workbench | `apps/web` | `app.spineworkspace.com` and configured application hosts |
| API/OAuth boundary | Gateway | `auth.spineworkspace.com`; this host does not serve product login HTML |

The production route transfer from web to marketing for solution hosts is managed by `scripts/release/frontend-routes.mjs` after both Workers are activated. Until then, the deployed custom-domain map may differ from the source contract.

## Visitor journey

1. Open the product apex or a solution DomainDoor. A generic entry retains My Work; a known solution carries its projection in a bounded `next` path and `entry_domain` hint.
2. Sign in or sign up on `app.spineworkspace.com/login` or `/signup` using Neon Auth. Marketing `/login`, `/signup`, and legacy apex `/auth/*` shortcuts route to the app. The legacy callback path remains `/auth/callback` on the app.
3. The app obtains a signed Neon Auth JWT and posts it to `/api/auth/session`. The server verifies the credential, resolves membership through the Gateway, and sets the httpOnly platform session. A marketing hint grants no tenant or role.
4. The app opens the requested authorized workbench. A new account passes through onboarding to save and verify its work profile before entry. An explicit workbench destination takes precedence over a conflicting source-page hint.

The marketing Worker must never be bound to an application or auth host: it returns 404 if misrouted there, avoiding a redirect loop. A solution host's `/workspace/*` link forwards to the app with its entry hint.

## Separate connection boundary

The Gateway's `auth.*` API/OAuth routes and the MCP connector's host authorization are separate from the product's HTML login. Host discovery and invoking authorized capabilities need their own verification. The MCP connector still has Descope dependencies for browser consent and managed outbound connections; removing those is a separate release item.

The external corporate marketing deploy has its own navigation and must be audited separately before claiming the cross-site corporate funnel is complete.
