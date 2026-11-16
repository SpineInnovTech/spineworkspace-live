# SpineWorkspace-Live Component Inventory and Wiring Matrix

## Audit authority

- Source repository: `SpineInnovTech/spineworkspace-live`
- Branch: `dev`
- Audited commit: `ce1e95553a7cb87ddec971c5a71a0a00850fcf71`
- Audit scope: `apps/`, `packages/`, and `services/`
- This document is a source audit, not proof of a deployed or production-verified integration.

The machine-readable inventory is split into:

- [`inventory/spineworkspace-live-source-files.csv`](inventory/spineworkspace-live-source-files.csv) — 5,389 TypeScript and React source files.
- [`inventory/spineworkspace-live-routes.csv`](inventory/spineworkspace-live-routes.csv) — 503 page, layout, and route-handler files.
- [`inventory/spineworkspace-live-api-references.csv`](inventory/spineworkspace-live-api-references.csv) — 1,341 source-level API references.

Path-based classifications in the CSV files are preliminary. A row marked `SOURCE_REFERENCE_ONLY`,
`PRELIMINARY_PATH_CLASSIFICATION`, or `REVIEW_REQUIRED` must not be treated as a verified runtime
contract.

## Architectural conclusion

The repository already contains the beginnings of the required ownership model:

1. `apps/platform` is the broad customer Platform implementation, but currently mixes user,
   tenant-admin, developer, and operator surfaces.
2. `apps/platform-console` is an operator-oriented administration application and must not be
   conflated with the ordinary customer Platform Console.
3. `apps/web` contains the Human Workbench runtime plus many embedded domain donor components.
4. `packages/workbench-config` defines domain, role, navigation, access, route, projection, and
   work-package manifests.
5. `packages/workbenches` defines domain manifests for Account Success, Technical Account Success,
   Operations, Finance, Sales, Support, and other domains.
6. `packages/projection-contracts` and `packages/projection-engine` implement shared projection
   concepts needed for policy-filtered user, administrator, and workbench views.
7. Retained backend ownership is distributed across `services/`; it is not owned by the frontend.

Business Operations and Account Success are therefore donor compositions and manifests for the
Human Workbench. They are not separate platform foundations.

## Product and projection boundaries

| Projection                | Canonical responsibility                                                   | Source candidates                                                              | Required restriction                                                 |
| ------------------------- | -------------------------------------------------------------------------- | ------------------------------------------------------------------------------ | -------------------------------------------------------------------- |
| Shared Platform Core      | Identity, access, integration, MCP, AI runtime, memory, Fabric, governance | `packages/*`, `services/*`, Gateway contracts                                  | No organization-specific fork or workbench-owned database            |
| Platform                  | Simplified user projection                                                 | `apps/platform`, selected `apps/web` personal/workspace components             | No raw diagnostics, secrets, infrastructure, or tenant-wide payloads |
| Platform Console          | Tenant-admin configuration and evidence                                    | Admin portions of `apps/platform`, selected reusable Console panels            | Explicit One Access capability and tenant scope                      |
| Internal operator control | Fleet, cross-tenant incidents, releases, reconciliation                    | `apps/platform/app/(control)`, `apps/platform-console`                         | Separate operator context; never customer navigation                 |
| Human Workbench           | Application Mode, Canvas Mode, shared Work                                 | `apps/web/components/workbench`, `packages/workbenches`                        | Domain manifest and role-filtered projection                         |
| Twin Workbench            | Single role-aware Twin, proposals, execution, continuity                   | `apps/web/components/workbench/twin`, selected `apps/platform/components/twin` | Separate first-class product; not a sidebar agent                    |
| Domain composition        | Role/domain navigation, entities, KPIs, signals, views                     | `packages/workbenches`, `packages/workbench-config`, donor views in `apps/web` | Configuration only; no independent backend                           |

## Application estate

