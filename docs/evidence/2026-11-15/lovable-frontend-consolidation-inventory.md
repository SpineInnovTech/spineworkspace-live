# Lovable frontend consolidation — Phase 0/1 inventory

Date: 2026-11-15
Repository: `SpineInnovTech/spineworkspace-live` at `0371405e` (`main`, release #820)
Status: read-only discovery. No Lovable project, DNS record, Worker, database or deployment was
changed. No Lovable message was sent and no credits were spent.

Scope: the founder's "Complete Lovable Frontend Consolidation, Deployment and Production
Migration" brief. This file is deliverables 1–3 and 19 of that brief (Lovable inventory, GitHub
inventory, source-to-target matrix, blockers), plus the first cut of 4, 10, 11, 12 and 15.

Status vocabulary: **Verified working** · **Implemented but unverified** · **Partially
implemented** · **Missing** · **Blocked**. "Verified" below means probed in this session;
authenticated journeys were not exercised.

## 1. Access verification (Phase 0)

| Tool                          | Result                                                                                                                                                                |
| ----------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Lovable MCP                   | Connected. Owner of workspace `SpineInnovtech` (business plan, 38 projects); admin of two `Spine's Lovable` workspaces; collaborator on two personal workspaces.      |
| GitHub                        | Connected as `NirmalPrinceJ`. 130+ repositories listable. Session scope is `spineworkspace-live`; four more were attached read-only for this audit.                   |
| Cloudflare API                | Connected, read used only. Zones `spineworkspace.com`, `spineinnovtech.com`, `spineworkspace.dev`; DNS records and Worker custom domains read.                        |
| Spine Gateway                 | `GET gateway.spineworkspace.com/health` 200. `GET /api/v1/platform` 200 (`spineworkspace-platform-contract.v2`), `openapi.json` 200. `/workbench/actor` 401 unsigned. |
| Spine Network MCP             | `mcp.spineworkspace.com/.well-known/oauth-protected-resource` 200; authorization server `auth.spineworkspace.com`; 12 scopes. Tool calls not exercised.               |
| Figma MCP                     | **Blocked** — connector not authorized in this session. `spineworkspace.figma.site` is publicly reachable (title "One shared workspace for humans and AI").           |
| Personal-workspace visibility | Partial: `Nirmal's Lovable` reports 5 projects, 2 visible; `Samar's Lovable` reports 3, 1 visible.                                                                    |

## 2. Recorded decisions this brief changes

The brief makes Lovable the production host for every frontend. Three recorded decisions say
otherwise. They need a superseding ADR before implementation; discovery does not depend on it.

| Recorded decision                                                                                                                          | Source                                                         | Brief                                                        |
| ------------------------------------------------------------------------------------------------------------------------------------------ | -------------------------------------------------------------- | ------------------------------------------------------------ |
| "Figma and Lovable may contribute design and source changes but are not production deployment authorities." CircleCI is release authority. | `docs/evidence/2026-11-14/unified-monorepo-release-audit.md`   | Lovable hosts all production frontends.                      |
| Two tiers: Lovable hosts commercial workbenches only; platform control apps stay in `apps/platform`.                                       | `ADR-2026-11-04-01`                                            | Platform Console, Developer Portal, Marketplace on Lovable.  |
| Twin Workbench is `app.spineworkspace.com/twin` inside `apps/web`, "not a separate deployment".                                            | same audit; `config/deployments/product-release-topology.json` | Separate Twin Workbench at `twin.spineworkspace.com`.        |
| Product login is Neon Auth through the Gateway (`iw_session`); Descope is host-credential scope only.                                      | `ADR-2026-11-03-01`                                            | "One Auth" — consistent, but see §7 for Lovable Cloud drift. |

## 3. Current production mapping (verified live)

Source: Cloudflare DNS + Worker custom domains + HTTP probes, 2026-11-15.

