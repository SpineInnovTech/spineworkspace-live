# apps/platform route inventory (2026-12-02)

Produced by a DeepSeek V4.1 Flash subagent from the source on `main` at `5a457962` and reviewed for the Pure Platform plan.

> **Correction:** this inventory classes `/login` as auth-onboarding to move into `apps/web`. It stays in
> `apps/platform`: the Console has its own sign-in (ADR-2026-11-20-01 decision 1, which still stands).

# apps/platform route inventory (read-only)

Repository: `/home/user/spineworkspace-live`, branch `claude/pure-platform`.
Scope: every `page.tsx` under `apps/platform/app` (117 files; route groups removed from URLs).
Method: read each page, then the component/server module it renders to determine whether the
runtime reads the Gateway/platform API, a local fixture, or nothing. No repository file was edited;
git state was not changed.

Notes that apply to the whole table:

- The `(shell)` layout (`app/(shell)/layout.tsx`) resolves `getViewer()` and renders `SignInGate`
  when absent. So "shell session" means the page itself does no check, but the route still requires
  a verified session through the layout.
- "gateway" means a server function fetches the Gateway/platform API, or a client panel calls
  `/api/v1/*` (board, console evidence, developers, governance, continuity, graph, etc.).
- "static" means data is compiled/bundled at build time (catalog JSON, fabric artifact, screen
  registry, navigation list), not a live read. "fixture" means sample/mock-validated data.
- `/` (root) is included even though its file is `app/(shell)/page.tsx`.

## 1. Route table