| Application                                     |        Routes | Preliminary role                                      | Disposition                                                                  |
| ----------------------------------------------- | ------------: | ----------------------------------------------------- | ---------------------------------------------------------------------------- |
| `apps/platform`                                 |           176 | Customer Platform plus mixed admin/operator surfaces  | Split by projection policy; retain as primary Platform authority             |
| `apps/web`                                      |           187 | Human Workbench, Twin Workbench, domains, legacy APIs | Extract shared Workbench runtime; harvest domain donors                      |
| `apps/platform-console`                         |            32 | Internal operator estate console                      | Restrict; do not use as customer Platform Console without adaptation         |
| `apps/one-access`                               |            15 | Personal access and discovery APIs                    | Reuse/adapt as shared One Access entry                                       |
| `apps/one-access-console`                       |            11 | Access administration                                 | Merge reusable tenant-admin functions into authorized Console projection     |
| `apps/connector`                                |            14 | Connector lifecycle application                       | Adapt into Integration Manager/managed connector administration              |
| `apps/auth`                                     |            12 | Identity, sessions, clients, consent, providers       | Retain as One Auth authority                                                 |
| `apps/activation`                               |             8 | Activation and readiness                              | Reuse contract and components; avoid duplicate activation frontend ownership |
| `apps/mcp-servers`                              |        Worker | Spine Network MCP and gateway implementation          | Retain as MCP backend/runtime authority                                      |
| `apps/mobile`                                   | Native routes | Mobile user projection                                | Adapt to the same Platform projection contracts                              |
| `apps/marketing`, `apps/docs`, `apps/portfolio` |        Public | Public content                                        | Exclude from authenticated component ownership                               |

## Shared component ownership matrix