| Host                                                                          | Serves today                                                | Runtime                                   | Status           |
| ----------------------------------------------------------------------------- | ----------------------------------------------------------- | ----------------------------------------- | ---------------- |
| `spineworkspace.com`, `www`                                                   | `apps/marketing` (Next.js/OpenNext)                         | Worker `spineworkspace-marketing`         | Verified working |
| 16 solution doors (`account-success.`, `sales.`, `finance.`, `legal.`, …)     | `apps/marketing` host-aware runtime                         | Worker `spineworkspace-marketing`         | Verified routed  |
| `app.`, `onboarding.`, `activation.`, `connector.`, `marketplace.`            | `apps/web` (307 → `/workspace/my-work`, `/marketplace`)     | Worker `spineworkspace-web`               | Verified working |
| `platform.spineworkspace.com`                                                 | `apps/platform`                                             | Worker `spineworkspace-platform`          | Verified working |
| `twin.spineworkspace.com`                                                     | **Backend API** `services/twin-orchestrator` (404 at `/`)   | Worker `spineworkspace-twin-orchestrator` | Verified routed  |
| `gateway.`, `auth.`                                                           | `services/gateway`                                          | Worker `spineworkspace-gateway`           | Verified working |
| `mcp.` / `mcp-gateway.`                                                       | `services/mcp-connector` / `apps/mcp-servers`               | Workers                                   | Verified working |
| `admin.spineworkspace.com`                                                    | `services/admin` JSON API                                   | Worker `spineworkspace-admin`             | Verified routed  |
| `docs.spineworkspace.com`                                                     | Mintlify (302 to end-user auth)                             | Mintlify                                  | Verified routed  |
| `spineinnovtech.com`, `www`                                                   | `SpineInnovTech/spinemarketing`                             | Worker `spineinnovtech-marketing`         | Verified working |
| `developers.`, `console.`                                                     | nothing — no DNS record                                     | —                                         | Missing          |
| **`platform.spineinnovtech.com`**                                             | Lovable **Platform Spine** (`d407f1ea`)                     | Lovable custom domain                     | Verified working |
| **`business-cockpit.spineworkspace.com`**                                     | Lovable **Business Intelligence** (`fff269a2`)              | Lovable custom domain                     | Verified working |
| **`cs.spineworkspace.com`**                                                   | Lovable **Account Success & TAM** (`7961e42c`), 401 gated   | Lovable custom domain                     | Verified routed  |
| **`spine.spineworkspace.com`**                                                | Lovable **Archive To App Bridge** (`801cd4e6`)              | Lovable custom domain                     | Verified working |
| `twinspace.spineworkspace.com`                                                | Lovable A record, Cloudflare error 1000                     | dangling                                  | Broken           |
| `business-intelligence.`, `portfolio.`                                        | Worker-style record, no Worker attached (522)               | dangling                                  | Broken           |
| `dev.`, `org-memory.`, `spineos.`, `zerocustomer.`, `twinchat.spineinnovtech` | assorted Vercel projects (two still titled "IntegrateWise") | Vercel                                    | Historical       |
| `workbench.`, `test.`, `continuity.`, `spineworkspace.dev`                    | Vercel 404                                                  | Vercel                                    | Broken           |

Gateway production `ALLOWED_ORIGINS`: `platform.`, `app.`, `preview.`, `gateway.` only. A preflight
from `https://cs.spineworkspace.com` returns no `Access-Control-Allow-Origin`. No Lovable origin
can call the Gateway from the browser today; Lovable projects reach it through their own server.

## 4. Lovable inventory

Workspace `SpineInnovtech` (`Mf4ZDHnsDeSxhqOEWm6y`) unless noted. "DB" = Lovable Cloud
(Supabase) database enabled. Editor URL is `https://lovable.dev/projects/<id>`.

### 4a. Relevant projects

