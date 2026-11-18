# Combined backend → Platform → Workbench map

**Status:** In progress. Destination, API-group, and service-directory grain is checked against source. Symbol-by-symbol records are not filled.
**Baseline:** `8692d0c67` on `origin/main`, inspected 2026-11-13. Landed on `dev` at `632b50ac6`, which adds one BFF group.
**Baseline:** `8692d0c67` on `origin/main`, inspected 2026-11-13.
**Product:** SpineWorkspace. Parent org: Spine InnovTech. This map does not rename the product, and it does not amend `docs/canonical/00-SPINEWORKSPACE-SPINEINNOVLABS-CANON.md` or `docs/canonical/UI-DOCTRINE.md`.

The Platform inventory and the backend audit are the same system seen at two grains. Canonical authority stays in the shared platform. Services implement that authority. The Human Workbench, Twin, and Platform Console project it. A frontend does not become a second writer.

## The reduction

Checked on this commit:

| Grain | Count | Where it lives |
| --- | ---: | --- |
| Platform navigation destinations | 59 | `apps/platform/lib/navigation-catalog.ts` |
| Platform BFF groups under `app/api/v1` | 27 | `apps/platform/app/api/v1/` |
| Service directories | 44 | `services/` |
| Canonical responsibility domains | 12 | this map |
| Architecture | 1 | Spine-centered platform |

59 destinations and 27 API groups are projections and contracts. They are not 59 or 27 authorities. Package count is larger (60 directories under `packages/`) and is vocabulary, not a second architecture.

On `dev` (`632b50ac6`) the same walk finds 44 service directories and 28 BFF groups. The extra group is `personal-continuity`, a Knowledge and continuity read/write for personal memory. It is not a new domain.

The navigation catalog is 11 groups: ten customer groups plus the operator Control Board. Earlier notes that said "12 areas" were a presentation grouping. The 12 in this document are backend domains, not sidebar groups.

## Three surfaces

| Surface | Job | Source | Must not own |
| --- | --- | --- | --- |
| Human Workbench | Work, views, actions | `apps/web`, projection through `loadProjectionRoute` and `apps/web/components/l1` | Neon or D1 queries, provider tokens, loader queues, Hermes adapters, MCP pool internals |
| Twin | Reason, propose, continue on the same Work | `apps/web/app/workspace/twin/page.tsx` and Platform `/intelligence/twin` | A second business truth |
| Platform Console | Configure, control, observe | `apps/platform` | Business Context authority |

UI doctrine still keeps Twin out of the Human Workbench sidebar. Twin is a contextual surface and a route. It is not a fourth backend.

Human data flow:

```text
Spine → projection service → projection engine → authorized projection → Human Workbench
```

Twin data flow:

```text
same scoped context → Twin → reason → propose → Governance
```

Platform pages are projections of backend authorities. The browser renders the projection. It does not decide policy, execute a provider, or write canonical truth.

Fixed Human Workbench routes that match the doctrine, present in `apps/web/app/workspace/`:

| Doctrine item | Route |
| --- | --- |
| Home | `/workspace/home` |
| My Work | `/workspace/my-work`, `/workspace/work/[...view]` |
| Inbox | `/workspace/inbox` |
| Tasks | `/workspace/tasks` |
| Queue | `/workspace/queue` |
| Approvals | `/workspace/approvals` |
| Notifications | `/workspace/notifications` |
| Recent Work | `/workspace/recent-work` |
| Favorites | `/workspace/favorites` |
| Communications | `/workspace/communications/*` |
| Personal | `/workspace/personal/*` |
| Twin | `/workspace/twin` |

Account detail is `/workspace/accounts/[accountId]`. Domain projections resolve through My Work. They are not extra sidebars.

## Twelve canonical domains

Every current service directory is placed once. Packages sit with the domain they implement. They are not extra owners.