| Source component or module                                         | Existing route or use                               | Backend/API evidence                                                                                   | Authorization/projection                                                                              | Target                   | Classification  | Required acceptance                                                                                                                                                  |
| ------------------------------------------------------------------ | --------------------------------------------------- | ------------------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------- | ------------------------ | --------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `packages/design-system/src/components/ui/*`                       | Shared imports                                      | No business owner                                                                                      | All projections; presentation only                                                                    | All products             | Reuse unchanged | Visual, accessibility, and API compatibility tests                                                                                                                   |
| `packages/design-system/src/platform/*`                            | Shared authority, status, shell, inspector patterns | Contract types in package                                                                              | Projection-aware variants required                                                                    | Platform and Console     | Reuse/adapt     | User variant must omit admin evidence                                                                                                                                |
| `packages/design-system/src/spine/*`                               | Entity, Work, event, evidence, KPI primitives       | No direct storage authority                                                                            | Field/resource filtering required                                                                     | Platform and Workbenches | Reuse/adapt     | Projection tests for hidden fields/actions                                                                                                                           |
| `packages/design-system/src/twin/*`                                | Proposal, approval, invocation, verification        | No runtime owner                                                                                       | Twin Workbench only unless a generic primitive                                                        | Twin Workbench           | Reuse/adapt     | No Twin sidebar-agent placement                                                                                                                                      |
| `apps/platform/components/platform/authorized-sidebar.tsx`         | Platform shell                                      | Authorization-derived manifest                                                                         | User versus admin manifest                                                                            | Platform/Console         | Adapt           | Unauthorized destinations absent from render and search                                                                                                              |
| `apps/platform/components/platform/org-workspace-switcher.tsx`     | Platform shell                                      | Workspace discovery                                                                                    | One Auth + membership                                                                                 | Shared Platform          | Reuse/adapt     | Tenant/workspace switch invalidates stale projection                                                                                                                 |
| `apps/platform/components/shell/sign-in-gate.tsx`                  | Shell boundary                                      | Auth session                                                                                           | One Auth                                                                                              | Shared Platform          | Reuse           | Anonymous, expired, and recovery tests                                                                                                                               |
| `apps/platform/components/shell/session-renewal.tsx`               | Shell boundary                                      | Session renewal                                                                                        | One Auth                                                                                              | Shared Platform          | Reuse           | Expiry and failed-renewal tests                                                                                                                                      |
| `apps/platform/components/shell/twin-rail.tsx`                     | Current Platform shell                              | Mixed                                                                                                  | Incorrect presentation boundary                                                                       | Twin Workbench           | Adapt/restrict  | Remove Twin-as-sidebar behavior                                                                                                                                      |
| `apps/platform/components/integration-manager/*`                   | `/platform/integration-manager`, `/integrate/*`     | `/api/v1/integration-manager/*`                                                                        | Workspace/connection policy                                                                           | Platform Console         | Reuse/adapt     | Direct and host-provided origin, custody, grants, readback                                                                                                           |
| `apps/platform/components/connectors/connector-catalog.tsx`        | Connector catalogue                                 | Provider catalogue adapters                                                                            | User request versus admin configure                                                                   | Platform/Console         | Adapt           | Projection-specific fields and actions                                                                                                                               |
| `apps/web/components/connections/provider-authorization-panel.tsx` | Connector Marketplace / Vercel setup                | `/api/connect/providers`, `/api/connect/authorize`, `/api/connect/callback`, `/api/connect/disconnect` | Session-derived actor + tenant + workspace; audited implementation is per-user Vercel Connect subject | Platform                 | Reuse/adapt     | Registry-only action eligibility, one-time callback flow, no token disclosure, authorization is not sync; workspace/organization bindings require separate contracts |
| `apps/platform/components/activation/*`                            | `/activation`, `/integrate/activate`                | `/api/v1/activation/*`, personal activation                                                            | Workspace/capability grants                                                                           | Platform/Console         | Reuse/adapt     | Multi-stage activation and owner readback                                                                                                                            |
| `apps/platform/components/configuration/*`                         | `/configuration`, `/configure/*`                    | Configuration lifecycle and effective-config references require owner verification                     | Tenant-admin configuration capability; actor/tenant/workspace derived server-side                     | Platform Console         | Audit/reconcile | Configuration Manager selects a versioned route; Gateway and retained runtimes enforce and execute it                                                                |
| `apps/platform/components/network/mcp-hub.tsx`                     | `/network/mcp`                                      | `/api/mcp`                                                                                             | Host, audience, tools, scopes                                                                         | Platform/Console         | Reuse/adapt     | Registration must not imply invocation authority                                                                                                                     |
| `apps/platform/components/console/mcp-inventory-panel.tsx`         | Console MCP inventory                               | `/api/v1/mcp-inventory`                                                                                | Tenant-admin                                                                                          | Platform Console         | Reuse           | Host supplier, scope, availability, constraints                                                                                                                      |
| `apps/platform/components/intelligence/intelligence-console.tsx`   | Intelligence Console                                | `/api/v1/intelligence-console`                                                                         | Admin policy scope                                                                                    | Platform Console         | Reuse/adapt     | Policy revision, evaluation, and mutation readback                                                                                                                   |
| `apps/platform/components/twin/*`                                  | `/intelligence/twin`, `/twin`                       | Workspace Twin and continuity APIs                                                                     | Mixed current projection                                                                              | Twin Workbench           | Extract/adapt   | Single Twin, Work attribution, approval, continuity                                                                                                                  |
| `apps/platform/components/context/entity-graph.tsx`                | `/context/graph`                                    | `/api/v1/context-graph`                                                                                | Resource/field-filtered                                                                               | Platform Console         | Reuse/adapt     | User receives Entity360 summary, not admin lineage                                                                                                                   |
| `apps/platform/components/continuity/continuity-console.tsx`       | `/context/continuity`                               | `/api/v1/continuity-console`                                                                           | Workspace + Work scope                                                                                | Console/Twin             | Reuse/adapt     | Prepared, delivered, acknowledged, reconciled kept distinct                                                                                                          |
| `apps/platform/components/pipelines/pipeline-console.tsx`          | `/pipelines/*`                                      | `/api/v1/pipeline-console/*`                                                                           | Tenant-admin/operator distinction                                                                     | Platform Console         | Reuse/restrict  | Retry eligibility, workflow revision, readback                                                                                                                       |
| `apps/platform/components/governance/*`                            | `/govern/*`                                         | Governance Console and approval APIs                                                                   | Approver versus admin policy                                                                          | Platform/Console         | Adapt           | User sees assigned decisions; admin sees policy/evidence                                                                                                             |
| `apps/platform/components/access/*`                                | `/admin/access`, roles/grants                       | `/api/v1/domain-roles`, `/api/v1/access-grants`                                                        | Tenant-admin only                                                                                     | Platform Console         | Reuse/adapt     | Cross-tenant denial and grant-revocation tests                                                                                                                       |
| `apps/platform/components/settings/api-keys-panel.tsx`             | Developer keys                                      | `/api/v1/keys`                                                                                         | Explicit key-management capability                                                                    | Platform Console         | Reuse           | One-time reveal, metadata-only listing, revoke tests                                                                                                                 |
| `apps/platform/components/control/*`                               | `/control/*`                                        | Control Console APIs                                                                                   | Platform operator only                                                                                | Operator context         | Restrict        | Customer and tenant-admin denial tests                                                                                                                               |
| `apps/platform/components/board/operator-only-notice.tsx`          | Board surfaces                                      | Operator contract                                                                                      | Operator only                                                                                         | Operator context         | Reuse           | Must not be reachable from customer manifests                                                                                                                        |