| route | title | renders | auth | class | sidebar or target | notes |
| --- | --- | --- | --- | --- | --- | --- |
| `/` | Platform Home (greeting) | gateway | shell session | console | Overview | `ConsoleHome` → `PlatformHomeScreen`, Board overview + approval queue |
| `/account` | Personal One Access | gateway | `getViewer` | auth-onboarding | One Auth (apps/web) | identity, memberships, host consent; personal, not console admin |
| `/activation` | — | redirect → `/integrate/activate` | shell session | duplicate | `/integrate/activate` | alias |
| `/activity` | Activity | gateway | `getViewer` + non-guest | console | Activity & Readiness | governance console `activity` view |
| `/adaptation` | Adaptation | gateway | shell session | console | Continuity & Checkpoints | legacy Board surface; overlaps `/memory` |
| `/admin` | Administration | static | `getAdministrationViewer` (admin) | console | Organization & Workspaces | index of admin destinations |
| `/admin/access` | — | redirect → `/account` | shell session | duplicate | `/account` | alias |
| `/admin/billing` | Billing & Entitlements | gateway | `getAdministrationViewer` (admin) | console | Billing & Metering | effective plan/limits/usage |
| `/admin/capabilities` | — | redirect → `/capabilities` | shell session | duplicate | `/capabilities` | alias |
| `/admin/members` | Members & Roles | gateway | `getAdministrationViewer` (admin) | console | Members & One Access | member directory |
| `/admin/organizations` | Organizations | gateway | `getAdministrationViewer` (admin) | console | Organization & Workspaces | tenant + workspace directory |
| `/admin/security` | Security | gateway | `getAdministrationViewer` (admin) | console | One Auth & Security | SSO/federation settings |
| `/approvals` | — | redirect → `/govern/approvals` | shell session | duplicate | `/govern/approvals` | alias |
| `/audit` | Audit | gateway | shell session | duplicate | `/govern/audit` | legacy Board surface for the same audit record |
| `/automations` | Automations | gateway | shell session | console | Pipelines & Event Backbone | Board surface "automations" |
| `/billing` | Billing | gateway | shell session | duplicate | `/admin/billing` | legacy Board surface; `/admin/billing` is the live read |
| `/capabilities` | Capability Manager | gateway + static catalog | `getViewer` | console | Capability Fabric & MCP Pool | activated routes + capability catalog |
| `/capabilities/assets` | Asset inventory | gateway | `getViewer` | console | Plugins, Skills & Accelerators | provider assets, not a plugin/skill catalog |
| `/capabilities/mcp-marketplace` | MCP Marketplace | static | shell session | console | MCP Marketplace | compiled MCP registry |
| `/capabilities/mcp-pool` | MCP servers | gateway | `getViewer` | console | Capability Fabric & MCP Pool | tenant MCP registry |
| `/capabilities/network` | Capability network | gateway | `getViewer` | console | Capability Fabric & MCP Pool | activated execution routes |
| `/communications` | — | redirect → `NEXT_PUBLIC_WORKBENCH_URL` or `/` | shell session | human-workbench | apps/web Workbench | retired console route |
| `/configuration` | Workspace Drafts | gateway | `getViewer` | console | Configuration Manager | versioned workspace documents via Board |
| `/configuration/versions/[id]` | Configuration version | gateway | `getViewer` | console | Configuration Manager | version detail/validate/activate via Board |
| `/configure` | Configuration Manager | static | `getViewer` | console | Configuration Manager | links + local deployment bindings snapshot |
| `/configure/discovery` | Discovery | gateway | `getViewer` | console | Configuration Manager | Gateway discovery projection |
| `/configure/mappings` | Mappings | static | `getViewer` | console | Integration Routes & Mapping | local provider classification catalogue |
| `/configure/policies` | Policy definitions | static | `getViewer` | console | Configuration Manager | compiled policy definitions from local fabric artifact |
| `/configure/routes` | Routes | gateway | `getViewer` | console | Integration Routes & Mapping | Gateway route catalogue |
| `/configure/schemas` | Schemas | gateway + static | `getViewer` | console | Configuration Manager | workspace schema read + canonical catalogue |
| `/configure/versions` | Compiled configuration versions | static | `getViewer` + `canReadConsoleData` | console | Configuration Manager | bundled fabric artifact, not live readback |
| `/connections` | — | redirect → `/integrate?view=connections` | shell session | duplicate | `/integrate` | alias |
| `/connections/[id]` | — | redirect → `/integrate/connections/:id` | shell session | duplicate | `/integrate/connections/[id]` | alias |
| `/connectors` | — | redirect → `/integrate` | shell session | duplicate | `/integrate` | alias |
| `/context` | Spine Fabric | gateway | `getViewer` | console | Book of Records & Spine Fabric | context coverage/freshness |
| `/context/continuity` | Memory & Continuity | gateway | `getViewer` | console | Continuity & Checkpoints | continuity console |
| `/context/graph` | Entity Graph | gateway | `getViewer` | console | Book of Records & Spine Fabric | canonical entities/relationships |
| `/context/knowledge` | Knowledge | gateway | `getViewer` | console | Memory & Knowledge | knowledge search |
| `/context/mappings` | — | redirect → `/configure/mappings` | shell session | duplicate | `/configure/mappings` | alias |
| `/context/memory-providers` | Memory Providers | gateway | `getViewer` | console | Memory Planes & Triage | memory provider configuration (no triage screen) |
| `/context/quality` | Context quality | gateway | `getViewer` | duplicate | `/context` | renders the same `ContextPanel` as `/context` |
| `/context/sources` | — | redirect → `/context` | shell session | duplicate | `/context` | alias |
| `/customer-success` | Customer Success | static | `getViewer` | domain | Account Success domain | navigation cards + launcher only |
| `/customer-success/accounts` | Account Success | fixture | `getViewer` | domain | Account Success domain | `listMockAccounts()` fixtures |
| `/customer-success/accounts/[accountId]` | Account Success · <name> | fixture | `getViewer` | domain | Account Success domain | `getMockAccount()`; 404 on unknown |
| `/customer-success/health` | Health Scores & Adoption | fixture | shell session | domain | Account Success domain | hard-coded mock rows |
| `/customer-success/renewals` | Renewals & Expansion | fixture | shell session | domain | Account Success domain | hard-coded mock rows |
| `/customer-success/tam` | Technical Account Management | fixture | `getViewer` | domain | Account Success domain | TAM fixture workbench |
| `/developer` | Developer | gateway | shell session | duplicate | `/developers` | legacy Board surface; `/developers` is richer |
| `/developers` | API Reference | gateway | `getViewer` (+ guest block) | console | API Playground | published route catalogue; no "API Reference" label |
| `/developers/keys` | API Keys | gateway | shell session | console | API Keys & Service Principals | key issuance/revocation |
| `/developers/logs` | Request Logs | gateway | `getViewer` + admin | console | Request Logs & Usage | non-admin sees an admin-required banner |
| `/developers/playground` | Playground | gateway | `getViewer` + admin | console | API Playground | non-admin sees an admin-required banner |
| `/developers/usage` | Usage | gateway | `getViewer` + admin | console | Request Logs & Usage | API usage |
| `/developers/webhooks` | Webhooks | gateway | `getViewer` + admin | console | Webhooks & Deliveries | event receivers |
| `/environment` | — | redirect → `/configure` | shell session | duplicate | `/configure` | alias |
| `/extensions` | — | redirect → `/integrate/marketplace` | shell session | duplicate | `/integrate/marketplace` | alias |
| `/govern` | — | redirect → `/govern/approvals` | shell session | duplicate | `/govern/approvals` | alias |
| `/govern/approvals` | Approvals | gateway | `getViewer` + admin | console | Approvals & Execution | workspace approval queue |
| `/govern/approvals/[planId]` | Review and decide / capability id | gateway | `getViewer` + admin | console | Approvals & Execution | exact plan, effects, decision |
| `/govern/audit` | Audit | gateway | `getViewer` + admin | console | Fortress Audit & Traces | governance audit view |
| `/govern/executions` | Hermes Execution | gateway | `getViewer` + admin | console | Hermes Executions & Readback | execution outcomes |
| `/govern/observability` | Observability | gateway | `getViewer` + admin | console | Observability & Health | governance observability |
| `/govern/policies` | Policies | gateway | `getViewer` + admin | console | Governance Policies | policy view + edit |
| `/govern/traces` | Traces | gateway | `getViewer` + admin | console | Fortress Audit & Traces | trace view |
| `/governance` | — | redirect → `/govern/approvals` | shell session | duplicate | `/govern/approvals` | alias |
| `/health` | Health | gateway | shell session | console | Observability & Health | legacy Board surface |
| `/hosts` | — | redirect → `/integrate/hosts` | shell session | duplicate | `/integrate/hosts` | alias |
| `/integrate` | Integrations | gateway | `getViewer` | console | Integration Manager | connections + org installations |
| `/integrate/activate` | Activation Hub | gateway | `getViewer` | console | Activation Manager | runtime + personal activation |
| `/integrate/connections/[id]` | Connection | gateway | `getViewer` | console | Integration Manager | connection detail |
| `/integrate/hosts` | Connected Hosts | gateway + static | `getViewer` | console | Connected AI Hosts | host inventory read + static host registry |
| `/integrate/marketplace` | Connector Marketplace | static | `getViewer` | console | Connector Marketplace | compiled connector/MCP/host catalogs |
| `/intelligence` | — | redirect → `/intelligence/domains` | shell session | duplicate | `/intelligence/domains` | alias |
| `/intelligence/domains` | Domain Intelligence | gateway | shell session | console | Members & One Access | domain access roles (`/api/v1/domain-roles`) |
| `/intelligence/models` | Models & Providers | gateway | shell session | console | Settings | intelligence `/v1/contract` model routes; no dedicated label |
| `/intelligence/routing` | Model Router | gateway | `getViewer` | console | Settings | workspace model routing |
| `/knowledge` | Knowledge | gateway | shell session | duplicate | `/context/knowledge` | legacy Board surface for the same knowledge record |
| `/marketplace` | — | redirect → `/integrate/marketplace` | shell session | duplicate | `/integrate/marketplace` | alias |
| `/members` | — | redirect → `/admin/members` | shell session | duplicate | `/admin/members` | alias |
| `/memory` | Memory | gateway | shell session | console | Memory & Knowledge | legacy Board surface for memory promotions |
| `/my-work` | — | redirect → `NEXT_PUBLIC_WORKBENCH_URL` or `/` | shell session | human-workbench | apps/web Workbench | retired console route |
| `/network` | — | redirect → `/capabilities/network` | shell session | duplicate | `/capabilities/network` | alias |
| `/network/mcp` | — | redirect → `/capabilities/mcp-pool` | shell session | duplicate | `/capabilities/mcp-pool` | alias |
| `/onboarding` | — | redirect → `/` | shell session | auth-onboarding | apps/web onboarding | retired; console opens for owner/admin |
| `/organization` | Organization | gateway | shell session | duplicate | `/admin/organizations` | legacy Board surface; admin page is the live read |
| `/overview` | Platform Home | gateway | shell session | duplicate | `/` | same `ConsoleHome` as `/` |
| `/pipelines` | Pipelines | gateway | `getViewer` | console | Pipelines & Event Backbone | pipeline overview |
| `/pipelines/reconciliation` | Reconciliation | gateway | `getViewer` | console | Continuity & Checkpoints | continuity reconciliation |
| `/pipelines/runs` | Runs | gateway | `getViewer` | console | Pipelines & Event Backbone | run list/checkpoints |
| `/pipelines/workflows` | Workflows | gateway | `getViewer` | console | Pipelines & Event Backbone | normalization workflow |
| `/platform` | Platform Home | gateway | shell session | duplicate | `/` | re-exports `../page` |
| `/platform/[section]` | — | redirect → per `legacy-platform-redirects.json` | shell session | duplicate | varies | legacy platform aliases; 404 if unknown |
| `/platform/api-keys` | — | redirect → `/developers/keys` | shell session | duplicate | `/developers/keys` | alias |
| `/platform/configuration-fabric` | Configuration Fabric | static | shell session | console | Configuration Manager | bundled compiled artifact |
| `/platform/configuration-fabric/checks` | Fabric checks | static | shell session | console | Configuration Manager | bundled artifact |
| `/platform/configuration-fabric/layers` | Fabric layers | static | shell session | console | Configuration Manager | bundled artifact |
| `/platform/configuration-fabric/lenses` | Fabric lenses | static | shell session | console | Configuration Manager | bundled artifact |
| `/platform/configuration-fabric/manifests` | Fabric definitions | static | shell session | console | Configuration Manager | bundled artifact |
| `/platform/configuration-fabric/provenance` | Fabric provenance | static | shell session | console | Configuration Manager | exposes code SHA/hashes to any session — arguably operator-only |
| `/platform/configuration-fabric/variables` | Fabric variables | static | shell session | console | Configuration Manager | bundled artifact |
| `/platform/integration-manager` | — | redirect → `/integrate` | shell session | duplicate | `/integrate` | legacy deep link |
| `/readiness` | Readiness | gateway | `getViewer` | console | Activity & Readiness | Gateway discovery checklist |
| `/roles` | Roles & Permissions | gateway | shell session | console | Members & One Access | role-to-permission policy |
| `/runs` | — | redirect → `/pipelines/runs` | shell session | duplicate | `/pipelines/runs` | alias |
| `/screens` | Screen catalog | static | shell session | operator | apps/admin | internal S001–S400 design registry |
| `/security` | Security | gateway | shell session | console | One Auth & Security | session provenance/policy, not SSO config |
| `/settings` | — | redirect → `/developers/keys` | shell session | duplicate | `/developers/keys` | no real Settings page exists |
| `/technical-operations` | Technical Operations | fixture | shell session | domain | Technical Operations domain | static navigation cards |
| `/technical-operations/escalations` | TAM Escalations | fixture | shell session | domain | Technical Operations domain | hard-coded mock table |
| `/technical-operations/implementation` | Implementation Tracking | fixture | shell session | domain | Technical Operations domain | hard-coded mock table |
| `/technical-operations/onboarding` | TAM Onboarding | fixture | shell session | domain | Technical Operations domain | static/mock pipeline |
| `/usage` | Usage | gateway | shell session | console | Billing & Metering | legacy Board surface for metered usage |
| `/workbench` | — | redirect → `NEXT_PUBLIC_WORKBENCH_URL` or `/` | shell session | human-workbench | apps/web Workbench | retired console route |
| `/workspace` | — | redirect → `NEXT_PUBLIC_WORKBENCH_URL` or `/` | shell session | human-workbench | apps/web Workbench | retired console route |
| `/workspaces` | Workspaces | gateway | shell session | duplicate | `/admin/organizations` | workspace directory duplicated by admin page |
| `/login` | Administrator sign-in | static | `getViewer` (redirect if signed in) | auth-onboarding | One Auth (apps/web) | sign-in belongs to the identity authority |