| Project (id prefix)                                                       | Last edit  | Published at                                                       | GitHub                                                                                | DB  | What it is                                                                                                                                                                                                                                          | Class                                   |
| ------------------------------------------------------------------------- | ---------- | ------------------------------------------------------------------ | ------------------------------------------------------------------------------------- | --- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------- |
| **Platform Spine** (`d407f1ea`)                                           | 2026-11-15 | `platform.spineinnovtech.com`                                      | `SpineInnovTech/platform-spine-4b48d588` = `NirmalPrinceJ/platform-spine` (`3fc3111`) | yes | ~85 routes. `/platform/*` is a Gateway client with honest unavailable states. `/console/*` (33 routes), `/app`, orgs/billing, Spine records, KV and an in-project MCP are legacy **local** data. Signs in with Lovable Cloud, not One Auth.         | Current — Platform Console base         |
| **Archive To App Bridge** (`801cd4e6`)                                    | 2026-11-13 | `spine.spineworkspace.com`, `archive-to-app-bridge-85.lovable.app` | `NirmalPrinceJ/archive-to-app-bridge-85` (`03680a0`)                                  | yes | Earlier sibling of Platform Spine, same codebase. Verifies the One Auth session cookie through `/api/v1/workbench/actor`.                                                                                                                           | Duplicate (predecessor)                 |
| Remix of Archive To App Bridge (`465b0b8b`)                               | 2026-11-13 | —                                                                  | —                                                                                     | yes | Remix.                                                                                                                                                                                                                                              | Duplicate                               |
| **Business Intelligence** (`fff269a2`)                                    | 2026-11-15 | `business-cockpit.spineworkspace.com`                              | `NirmalPrinceJ/Business_Intelligence` (by push time; `4e3545d`)                       | yes | Domain-agnostic workbench: `$dept` routes, inbox, tasks, triage, memory, Twin board/chat, `/api/gateway/$` proxy, own `/mcp`. Carries doctrine: "Frontend → SDK → Gateway", "Cloudflare, NOT Supabase".                                             | Current — Human Workbench candidate     |
| **Code Archive Transformation** (`2ce8fd28`)                              | 2026-11-15 | —                                                                  | none found                                                                            | yes | Newest import of the Figma Make DesignSystem screens: Account Success at `/account-success/*`, other domains at `/workbenches/$domain/*`. `/api/...` calls are answered from Lovable Cloud; signup trigger creates org/workspace/tenant-admin rows. | Current — domain screens, wrong backend |
| **Account Success & TAM** (`7961e42c`)                                    | 2026-11-13 | `cs.spineworkspace.com`                                            | `NirmalPrinceJ/account-success` (`e68fbb7`)                                           | yes | CS/TAM workbench. Accounts, memory, approvals and tasks persist in its own database. The only Lovable project named in Gateway code (`CONNECTED_LOVABLE_PROJECT`).                                                                                  | Current — one domain                    |
| Account Success (`7dfb9106`)                                              | 2026-10-29 | `*.lovable.app`                                                    | none found                                                                            | yes | Older Account Success app.                                                                                                                                                                                                                          | Duplicate                               |
| Customer Success Hub (`f0b9fd19`)                                         | 2026-11-04 | —                                                                  | —                                                                                     | no  | Empty (no edits).                                                                                                                                                                                                                                   | Incomplete                              |
| One Access Console (`3c4d214c`)                                           | 2026-11-04 | —                                                                  | none found                                                                            | yes | `/console` for users/roles/permissions. Access authority lives in **its own** database functions.                                                                                                                                                   | Incomplete, competing access store      |
| Spine Capability Marketplace (`120b894d`)                                 | 2026-11-04 | `*.lovable.app`                                                    | none found                                                                            | yes | Marketplace with installation state machine, own MCP, own workspaces and `source_records`.                                                                                                                                                          | Incomplete, competing registry          |
| Spine Network Bridge (`48c36cb7`)                                         | 2026-11-04 | `*.lovable.app`                                                    | none found                                                                            | yes | A second "Spine Network MCP" with org tenancy and approval tables in its own database.                                                                                                                                                              | Competing MCP                           |
| The Reading Room (74) (`d5fcbe0b`)                                        | 2026-11-14 | design system, unpublished                                         | none found                                                                            | —   | "Import SpineWorkspace design system: tokens, components, showcase".                                                                                                                                                                                | Current — Lovable design system         |
| The Reading Room (`93c7331e`)                                             | 2026-11-04 | design system, unpublished                                         | —                                                                                     | —   | Earlier design system, ~65 components.                                                                                                                                                                                                              | Duplicate                               |
| Lovable Website Preview (`07802546`, ws `39cbf51e…`)                      | 2026-11-14 | —                                                                  | none found                                                                            | no  | Console shell on client-side demo state.                                                                                                                                                                                                            | Mock reference                          |
| Spine Integration Workspace (`d943d5bb`, ws `68274f6b…`)                  | 2026-11-14 | —                                                                  | none found                                                                            | no  | Sidebar shell for connectors, activation, MCP, governance.                                                                                                                                                                                          | Mock reference                          |
| Corporate (`922adcc1`), Product Launch Page (`8ecff9c0`) (ws `68274f6b…`) | 2026-11-15 | —                                                                  | —                                                                                     | yes | Created today. Generated descriptions do not match SpineWorkspace (file-storage app; starter page). Purpose needs founder confirmation.                                                                                                             | Unknown                                 |
| Spine Innovation Hub (`c243d676`, ws `39cbf51e…`)                         | 2026-10-29 | —                                                                  | —                                                                                     | —   | Imported Spine InnovTech corporate site.                                                                                                                                                                                                            | Reference                               |
| Continuity Core (`123a97bf`), Lovable Admin Hub (`8de1038c`)              | Jun 2026   | Admin Hub published                                                | —                                                                                     | no  | Early concept apps.                                                                                                                                                                                                                                 | Historical                              |