## Human Workbench and domain donor matrix

| Source                                                                      | Evidence                                                                         | Target                      | Classification            | Notes                                                                                                                                  |
| --------------------------------------------------------------------------- | -------------------------------------------------------------------------------- | --------------------------- | ------------------------- | -------------------------------------------------------------------------------------------------------------------------------------- |
| `apps/web/components/workbench/unified-workbench.tsx`                       | Existing unified shell                                                           | Human Workbench runtime     | Extract/adapt             | Candidate top-level runtime rather than domain-specific app shell                                                                      |
| `apps/web/components/workbench/surfaces/role-workbench-surface.tsx`         | Role-oriented surface tests                                                      | Human Workbench             | Reuse/adapt               | Preserve role/domain resolver and scoped context                                                                                       |
| `apps/web/components/workbench/surfaces/canvas-workspace-surface.tsx`       | Canvas surface                                                                   | Human Workbench Canvas Mode | Reuse/adapt               | Keep separate from Platform administration                                                                                             |
| `apps/web/components/workbench/workbench-router.tsx`                        | Workbench routing                                                                | Human Workbench             | Adapt                     | Route through canonical domain manifests                                                                                               |
| `apps/web/components/workbench/registry/role-domain-resolver.ts`            | Cross-tenant and resolver tests                                                  | Shared Workbench runtime    | Reuse                     | Must remain server-authorized                                                                                                          |
| `apps/web/components/workbench/account-360.tsx`                             | Account 360 adversarial tests                                                    | Shared domain component     | Extract                   | Render policy-filtered fields/actions by role                                                                                          |
| `apps/web/components/workbench/twin/*`                                      | Chat, goals, tools, traces, artifacts                                            | Twin Workbench              | Extract/adapt             | First-class Twin product, not Human Workbench sidebar                                                                                  |
| `apps/web/components/domain-views/account-success/*`                        | Filesystem SSOT, donor views, adapters, and compatibility re-exports             | Account Success composition | Retain/reconcile per view | Do not generalize renewal, success-plan, or CS rules into Platform Core                                                                |
| `apps/web/components/domain-views/bizops/*`                                 | Filesystem SSOT, Business Operations donors, and compatibility re-exports        | Operations composition      | Retain/reconcile per view | Shared primitives may be extracted; domain semantics remain                                                                            |
| `apps/web/components/l1/account-success/*`                                  | Active implementations plus compatibility re-exports used by projection bindings | Account Success composition | Reconcile per view        | Do not deprecate the tree wholesale; follow runtime loaders, re-exports, importers, and tests before selecting an implementation owner |
| `apps/web/components/l1/bizops/*`                                           | Active implementations plus compatibility re-exports used by projection bindings | Operations composition      | Reconcile per view        | Do not deprecate the tree wholesale; compare runtime loaders, re-exports, importers, and tests before removal                          |
| `packages/workbench-config/src/projection-registry/work/account-success.ts` | Canonical Account Success projection                                             | Domain manifest             | Reuse                     | Existing route and role rules are implementation authority                                                                             |
| `packages/workbench-config/src/projection-registry/work/businessops.ts`     | Canonical Business Ops projection                                                | Domain manifest             | Reuse                     | Business Ops is a composition, not a platform                                                                                          |
| `packages/workbenches/src/account-success/*`                                | Entities, KPIs, signals, capabilities, views                                     | Account Success package     | Reuse/adapt               | Use as manifest contract over shared runtime                                                                                           |
| `packages/workbenches/src/operations/*` and `src/ops/*`                     | Two operation families                                                           | Operations packages         | Reconcile                 | Confirm canonical alias and remove semantic duplication                                                                                |
| `packages/workbench-config/src/domain-access.ts`                            | Domain grants                                                                    | Shared Workbench policy     | Reuse                     | Domain visibility does not itself grant action authority                                                                               |
| `packages/workbench-config/src/work-profile.ts`                             | Role/projection mapping                                                          | Shared Workbench policy     | Reuse/adapt               | Responsibilities narrow projection; do not grant authority                                                                             |
| `packages/projection-engine/*`                                              | Projection mapping, enrichment, invalidation                                     | Shared projection core      | Reuse                     | Required for user/admin/workbench payload separation                                                                                   |

