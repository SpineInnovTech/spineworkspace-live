# Vercel services with retained Cloudflare backends

Status: accepted configuration retained for future Vercel use. On 2026-11-01, the user confirmed the service names, public routing, bindings and exclusions, then explicitly chose “Release on Cloudflare now” after Vercel returned a billing-related HTTP 402. Immediate publication therefore stays on Cloudflare; Vercel activation is deferred. CI 429 passed all required gates for the earlier candidate. On 2026-11-02, the user requested integration of all remaining v0 work before publication; that combined source requires its own local validation and final CI. No production publication is established by this document.

## Service ownership and callers

| Vercel service | Source                | Responsibility                                                                      |
| -------------- | --------------------- | ----------------------------------------------------------------------------------- |
| `marketing`    | `apps/marketing`      | Public site, solution doors, design-partner and waitlist entry; Next.js.            |
| `web`          | `apps/web`            | Workspace, signup/login, authenticated onboarding and browser-facing APIs; Next.js. |
| `gateway`      | `apps/vercel-gateway` | Private Hono/Node HTTP transport to the configured Cloudflare Gateway.              |

The Vercel `gateway` is a transport name. The existing `services/gateway`, deployed as `spineworkspace-gateway`, retains credential verification, membership, tenant selection and backend policy. The transport does not mint identity or replace the OAuth/MCP services.

Both frontends have a real service binding: `GATEWAY_INTERNAL_URL` → Vercel `gateway`. The transport reads the separately configured `CLOUDFLARE_GATEWAY_URL` at runtime. The confirmed production origin is `https://gateway.spineworkspace.com`, matching [Gateway's production configuration](../../services/gateway/wrangler.toml); this document does not set it.

`CLOUDFLARE_GATEWAY_URL` names the product API transport. Model inference uses its explicitly configured endpoint or the separate optional `CLOUDFLARE_AI_GATEWAY_URL` setting. A host-reported model remains discovery information until a scoped, authorized execution route is available.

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

The standalone `apps/platform` control-plane screens are retained in source but are not included in this three-service composition. The configured `platform.spineworkspace.com` host and `/platform/*` paths are served by Web. Merging changes to `apps/platform` does not publish those screens on that host.

## Environment and local use

| Setting                                                               | Consumer                 | Requirement                                                                                                                       |
| --------------------------------------------------------------------- | ------------------------ | --------------------------------------------------------------------------------------------------------------------------------- |
| `GATEWAY_INTERNAL_URL`                                                | Both frontend servers    | Injected service URL; preserve its private path prefix. Do not publish it in browser configuration.                               |
| `CLOUDFLARE_GATEWAY_URL`                                              | Private transport        | Manually configured approved HTTPS origin, without credentials, path, query or fragment. Development alone permits loopback HTTP. |
| `NEXT_PUBLIC_NEON_AUTH_URL` and existing server auth/session settings | Web                      | Match the selected identity environment; retain server-only secrets.                                                              |
| Public app/site/MCP/Gateway URLs                                      | Existing browser clients | Match the intended environment and its allowed origins. They are separate from private service bindings.                          |

Run `vercel dev --local` from the repository root with the chosen environment. The configured frontend commands build their shared workspace dependencies and run Next with `--webpack`; the local Turbopack run failed on workspace symlinks. Both frontend builds enable `SPINE_VERCEL_SERVICES=1`. Preview navigation uses the current frontend origin; an entry-host hint does not grant a backend audience or wildcard CORS permission.

Local fixtures establish routing and rendering only. Calls to real Cloudflare services remain real backend requests requiring normal authorization. See [configuration evidence](../evidence/2026-11-01/vercel-services-configuration.md) for completed checks and the local integration result.

## Immediate release and future Vercel activation

The immediate Cloudflare release uses an explicit reviewed service list and preserves all 24 existing frontend domain owners. Changes to shared packages must include their active runtime consumers in that review. The final candidate must pass local checks, final CI, bounded schema and binding checks, protected publication, and live verification. Marketing builds before Web. Vercel billing, private Vercel bindings and Vercel environment setup do not block this Cloudflare path.

The accepted Vercel topology remains in source for later use. `git.deploymentEnabled` is `false`; a push does not enable automatic Vercel deployment. Any later Vercel activation still needs the platform billing issue resolved, environment configuration and hosted verification. Its authenticated Cloudflare adapters and `PIPELINE_MEMORY_REVIEW` binding must be available before dependent Vercel callers are activated.

Frontend hosting does not establish working onboarding. The bounded Neon goals/profile schema was applied separately and reverified read-only on 2026-11-02. Published backend routes, fresh sign-in, actual profile state, and real ChatGPT app data appearing durably in the workspace still require authenticated live acceptance after the final release.

The [runtime ownership map](current-runtime-ownership.md) describes retained backend responsibilities.
