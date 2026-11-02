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

**Finding B — scope mismatch.** The protected resource advertises `continuity:observe`, but the authorization server's `scopes_supported` omits it.

**Update, 2026-11-02T~13:10Z — corrected root cause.** The original note above named `mcp-connector` as the stale service. That was wrong: `mcp-connector`'s own `wrangler.toml` only routes `mcp*.spineworkspace.com`. Per `docs/operations/gateway-deployment-record.json`, `auth.spineworkspace.com` is routed to the **gateway** Worker (`spineworkspace-gateway`), and `services/gateway/src/index.ts` serves `/.well-known/oauth-authorization-server` and the protected-resource metadata from its **own** hardcoded scope lists (three separate inline copies), not imported from `services/mcp-connector/src/lib/oauth-constants.ts`. That duplication is the underlying hazard — two lists that must be hand-kept in sync.

Verified two ways:
- Git history: `gateway-deployment-record.json`'s recorded prod commit (`21d5ec0c331c…`, recorded `deployedAt: 2026-10-25T16:43:19Z`) is a real ancestor of current HEAD, and `git show 21d5ec0c…:services/gateway/src/index.ts` contains zero occurrences of `continuity:observe` — confirming that commit predates the scope being added to gateway's source.
- Live Cloudflare API (read-only `GET …/workers/scripts/spineworkspace-gateway/deployments`, via the account's existing `CLOUDFLARE_API_TOKEN`): the actual deployment history is far more active than the repo record. Deploys/rollbacks on 2026-11-01 ran 09:37 → 09:38 (rollback) → 10:21 → 10:22 (rollback) → **11:15:53Z, version `a76a4e2c-747a-4217-8dc6-b125ea9582f5`, 100% traffic (currently active)**. Two earlier deploys (Oct 29) were `"source": "api"`, authored by `nirmpapri@gmail.com` — direct dashboard/API uploads, not the CI pipeline that presumably writes `gateway-deployment-record.json`. **That record is stale and should not be trusted for gate 1** until regenerated; out-of-band wrangler/dashboard deploys are bypassing whatever step captures `sourceSha`.

Net: gateway *was* redeployed far more recently than the repo record shows, but my live probe at 11:57Z still found the scope missing — so either the commit adding `continuity:observe` to `services/gateway/src/index.ts` still hasn't reached the version actually serving `auth.spineworkspace.com`, or something other than staleness is involved (route/cache mismatch). I could not get an exact source SHA for `a76a4e2c…` from Cloudflare's deployment metadata — it isn't recorded there. This blocks the first Customer Zero proof, since `store_in_spine` requires `continuity:observe` (gate 13). Recommended: a fresh, pipeline-tracked deploy of gateway from current `dev`/`main` (not another ad-hoc wrangler push), then re-probe; separately, deduplicate the three inline scope-list copies in `services/gateway/src/index.ts` against `mcp-connector`'s `oauth-constants.ts` so they can't drift again.

## Public copy (homepage only)

The homepage says "Capabilities, availability and supported systems are confirmed per deployment during evaluation". It names Account Success and Technical Account Success as the initial focus. It makes no SLA claims, no SSO entitlement claims and shows no public pricing. Other pages, mobile layout and navigation were not checked.

## Not covered

Anything needing sign-in (gates 6–22), deployed version IDs (gate 1), Cloudflare backend version compatibility (gate 2), runtime bindings (gate 3), the 16 solution hosts and the activation host (gate 5), recovery (gate 24) and the demo (gate 25).