## Verified source-level API and owner crosswalk

“Verified” below means the route/proxy and tests are present in the audited source. It does not mean
the deployment was exercised.

| Capability                     | Frontend adapter or route                                                         | Upstream/owner evidence                  | Authorization evidence                    | Existing tests                     | Projection                |
| ------------------------------ | --------------------------------------------------------------------------------- | ---------------------------------------- | ----------------------------------------- | ---------------------------------- | ------------------------- |
| Auth session                   | `apps/platform/app/api/v1/auth/session/route.ts`                                  | Auth/Gateway                             | Actor resolution, origin checks           | Route tests                        | Shared                    |
| Workspace discovery            | `apps/platform/app/api/v1/workspace/discovery/route.ts`                           | Gateway `/api/v1/workspace/discovery`    | Tenant/workspace actor                    | Route tests                        | User/admin filtered       |
| Domain roles                   | `apps/platform/app/api/v1/domain-roles/[[...segments]]/route.ts`                  | One Access `/api/v1/access/domain-roles` | Actor-derived tenant/workspace            | Route tests                        | Admin                     |
| Access grants                  | `apps/platform/app/api/v1/access-grants/[[...segments]]/route.ts`                 | One Access `/api/v1/access/grants`       | Scoped board/actor context                | Route and component tests          | Admin                     |
| Provider catalogue             | `apps/platform/app/api/v1/integration-manager/providers/[[...segments]]/route.ts` | Gateway managed connection intents       | Actor and displayed workspace             | Route/component tests              | User summary/admin detail |
| Nango authorization            | `apps/platform/app/api/v1/integration-manager/nango-session/route.ts`             | Gateway provider authorize               | Workspace and connector ID                | Route/component tests              | Admin/action              |
| HubSpot authorization/adoption | Integration Manager proxy routes                                                  | Managed connection intents owner         | Workspace scope                           | Route/component tests              | User/admin split          |
| Activation                     | `apps/platform/app/api/v1/activation/[...segments]/route.ts`                      | Gateway Activation                       | Actor-derived headers                     | Route tests                        | User/admin split          |
| Personal activation            | `apps/platform/app/api/v1/personal-activation/[[...path]]/route.ts`               | Activation personal HubSpot owner        | Personal/workspace scope                  | Route tests                        | User                      |
| Intelligence Console           | `apps/platform/app/api/v1/intelligence-console/[[...segments]]/route.ts`          | Intelligence service                     | Board scope plus tenant/workspace headers | Route/component tests              | Admin                     |
| Workspace Twin                 | `apps/platform/app/api/v1/workspace-twin/[[...segments]]/route.ts`                | Cognitive Twin owner                     | Actor/workspace                           | Route tests                        | Twin Workbench            |
| Continuity Console             | `apps/platform/app/api/v1/continuity-console/route.ts`                            | Continuity service                       | Board scope plus tenant/workspace         | Route/component tests              | Admin                     |
| Personal continuity            | `apps/platform/app/api/v1/personal-continuity/[[...segments]]/route.ts`           | Continuity service                       | Personal/workspace scope                  | Route tests                        | User/Twin                 |
| Pipeline Console               | `apps/platform/app/api/v1/pipeline-console/[[...segments]]/route.ts`              | Pipeline service                         | Board scope plus actor                    | Route/component tests              | Admin/operator review     |
| Governance Console             | `apps/platform/app/api/v1/governance-console/[view]/route.ts`                     | Governance service                       | Board scope plus actor                    | Route/component tests              | Admin                     |
| Approval decisions             | `apps/platform/app/api/v1/govern/approvals/*`                                     | Govern service                           | Origin, actor, plan/action scope          | Route tests                        | User approver             |
| Context graph                  | `apps/platform/app/api/v1/context-graph/route.ts`                                 | Context/Fabric owner                     | Board scope plus tenant/workspace         | Route/component tests              | Admin                     |
| User business context          | `apps/web/app/api/spine/business-context/route.ts`                                | Spine/Context owner                      | Workbench actor                           | Source route; test review required | User/workbench            |
| MCP inventory                  | `apps/platform/app/api/v1/mcp-inventory/[[...path]]/route.ts`                     | Gateway MCP inventory                    | Workspace/board scope                     | Route/component tests              | Admin                     |
| Spine Network MCP              | `apps/mcp-servers`, `/api/mcp` references                                         | MCP gateway/server                       | Host identity, tokens, scopes             | Worker tests                       | Host-facing               |
| API keys                       | `apps/platform/app/api/v1/keys/route.ts`                                          | Retained key owner                       | Explicit key capability                   | Route/component tests              | Admin                     |
| Workbench projection           | `apps/web/app/api/workbench-projection/route.ts`                                  | Projection engine/workbench owner        | Role/domain/workspace                     | Source route; test review required | Human Workbench           |
| Workbench API proxy            | `apps/web/app/api/v1/workbench/[...path]/route.ts`                                | Workbench/Gateway                        | Actor/workspace                           | Source route; test review required | Human Workbench           |