## 2. Sidebar coverage

All 33 target labels, mapped to the canonical route(s) that would serve them. Canonical means the
non-duplicate route.

| sidebar label | serving route(s) | note |
| --- | --- | --- |
| Overview | `/` | `/overview` and `/platform` duplicate it |
| Activity & Readiness | `/activity`, `/readiness` | |
| Connector Marketplace | `/integrate/marketplace` | static compiled catalog |
| MCP Marketplace | `/capabilities/mcp-marketplace` | static compiled registry |
| Plugins, Skills & Accelerators | `/capabilities/assets` | **partial** — shows provider asset inventory, not a plugins/skills catalog |
| Connected AI Hosts | `/integrate/hosts` | |
| Integration Manager | `/integrate`, `/integrate/connections/[id]` | |
| Activation Manager | `/integrate/activate` | |
| Configuration Manager | `/configure`, `/configuration`, `/configuration/versions/[id]`, `/configure/discovery`, `/configure/schemas`, `/configure/policies`, `/configure/versions`, `/platform/configuration-fabric*` | fabric screens expose compiled config to any session |
| Integration Routes & Mapping | `/configure/routes`, `/configure/mappings` | |
| Capability Fabric & MCP Pool | `/capabilities`, `/capabilities/network`, `/capabilities/mcp-pool` | |
| Memory & Knowledge | `/memory`, `/context/knowledge` | |
| Memory Planes & Triage | `/context/memory-providers` | **partial** — memory providers only; no triage screen |
| Book of Records & Spine Fabric | `/context`, `/context/graph` | |
| Context Bundles & Projections | **MISSING** | no page |
| Files & Media | **MISSING** | no page |
| Continuity & Checkpoints | `/context/continuity`, `/pipelines/reconciliation`, `/adaptation` | |
| Pipelines & Event Backbone | `/pipelines`, `/pipelines/runs`, `/pipelines/workflows`, `/automations` | |
| Approvals & Execution | `/govern/approvals`, `/govern/approvals/[planId]` | |
| Governance Policies | `/govern/policies` | `/configure/policies` is compiled config policy, not governance |
| Hermes Executions & Readback | `/govern/executions` | |
| Fortress Audit & Traces | `/govern/audit`, `/govern/traces` | `/audit` duplicates `/govern/audit` |
| Observability & Health | `/govern/observability`, `/health` | |
| API Playground | `/developers/playground`, `/developers` | `/developers` is API reference; no separate label |
| API Keys & Service Principals | `/developers/keys` | `/platform/api-keys` and `/settings` redirect here |
| Webhooks & Deliveries | `/developers/webhooks` | |
| Request Logs & Usage | `/developers/logs`, `/developers/usage` | |
| Organization & Workspaces | `/admin`, `/admin/organizations` | |
| Members & One Access | `/admin/members`, `/roles`, `/intelligence/domains` | personal `/account` is auth-onboarding, belongs in apps/web |
| One Auth & Security | `/admin/security`, `/security` | `/login` is auth-onboarding |
| Billing & Metering | `/admin/billing`, `/usage` | `/billing` duplicates `/admin/billing` |
| Settings | `/intelligence/models`, `/intelligence/routing` | **partial** — only model settings; general Settings page absent (`/settings` redirects) |
| Help Center | **MISSING** | no page |

