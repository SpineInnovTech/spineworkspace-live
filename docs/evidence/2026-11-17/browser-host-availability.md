# Browser host availability — live audit and redirect fix

Date: 2026-11-17. Read-only HTTP probes from this session; no deployment, DNS or route was changed.

## Live state before the fix

| Host / path | Observed | Meaning |
| --- | --- | --- |
| `spineworkspace.com/` | 200 | Product site serves. Its sign-in link targets `app.spineworkspace.com/login`. |
| `app.spineworkspace.com/` and `/workspace/*` | 200 after redirect to `/login?next=…` | Workbench is up and gated by Neon Auth sign-in. |
| Neon Auth backend `/ok`, `/get-session` | 200 `{"ok":true}`, 200 `null` (anonymous) | Sign-in backend responds. A signed-in journey was **not** exercised (no test session). |
| `app.spineworkspace.com/twin` | 404 | The release topology declared `/twin`; the real route is `/workspace/twin` (200 behind sign-in). |
| `platform.spineworkspace.com/`, `/overview` | 200, "Sign in required → Continue with One Access" | Customer Platform is up; the gate hands off to `app.spineworkspace.com/login?next=/auth/platform…`. |
| `platform.spineworkspace.com/control`, `/control/tenants` | **404** | The operator Console (8 routes under `apps/platform/app/(control)`, on `main` since 2026-11-15, commit `25da86a27`) is **not deployed**: the live Platform build predates it. |
| `admin.spineworkspace.com/` | 200 JSON `{"service":"Admin Service",…}` | Worker `spineworkspace-admin` (`services/admin`): an API with public newsletter/contact/support routes, no UI. |
| `auth.spineworkspace.com/.well-known/openid-configuration` | 200 | OAuth issuer works. |
| `auth.spineworkspace.com/`, `/login` | **404** | The issuer has no browser page; the gateway returns a blanket 404 for non-OAuth paths. |
| `spineinnovtech.com/login` | 302 → `auth.spineworkspace.com/login` → **404** | Corporate-site sign-in is broken by the above. |
| `gateway.spineworkspace.com/health`, `/api/v1/connectors/catalog` | 200, 200 | Gateway up. |
| `mcp.spineworkspace.com/mcp` | 401 | OAuth-protected as designed. |
| `console.`, `api.`, `admin-api.spineworkspace.com` | no DNS record | Not provisioned. `gateway.spineworkspace.com` serves the API. |

CircleCI, the release authority, showed the `ci/circleci: gate` status **pending** on `main` (`32111e13`, since 02:07Z) and `dev` (`2f9f1f1f`, since 2026-11-16 21:10Z) with no progress, so no governed release could run at the time of this audit.

## Change (source only)

1. Gateway: on the auth host only, browser `GET`/`HEAD` to `/`, `/login`, `/signin`, `/sign-in`, `/signup`, `/sign-up` (trailing slash tolerated) redirect 302 to the Workbench `/login` or `/signup` of the same deployment (`auth.<base>` → `app.<base>`, bases limited to `spineworkspace.com`, `test.spineworkspace.com` and the `.local` equivalents). Only a same-origin relative `next` is forwarded. OAuth discovery, JWKS and `/oauth/*` are handled earlier and are unchanged; every other auth-host path still returns 404.
2. Admin Service: browser navigation (`Accept: text/html`) to `/` on `admin.spineworkspace.com` / `admin.test.spineworkspace.com` redirects 302 to `https://platform.<base>/control`. API clients still receive the JSON status; every `/v1/*` route is unchanged.
3. Release topology: the Twin Workbench entrypoint is `https://app.spineworkspace.com/workspace/twin`.

## Release order (not performed)

1. Restore CircleCI execution.
2. Release Platform from `main` through the governed path and verify `/control` serves before step 4.
3. Release the gateway; verify `auth.spineworkspace.com/login` → 302 to `app.spineworkspace.com/login`, OAuth discovery 200, and `spineinnovtech.com/login` ends on the Workbench sign-in.
4. Release the Admin Service only after step 2 is verified, checking its existing production vars/secrets first (its `wrangler.toml` declares none); verify a browser request to `admin.spineworkspace.com` lands on the Console and `/health` still returns JSON.

Capture the serving version of each Worker before release as its rollback target.
