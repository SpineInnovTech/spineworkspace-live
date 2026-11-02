# App consolidation — feature-parity ledger (2026-11-02)

Goal: reduce `apps/*` to `web`, `marketing` and `vercel-gateway` without losing
any feature from `apps/platform`, `apps/platform-console` or any marketplace
surface. This ledger is the contract for that consolidation: every route below
must reach **Covered** in `apps/web` before its source app is removed.

Status key: **Covered** = equivalent exists in `apps/web` today · **Partial** =
destination exists but the feature is thinner · **Gap** = must be ported.

## Blocking dependencies (verified)

1. `apps/platform` is the registered control-plane host
   (`packages/workbench-config/src/hosts.ts`: `platform.spineworkspace.com`,
   owner `apps/platform`). `apps/web` links out to it for surfaces in
   `control_plane` mode (`packages/workbench-config/src/sidebar-nav.ts`):
   Organizations → `/tenants`, Users → `/admin/tenants`, Paywall → `/settings`,
   resolved through `apps/web/lib/platform/control-plane-origin.ts`
   (`NEXT_PUBLIC_PLATFORM_ORIGIN`).
2. `apps/web/app/api/platform/[...path]` proxies to **services/gateway**, not
   to `apps/platform`. The gateway does **not** serve `auth/session`,
   `/v1/connections`, `connectors/mcp-pool`, `/v1/keys` or `profiles/*`. Those
   are served only by `apps/platform/app/api/v1/*`.
3. `apps/platform-console/src/lib/estate-api.ts` reads those `apps/platform`
   APIs (port 3002) plus gateway `/health/ready` and
   `/api/v1/intelligence/proposals`.

Therefore the order is fixed: **port APIs → port views → rewire
`control_plane` surfaces to `embedded` → remove apps.**

## apps/platform — API routes (all Gap)

| Source route | Backing lib | Destination in apps/web |
|---|---|---|
| `/.well-known/oauth-protected-resource` | — | `app/.well-known/oauth-protected-resource/route.ts` |
| `/api/v1/auth/session` | `lib/server/session.ts` | `app/api/platform/v1/auth/session` (local route wins over the gateway catch-all) |
| `/api/v1/connections`, `/[provider]`, `/provider-connect` | `lib/server/store.ts`, `credential.ts` | `app/api/platform/v1/connections/*` |
| `/api/v1/connectors/mcp-pool` | `lib/mcp-pool.ts`, `mcp-server-registry.ts` | `app/api/platform/v1/connectors/mcp-pool` (reuse `api/workbench/mcp-pool` where shapes match) |
| `/api/v1/keys`, `/[keyId]` | `lib/server/api-keys.ts` | `app/api/platform/v1/keys/*` |
| `/api/v1/profiles/[profile]` | `lib/contexts/profile-context.tsx` | `app/api/platform/v1/profiles/[profile]` |
| `/api/v1/workspace/discovery` | `lib/services/*` | `app/api/platform/v1/workspace/discovery` (gateway also has discovery; reconcile shape) |

## apps/platform — pages

