# Vercel services with retained Cloudflare backends

Status: on 2026-11-02, the user clarified that the active Vercel deployment belongs to the **spineinnovtech** or **SpineWorkspace** Pro team, not the suspended legacy IntegrateWise setup. The target is one Vercel project containing the three services below, with existing Cloudflare backends retained. This supersedes the earlier frontend deferral after an HTTP 402 from a different team context. The user explicitly retained **Neon Auth for this release**. No production cutover is established by this document.

The authenticated CLI inventory identifies the existing project as `spineworkspace-live` (`prj_aphJ2tBFllAtmWD2TRH4wNbW3ozz`) under `spineinnovtech-4270` (`team_tO80yAzA2FhGVFvXl0k3lSZL`). Reuse it; do not import another copy. Its repository is `SpineInnovTech/spineworkspace-live`, its root is the repository root, and its configured production branch is `main`. SpineInnovTech (`spineinnovtech-4270`) is the only team this repository targets; any SpineInnovTech team member has access to the project. Do not link, deploy to, or reference any other Vercel team or org. A connector's saved team context can differ from the authenticated CLI's team context; if they disagree, re-scope to `team_tO80yAzA2FhGVFvXl0k3lSZL`.

Existing Vercel deployments already contain all three services. The project-level framework label does not replace the per-service framework declarations. At inventory time, the only attached custom domain was `dev.spineworkspace.com`, and the existing production deployment came from an older `v0/vercel-preview-ignore` commit. Neither a READY deployment nor the `main` project setting proves that the current reviewed candidate is deployed. Keep legacy projects and retired `integratewise.ai` hosts unchanged.

## Service ownership and callers

| Vercel service | Source                | Responsibility                                                                      |
| -------------- | --------------------- | ----------------------------------------------------------------------------------- |
| `marketing`    | `apps/marketing`      | Public site, solution doors, design-partner and waitlist entry; Next.js.            |
| `web`          | `apps/web`            | Workspace, signup/login, authenticated onboarding and browser-facing APIs; Next.js. |
| `gateway`      | `apps/vercel-gateway` | Private Hono/Node HTTP transport to the configured Cloudflare Gateway.              |

The Vercel `gateway` is a transport name. The existing `services/gateway`, deployed as `spineworkspace-gateway`, retains credential verification, membership, tenant selection and backend policy. The transport does not mint identity or replace the OAuth/MCP services.