### 4b. Historical / unrelated (no action proposed)

Migration scaffolds: Seamless Project Migration, Project Migration Studio, Project Migration Hub.
IntegrateWise era: IntegrateWise Command, IntegrateWise Command (74), IntegrateWise Workspace,
IntegrateWise Insights, IntegrateWise-loveable-marketing (published), Wise Integrator, Load It Up.
Screenshot replicas and experiments: Pixel Perfect, Pixel Perfect Pixels (×2), Pixel Perfect
Project, Pixel Perfect Prototype, Pixel Perfect Replica, Pixel Perfect Refresh, Pixel Perfect (89),
Exact Screenshot, Homepage Harmony, Lovable Site Design, Site Viewer, Dasbhoard Hub, Kindred
Connection, Nexify Color Shift, Stationary, Hugs & Code.

### 4c. Workspace-level configuration

- **Workspace knowledge is stale and contradicts canon.** It is titled "IntegrateWise Workspace
  Standards", mandates "trust-green CTAs" and forbids the term "Entity 360". Every Lovable agent
  run in this workspace inherits it.
- Custom connectors (all connected): `Platform Spine` → `https://platform.spineinnovtech.com/mcp`
  (OAuth), `Composio` (bearer token), `HubSpot` (OAuth). These are host-level credentials held by
  Lovable, outside Spine connector bindings.
- No project uses project-level knowledge. No design system has a published version.

## 5. GitHub inventory (relevant)