## Retained backend owners

The following service directories are existing owner candidates and must be verified before frontend
wiring. Their presence is not permission to bypass the Gateway.

| Domain                       | Retained service candidates                                                            |
| ---------------------------- | -------------------------------------------------------------------------------------- |
| Identity and access          | `services/gateway`, `services/one-access`, `services/tenants`                          |
| Integrations and connectors  | `services/connector`, `services/connector-sync`, `services/integration-management-mcp` |
| Activation and marketplace   | Gateway activation routes, `services/marketplace-installation`, capability services    |
| MCP                          | `apps/mcp-servers`, `services/mcp-pool`, `services/mcp-connector`                      |
| Intelligence and agents      | `services/intelligence`, `services/iw-agent-runtime`, `services/agent-registry`        |
| Twin                         | `services/twin-orchestrator`, `services/twin-local`                                    |
| Memory and knowledge         | `services/knowledge`, memory packages, `services/continuity`                           |
| Spine Fabric and projections | `services/spine`, `services/context`, `services/context-fetch`, `services/projection`  |
| Normalization and pipelines  | `services/loader`, `services/normalizer`, `services/pipeline`, `services/workflow`     |
| Governance and execution     | `services/govern`, `services/hermes`, execution ledger contracts                       |
| Tasks                        | `services/task-management`, Work owner contracts                                       |
| Operations                   | `services/telemetry`, `services/session-logs`, deployment services                     |
| Commercial                   | `services/billing`                                                                     |

## Classification decisions

### Reuse unchanged candidates

- Design-system primitives that contain no business authority.
- Workbench domain manifests, subject to schema/version review.
- Projection-contract and projection-engine concepts.
- Existing Gateway proxy patterns that derive tenant/workspace from the authenticated actor.

### Extract

- Human Workbench shell, Canvas Mode, role/domain resolver, Account 360, Work, and shared activity
  components embedded in `apps/web`.
- Generic tables, evidence, task, entity, and approval patterns embedded in Account Success and
  Business Operations donors.
- Twin Workbench components currently mixed into Platform or Human Workbench trees.

### Adapt

- `apps/platform` components that currently serve both ordinary users and administrators.
- Connector, activation, memory, governance, and MCP components requiring separate user and admin
  projections.
- Domain donor adapters that fetch frontend-owned fixtures or legacy endpoints.

### Retain domain-specific

- Account Success renewals, success plans, customer-health rules, and CS-specific intelligence.
- Business Operations strategy, operations-center, leadership, and cross-functional views.
- Domain-specific KPI, signal, entity, and action manifests.

