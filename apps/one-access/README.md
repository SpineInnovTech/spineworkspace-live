# SpineWorkspace legacy One Access entry (`apps/one-access`)

**Package:** `@spineworkspace/one-access`

This app delegates `/sign-in` and `/sign-up` to the existing workspace identity
owner's `/login` and `/signup` pages. It does not validate credentials, mint a
session, establish tenant membership, or store tokens in browser local storage.

Configure `WEB_APP_URL` (or `NEXT_PUBLIC_WEB_APP_URL`) with the workspace app's
origin. HTTPS is required; HTTP loopback origins are accepted only outside
production. Missing or invalid configuration leaves these entry pages unavailable.
Only internal return paths are forwarded. The default return is the existing
Platform integration handoff.

The former mock `/api/v1/auth` endpoint returns HTTP 410 with `Cache-Control:
no-store` for GET and POST, including requests containing identity headers or
credentials. It never reads or forwards submitted passwords. Historical clients
must use the real workspace identity flow.

This retirement does not establish deployment ownership for any public hostname,
nor does it complete the other legacy API surfaces in this app.

Run local checks from the repository root:

```sh
pnpm --filter @spineworkspace/one-access test
pnpm --filter @spineworkspace/one-access typecheck
pnpm --filter @spineworkspace/one-access lint
```