Strictly MISSING: **Help Center**, **Context Bundles & Projections**, **Files & Media** = 3.
Partial: **Plugins, Skills & Accelerators**, **Memory Planes & Triage**, **Settings** = 3.

## 3. Move out

### domain (10)

- `/customer-success` — Customer Success landing
- `/customer-success/accounts`
- `/customer-success/accounts/[accountId]`
- `/customer-success/health`
- `/customer-success/renewals`
- `/customer-success/tam`
- `/technical-operations`
- `/technical-operations/onboarding`
- `/technical-operations/escalations`
- `/technical-operations/implementation`

All are customer-success/technical-operations domain workbench surfaces (mostly mock-validated
fixtures) and belong in the Workbench/domain app, not the Platform Console.

### human-workbench (4)

- `/my-work`
- `/workbench`
- `/workspace`
- `/communications`

All four are retired console routes that redirect to `NEXT_PUBLIC_WORKBENCH_URL` (or `/`).

### auth-onboarding (3)

- `/login` — Administrator sign-in (should be One Auth in apps/web)
- `/onboarding` — redirects to `/`; onboarding lives in apps/web
- `/account` — personal identity, memberships, host consent (One Access, apps/web)

Also `/admin/access` is a redirect to `/account` (classed duplicate).

### operator (1)