| # | Domain | Owns | Service directories on this commit |
| --- | --- | --- | --- |
| 1 | Identity and tenancy | Identity, tenant, workspace, membership, roles, grants, consent, entitlement | `gateway`, `tenants`, `one-access`, `admin`, `billing` |
| 2 | Connection Fabric | Catalog, connect, authorize, binding, health, sync, discovery, installation, revocation | `connector`, `connector-sync`, `marketplace-installation`, `integration-management-mcp`, `provider-management-mcp` |
| 3 | Ingestion | Receive, acquire, parse, normalize, produce a canonical candidate | `webhook-ingress`, `folder-watcher`, `loader`, `normalizer`, `pipeline`, `schema-ai` |
| 4 | Spine | Entities, relationships, events, lineage, canonical business meaning | `spine` |
| 5 | Knowledge and continuity | Knowledge, memory, evidence, history, handoff, signals, context assembly | `knowledge`, `continuity`, `context`, `context-fetch`, `session-logs`, `signals` |
| 6 | Projection | Role, domain, and context composition; authorized read models | `projection`, `workbench` |
| 7 | Twin and intelligence | Reasoning, proposals, agent cognition, model admission | `intelligence`, `twin-orchestrator`, `iw-agent-runtime`, `twin-local`, `agent-registry`, `huggingface-inference`, `ai-provider-mcp` |
| 8 | Capability Fabric | Capability identity, eligibility, MCP edge, internal MCP registry | `capability`, `mcp-pool`, `mcp-connector` |
| 9 | Governance | Policy, risk, proposal, approval, denial, execution admission | `govern` |
| 10 | Execution | Approved-plan coordination, workflow, scheduled work | `hermes`, `workflow`, `task-management` |
| 11 | Reconciliation | Readback, expected versus actual, outcome class | No `services/reconciliation`. Behavior is split across pipeline reconciliation, Govern receipts, and provider readback |
| 12 | Platform operations | Telemetry, conformance, deployment metadata | `telemetry`, `conformance`, `deployment-mcp` |

`admin` and `billing` are identity and entitlement services. Their Console screens also appear under administration and operations. That is one owner with two projections, not two authorities.

### Names that are not domains

| Name | What the source actually is | Map rule |
| --- | --- | --- |
| `services/core-engine` | A Hono app whose `POST /v1/execute` reports a completed execution from the request itself. It is not Hermes and it does not pass Governance | Do not treat it as an execution authority. A later cleanup assigns it to Execution or removes the completed-status claim. This map does not rename or delete it |
| `services/store` | File and blob ingestion. `services/store/src/SPINE_FABRIC_BOUNDARY.md` already says the `files` table and R2 objects are outside Spine Fabric | Ingestion infrastructure. The bare name `store` stays too broad for architecture talk |
| `packages/kernel` | Package description: a unified connector across MCP, Spine, ADK, orchestrator, discovery, tools, and agents. There is no `services/kernel` | Facade only. Not root authority |
| IQ Hub | No `services/iq-hub`. The name survives in legacy docs and historical worker notes | Not a current deployed domain. Context, knowledge, and intelligence own those jobs |

`services/core-engine` also accepts a call that omits tenant identity and still returns success. That is an authority gap, separate from the naming gap.

## Public MCP is not the pool

Three different things:

| Piece | Role |
| --- | --- |
| `packages/spine-network` (`iw-spine-network`) | Public semantic tool contract. Package text: 29 governed tools, routed through the Gateway, never a direct database |
| `services/mcp-connector` | MCP protocol edge. `tools/list` returns the public bridge tools allowed by the token scope. A dynamic client with `mcp:tools`, `mcp:resources`, and `continuity:read` sees the read tools, not write, think, or approve tools |
| `services/mcp-pool` | Internal registry and federation. Inventory activation does not execute a tool |

Host path: host → Spine Network contract → MCP edge → Gateway → capability and context. Platform shows this at `/capabilities/network`, `/capabilities/mcp-pool`, and `/capabilities/mcp-marketplace`. The marketplace page reads the committed `MCP_SERVERS` registry and says registration does not grant tool access.

## Routing words

These are different selectors. Do not call all of them routing.

| Word | Question it answers |
| --- | --- |
| Capability Fabric | Which capability may satisfy this business intent? |
| Model gateway | Which model is admitted for this cognition? |
| OmniRouter | Which connector or tool provider performs an invocation? |
| ADK / agent runtime | Which agent runtime performs delegated reasoning? |
| Config fabric | Which configuration, policy, and version applies? |

`/intelligence/routing` is the admitted model-route screen. It is not Capability Fabric and it is not OmniRouter.

## Nineteen-step loop