| Repository                                                                                                                         | Last push  | What it is                                                                                                                                         | Class                                            |
| ---------------------------------------------------------------------------------------------------------------------------------- | ---------- | -------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------ |
| `SpineInnovTech/spineworkspace-live`                                                                                               | 2026-11-15 | Product monorepo: 15 apps, 46 services, Gateway contract v2, release system, canon.                                                                | **Authoritative** (platform + today's frontends) |
| `SpineInnovTech/platform-spine-4b48d588`, `NirmalPrinceJ/platform-spine`                                                           | 2026-11-15 | Both hold Lovable Platform Spine HEAD `3fc3111`.                                                                                                   | Current; one is redundant                        |
| `SpineInnovTech/platform-spine-bdc7856e`, `SpineInnovTech/platform-spine`                                                          | 2026-11-14 | Earlier Platform Spine links.                                                                                                                      | Duplicate                                        |
| `NirmalPrinceJ/Business_Intelligence`, `NirmalPrinceJ/account-success`, `NirmalPrinceJ/archive-to-app-bridge-85`                   | Nov 2026   | Lovable-synced repos, in a personal account rather than the organization.                                                                          | Current; ownership to fix                        |
| `SpineInnovTech/DesignSystem`                                                                                                      | 2026-11-15 | A Figma Make **application** (Next.js + Payload, `figma-make-app`), synced from Figma Make. Workbench and domain-workbench screens, not a package. | Design reference                                 |
| `SpineInnovTech/design-system` (public)                                                                                            | 2026-11-03 | `@spineworkspace/design-system@1.0.0`, 76 components. Stale mirror of the monorepo package.                                                        | Duplicate                                        |
| `SpineInnovTech/spinemarketing` (public)                                                                                           | 2026-11-02 | Spine InnovTech corporate site, Next.js static export + Sanity, live on `spineinnovtech.com` via Workers Builds.                                   | Current (corporate site)                         |
| `SpineInnovTech/integratewise-ai-workspace`                                                                                        | 2026-11-13 | `@integratewise/web` Vite + React Router app with Vercel config. Commits a `.env.production` (not opened).                                         | Historical                                       |
| `SpineInnovTech/integratewise-os`                                                                                                  | 2026-11-02 | v0 Next.js + Supabase "four hats" workspace.                                                                                                       | Historical                                       |
| `SpineInnovTech/AccountSuccess`                                                                                                    | 2026-11-02 | Figma Make export; README states all data is local mock data.                                                                                      | Historical reference                             |
| `SpineInnovTech/account-success`, `Workspacelive`, `customer-zero`, `Ainativeintegration`, `integratewise-*`, `iw-*`, `v0-*` (≈60) | ≤ Nov 2026 | Earlier generations, not inspected in depth.                                                                                                       | Historical                                       |

## 6. Design systems (deliverable 4, first cut)

Five sources exist: monorepo `packages/design-system` (90 components, frozen Design Language v1,
includes `platform/`, `spine/`, `twin/`); the public `design-system` mirror (76, diverged in tokens,
`command-bar`, `status`); `DesignSystem` (Figma Make app screens); Lovable `The Reading Room (74)`;
Lovable `The Reading Room`. Platform Spine and Code Archive Transformation each carry a private
copy under `src/design-system`.

Recommendation: `packages/design-system` stays the token and component authority. `The Reading
Room (74)` becomes its one Lovable projection, published as a versioned Lovable design system.
`DesignSystem` stays the Figma Make screen reference. The public mirror and the older Reading Room
are retired later.

## 7. Architecture findings

1. **Twelve Lovable projects run their own Supabase database**, and the active ones store what the
   brief reserves for the platform: organizations, memberships, roles, access decisions, connector
   connections, installation state, approvals, business records. This is the "competing platform
   database" the brief prohibits. It already exists; nothing new needs to be provisioned to cause it.
2. **Five Lovable-hosted MCP servers compete with Spine Network MCP** (Platform Spine, Archive To
   App Bridge, Business Intelligence, Spine Network Bridge, Capability Marketplace). The Platform
   Spine one is live at `platform.spineinnovtech.com/mcp`, authorized by Supabase rather than One
   Access, with write tools (`add_records`, `propose_action`).
3. **Auth has split.** Archive To App Bridge verifies the One Auth session. Its successor,
   Platform Spine, moved to "Lovable sign-in instead of Descope". The Gateway half of that plan is
   merged (`services/gateway/src/lovable-cloud-auth.ts`, migration `041`) but is pinned to project
   `7961e42c`, has no issuer configured in `wrangler.toml`, and the migration is unapplied. Status:
   implemented but unverified, and in tension with "do not introduce Lovable-specific authentication".
4. **Proposed domains collide with live routes.** `twin.spineworkspace.com` is the Twin
   orchestrator API. `marketplace.` and `platform.` are live Workers. Only `developers.` is free.
5. **No frontend pairing (beacon) protocol exists.** The nearest pieces are
   `GET /api/v1/workbench/actor`, `GET /api/v1/platform` (contract discovery with audiences
   `public`, `workbench`, `host`, `external-assistant`, `provider`, `ops`) and host reports. Status:
   missing; needs a contract proposal and Gateway work.
6. **Event surface is small.** The contract file declares four events (`execution.package.state_changed`,
   `execution.outcome.verified`, `capability.plan.state_changed`, `workbench.stream`). Continuous
   synchronization must be designed on these or extend them.
7. **`apps/marketing` serves 18+ hostnames from one host-aware runtime.** Moving the product site
   to Lovable is a multi-host migration with SEO exposure, not a single-domain swap.
8. The Lovable-synced repos carry a committed `.env`. Contents were not opened; confirm they hold
   publishable values only.

## 8. Source-to-target matrix (deliverable 3)

| Target experience          | Canonical today                                 | Lovable source to build on                                                             | To mine, then retire later                                                                         | Lovable status        |
| -------------------------- | ----------------------------------------------- | -------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------- | --------------------- |
| A. Product website         | `apps/marketing`                                | none suitable — new project from `apps/marketing` content and the figma.site reference | marketing routes inside Platform Spine / BI; IntegrateWise-era marketing projects                  | Missing               |
| B. Human Workbench         | `apps/web`                                      | Business Intelligence (`fff269a2`)                                                     | Code Archive Transformation (12-domain screens), Account Success & TAM (CS flows), Account Success | Partially implemented |
| C. Twin Workbench          | `apps/web` `/twin`                              | Twin surfaces in Business Intelligence                                                 | `/console/twin` in Platform Spine                                                                  | Partially implemented |
| D. Platform Console        | `apps/platform`                                 | Platform Spine (`d407f1ea`), `/platform/*` area                                        | Archive To App Bridge (+Remix), One Access Console, Website Preview, Integration Workspace         | Partially implemented |
| E. Developer Portal        | API reference in `apps/platform`; Mintlify docs | none                                                                                   | `/platform/developers` in Platform Spine                                                           | Missing               |
| F. Integration Marketplace | `apps/web` `/marketplace` + Gateway catalog     | `/platform/marketplace` in Platform Spine (reads the Gateway catalog)                  | Spine Capability Marketplace (own registry)                                                        | Partially implemented |
| Design system              | `packages/design-system`                        | The Reading Room (74)                                                                  | The Reading Room; public `design-system` mirror                                                    | Partially implemented |
| One Auth / One Access      | Gateway + Neon Auth                             | One Auth handoff as in Archive To App Bridge                                           | Lovable Cloud sign-in in Platform Spine and others                                                 | Blocked (decision)    |
| Pairing, synchronization   | Gateway contract v2                             | —                                                                                      | —                                                                                                  | Missing               |

## 9. Recommended Lovable structure

Four applications and one design system, all in workspace `SpineInnovtech`, each with **no Lovable
Cloud database for platform-owned data**:

| Lovable project            | Experiences                                              | Domains                                     | Base                           |
| -------------------------- | -------------------------------------------------------- | ------------------------------------------- | ------------------------------ |
| `spineworkspace-workbench` | Human Workbench + Twin Workbench (Twin Home first-class) | `app.` and a Twin host                      | Business Intelligence          |
| `spineworkspace-platform`  | Platform Console, operator area gated by One Access      | `platform.`                                 | Platform Spine                 |
| `spineworkspace-ecosystem` | Developer Portal + Integration Marketplace               | `developers.`, `marketplace.`               | new, from Platform Spine parts |
| `spineworkspace-site`      | Product website                                          | `spineworkspace.com`, `www`, solution doors | new, from `apps/marketing`     |
| design system              | tokens and components for all four                       | —                                           | The Reading Room (74)          |

Human and Twin share one project because the brief requires them to share tenant, role, scope,
context and governance; two domains can point at one project. The corporate site
(`spineinnovtech.com`) is outside the six experiences and stays where it is.

Cutover order, lowest risk first: Developer Portal (new host) → Marketplace → Platform Console →
Workbench → Product website.

## 10. Founder decisions required before implementation

1. **Supersede the recorded decisions in §2** with an ADR making Lovable the production frontend
   host, and state what CircleCI still gates.
2. **Auth path for Lovable frontends:** One Auth session handoff (matches the brief), or the
   Lovable Cloud bridge already merged in the Gateway.
3. **Twin host:** move the orchestrator API off `twin.spineworkspace.com`, or give the Twin
   Workbench another host.
4. **Confirm the bases in §9**, in particular Business Intelligence over Code Archive
   Transformation for the Workbench, and the fate of the local data in the legacy projects.

## 11. First implementation batch (after §10)

All reversible; nothing published, no DNS, no Gateway deploy.

1. ADR recording decisions 1–4.
2. Replace the stale workspace knowledge with a canon-aligned frontend contract (Gateway-only data,
   One Auth, no platform data in Lovable Cloud, design tokens, honest unavailable states). The
   current text is preserved in this session for rollback.
3. Frontend pairing contract proposal in `docs/plans/`, marked proposed, listing the Gateway
   changes it needs.
4. In a Lovable **draft** of Platform Spine: one vertical slice — sign in through the chosen auth
   path, resolve tenant via `/api/v1/workbench/actor`, render capabilities from `/api/v1/platform`,
   with legacy local routes and the in-project MCP put behind an off-by-default flag. Preview only.
5. Environment manifest per target project (variable names and presence only).

## 12. Blockers and dependencies (deliverable 19)

| #   | Blocker                                                                                                | Owner                            |
| --- | ------------------------------------------------------------------------------------------------------ | -------------------------------- |
| 1   | Direction conflicts with recorded decisions (§2)                                                       | Founder                          |
| 2   | Auth path undecided; Gateway Lovable bridge unconfigured                                               | Founder, Gateway                 |
| 3   | `twin.`, `marketplace.`, `platform.` are live Worker routes                                            | Founder, release                 |
| 4   | Gateway CORS admits no Lovable origin; dedicated app origins not chosen (open since ADR-2026-11-04-01) | Gateway                          |
| 5   | No pairing contract; four-event surface                                                                | Platform                         |
| 6   | Legacy local data in Lovable projects (orgs, access, connections, records) needs a disposition         | Founder                          |
| 7   | Figma connector not authorized                                                                         | Founder                          |
| 8   | Lovable-synced repos live in a personal GitHub account; four Platform Spine repos                      | Founder                          |
| 9   | Dangling DNS: `twinspace.`, `business-intelligence.`, `portfolio.` and four Vercel 404 hosts           | Release (cleanup needs approval) |
| 10  | Authenticated end-to-end journey not exercised in this session                                         | Phase 9                          |
