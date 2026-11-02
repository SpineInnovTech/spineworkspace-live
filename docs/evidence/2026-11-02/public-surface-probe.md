# Public surface probe — 2026-11-02

- Owner: v0 agent (unauthenticated, read-only HTTP probes; no sign-in, no writes)
- Time: 2026-11-02T11:57Z (UTC)
- Source context: working branch `v0/sync-latest-dev` at `994c073d` (= `origin/dev`); `origin/main` at `9517f76c`
- Scope: only what an anonymous client can observe. This does **not** identify which commit each host is serving and does not change any checklist gate to PASS.

## Host inventory (GET `/`)

| Host | Status | Served by | Note |
| --- | --- | --- | --- |
| `spineworkspace.com` | 200 | Cloudflare | Marketing renders. |
| `www.spineworkspace.com` | 200 | Cloudflare | Marketing renders. |
| `dev.spineworkspace.com` | 200 | **Vercel** | Only Vercel-served host found. |
| `app.spineworkspace.com` | 307 → `/workspace/my-work` | Cloudflare | |
| `platform.spineworkspace.com` | 307 → `/workspace/my-work` | Cloudflare | |
| `gateway.spineworkspace.com` | 200 | Cloudflare | `{"status":"ok","service":"spineworkspace-gateway"}` |
| `auth.spineworkspace.com` | 404 at `/` | Cloudflare | Expected; metadata served under `/.well-known/`. |
| `mcp.spineworkspace.com` | 200 | Cloudflare | |
| `mcp-gateway.spineworkspace.com` | 200 | Cloudflare | |
| `pipeline.spineworkspace.com` | 401 | Cloudflare | Rejects anonymous access. |

**Finding A — Vercel cutover not done.** The selected deployment puts Marketing and Web on Vercel, but apex, `www`, `app` and `platform` are still served by Cloudflare. Only `dev.spineworkspace.com` reaches Vercel, matching the November 2 inventory. Public traffic is therefore not on the Vercel candidate.

## Entry routes (unauthenticated)

- `app…/workspace/my-work` → 307 `app…/login?next=%2Fworkspace%2Fmy-work`
- `dev…/workspace/my-work` → 307 `dev…/login?next=%2Fworkspace%2Fmy-work`
- `/login` returns 200 on both `app` and `dev`.

The protected route redirects to sign-in and keeps the destination in `next` on both the Cloudflare host and the Vercel host. Solution hosts and the activation host were not probed.

## MCP / OAuth discovery

- `mcp…/.well-known/oauth-protected-resource`: resource `https://mcp.spineworkspace.com`, authorization server `https://auth.spineworkspace.com`, `spineworkspace_availability: enabled`.
- Unauthenticated `POST mcp…/mcp` returns 401 with `WWW-Authenticate: Bearer resource_metadata="https://mcp.spineworkspace.com/.well-known/oauth-protected-resource"`, which follows the MCP authorization discovery contract.
- `auth…/.well-known/oauth-authorization-server`: issuer `https://auth.spineworkspace.com`. It lists authorize, token, register (dynamic registration), revoke and JWKS endpoints, plus PKCE `S256` and the `authorization_code`/`refresh_token` grants.

**Finding B — scope mismatch.** The protected resource advertises `continuity:observe`, but the authorization server's `scopes_supported` omits it. In source, `services/mcp-connector/src/lib/oauth-constants.ts` does include `continuity:observe` in `MCP_OAUTH_SCOPES`, and `oauth-auth-server.ts` builds `scopes_supported` from that list. So the live authorization server is probably running an older build than source. This is indirect evidence that the deployed backend lags the candidate (gates 1 and 2). It blocks the first Customer Zero proof, because `store_in_spine` requires `continuity:observe` (gate 13). Redeploy the auth server before the ChatGPT connection test (gates 10 and 12), then re-probe.

## Public copy (homepage only)

The homepage says "Capabilities, availability and supported systems are confirmed per deployment during evaluation". It names Account Success and Technical Account Success as the initial focus. It makes no SLA claims, no SSO entitlement claims and shows no public pricing. Other pages, mobile layout and navigation were not checked.

## Not covered

Anything needing sign-in (gates 6–22), deployed version IDs (gate 1), Cloudflare backend version compatibility (gate 2), runtime bindings (gate 3), the 16 solution hosts and the activation host (gate 5), recovery (gate 24) and the demo (gate 25).
