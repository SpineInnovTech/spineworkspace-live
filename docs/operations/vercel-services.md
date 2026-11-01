# Vercel services with retained Cloudflare backends

Status: implementation, source review, combined local integration and final native builds passed. On 2026-11-01, the user confirmed hybrid hosting, the three service names and roots, public routing, caller bindings and exclusions, and instructed execution to continue. Deployment and live verification remain pending. No Vercel deployment, DNS change or Cloudflare publication is established by this work.

## Service ownership and callers

| Vercel service | Source                | Responsibility                                                                      |
| -------------- | --------------------- | ----------------------------------------------------------------------------------- |
| `marketing`    | `apps/marketing`      | Public site, solution doors, design-partner and waitlist entry; Next.js.            |
| `web`          | `apps/web`            | Workspace, signup/login, authenticated onboarding and browser-facing APIs; Next.js. |
| `gateway`      | `apps/vercel-gateway` | Private Hono/Node HTTP transport to the configured Cloudflare Gateway.              |

The Vercel `gateway` is a transport name. The existing `services/gateway`, deployed as `spineworkspace-gateway`, retains credential verification, membership, tenant selection and backend policy. The transport does not mint identity or replace the OAuth/MCP services.

Both frontends have a real service binding: `GATEWAY_INTERNAL_URL` → Vercel `gateway`. The transport reads the separately configured `CLOUDFLARE_GATEWAY_URL` at runtime. The confirmed production origin is `https://gateway.spineworkspace.com`, matching [Gateway's production configuration](../../services/gateway/wrangler.toml); this document does not set it.

```text
Browser → Marketing contact BFF ─┐
Browser → Web server/BFF calls ──┴→ GATEWAY_INTERNAL_URL
                                  → private Vercel gateway
                                  → CLOUDFLARE_GATEWAY_URL
                                  → Cloudflare Gateway → retained backends
Browser → existing public Gateway clients → Cloudflare Gateway
```

In this composition, Marketing posts to `/api/marketing/contact`. Its [server adapter](../../apps/marketing/lib/marketing-contact-proxy.ts) resolves the binding per request and forwards only the anonymous form request to `/api/v1/public/contact`; it does not forward user cookies or identity headers. Web's [server transport](../../apps/web/lib/server/gateway-transport.ts) uses the binding for Gateway requests and authenticated canvas/review adapters. A missing private binding fails closed instead of selecting a public production fallback. Older browser clients using `NEXT_PUBLIC_GATEWAY_URL` remain direct Cloudflare callers; this is not a migration of every network request.

D1, KV, Queues, Durable Objects, Hyperdrive and named Worker entrypoints remain on Cloudflare. [Gateway's HTTP adapters](../../services/gateway/src/workspace-http.ts) retain verified membership and workspace checks. Canvas keeps the existing audience and work-scope rules. Memory review stamps the verified reviewer and preserves the existing active-member/separation-of-duties policy; it does not add an administrator-only review rule. Host observations remain staged review records, not automatic canonical imports.

## Public routing contract

The [root configuration](../../vercel.json) applies these rules in order:

| Priority | Public request                                                                                       | Owner                                                                                                                                                                                                                         |
| -------- | ---------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1        | `/_web/*`, `/_marketing/*`                                                                           | Web and Marketing respectively; each service strips its own prefix.                                                                                                                                                           |
| 2        | `/api/marketing/*` on any attached host                                                              | Marketing.                                                                                                                                                                                                                    |
| 3        | `app`, `onboarding`, `activation`, `platform`, `marketplace`, `connector` under `spineworkspace.com` | Web, for all remaining paths.                                                                                                                                                                                                 |
| 4        | Apex, `www`, and the 16 solution hosts below                                                         | Marketing, for all remaining paths.                                                                                                                                                                                           |
| 5        | Other attached hosts, including a single preview origin                                              | Web for `/workspace/*`, `/auth/*`, `/onboarding/*`, `/api/*`, `/platform/*`, `/admin/*`, `/_workbench/*`; exact `/login`, `/signup`, `/sign-in`, `/sign-up`, `/logout`, `/marketplace/index.json`; and the listed Web assets. |
| 6        | Remaining requests                                                                                   | Marketing.                                                                                                                                                                                                                    |

The solution hosts are `account-success`, `technical-account-success`, `sales`, `revops`, `marketing`, `content`, `service`, `support`, `productengineering`, `finance`, `humanresources`, `legal`, `founderops`, `businessops`, `personal` and `ops`. Account Success is active; the other 15 public solution pages remain Coming soon. Web assets matched at priority 5 are `spineworkspace-*`, `icon-*`, `placeholder*`, `favicon.jpg` and `apple-icon.png`.

The private transport has no public rewrite. OAuth, MCP and other retained Cloudflare hostnames must not be attached to this frontend composition. Rewrites do not transfer DNS ownership. `vercel dev` ignores host `has` conditions, so its single-origin path checks cannot prove deployed host routing. Host rules still need verification on a hosted preview deployment with the intended hosts.

## Environment and local use

| Setting                                                               | Consumer                 | Requirement                                                                                                                       |
| --------------------------------------------------------------------- | ------------------------ | --------------------------------------------------------------------------------------------------------------------------------- |
| `GATEWAY_INTERNAL_URL`                                                | Both frontend servers    | Injected service URL; preserve its private path prefix. Do not publish it in browser configuration.                               |
| `CLOUDFLARE_GATEWAY_URL`                                              | Private transport        | Manually configured approved HTTPS origin, without credentials, path, query or fragment. Development alone permits loopback HTTP. |
| `NEXT_PUBLIC_NEON_AUTH_URL` and existing server auth/session settings | Web                      | Match the selected identity environment; retain server-only secrets.                                                              |
| Public app/site/MCP/Gateway URLs                                      | Existing browser clients | Match the intended environment and its allowed origins. They are separate from private service bindings.                          |

Run `vercel dev --local` from the repository root with the chosen environment. The configured frontend commands build their shared workspace dependencies and run Next with `--webpack`; the local Turbopack run failed on workspace symlinks. Both frontend builds enable `SPINE_VERCEL_SERVICES=1`. Preview navigation uses the current frontend origin; an entry-host hint does not grant a backend audience or wildcard CORS permission.

Local fixtures establish routing and rendering only. Calls to real Cloudflare services remain real backend requests requiring normal authorization. See [configuration evidence](../evidence/2026-11-01/vercel-services-configuration.md) for completed checks and the local integration result.

## Activation prerequisites

`git.deploymentEnabled` is `false`; a push does not enable automatic Vercel deployment. The user confirmed the three names/roots, complete host/path rules, both bindings, the manually configured Cloudflare origin and the excluded services on 2026-11-01. That confirmation is complete; environment configuration and deployment remain pending. Publish the authenticated Cloudflare adapters and their `PIPELINE_MEMORY_REVIEW` binding before activating dependent frontend callers, then verify the real environment.

The earlier production onboarding blockers are not repaired by frontend hosting: the last check found the active Spine worker missing the organization-profile route and the canonical database missing the goals/profile tables. Their bounded backend/schema release and live acceptance remain prerequisites; details are retained in the evidence document. Real ChatGPT app data appearing durably in the workspace remains a separate acceptance test.

The [runtime ownership map](current-runtime-ownership.md) describes retained backend responsibilities.