### Restrict

- `apps/platform/app/(control)/**`
- `apps/platform/components/control/**`
- Operator-only panels in `apps/platform/components/board/**`
- `apps/platform-console/**` unless a component is explicitly adapted for tenant-admin scope.
- Secrets, raw traces, infrastructure, deployment, incident, and cross-tenant controls.

### Implement missing contract

The following remain `CONTRACT_REQUIRED` until source ownership and tests establish otherwise:

- A formal user versus tenant-admin projection contract for every shared Platform resource.
- A confirmed customer Platform Console route manifest distinct from operator Console.
- Host-provided connector discovery/handoff contracts beyond current direct managed-connection
  paths.
- Unified Agent Task Manager projection connecting human collaboration, agent runs, approvals, and
  durable Work evidence.
- A single route and payload contract for Human Workbench Application Mode and Canvas Mode.
- Per-view canonicalization contracts for the mixed `domain-views` filesystem SSOT and `l1`
  implementation/re-export trees.

## Required authorization model

Every exposed operation must resolve:

1. One Auth principal and session assurance.
2. Tenant and active workspace membership.
3. Surface: Platform, Platform Console, Human Workbench, or Twin Workbench.
4. Role and domain grants.
5. Resource, action, field, host, environment, and capability policy.
6. Retained backend owner and idempotent command contract.
7. Independent readback and evidence.

Frontend headers such as tenant IDs are not authority. The existing proxy tests that reject forged
scope headers are patterns to preserve.

## End-to-end acceptance matrix

| Journey                   | Required test                                                                                                                                                                 |
| ------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| User Platform             | Login → workspace resolution → user projection contains no admin-only fields                                                                                                  |
| Platform Console          | Same administrator can enter Console only with explicit capability                                                                                                            |
| Tenant isolation          | Tenant A principal cannot read or mutate Tenant B resources                                                                                                                   |
| Account 360               | Same shared component returns role-filtered fields/actions for Sales, CS, Executive                                                                                           |
| Direct connector          | Catalogue → broker authorization → grant → activation → readback                                                                                                              |
| Host connector            | Host discovery → binding → scope → invocation/handoff → evidence; no false persistence                                                                                        |
| Agent task                | Human creates Work → AI contributes → human decides → governed execution → receipt                                                                                            |
| Human Workbench           | Domain manifest resolves → projection filters → Application/Canvas share Work state                                                                                           |
| Twin Workbench            | Single Twin receives role/domain context → proposal → approval → execution → continuity                                                                                       |
| MCP                       | Host identity → tool discovery → scope filtering → invocation → execution evidence                                                                                            |
| Spine Network Marketplace | One `iw-spine-network` product → Plugin/MCP channel install → OAuth `client_id` → verified organization/tenant/workspace binding → consent → 29-tool parity → readback/revoke |
| Memory                    | Retrieval respects personal/business distinction, provenance, retention, and field scope                                                                                      |
| Operator denial           | Customer and tenant-admin identities cannot enter operator routes or payloads                                                                                                 |

## Recommended implementation order

1. Make the CSV inventory reviewable by code owners and assign each `REVIEW_REQUIRED` row.
2. Canonicalize the Platform versus Platform Console route manifests.
3. Establish projection DTOs and One Access capability checks before wiring additional UI.
4. Adopt `packages/design-system` as the UI primitive authority.
5. Extract the Human Workbench runtime from `apps/web/components/workbench`.
6. Select canonical donor trees and deprecate duplicates only after import and test comparison.
7. Wire Account Success and Business Operations as manifests over the shared Workbench.
8. Move Twin-only components into the first-class Twin Workbench boundary.
9. Verify the acceptance matrix against authenticated deployed services.

## Audit limitations

- No live deployment, credentialed Gateway, database, or production tenant was exercised.
- Derived routes in the CSV remove Next.js route groups but are not confirmed public deployment URLs.
- API references include tests and examples; each must be reconciled with route handlers and owners.
- Backend owner labels in this document are candidates supported by source structure, not production
  acceptance.
- Generated, deprecated, fixture, and duplicate files are intentionally present in the machine
  inventory so review does not silently omit them.