This is the platform loop. Screen names are the current Console or Workbench projections.

| Step | Verb | Domain | Where a person sees it |
| --- | --- | --- | --- |
| 1 | Discover | Connection Fabric | `/integrate`, `/integrate/marketplace`, `/configure/discovery` |
| 2 | Connect | Identity, then Connection Fabric | `/account`, Integration Manager connect |
| 3 | Activate | Connection Fabric | `/integrate/activate` |
| 4 | Ingest | Ingestion | `/pipelines` |
| 5 | Promote | Ingestion → Spine | `/pipelines`, `/context/graph` |
| 6 | Assemble context | Knowledge and continuity | `/context`, `/context/knowledge`, `/context/continuity` |
| 7 | Project | Projection | Human Workbench My Work |
| 8 | Work | Projection | `/workspace/work/[...view]` |
| 9 | Reason | Twin and intelligence | `/workspace/twin`, `/intelligence/twin` |
| 10 | Resolve | Capability Fabric | `/capabilities` |
| 11 | Govern | Governance | `/govern/approvals`, `/govern/policies` |
| 12 | Plan | Governance | Approval plan detail `/govern/approvals/[planId]` |
| 13 | Execute | Execution | `/govern/executions` |
| 14 | Observe | Execution, provider | Execution receipt |
| 15 | Verify | Reconciliation | `/pipelines/reconciliation`, `/control/reconciliation` |
| 16 | Promote outcome | Ingestion → Spine | Pipeline after readback |
| 17 | Invalidate | Projection | No dedicated Console destination |
| 18 | Reproject | Projection | Next Workbench read |
| 19 | Continue | Projection, Twin | Same `work_id` on Human Workbench or Twin |

Steps 17 and 18 have no peer navigation item. They are runtime duties of the projection owner. `work_id`, `tenant_id`, `approval_token`, `manifestDigest`, and `execution_id` stay identifiers. They are not sidebar modules.

Resource authority, still the storage rule from `docs/canonical/RESOURCE_AUTHORITY_MATRIX.md`:

| Resource | Authority |
| --- | --- |
| External CRM, tickets, documents | The external provider |
| Canonical Business Context | Neon `spine.*` |
| Work and active continuity | Neon plus controlled D1 operational state |
| Connection permission | Versioned connection and grant records |
| Plans and decisions | Governed decision ledgers |
| Execution evidence | Audit, receipts, reconciliation |
| Browser display | Authorized projections only |

Section 5 of that matrix is a 2026-10-16 test-fleet snapshot. It is not current production certification. This map does not deploy anything.

## Twenty-seven API groups

Each group is a Platform BFF prefix, not an owner. Nested route files are included in the file count.

| BFF group | Route files | Canonical domain |
| --- | ---: | --- |
| `access-grants` | 1 | Identity and tenancy |
| `activation` | 1 | Connection Fabric |
| `personal-activation` | 1 | Connection Fabric |
| `auth` | 1 | Identity and tenancy |
| `profiles` | 1 | Identity and tenancy |
| `domain-roles` | 1 | Identity and tenancy |
| `connections` | 3 | Connection Fabric |
| `connectors` | 1 | Connection Fabric |
| `integration-manager` | 5 | Connection Fabric |
| `context-graph` | 1 | Knowledge and continuity |
| `continuity-console` | 1 | Knowledge and continuity |
| `personal-continuity` | 1 | Knowledge and continuity. Present on `dev`, absent from the `8692d0c67` count |
| `fabric` | 1 | Platform operations, config fabric |
| `control-registries` | 1 | Platform operations |
| `govern` | 2 | Governance |
| `governance-console` | 1 | Governance |
| `intelligence-console` | 1 | Twin and intelligence |
| `twin` | 4 | Twin and intelligence |
| `workspace-twin` | 1 | Twin and intelligence |
| `mcp-inventory` | 1 | Capability Fabric |
| `pipeline-console` | 1 | Ingestion |
| `control-reconciliation` | 1 | Reconciliation |
| `workspace` | 1 | Projection |
| `board` | 1 | Projection |
| `console` | 1 | Shared evidence reads for several domains |
| `control-console` | 1 | Platform operations |
| `developers` | 1 | Platform operations |
| `keys` | 2 | Identity and tenancy, developer lane |