| Source page | apps/web destination | Status |
|---|---|---|
| `/` (shell home, spine-flow) | `/workspace/home` | Partial |
| `/workspace`, `/workbench`, `/my-work` | `/workspace`, `/workspace/workbench`, `/workspace/my-work` | Covered |
| `/approvals` (approval-queue) | `/workspace/approvals` | Covered |
| `/communications` | `/workspace/communications/*` | Covered |
| `/onboarding` | `/onboarding/[step]` | Covered |
| `/marketplace` | `/marketplace` → `/platform/connector-marketplace` | Partial: packs, plugins and MCP listings (`admin-data.ts` kinds `pack`/`plugin`/`mcp`) are missing; only connectors are shown |
| `/connectors` (connector-catalog) | `/platform/integration-manager`, `/platform/connector-marketplace` | Covered |
| `/network`, `/network/mcp` (network-catalog, mcp-hub) | `/platform/mcp-pool`, `/workspace/spine-network` | Partial: no hub/catalog view |
| `/governance` (governance-panel, governance-queue) | `/platform/governance` | Partial: panel only, no queue |
| `/environment` (environment-status, environment picker) | `/workspace/host-environments` | Partial |
| `/settings` (api-keys-panel, shared-connections-panel, config-manager) | `/admin/api-keys` (planned), `/workspace/settings` | **Gap**: API key management and shared connections |
| `/tenants`, `/admin/tenants` (tenant-table) | `/admin/organizations`, `/admin/users` (link out today) | **Gap**: rewire from control_plane to embedded |
| `/admin` (Platform Control Board: KPIs, region health) | `/admin` | **Gap** |
| `/admin/agents`, `/agents` (agent-fleet) | `/platform/ai-models` | Partial: no fleet view |
| `/admin/brain` | `/api/agents/brain/state` exists, no page | **Gap** |
| `/admin/capabilities` | `/platform/capability-manager` | Covered |
| `/control/[surface]` (12 PlatformConsole surfaces) | `/platform/[section]`, `/admin/[section]` | Partial: see surface map below |
| `/platform/[section]` | `/platform/[section]` | Covered |
| `/architecture`, `/tailadmin-architecture` | none (internal diagrams) | Move to `docs/` |
| Twin panel, profile switcher | `/workspace/twin`, web shell | Covered |

`/control/[surface]` map: overview → `/admin` (Gap) · connectors → integration-manager · marketplace → connector-marketplace (Partial) · mcp-servers → mcp-pool · agents → ai-models · pipelines → pipelines · automations → automation · observability → observability · governance → governance · settings → `/admin/settings` · organizations → `/admin/organizations` · users → `/admin/users`.

Note: `apps/platform/lib/admin-data.ts` holds **mock** projection records.
Port the views and surface definitions, not the mock rows. The web canon
forbids fabricated rows.

## apps/platform-console — pages (Founder Governance Seat)

| Source page | apps/web destination | Status |
|---|---|---|
| `/` estate overview (gateway and platform health, alerts) | `/admin/estate` | **Gap** |
| `/status` (per-service health from `/health/ready`) | `/admin/estate/status` | **Gap** |
| `/organizations` | `/admin/organizations` | Partial (needs discovery source) |
| `/workspaces` | `/admin/workspaces` | Partial |
| `/users` (session identity) | `/admin/users` | Partial |
| `/connectors` | `/platform/integration-manager` | Covered once the connections API is ported |
| `/mcp-servers` | `/platform/mcp-pool` | Covered once the mcp-pool API is ported |
| `/approvals` (intelligence proposals pending_review) | `/workspace/approvals` | Covered (verify it reads the same source) |

Port `estate-api.ts` as `apps/web/lib/admin/estate-api.ts`. Keep its
no-fabrication invariants, and drop the `localStorage` bearer fallback,
because web already forwards the session.

## Marketplace (four implementations)

| Source | Content | Destination |
|---|---|---|
| `apps/web/app/marketplace` | redirect | keep |
| `apps/web/app/api/marketplace/*` | activate, connectors, installations | keep (canonical API) |
| `apps/platform/(shell)/marketplace` | connectors, MCP, plugins, packs | port listing kinds into `/platform/connector-marketplace` |
| `apps/connector/app/marketplace`, `apps/one-access-console/app/marketplace` | duplicate route sets | compare, then remove |

## Execution phases

1. **APIs**: port the seven `apps/platform` API groups into `apps/web`, with
   tests, tenant scoping (R20) and no credential exposure.
2. **Views**: `/admin` control board, `/admin/estate` (+ status),
   `/admin/brain`, agent fleet, API keys, shared connections, marketplace
   kinds, governance queue, MCP hub.
3. **Rewire**: switch Organizations, Users and Paywall from `control_plane`
   to `embedded` in `sidebar-nav.ts`; update `hosts.ts`; redirect
   `platform.spineworkspace.com` to the web origin; update
   `services/conformance` (`static-canon.test.ts` excludes
   `apps/platform-console/app/api/`).
4. **Remove**: `platform-console`, `platform`, `connector`,
   `one-access-console`, `one-access`, `auth`, `activation`, `portfolio`. For
   each one, check `pnpm-workspace`, the lockfile, CI and `vercel.json`, and
   move `docs` under marketing.

Nothing is deleted until its rows above read **Covered**.
