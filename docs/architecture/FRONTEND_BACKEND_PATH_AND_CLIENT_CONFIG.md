# Frontend ↔ Backend Path & the Client-Config Service (2026-07-29)

> **Status:** Design + decision. Defines the ONE path every frontend uses to
> reach the Cloudflare backend, the shared-env model, and the **Client-Config
> service** that hands each frontend its public config/keys. Uses existing
> surfaces — no new platform concept. Companion to
> [`ALIGNMENT_DECISIONS_2026-07-29.md`](ALIGNMENT_DECISIONS_2026-07-29.md).

## 1. The problem (current drift)

- **Server SSOT exists** — `packages/config/src/env.ts`: _"single source of truth
  for every server env var. No service may read process.env directly"_, and it
  already defines **`PLATFORM_API_BASE_URL`** = _"single canonical URL for all
  frontend↔backend calls."_
- **Frontend ignores it and drifts** — clients read four different vars with
  hardcoded fallbacks: `NEXT_PUBLIC_API_BASE_URL` (most), `NEXT_PUBLIC_IW_API_URL`,
  `NEXT_PUBLIC_AUTH_URL`, `NEXT_PUBLIC_IW_AUTH_URL` — defaults split across
  `gateway.integratewise.ai` and `gateway.dev.integratewise.ai`.
- **`.env.example` carries three generations** — `VITE_*`, retired
  `VITE_SUPABASE_URL` / `VITE_SUPABASE_ANON_KEY`, and `NEXT_PUBLIC_*`.
- **No public client bootstrap** — `/config/*` is Bearer-gated MCP config;
  `/api/v1/platform*` exposes API contracts, not client runtime values.

Result: every frontend bakes in its own guess of the backend URL and auth keys.

## 2. The definitive frontend ↔ backend path

Every frontend (browser Workbench, marketing, desktop, mobile, embedded plugin
UI) follows the **same five steps** against the single Cloudflare Gateway:

```
1. BUILD-TIME: exactly one var → NEXT_PUBLIC_IW_API_URL  (= server PLATFORM_API_BASE_URL)
2. BOOTSTRAP (public, pre-auth): GET {base}/api/v1/platform/client-config   ← the service below
3. AUTH: use the provider + publishable key returned by step 2
4. FIRST AUTHED CALL: GET {base}/api/v1/workspace/discovery   (identity + nav + projection)  [exists]
5. ALL DATA: through the Gateway only; SDK resolve → prepare immutable plan → approve
```

Frontends know only the six concepts (`Entity · Projection · Capability · Signal
· Context · Twin`) and never talk to a Worker, DB, or provider directly.

## 3. The Client-Config service (the "expose keys via a service" ask)

**New public endpoint — `GET /api/v1/platform/client-config`** (`authentication:
none`, `governance: read_only`), added to `services/gateway/src/platform-catalog.ts`
alongside the existing public catalogue. It is the **mandatory first call** for
every frontend and returns **only public-safe values**:

```jsonc
{
  "contractVersion": "1.0",
  "apiBaseUrl": "https://gateway.integratewise.ai", // from PLATFORM_API_BASE_URL
  "auth": {
    "provider": "descope", // from AUTH_PROVIDER
    "descopeProjectId": "P2...", // publishable, public-safe
    "clerkPublishableKey": null, // publishable, public-safe
  },
  "features": {
    /* public feature flags */
  },
  "profile": "customer-zero | external", // runtime profile (D3)
}
```

**Hard rules for this service:**

- **Never** returns secrets — no client secrets, management keys, DB URLs,
  Worker bindings, or connection credentials. Publishable keys only (Clerk
  publishable key, Descope project id are designed to be public).
- Reads values from the env SSOT (`packages/config`), never `process.env` ad hoc.
- Public/unauth and CORS-safe (same posture as `/api/v1/platform`).
- Per-profile (Development / Customer Zero / External) it returns that profile's
  base URL + provider, so one code path serves every deployment surface.

This makes the service **priority**: a frontend may hardcode nothing except
`NEXT_PUBLIC_IW_API_URL`; everything else is fetched from `client-config`.

## 4. Shared env & deployment keys model

| Layer                 | Where it lives                                          | Rule                                                                |
| --------------------- | ------------------------------------------------------- | ------------------------------------------------------------------- |
| **Server env**        | `packages/config/src/env.ts` (SSOT)                     | No service reads `process.env` directly; validated at entry         |
| **Secrets**           | Cloudflare Secrets Store bindings (per `wrangler.toml`) | Never in code, never in committed `.env`; test/prod stores isolated |
| **Client build-time** | one var: `NEXT_PUBLIC_IW_API_URL`                       | The only value baked into a frontend build                          |
| **Client runtime**    | `GET /api/v1/platform/client-config`                    | Base URL, provider, publishable keys, flags, profile                |

### Deprecate (drift → canonical)

| Retire                                                                                                            | Use instead                                                  |
| ----------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------ |
| `NEXT_PUBLIC_API_BASE_URL`, `NEXT_PUBLIC_IW_API_URL` fallbacks, `NEXT_PUBLIC_AUTH_URL`, `NEXT_PUBLIC_IW_AUTH_URL` | `NEXT_PUBLIC_IW_API_URL` (build) + `client-config` (runtime) |
| all `VITE_*` (incl. `VITE_API_BASE_URL`)                                                                          | `NEXT_PUBLIC_IW_API_URL`                                     |
| `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`                                                                     | **remove** — Supabase is retired (AGENTS.md §13)             |
| hardcoded `gateway.*.integratewise.ai` fallbacks in `apps/web/src/lib/*`                                          | resolve from `client-config`                                 |

## 5. Execution slices

1. Add `GET /api/v1/platform/client-config` to `platform-catalog.ts` (public,
   secret-free, reads env SSOT). **First code slice.**
2. Add a tiny frontend `bootstrapConfig()` in `apps/web/src/lib` that fetches it
   once and feeds `api-client` / `auth-manager`; delete the per-file `NEXT_PUBLIC_*`
   reads and hardcoded fallbacks.
3. Rewrite `.env.example`: one `NEXT_PUBLIC_IW_API_URL`, drop `VITE_*` and Supabase.
4. Add a gateway test asserting `client-config` never emits a secret key.