`console` is the evidence fan-in. On this commit its resource map is:

| Console resource | Gateway path |
| --- | --- |
| `context` | `/api/v1/workspace/discovery` |
| `ecosystem` | `/api/v1/workbench/connected-ecosystem` |
| `mcp-servers` | `/api/v1/integrations/mcp/servers` |
| `workspace-schema` | `/api/v1/onboarding/schema` |
| `route-catalogue` | `/api/v1/platform/endpoints` |
| `knowledge-search` | `/api/v1/knowledge/search` |

## Fifty-nine destinations as projections

Audience comes from `navigation-catalog.ts`. Empty roles means every signed-in profile. Manage means admin, operator, and integrator. Control Board destinations render for a server-resolved platform owner.

The catalog still marks four destinations `contract` (`capability-fabric.list`, `network.publications`, `capability-fabric.assets`, `spine.entities`). Their pages set `binding="bound"` and read a different live resource. The catalog names are not the live path.

| Route | Audience | UI component | BFF read checked here |
| --- | --- | --- | --- |
| `/` | signed-in | `ReadinessClient`, `ContinuityConsole` | continuity console |
| `/account` | signed-in | access data, `AccessGrants` | `/api/v1/access-grants`, Gateway auth and membership |
| `/readiness` | signed-in | `ReadinessClient` | readiness client |
| `/activity` | signed-in | `GovernanceConsolePage` | `/api/v1/governance-console/activity` |
| `/integrate` | signed-in | `IntegrationManager` | `/api/v1/integration-manager/*` |
| `/integrate/marketplace` | signed-in | `IntegrationManager` | same connect surface, marketplace mode |
| `/integrate/hosts` | signed-in | `SourcePanel` | integration source panel |
| `/integrate/activate` | signed-in | `RuntimeActivation`, `PersonalActivation` | `/api/v1/activation/*`, `/api/v1/personal-activation/*` |
| `/configure` | manage | `PlatformEnvironmentPicker` | configuration manager shell |
| `/configuration` | manage | `ConfigurationBoard` | configuration lifecycle board |
| `/configure/discovery` | manage | `DiscoveryFindings` | discovery findings |
| `/configure/schemas` | manage | `SchemasPanel` | `GET /api/v1/console/workspace-schema` |
| `/configure/mappings` | manage | `MappingsPanel` | configure panels |
| `/configure/routes` | manage | `RoutesPanel` | `GET /api/v1/console/route-catalogue` |
| `/configure/policies` | manage | `PoliciesPanel` | compiled policy definitions, separate from Govern |
| `/configure/versions` | manage | versions page | compiled versions |
| `/intelligence/twin` | signed-in | `WorkspaceTwinHome` | `/api/v1/workspace-twin`, `/api/v1/twin` |
| `/intelligence/twin/agents` | admin | `IntelligenceConsole` | `/api/v1/intelligence-console/*` |
| `/intelligence/domains` | signed-in | `DomainRoles` | `/api/v1/domain-roles` |
| `/intelligence/models` | manage | `ContractRoutesTable` | `readPublishedContract` |
| `/intelligence/routing` | manage | `IntelligenceConsole` | model-route policy |
| `/intelligence/playground` | manage | `IntelligenceConsole` | preflight, no model execution claimed by the Nov 11 workflow note |
| `/capabilities` | manage | `CapabilityPanel` | `GET /api/v1/console/ecosystem`. Catalog still says `capability-fabric.list` |
| `/capabilities/mcp-pool` | manage | `McpServersPanel` | `GET /api/v1/console/mcp-servers`, inventory under `/api/v1/mcp-inventory` |
| `/capabilities/mcp-marketplace` | signed-in | page over `MCP_SERVERS` | committed registry, not a live pool |
| `/capabilities/network` | manage | `CapabilityPanel` mode network | same ecosystem read. Catalog still says `network.publications` |
| `/capabilities/assets` | manage | `CapabilityPanel` mode assets | same ecosystem read. Catalog still says `capability-fabric.assets` |
| `/context` | signed-in | `ContextPanel` | `GET /api/v1/console/context`. Catalog still says `spine.entities` |
| `/context/knowledge` | signed-in | `KnowledgePanel` | `GET /api/v1/console/knowledge-search` |
| `/context/memory-providers` | manage | `IntelligenceConsole` | intelligence memory policy |
| `/context/continuity` | signed-in | `ContinuityConsole` | `/api/v1/continuity-console` |
| `/context/graph` | signed-in | `EntityGraph` | `/api/v1/context-graph` |
| `/pipelines` | manage | `PipelineConsole` | `/api/v1/pipeline-console` |
| `/pipelines/runs` | manage | `PipelineConsole` | `/api/v1/pipeline-console/runs/:id` |
| `/pipelines/workflows` | manage | `PipelineConsole` | `PUT /api/v1/pipeline-console/workflow` |
| `/pipelines/reconciliation` | manage | `ContinuityConsole` | continuity read, not a reconciliation service |
| `/govern/approvals` | admin | approvals page | `/api/v1/govern/approvals` |
| `/govern/policies` | admin | `GovernanceConsolePage` | `/api/v1/governance-console/policies` |
| `/govern/executions` | admin | `GovernanceConsolePage` | `/api/v1/governance-console/executions` |
| `/govern/audit` | admin | `GovernanceConsolePage` | `/api/v1/governance-console/audit` |
| `/govern/traces` | admin | `GovernanceConsolePage` | `/api/v1/governance-console/traces` |
| `/govern/observability` | admin | `GovernanceConsolePage` | bounded workflow counts, not fleet health |
| `/developers` | signed-in | `RoutesPanel` | route catalogue |
| `/developers/keys` | admin, integrator | `ApiKeysPanel` | `/api/v1/keys`. Owner is `services/tenants` `api-keys.ts`. Source is present. Production publication is not established by this map |
| `/developers/playground` | admin | `DeveloperConsole` | `/api/v1/developers/*` |
| `/developers/webhooks` | admin | `DeveloperConsole` | `/api/v1/developers/*` |
| `/developers/logs` | admin | `DeveloperConsole` | `/api/v1/developers/*` |
| `/developers/usage` | admin | `DeveloperConsole` | Console check usage, not billing |
| `/admin/organizations` | admin | access workspaces | tenancy reads |
| `/admin/members` | admin | access members | tenancy reads |
| `/admin/security` | admin | federation read | tenancy reads |
| `/admin/billing` | admin | entitlements | Gateway billing entitlements |
| `/control/fleet` | platform owner | fleet page | operator fleet view |
| `/control/tenants` | platform owner | `ControlConsole` | `/api/v1/control-console/tenants` |
| `/control/releases` | platform owner | `ControlConsole` | `/api/v1/control-console/releases`. Review only. No publish action |
| `/control/registries` | platform owner | `RegistryConsole` | `/api/v1/control-registries` |
| `/control/incidents` | platform owner | `ControlConsole` | `/api/v1/control-console/incidents` |
| `/control/reconciliation` | platform owner | `OperatorReconciliationConsole` | `/api/v1/control-reconciliation` |
| `/control/access` | platform owner | `ControlConsole` | `/api/v1/control-console/access` |