Both frontends have a real service binding: `GATEWAY_INTERNAL_URL` → Vercel `gateway`. **Do not manually create this environment variable.** Vercel injects its deployment-specific value into runtime functions; it is unavailable during builds and in routing middleware. The transport reads the separately configured `CLOUDFLARE_GATEWAY_URL` at runtime. The confirmed production origin is `https://gateway.spineworkspace.com`, matching [Gateway's production configuration](../../services/gateway/wrangler.toml); this document does not set it.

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
| 5        | Other attached hosts, including a single preview origin                                              | Web for `/workspace/*`, `/auth/*`, `/onboarding/*`, `/api/*`, `/platform/*`, `/admin/*`, `/_workbench/*`; exact `/login`, `/signup`, `/sign-in`, `/sign-up`, `/logout`, `/marketplace`, `/marketplace/index.json`; and the listed Web assets. |
| 6        | Remaining requests                                                                                   | Marketing.                                                                                                                                                                                                                    |

The solution hosts are `account-success`, `technical-account-success`, `sales`, `revops`, `marketing`, `content`, `service`, `support`, `productengineering`, `finance`, `humanresources`, `legal`, `founderops`, `businessops`, `personal` and `ops`. Account Success is active; the other 15 public solution pages remain Coming soon. Web assets matched at priority 5 are `spineworkspace-*`, `icon-*`, `placeholder*`, `favicon.jpg` and `apple-icon.png`.

Web root entry sends `platform` to `/platform`, `connector` to `/platform/integration-manager`, `marketplace` to `/marketplace`, and `onboarding`/`activation` to `/onboarding`. Other Web roots enter `/workspace/my-work`. These destinations retain their existing authentication guards. `/marketplace` opens the existing connector marketplace; the apex Marketing entry redirects there through the configured app origin.

The private transport has no public rewrite. OAuth, MCP and other retained Cloudflare hostnames must not be attached to this frontend composition. Rewrites do not transfer DNS ownership. `vercel dev` ignores host `has` conditions, so its single-origin path checks cannot prove deployed host routing. Host rules still need verification on a hosted preview deployment with the intended hosts.

The standalone `apps/platform` control-plane screens are retained in source but are not included in this three-service composition. The configured `platform.spineworkspace.com` host and `/platform/*` paths are served by Web. Merging changes to `apps/platform` does not publish those screens on that host.

## Environment and local use

| Setting                                                               | Consumer                 | Requirement                                                                                                                       |
| --------------------------------------------------------------------- | ------------------------ | --------------------------------------------------------------------------------------------------------------------------------- |
| `GATEWAY_INTERNAL_URL`                                                | Both frontend servers    | Automatically injected service URL; do not set it manually. Preserve its private path prefix and keep it out of browser configuration. |
| `CLOUDFLARE_GATEWAY_URL`                                              | Private transport        | Manually configured approved HTTPS origin, without credentials, path, query or fragment. Development alone permits loopback HTTP. |
| `NEXT_PUBLIC_NEON_AUTH_URL` and existing server auth/session settings | Web                      | Match the selected identity environment; retain server-only secrets.                                                              |
| `IW_ONBOARDING_SECRET` | Web server | Existing production signing key, copied without rotation from the approved secret store; configured as production-only sensitive. |
| `SPINE_CONNECT_NOTION_UID`, `SPINE_CONNECT_NOTION_SCOPES_JSON` | Web server | Dedicated environment-specific connector registration and the exact JSON array `["default"]`. Production is configured; other environments stay unavailable until separately configured. |
| `VERCEL_ENV`, project OIDC token | Web server | Runtime environment and Vercel-provided project identity. No operator PAT or default-user fallback. |
| Public app/site/MCP/Gateway URLs                                      | Existing browser clients | Match the intended environment and its allowed origins. They are separate from private service bindings.                          |

Run `vercel dev --local` from the repository root with the chosen environment. The configured frontend commands build their shared workspace dependencies and run Next with `--webpack`; the local Turbopack run failed on workspace symlinks. Both frontend builds enable `SPINE_VERCEL_SERVICES=1`. Preview navigation uses the current frontend origin; an entry-host hint does not grant a backend audience or wildcard CORS permission.

Local fixtures establish routing and rendering only. Calls to real Cloudflare services remain real backend requests requiring normal authorization. See [configuration evidence](../evidence/2026-11-01/vercel-services-configuration.md) for completed checks and the local integration result.

## Managed connectors: ownership and current implementation

**2026-11-12:** Vercel Connect is the credential system of record for integrations, and organization installations (app subjects) are a second connection class. Their credential-bearing extraction runs in the isolated Vercel `connect` service; the Gateway keeps binding authority and Pipeline admission. See [ADR-2026-11-12-01](../canonical/adr/ADR-2026-11-12-01-vercel-connect-organization-installations.md) and [integration chain readiness](../evidence/2026-11-12/integration-chain-readiness.md). The guidance below still applies to per-user authorizations.

Marketplace provisioning and Vercel Connect authorization are separate operations. A Marketplace integration can create a provider resource and project configuration; provider-specific capabilities determine whether a corresponding Connect connector is available or required. Preserve integration-provisioned environment variables. Do not assume every integration installation creates a Connect connector or authorizes every tenant.

Vercel Connect owns long-lived provider credentials and their refresh lifecycle. A linked Vercel project authenticates at runtime with its project OIDC token and requests a scoped, short-lived provider credential. The application necessarily uses that short-lived token in server memory to call the provider; it must not persist or return the token to the browser. Derive the subject from the verified server session and resolve the connector/installation through a trusted tenant/workspace mapping. Project attachment alone is not that mapping.

The dedicated `notion/spineworkspace-users-prod` registration (`scl_MgyztFGi0J8IcRHsWwpB4w`) is attached only to this project’s production environment. Its Notion MCP resource is `https://mcp.notion.com/mcp` and its supported scope is `default`. That scope can permit reading and updating accessible content; it is not a provider-enforced read-only grant. The older `notion/erin-school` registration remains unchanged. No user consent, provider token request or data read was performed while configuring these registrations. The undocumented `hasStoredTokens` metadata field is not treated as evidence that an application user is authorized.

The source now includes a generic managed authorization lifecycle in [Web’s Connect runtime](../../apps/web/lib/connect/runtime.ts), with an initial Notion provider registry. Browser requests name a provider key only. The server derives each Connect user subject from the verified Neon issuer, runtime environment, tenant, workspace and actor. Callbacks consume a hashed, expiring, single-use flow bound to the owned intent and its version, then verify authorization through a live Connect token response. Provider tokens remain in server memory and are never returned to the browser or stored in Spine. Disconnect disables the intent before attempting remote revocation and reports revocation failure honestly.

[Gateway connection intents](../../services/gateway/src/managed-connection-intents.ts) store owner-scoped references separately from legacy executable connections. The additive D1 migration `031_managed_connection_intents.sql` has a dedicated protected preflight/apply path. This lifecycle does not sync provider data or expose a provider execution proxy. The UI therefore distinguishes **provider authorized** from **workspace sync enabled**. Consent and callback behavior still require authenticated production acceptance after publication.

The existing managed resolver includes a Nango path; `managed:*` host-owned references are not automatically Vercel Connect identifiers. Marketplace installation requires its actual governed contract: neither an app ID nor an existing provider connection fabricates an install receipt. New owned intents do not enter the legacy tenant-wide execution resolver until owner enforcement and governed dispatch are implemented and verified.

Customer actions retain the capability contract: use an authorized host route when available, preserve canonical Spine reads, use the configured managed route where allowed, and consider a native adapter only under policy. An explicit authorization denial is terminal. Installing a Marketplace resource, authorizing a provider, obtaining an execution grant and verifying an outcome are distinct states.

## Release and Vercel activation

Keep a fresh snapshot of existing frontend domain owners and deployed versions until the Vercel cutover is verified. Publish required Cloudflare backend changes through their protected release path; changes to shared packages must include their active runtime consumers. Do not move `gateway`, `auth`, `mcp`, or other retained backend hosts into this frontend project. Add only the reviewed apex, `www`, solution and app entry hosts after the exact Vercel candidate and its authenticated backend calls pass hosted verification.

`git.deploymentEnabled` allows only `dev` and `main` (`"**": false`, `"main": true`, `"dev": true`). The globstar
also covers branch names containing slashes, such as `feat/example` and `v0/example`;
the explicit `dev` and `main` rules enable those branches. Automatic Git deployments from the
linked repository are therefore restricted to `dev` (Preview) and `main`
(Production). The policy applies when the candidate branch contains this configuration;
branches retaining older configuration must also be reconciled.

It does not disable manual, CLI, API, Deploy Hook deployments, or preview-to-production
promotion. Those entry points require separate deployment-source and release
controls; a production-branch setting alone is not a universal dev/main-only enforcement
mechanism. Authorized manual previews retain existing protection and current-origin
navigation; the Marketing build derives `NEXT_PUBLIC_SPINE_VERCEL_PREVIEW`
automatically, so do not duplicate it as a project variable.

After each production deployment, verify the deployed source SHA, not only the
project branch setting. Existing optional Vercel CI jobs are preview-specific and
must not be mistaken for a main production publisher. Match the repository's Node
22 runtime in project settings. Vercel Services builds services independently; JSON
object order is not a Marketing-first scheduler. Retain Marketing-then-Web
local/release build validation and the separate asset namespaces.

Use Vercel Authentication or supported password protection for private previews on Pro. Passport is a separate Enterprise feature, not product login. Product login remains Neon Auth with One Access membership/authority checks; deprecated Descope component names are compatibility aliases, not a second live identity provider. Its authenticated Cloudflare adapters and `PIPELINE_MEMORY_REVIEW` binding must be available before dependent Vercel callers are activated.

Deployment logs and CDN behavior follow from publishing the project. AI Gateway is a separate team capability and key. Optional Vercel CI task opt-in, Firewall, Analytics, Speed Insights, Observability, Flags, Storage, Agent, Sandboxes, Workflows, Images and Daemons are outside this activation scope; do not enable them merely because they appear in the sidebar. Analytics and Speed Insights require application instrumentation as well as platform configuration.

Frontend hosting does not establish working onboarding. The bounded Neon goals/profile schema was applied separately and reverified read-only on 2026-11-02. Published backend routes, fresh sign-in, actual profile state, and real ChatGPT app data appearing durably in the workspace still require authenticated live acceptance after the final release.

The [runtime ownership map](current-runtime-ownership.md) describes retained backend responsibilities.
