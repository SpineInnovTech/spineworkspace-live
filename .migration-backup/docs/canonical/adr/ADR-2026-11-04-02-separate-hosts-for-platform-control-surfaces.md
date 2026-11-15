# ADR-2026-11-04-02: Separate hosts for platform control surfaces

**Status:** Historical accepted proposal; publication details superseded by the November 9 Cloudflare Platform release candidate.

**Consolidation note (2026-11-11):** Retained as source lineage. The current Console is `apps/platform`, its production runtime is `spineworkspace-platform`, and customer administration remains distinct from operator Control. The proposed Vercel cutover below was not executed by this merge and must not be used as current deployment instructions. See [publication evidence](../../evidence/2026-11-09/platform-production-release-support.md) and [source reconciliation](../../evidence/2026-11-11/pr-v0-consolidation.md).
**Date:** 2026-11-04
**Decider:** Founder (v0 chat, 2026-11-04)
**Extends:** ADR-2026-11-04-01 (two frontend tiers over one gateway). This ADR settles that
ADR's open question about rebinding `admin.*`.

## Context

Lovable owns the customer-facing estate: marketing, auth/onboarding and workbenches. The
spineworkspace-live monorepo owns the platform control surfaces. As of 2026-11-04, those
surfaces don't have separate hosts:

| Host | Live 2026-11-04 (probed) | Repo source |
|---|---|---|
| `platform.spineworkspace.com` | `spineworkspace-web` Worker (308 to `/platform`) | `apps/web/wrangler.jsonc` route |
| `admin.spineworkspace.com` | `spineworkspace-admin` Worker, a JSON API | dashboard binding, not in `wrangler.toml` |
| `console.*` | does not resolve | `apps/platform-console` has no host |
| `mcp.spineworkspace.com` | Worker that identifies itself as `iw-spine-network` | `services/mcp-connector` |
| `mcp-gateway.spineworkspace.com` | `spineworkspace-mcp-gateway` Worker | `apps/mcp-servers` |

## Decision

Each platform control surface gets its own host and deployment:

| Host | Owner | Runtime |
|---|---|---|
| `platform.spineworkspace.com` | `apps/platform` | Vercel `spinewokspaceplatform`, main only |
| `admin.spineworkspace.com` | `apps/platform` `(shell)/admin` (Control Board: tenants, agents, capabilities, brain) | Vercel `spinewokspaceplatform`; `proxy.ts` rewrites `/` to `/admin` |

The ADR-2026-11-04-01 Command Center page was added at `app/admin/page.tsx`. That collided with
`app/(shell)/admin/page.tsx` and broke the `apps/platform` build. It now lives at `/command-center`.
| `admin-api.spineworkspace.com` | `services/admin` | Cloudflare Worker `spineworkspace-admin` |
| `console.spineworkspace.com` | `apps/platform-console` | new Vercel project `spineworkspace-console`, root `apps/platform-console`, main only |
| `mcp.spineworkspace.com` | `services/mcp-connector` | Cloudflare Worker (unchanged) |
| `mcp-gateway.spineworkspace.com` | `apps/mcp-servers` | Cloudflare Worker (unchanged) |

All of these remain clients of `services/gateway`. None of them is a second backend.

Recorded in `config/runtime-ownership.json` (`targetProductionRuntime`, `cutoverStatus`),
`packages/workbench-config/src/hosts.ts` and `domain-workbenches.ts`, and covered by
`runtime-ownership.test.ts`.

## Cutover runbook (not yet executed)

Each step needs explicit approval. Before each step, record the current DNS record, the Worker
version and the custom-domain list as rollback values.

1. **Admin API first.** Deploy `services/admin` with `--env production`. That attaches
   `admin-api.*` alongside `admin.*`. Verify `GET https://admin-api.spineworkspace.com/health`.
2. **Repoint callers.** Change `services/loader/src/handlers/nettools.ts` (`admin`) and any
   `ADMIN_API_URL` or similar env var to `admin-api.*`. `admin.*` stays in gateway
   `ALLOWED_ORIGINS` because it becomes a UI origin.
3. **Console project.** Create Vercel project `spineworkspace-console`: root `apps/platform-console`,
   production branch `main`, ignored build step for other branches, and env
   `IW_GATEWAY_URL` / `PLATFORM_API_URL=https://platform.spineworkspace.com`. Add
   `console.spineworkspace.com`. Create the CNAME `console` → `cname.vercel-dns.com` in Cloudflare
   DNS with the proxy off (DNS only).
4. **Admin UI.** Remove `admin.*` from `services/admin/wrangler.toml` routes and from the Worker's
   custom domains. Add `admin.spineworkspace.com` to `spinewokspaceplatform`, then create the CNAME
   to Vercel. Verify that `/` renders the Control Board and `/admin/tenants` loads.
5. **Platform.** Add `platform.spineworkspace.com` to `spinewokspaceplatform`, remove the
   `platform.*` route from `apps/web/wrangler.jsonc` and redeploy `spineworkspace-web`, then create
   the CNAME to Vercel. Verify `/`, `/estate`, and that `/admin` redirects with 308 to `admin.*`.
6. **MCP.** No move. Reconcile the `mcp.*` Worker identity (`iw-spine-network` vs
   `spineworkspace-mcp-connector`) in release evidence.

**Rollback:** restore the recorded DNS record and Worker custom domain for the affected host. The
Vercel domains can stay attached; they're inert without DNS.

## Not decided here

- Auth for `console.*` and `admin.*` (Neon Auth session vs operator-only Descope). Both must deny
  by default until One Access claims are wired.
- Retiring `apps/web` `/platform/*` pages after `platform.*` moves.