Governance console views are the `view` argument on `GovernanceConsolePage`. The BFF is `GET /api/v1/governance-console/${view}`.

### Routes that are not part of the 59

`apps/platform` has 131 `page.tsx` files. 59 are the catalog. 28 others redirect into the catalog or the Workbench URL. 44 remain outside the count.

Those 44 are not silent omissions:

- Detail routes of a destination: `/govern/approvals/[planId]`, `/configuration/versions/[id]`, `/integrate/connections/[id]`.
- Setup guide: `/onboarding`, which links into Integration Manager, configuration, and activation. It is not a second provisioning authority.
- Legacy keys page: `/platform/api-keys`, same keys panel as `/developers/keys`.
- Config fabric pages under `/platform/configuration-fabric/*`.
- Estate planning pages under `/estate/*`, excluded from the Nov 11 census of the 59.
- Older `BoardSurfaceView` pages such as `/audit`, `/billing`, `/knowledge`, `/memory`, `/hosts`, `/connections`. They are alternate renders, not extra domains.

## Package vocabulary

Packages implement a domain. They do not add a domain.

| Kind | Examples |
| --- | --- |
| Contracts | `contracts`, `types`, `projection-contracts`, `context-contracts`, connector contracts |
| Domain | `capability`, `spine-schema`, `spine-entities`, `workbenches`, `spine-network` |
| Runtime | `adk`, `orchestrator`, `model-gateway`, `omni-router`, `loader`, `normalizer` |
| Adapter | host and provider adapters, handoff adapters |
| Client | `sdk`, gateway client |
| Frontend | `design-system`, `one-access-ui` |

