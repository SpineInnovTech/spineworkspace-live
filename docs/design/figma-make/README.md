# Figma Make "Spine Platform": publishing history and Platform ledger

**Source:** Figma Make file `m2oCNC6jhXpgePmPc5nqSo`, first named "Design System" and now "Spine Platform". It syncs to
[`SpineInnovTech/DesignSystem`](https://github.com/SpineInnovTech/DesignSystem).
**Reviewed:** 15 November 2026, against `209489dd` (latest sync) and `apps/platform` on `dev`.
**Purpose:** confirm that every published screen, view and contract in the Make file is accounted for in
the canonical monorepo, and say where it lives and whether it is wired.

The Make app is a reference and prototype (consolidation review, 15 November 2026). `apps/platform` is the
deployable customer Platform for `platform.spineworkspace.com`. Workbench and Twin live in `apps/web`.

## 1. Publishing history

| Commit | Time (UTC) | Change | Effect |
|---|---|---|---|
| `ca38afc` | 14 Nov 13:04 | Initial commit | — |
| `2cb20a6` | 14 Nov 13:04 | First export: 136 files | Vite app with 35 screens. **Eight contract documents** and three repository inventory CSVs |
| `7e58fe6` | 14 Nov 14:00 | Template transition to Next.js and Payload: −20,260 lines | **Deleted all eight contract documents and the inventory CSVs.** Reduced the shared UI package |
| `0e791a8` | 14 Nov 14:38 | Marketplace, auth, workspace discovery, MCP tools API, v2 UI package | Payload Marketplace, MarketplaceRuntime and Users. W6 completion audit |
| `b5dfe15` | 14 Nov 15:42 | Agentic memory, living spine, MCP portal policy, organizational spine libraries and tests | Host-chat triage stages and loader stages |
| `c78f6f1` | 14 Nov 16:54 | Identity authority, memberships, authority chain | Payload `IdentityAuthority`. The review flags it as a parallel authority to reconcile |
| `544e091` | 14 Nov 18:34 | Account Success Workbench (`src/workbench/*`), onboarding | Payload `Workbench` collection |
| `dcc8e19` | 14 Nov 18:53 | Workbench documents, platform and settings views | — |
| `fb4fcd5` | 14 Nov 19:07 | Domain workbenches directory (`/workbenches/[domain]`) | — |
| `209489d` | 15 Nov 00:09 | Domain product manifest, domain completion inventory, live integration matrix | Ported to the monorepo in `94197cc8` (`packages/workbench-config`) |

Every export after the first keeps the same 35 screens. No screen was lost. What was lost were the eight
contracts, now restored in [`contracts/`](contracts/) from `2cb20a6` without changes:

- `spineworkspace-configuration-manager-contract.md`: Configuration Manager as the route-resolution plane.
- `spineworkspace-universal-enterprise-capability-contract.md`
- `spineworkspace-vercel-connect-provisioning-contract.md`
- `spineworkspace-live-component-wiring-matrix.md`
- `spineworkspace-auth-onboarding-service-map.md`
- `spineworkspace-account-success-workbench-assessment.md`
- `spineworkspace-live-workbench-refinement-spec.md`
- `spineworkspace-qc-report.md`

The inventory CSVs were snapshots of this repository's routes, API references and files. They can be
regenerated from source, so they are not restored.

## 2. Screens: Make to `apps/platform`

"Bound" is the navigation catalog's own flag: the page reads a published Gateway contract. "Contract" means
the page waits on a named contract that is not bound yet. Live data still needs a deployed backend; see §4.

| Make screen | Make surface | Platform route | Status |
|---|---|---|---|
| Spine Intelligence Platform (`overview`) | Platform | `/` | Bound |
| Agentic Home (`twin`) | Platform, Console | `/intelligence/twin` plus the Intelligence group | Bound. **Gap:** no single Agentic Home that gathers agents, models, routing and playground |
| Agent Task Manager (`tasks`) | Platform, Console | `/runs`, `/pipelines/runs`, `/govern/executions` | Bound |
| Connector Marketplace (`marketplace`) | Platform, Console | `/integrate/marketplace` | Bound. Provisioned catalog: 1,526 apps (#822) |
| MCP Marketplace (`mcp-marketplace`) | Platform | `/capabilities/mcp-marketplace` | Bound. 82 registry servers (#822) |
| Plugin Marketplace (`plugins`) | Platform | `/capabilities/assets` | Contract: `capability-fabric.assets` |
| My Connections (`my-connections`) | Platform | `/integrate?view=connections` | Bound |
| Discover Capabilities (`discover`) | Platform | `/capabilities` | Contract: `capability-fabric.list`. The catalog of 170 is provisioned (#822) |
| Connected AI Hosts (`connected-hosts`) | Platform | `/integrate/hosts` | Bound. 18 hosts (#822) |
| Business Context (`business-context`) | Platform | `/context` | Contract: `spine.entities` |
| Knowledge & Memory (`my-knowledge`) | Platform | `/context/knowledge`, `/context/continuity` | Bound |
| Settings (`settings`) | Platform, Console | `/settings` | Route exists; not in navigation |
| Help & Support (`help`) | Platform | Shell bar Help, which opens the docs | Bound |
| Integration Manager (`integration`) | Console | `/integrate` | Bound |
| Managed Connectors (`connectors`) | Console | `/integrate`, managed provider accounts | Bound |
| Activation Manager (`activation`) | Console | `/integrate/activate` | Bound |
| Configuration Manager (`configure`) | Console | `/configure` and seven sub-routes (§3) | Bound |
| API & Runtime (`api-runtime`) | Console | `/developers/*`, `/govern/observability` | Bound |
| AI Studio (`ai-studio`) | Console | `/intelligence/playground` | Bound |
| Capability Manager (`capabilities`) | Console | `/capabilities` | Contract: `capability-fabric.list` |
| Pipeline Operations (`pipelines`) | Console | `/pipelines/*` | Bound |
| Memory Console (`memory`) | Console | `/context/memory-providers`, `/context/continuity` | Bound. **Gap:** no promotion queue or triage view (§5) |
| Spine Fabric (`fabric`) | Console | `/context` | Contract: `spine.entities` |
| Continuity Bridge (`continuity`) | Console | `/context/continuity` | Bound |
| MCP Portal / MCP Pool (`mcp-console`) | Console | `/capabilities/mcp-pool` | Bound. Server instances need migration `042` applied in production |
| Spine Network MCP (`tools`) | Console | `/capabilities/network` | Contract: `network.publications` |
| Governance (`approvals`) | Console | `/govern/*` | Bound |
| Secret Key Console (`secret-keys`) | Console | `/developers/keys` | Bound |
| Functional Blueprint (`blueprint`) | Console | `/platform` (estate pages) | Planning surface, not navigation |
| Administration (`admin`) | Console | `/admin/*` | Bound |
| One Auth (`one-auth`) | Entry | `apps/auth` | Separate application |
| One Access (`one-access`) | Platform | `/account` | Bound |
| One Access Console (`access-console`) | Console | `/control/access` | Bound. Operator only |
| Human Workbench (`human-workbench`) | Workbench | `apps/web` | Separate application |
| Twin Workbench (`role-twin`) | Workbench | `apps/web` Twin | Separate application |

## 3. Configuration Manager views

The restored contract defines Configuration Manager as the policy-driven **route-resolution** plane. It
selects among already-eligible bindings, between One Access and connector binding on one side and Gateway
enforcement on the other. It is the API-led (MuleSoft-style) routing layer: Experience → Process → System,
with the `API_LAYERS` definitions in `packages/design-system/src/foundation/app-logos.ts`.

| Make view | Platform route | Status |
|---|---|---|
| Overview | `/configure` | Bound |
| Route Registry | `/configure/routes` | Bound |
| Data Sources | `/configure/discovery` | Bound |
| Integration Paths | `/configure/mappings` | Bound |
| Capability Routes | `/capabilities` | Contract: `capability-fabric.list` |
| Tool Routes | `/capabilities/mcp-pool` | Bound |
| Model Routes | `/intelligence/routing` | Bound |
| Workflow Routes | `/pipelines/workflows` | Bound |
| Policies | `/configure/policies` | Bound |
| Tenant Overrides | `/configuration` (Workspace Drafts) | Bound |
| Versions | `/configure/versions` | Bound |
| Testing | none | **Gap:** no route-resolution test view |
| Audit | `/govern/audit` | Bound |

## 4. Why a bound page can still render empty

A bound page reads a real Gateway contract. It renders empty when one of these holds:

1. **The production backend is older than the UI.** Production releases have been blocked since
   10 November: GitHub Actions runners do not start, and the Workers Builds publisher is not set up yet.
   Endpoints the `dev` UI calls do not exist in production.
2. **Migrations `042_mcp_server_instances`, `043` and `113` are not applied.** Per-tenant and per-user MCP
   server instances (the MCP registry as a Pool) depend on `042`.
3. **No real connection exists yet.** The Connector Worker has no `COMPOSIO_API_KEY`, and no tenant has
   completed one user-scoped and one organization-scoped connection with provider readback.

Since #822, the catalogs (apps, MCP servers, hosts, capabilities) ship with the release, so those pages
are never empty. Who has connected what remains runtime state, which needs items 1 to 3.

## 5. Memory, triage and promotion: existing backend

| Concern | Existing source |
|---|---|
| Organization memory | `sql-migrations/d1/026_org_memory_current.sql` |
| Personal memory | `sql-migrations/d1/030_personal_memory_current.sql` |
| Agentic (operational) memory | `sql-migrations/d1/032_operational_memory_episodes.sql` |
| Promotion | `services/hermes/src/promotion.ts`; Gateway governance |
| Triage | `services/continuity/src/continuity-assembler.ts`, continuity types |
| Host-chat triage stages (Make) | `DesignSystem/src/lib/agentic-memory.ts` |

The Platform shows memory providers, continuity and knowledge. It has no view of the **triage → promotion
queue** that moves personal and agentic memory into organization memory. That view, and an agent's governed
search over organization memory, form the next memory increment.

## 6. Connectors: what is real

- **Spine connectors.** `packages/connectors` holds 128 registered connectors and 74 implemented provider
  clients that extend `BaseConnector`; Salesforce, for example, uses the REST and SOQL API. Every connector
  supports **organization and user** binding. They split across three planes: `managed` (100),
  `host_managed` (26) and `hubspot_authority` (2).
- **Composio, per user.** 1,482 auth configs are provisioned, and Connect issues a real Composio Connect
  Link. This is live once the Connector Worker holds `COMPOSIO_API_KEY` and is released.
- **AI host.** The host keeps the connection. The MCP registry's `connected_hosts` records it, and Spine
  joins as one MCP server (`/mcp`).
- **Logos** come from public CDNs: Composio's toolkit logo (the toolkit API's `meta.logo`), else Simple
  Icons pinned at 15.22.0, else the app's initial.

The acceptance gate from the ChatGPT review still stands: **one real user-scoped and one real
organization-scoped connection, each completing authorization and provider readback**. Until it passes, no
connector is marked verified.