- `/screens` — internal S001–S400 screen/design registry; no customer console purpose, belongs in
  apps/admin. Unsure whether it is intended as operator tooling or a docs artifact.

## 4. Duplicates

Redirect aliases (one line each):

- `/activation` → `/integrate/activate`
- `/admin/access` → `/account`
- `/admin/capabilities` → `/capabilities`
- `/approvals`, `/govern`, `/governance` → `/govern/approvals`
- `/connections` → `/integrate?view=connections`
- `/connections/[id]` → `/integrate/connections/[id]`
- `/connectors` → `/integrate`
- `/context/mappings` → `/configure/mappings`
- `/context/sources` → `/context`
- `/environment` → `/configure`
- `/extensions`, `/marketplace` → `/integrate/marketplace`
- `/hosts` → `/integrate/hosts`
- `/intelligence` → `/intelligence/domains`
- `/members` → `/admin/members`
- `/network` → `/capabilities/network`
- `/network/mcp` → `/capabilities/mcp-pool`
- `/platform/api-keys`, `/settings` → `/developers/keys`
- `/platform/integration-manager` → `/integrate`
- `/runs` → `/pipelines/runs`
- `/platform/[section]` → per `legacy-platform-redirects.json` (many targets)

Legacy Board surfaces superseded by a dedicated page:

- `/overview` ↔ `/` (identical `ConsoleHome`)
- `/platform` ↔ `/` (re-export)
- `/audit` ↔ `/govern/audit`
- `/billing` ↔ `/admin/billing`
- `/organization` ↔ `/admin/organizations`
- `/workspaces` ↔ `/admin/organizations` (workspace directory)
- `/knowledge` ↔ `/context/knowledge`
- `/developer` ↔ `/developers`
- `/context/quality` ↔ `/context` (identical `ContextPanel`)

Overlapping (not exact duplicates; decide product intent): `/memory` vs `/context/continuity`;
`/security` vs `/admin/security`; `/usage` vs `/developers/usage`; `/health` vs
`/govern/observability`; `/automations` vs `/pipelines/workflows`; `/adaptation` vs `/memory`;
`/roles` vs `/admin/members`.

## 5. Surprising / risky findings

- The customer-success and technical-operations "domain" routes are fixtures, not Gateway reads, yet
  they render inside the Platform Console with production-looking shells.
- Many retired routes are still live, either as redirects or as legacy Board surfaces that duplicate
  a newer page. The Board client pages (`/audit`, `/billing`, `/health`, `/memory`, `/knowledge`,
  `/organization`, `/workspaces`, `/security`, `/usage`) will confuse a completion audit
  because their titles are real but their content overlaps newer screens.
- `/platform/configuration-fabric/*` exposes compiled provenance (code SHA, config hashes) to any
  signed-in session; there is no `requirePlatformOwner()` guard on any page (the helper exists only
  in tests).
- `/screens` (the 400-screen registry) is customer-session reachable and is neither console nor
  domain; it is the only clear `operator` route in this app.