## Verbs

One component owns each verb. A second authoritative writer is duplication.

| Verb | Owner |
| --- | --- |
| Authenticate | One Access (`services/one-access`, `apps/auth`) |
| Isolate | Tenancy |
| Authorize the actor | Grants and roles |
| Bind a provider | Connection Fabric |
| Discover | Connection Fabric |
| Receive a webhook | `webhook-ingress` |
| Acquire | Loader |
| Normalize | Normalizer |
| Promote | Pipeline |
| Own truth | Spine |
| Organize evidence | Knowledge |
| Retain permitted continuity | Memory and continuity |
| Surface change | Signals |
| Assemble relevance | Context |
| Compose a view | Projection |
| Render work | Human Workbench |
| Reason | Twin |
| Resolve a capability | Capability Fabric |
| Select a model | Model gateway |
| Select a tool provider | OmniRouter |
| Run an agent | ADK / `iw-agent-runtime` |
| Authorize a consequence | Governance |
| Freeze an action | Execution plan |
| Coordinate execution | Hermes |
| Invoke | Adapter |
| Perform the external effect | Provider |
| Verify | Reconciliation duties, currently without one service |
| Publish a durable change | Pipeline outbox |
| Invalidate and recompose | Projection |
| Observe runtime | Telemetry |
| Prove accountability | Audit |
| Enforce architecture shape | Conformance |

Product language is One Access. `services/one-access` is the implementation directory.

## Consolidation target

This is a reading order for the existing 59. It is not a navigation change, and this commit does not move routes.

```text
Home
Access            organizations, workspaces, members, roles, grants
Integrations      marketplace, connections, hosts, discovery, activation
Configuration     effective config, schemas, mappings, routes, policies, versions
Spine             entities, relationships, context, knowledge, memory, signals, continuity
Intelligence      models, agents, Twin, model routing
Capabilities      registry, MCP pool, Spine Network, skills, tools
Governance        policies, proposals, approvals
Execution         plans, Hermes, runs, reconciliation, evidence
Pipelines
Developers
Operations        health, traces, audit, releases, incidents, conformance
```

Signals do not have their own destination in the 59. They belong to Spine and to Domain Intelligence, and they render inside Human Workbench projections.

## Traceability record

Fill one record per implemented object. This file fills the shape and one example. It does not fill every symbol.

```yaml
repository: SpineInnovTech/spineworkspace-live
commit_sha: 8692d0c67
backend:
  path: services/govern
  symbol: approval queue
  object_type: workflow
  canonical_domain: Governance
  owner: services/govern
  authority: true
contract:
  api_route: /api/v1/govern/approvals
  method: GET
  request: authenticated Console session and board scope
  response: plans awaiting approval in the current workspace
data:
  source_of_truth: governed decision ledger
  read_write: read on this route; decide is a separate POST
security:
  identity: One Access session
  role: admin on the catalog destination
consumer:
  app: apps/platform
  surface_class: Platform Console
  route: /govern/approvals
  component: apps/platform/app/(shell)/govern/approvals/page.tsx
  headless_consumer: Gateway govern API, Spine Network prepare and approve tools when the token scope allows them
runtime:
  state: local owner evidence from 2026-11-10 and 2026-11-11
  readback: required before reconciliation
proof:
  deployed: false
  environment: source on origin/main
gap:
  status: In progress
  priority: symbol-level fill for the other 58 destinations and for write paths
  remediation: extend this schema per symbol; do not infer production acceptance from a rendered panel
```

## What remains unproven

- No symbol-level record beyond the approval example.
- No production deploy, migration, or live provider execution in this pass.
- Reconciliation still has no single service owner.
- Four catalog bindings disagree with the pages that read them.
- `services/core-engine` still answers a task as completed without Governance or Hermes.
- Invalidate and reproject have no Console destination.
- Nov 11 browser census showed all 59 pages rendering. Several showed unavailable evidence on the census transport. Rendering is not workflow acceptance.
