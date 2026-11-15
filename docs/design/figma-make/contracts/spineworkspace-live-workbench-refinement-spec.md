# Canonical All-Domain Workbench Refinement Specification

## 1. Purpose and authority

This specification freezes the next **Workbench refinement and standardization phase**. It is a
repository-backed contract map, not a UI redesign, backend rewrite, or claim of production
readiness.

SpineWorkspace is the product implementation, not a prototype or disposable reference shell.
Incomplete runtime wiring must remain visible as a truthful unavailable, unconfigured, restricted,
or contract-required product state; it must not be represented by fabricated operational data.

- Source repository: `SpineInnovTech/spineworkspace-live`
- Audited branch: `dev`
- Audited commit: `ce1e95553a7cb87ddec971c5a71a0a00850fcf71`
- Source date: 2026-11-13
- Source repository disposition: read-only
- Primary source areas:
  - `packages/workbench-config`
  - `packages/workbenches`
  - `apps/web/app/workspace`
  - `apps/web/components/domain-views`
  - `apps/web/components/l1`
  - `apps/web/components/projections`
  - `apps/web/components/workbench`

This document refines
[`spineworkspace-live-component-wiring-matrix.md`](spineworkspace-live-component-wiring-matrix.md).
Where the earlier matrix described both `domain-views` and `l1` trees as near-duplicate donors,
the active source now proves a more nuanced arrangement: `domain-views` is the declared filesystem
SSOT for view inventory, while implementations and compatibility re-exports intentionally exist in
both trees. No bulk deletion or tree-level deprecation is authorized by this specification.

The
[`SpineWorkspace Universal Enterprise Capability Contract`](spineworkspace-universal-enterprise-capability-contract.md)
extends this specification from route and Workbench coverage into operational acceptance. It is the
authority for shared enterprise primitives, Native/Connected/Automated execution modes, headless
parity, and the One Access domain-switching rule. A domain cannot be considered complete from its
L0-L5 coverage alone when the required operational dimensions in that contract remain incomplete.

## 2. Status vocabulary

| Status              | Meaning                                                                                                                                                                                    |
| ------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `EXISTING`          | Active source, route/import evidence, and focused tests exist. This is source-level evidence, not deployed verification.                                                                   |
| `PARTIAL`           | A meaningful implementation exists, but one or more authority, data, state, responsive, or end-to-end contracts remain incomplete.                                                         |
| `CONTRACT_REQUIRED` | Ownership, identity, payload, authorization, or readback is missing or contradictory. Do not fill the gap with fixtures, aliases presented as native behavior, or client-side assumptions. |

Workbook classifications such as `existing`, `registered-only`, `implemented-unverified`,
`alias`, `proposed`, `planned`, and `blocked` are inventory metadata only. They do not grant route
authority.

## 3. Source-of-truth precedence

When current sources disagree, refinement work must use this precedence:

1. **Server authority and projection payload**
   - `apps/web/lib/projection-route-loader.ts`
   - Gateway-resolved projection profile, policy snapshot, tenant, workspace, principal, selected
     view, active scope, and payload.
2. **Active Work route**
   - `apps/web/app/workspace/work/[...view]/page.tsx`
   - `apps/web/lib/workbench/work-view-page.tsx`
   - Direct ungranted-domain URLs fail closed.
3. **Effective authorized navigation**
   - Server-produced navigation/profile and permission-filtered Work menu.
   - `WORKBENCH_SHELL` is the common shell grammar, not an authorization grant.
4. **View inventory and runtime binding**
   - `apps/web/components/domain-views/domain-views-ssot.ts`
   - `apps/web/components/l1/domain-route-manifest.ts`
   - `apps/web/components/l1/domain-view-runtime-registry.tsx`
   - `apps/web/components/l1/domain-view-runtime-index.ts`
5. **Domain composition data**
   - `packages/workbenches/src/*`
   - entities, KPIs, signals, capabilities, roles, Twin profiles, workflows, and view descriptors.
6. **IA and catalog inventory**
   - `packages/workbench-config/src/domain-shell-ia.ts`
   - `packages/workbench-config/src/workbook-view-catalog.ts`
   - These files enumerate intended surfaces; they explicitly do not prove authorization or runtime
     implementation.

`apps/web/components/workbench/unified-workbench.tsx` remains a useful four-surface donor and test
harness. It is not a second route, shell, or authorization owner.

## 4. L0-L5 coverage lens

The current repository has no active, canonical Workbench-wide L0-L5 model. Older documents use
L0-L7 for a retired UI-layer model, and active architecture uses L1-L8 for memory governance.
Therefore, this specification defines the following **local audit lens only**:

| Level                                 | Workbench coverage question                                                                                                                                |
| ------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **L0 — Entry and authority**          | Can an authenticated principal resolve tenant, workspace, role/domain grants, navigation, and a valid default view without trusting client labels?         |
| **L1 — Application Mode**             | Can the user open authorized domain Work views, records, queues, KPIs, signals, and actions in the common shell?                                           |
| **L2 — Entity and operating context** | Can a record open into an authorized entity/360 context with provenance, relationships, evidence, scopes, and organization-aware variants?                 |
| **L3 — Canvas Mode**                  | Can the same authority and selected context move into document, database, and graph modes without losing scope or inventing data?                          |
| **L4 — Twin Workbench**               | Can one role-aware Twin receive the authorized context, goals, recommendations, plans, tasks, approvals, handoffs, memory, and cross-domain context?       |
| **L5 — Governed completion**          | Can an approved action execute through the retained owner, reconcile provider reality, produce a verifiable receipt, update Work, and preserve continuity? |

These labels must not appear in customer UI, authorization claims, API payload level fields, or
memory records.

## 5. Frozen product topology

### 5.1 Common Human Workbench shell

Every authorized domain uses one shell. The common groups and controls remain stable; only the
**Work** projection adapts.

Target order:

1. Home
2. My Work
3. Communications
4. Personal
5. Work
6. My Twin
7. Platform
8. Administration
9. Profile and settings footer

Current source is `PARTIAL` because:

- `WORKBENCH_SHELL` freezes Home, My Work, Communications, Personal, Work, Platform, and
  Administration, but its `ShellGroupId` has no Twin group.
- the current blueprint sidebar exposes `/workspace/twin` as first-class **My Twin**;
- `domain-shell-ia.ts` defines another shared-shell inventory with different labels and contents;
- the default blueprint and legacy sidebar variants coexist.

Refinement must reconcile these declarations without changing backend authority. The frozen rule is:

- My Twin is one fixed, first-class route, not one agent per domain and not a right rail.
- Platform and Administration remain fixed shell groups.
- Administration items are omitted or restricted by server-derived membership/capability.
- Work starts with Base Work and then receives only server-authorized domain views.
- a hidden row is never the security boundary;
- planned items render a truthful inactive state, not a dead link;
- hostname and query parameters request a lens but never grant it.

#### Shared Platform group

The Platform group is core for every authenticated user and has one canonical module registry:

1. Marketplace: Connector Marketplace, MCP Marketplace, and Plugin Marketplace;
2. Integrations Manager;
3. Activation Manager;
4. MCP Management Console;
5. Secret Key Console;
6. Agentic Home;
7. Memory Console;
8. Agent Task Manager;
9. Spine Fabric;
10. Spine Network MCP;
11. Administration;
12. Settings.

The
[Universal Enterprise Capability Contract](spineworkspace-universal-enterprise-capability-contract.md#22-shared-platform-core-for-every-user)
defines the user projection, gated actions, and retained owner candidates for each module.

“Core for every user” freezes product identity and authorized entry, not universal privilege. A
standard user may browse permitted Marketplace listings, use Agentic Home, and inspect personal
connections, activation, tasks, memory, Fabric context, Spine Network availability, credential
metadata, and settings. Installation, credential operations, tenant configuration, external
mutation, approval, and administration remain explicit One Access capabilities.

There is one Administration destination. Tenant-administrator children are capability-filtered,
while internal operator controls remain outside the customer Platform and Human Workbench.

### 5.2 Application Mode

Canonical route:

```text
/workspace/work/{projectionId}/{viewPath}
```

The active route must remain projection-bound:

- the path projection must match the Gateway-resolved projection;
- tenant, workspace, principal, policy snapshot, selected view, and source tenant must match;
- personal, team, and organization scopes are server-resolved;
- a selected entity must already exist in the authorized payload slice;
- a Work ID must match the verified entity context;
- relocated Platform or shared-work surfaces must redirect to their canonical owner.

Application Mode owns domain navigation, list/board/dashboard views, entity selection, KPI and signal
presentation, and authorized action entry. It does not own connector credentials, policy
administration, or execution truth.

### 5.3 Canvas Mode

Canvas is a mode over the same Work authority, not a separate dataset or permission model.

Required modes:

- document;
- database/table;
- relationship graph.

Required continuity:

- same authority key;
- same projection and view;
- same personal/team/organization scope;
- same selected entity and optional Work ID;
- same permitted fields, actions, evidence, and provenance;
- reversible return to the originating Application view.

Existing Canvas behavior is `PARTIAL`:

- routed projection Canvas and document/database/graph components exist;
- local drafts are isolated by tenant, workspace, principal, projection, view, entity, Work, scope,
  and team;
- empty Canvas creation and authorized records are tested;
- source KPI values are rebound instead of copied into stale drafts;
- action blocks do not create execution authority;
- durable collaborative persistence, server conflict resolution, and cross-device readback remain
  `CONTRACT_REQUIRED`;
- hardcoded Acme renewal text in the donor `CanvasWorkspaceSurface` must not become a default
  production projection.

### 5.4 One Twin Workbench

Canonical destination:

```text
/workspace/twin
```

Canonical presentation:

- full working surface;
- one user counterpart;
- role/domain-aware specialized agents behind the counterpart;
- contextual handoff from Work and Canvas;
- no independent agent chat sidebars;
- no domain-specific Twin applications.

The Twin must cover:

1. Home, priorities, and standing-by state.
2. Authorized business context and provenance.
3. Goals and objectives.
4. Recommendations and proposals.
5. Plans, DAG steps, and agent tasks.
6. Human approvals, rejection, and handoff.
7. Execution progress, reconciliation, and readback.
8. Memory and continuity.
9. Cross-domain coordination only where grants allow it.

Current Twin behavior is `PARTIAL`:

- `/workspace/twin`, `TwinProjectionSurface`, `TwinWorkSurface`, domain handoff, empty DAG,
  role/domain specialist resolution, denial evidence, Hermes receipt verification, and tests exist;
- `UnifiedWorkbench` also stores Twin state in local storage and posts to `/api/twin/work`;
- `WorkspaceTwinPanel` and contextual Twin providers coexist;
- a single durable state owner and one canonical context envelope are not yet frozen.

The route is the owner. Panels and embedded surfaces are projections of that owner, never separate
Twins. Cosmetic role strings must not elevate domain access.

### 5.5 Spine Network Marketplace distribution

**Spine Network** must be published in Marketplace applications as one customer-visible product
with two installable distribution projections:

1. **Plugin** — for supported AI/host plugin marketplaces.
2. **MCP server** — for MCP directories and compatible MCP clients.

Canonical product identity:

```text
product id: iw-spine-network
display name: Spine Network
public surface: 29 governed semantic tools
authority: One Auth + One Access + governed Spine Fabric
```

Plugin and MCP are channels of the same product. They must not create separate tenants, separate
Twins, separate memory, or unrelated installation identities. Internal capability groups such as IW
Spine Tools and IW Continuity Bridge are not separately published Marketplace applications.

Current source status is `PARTIAL`:

- `marketplace/apps/iw-spine-network.json` defines the single
  `iw-spine-network` plugin listing;
- `infrastructure/config/spine-network/manifest.yaml` describes plugin and MCP distributions;
- `services/mcp-connector/src/spine-network-marketplace-parity.test.ts` proves source-level parity
  between the listing, MCP server descriptor, and 29 public tools;
- `packages/contracts/src/marketplace/installation.ts` and
  `services/marketplace-installation` define an installation state machine;
- the MCP connector supports OAuth client registration and the runtimes accept client and
  organization context;
- the runtime still reports `private_alpha`, actual external Marketplace publication is unproven,
  and older packaging metadata conflicts with current OAuth and governance behavior.

#### Marketplace listing contract

The Marketplace catalog must project the same product into both Plugin and MCP categories. The
catalog schema needs an explicit multi-channel representation or equivalent channel projections:

```text
id
name
publisher
version
description
icon
categories
distribution channel: plugin | mcp
host/platform
manifest or discovery URL
MCP protected resource URL
OAuth issuer and authorization-server metadata
public tool/resource summary
requested scopes
privacy, terms, support and documentation links
availability and certification status
```

The catalog must not publish:

- client secrets, access tokens, refresh tokens, API keys, or credential references;
- internal Bridge/provider tools;
- raw storage or provider-management operations;
- a capability, host, or availability claim that has not passed publication certification.

The source listing's 29-tool allowlist remains the maximum public MCP surface until a reviewed
parity change updates listing, server descriptor, authorization policy, tests, and release evidence
together.

#### Installation and identity contract

Every Plugin or MCP installation must resolve the following server-side identity tuple:

```text
installation_id
installation_attempt_id
product_id = iw-spine-network
distribution_channel
host/platform
external_installation_id
external_account_id?
external_team_id?
client_id
organization_id
tenant_id
workspace_id
principal_id / subject
spine_network_id
requested_scopes
granted_scopes
consent/policy version
connector_binding_id?
spine_connection_id?
credential_ref?        # server-side only
status
created/updated/activated/expires timestamps
```

Identifier rules:

- `client_id` identifies the host application or MCP client registration. It is issued or validated
  by the OAuth authorization server and bound to redirect URIs, grant type, host, and allowed scopes.
- Public MCP clients use authorization code with PKCE and no client secret. A confidential client
  secret, when allowed, is returned only at registration and stored hashed.
- `organization_id` identifies the authorized customer organization. It comes from verified One
  Auth/One Access organization membership or a trusted Gateway projection.
- `tenant_id` is the canonical data-isolation boundary; `organization_id` must map to an authorized
  tenant/workspace relationship rather than replacing tenant isolation.
- `workspace_id` is selected only from workspaces authorized for the verified principal and
  organization.
- `external_installation_id`, `external_account_id`, and `external_team_id` preserve host
  provenance; they do not grant Spine authority.
- `spine_network_id` identifies the logical Spine Network installation shared by the product's
  permitted channel connections.

Headers such as `x-client-id`, `x-organization-id`, `x-tenant-id`, and `x-workspace-id` are context
hints. A public caller cannot establish authority by setting them. The trusted Gateway must bind
them to the verified token, OAuth client, active installation, organization membership, and consent
record before forwarding. The MCP runtime must reject mismatches rather than preferring a header.

#### Install and activation lifecycle

The canonical lifecycle is:

```text
catalog listing
→ installation initiated
→ client registration/discovery
→ identity required
→ organization and workspace selection
→ consent required
→ installation/client binding
→ context hydration
→ active
→ degraded | revoked | failed
```

Both Plugin and MCP channels converge on the existing `MarketplaceInstallation` owner. The legacy
AI plugin handler that synthesizes `ai-{platform}-{user}` tenants or stores host OAuth tokens
directly must not be the canonical install path.

Activation must not imply capability authority:

- registration does not grant a token;
- installation does not grant tools;
- `tools/list` does not grant invocation;
- read scopes do not grant proposals or writes;
- proposal does not grant approval;
- approval does not prove execution;
- execution completes only after provider reconciliation and a verifiable receipt.

#### Marketplace readback and management

After install, authorized users and administrators need a projection-appropriate readback:

- product and channel;
- client display name and masked client identifier;
- organization and workspace display names;
- host/platform;
- installation state and last successful connection;
- granted scopes and consent revision;
- public tools/resources currently available;
- health/degraded reason;
- reconnect, change scopes, and revoke actions where permitted.

Secrets and raw tokens never appear in Marketplace UI. Revocation must invalidate the installation,
OAuth grants/tokens, host consent, and active connection bindings, then remove the client from
effective MCP discovery.

## 6. Canonical 12-domain composition map

The product taxonomy below is canonical for this refinement. Package and runtime aliases remain
compatibility details.

| Canonical domain                     | Existing composition and runtime                                                                       |                Catalog evidence | Status              | Freeze decision / blocker                                                                                                                                                                                    |
| ------------------------------------ | ------------------------------------------------------------------------------------------------------ | ------------------------------: | ------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **1. Executive & Strategy**          | `founder` package; `founderops` runtime; executive bridge composes `revops`, `bizops`, `finance`       |         5 existing, 19 proposed | `PARTIAL`           | Preserve Founder/Executive views and composed read context. Reconcile `founder`/`founderops`; organization KPI and approval payloads need one contract.                                                      |
| **2. Sales & Pipeline**              | `sales` package; `salesops` runtime; Sales bridge composes `salesops` + `revops`                       |        14 existing, 15 proposed | `PARTIAL`           | Preserve pipeline, deals, contacts, activity, territory, and forecast donors. Freeze `sales` projection to `salesops` runtime aliases and keep RevOps ownership distinct.                                    |
| **3. Revenue Operations**            | `revops` package and runtime                                                                           |        16 existing, 15 proposed | `PARTIAL`           | Preserve capacity, commissions, forecast, quotas, territories, cohorts, metrics, and review views. Cross-domain data does not imply cross-domain mutation.                                                   |
| **4. Customer Success**              | `account-success`, `cs`, and `technical-account-success` packages; Account Success and TAS runtimes    |        22 existing, 17 proposed | `PARTIAL`           | Account Success and Technical Account Success remain explicit compositions. Reconcile `cs` versus `account-success`; TAS may reuse authorized Account Success components but must retain its technical lens. |
| **5. Customer Support**              | `support` package; active runtime commonly maps to `service`                                           |        10 existing, 16 proposed | `PARTIAL`           | Preserve tickets, customers, knowledge, SLA, escalations, satisfaction, and analytics. Freeze the `support` projection → `service` donor bridge.                                                             |
| **6. Marketing & Demand Generation** | `marketing` and `campaigns` packages; marketing, content, and campaign donors                          |        15 existing, 17 proposed | `PARTIAL`           | Marketing is primary. Content and Campaigns are subordinate compositions, not new top-level business domains. Freeze attribution, audience, lead, launch, and campaign ownership.                            |
| **7. Finance & Billing**             | `finance` package and runtime                                                                          |        14 existing, 19 proposed | `PARTIAL`           | Preserve revenue, expense, invoice, budget, forecast, banking, tax, compliance, and report donors. Billing administration remains outside domain Work.                                                       |
| **8. Operations & Process**          | `operations` and `ops` packages; Business Operations → `bizops`; IT Ops → `ops`                        |        31 existing, 21 proposed | `PARTIAL`           | Business Operations is the `businessops`/`bizops` composition. `operations` means business process; `ops` means IT/infrastructure operations. Do not merge their entities or actions.                        |
| **9. Product & Adoption**            | `product` package; active Product route falls back to Product Engineering                              | 0 existing, 24 blocked proposed | `CONTRACT_REQUIRED` | Do not present Engineering fallback as native Product completion. Native Product view ownership, entities, adoption telemetry, actions, and route policy must be decided first.                              |
| **10. Engineering & Delivery**       | `engineering` package; `productengineering` projection; `product-engineering` runtime                  |        18 existing, 20 proposed | `PARTIAL`           | Preserve sprint, task, bug, release, incident, architecture, deployment, quality, security, and delivery views. Reconcile three identifiers without absorbing Product.                                       |
| **11. People & Talent**              | no `packages/workbenches` package; `humanresources` route/runtime plus selected `bizops` people donors |         3 existing, 20 proposed | `PARTIAL`           | Dedicated HR route is primary. Add a manifest package or formally bind an equivalent contract before claiming parity. Employee fields require stricter field policy than generic domain records.             |
| **12. Legal & Compliance**           | no `packages/workbenches` package; `legal` route plus `procurement` and `bizops` donors                |         3 existing, 20 proposed | `PARTIAL`           | Dedicated Legal route is primary. Contracts, obligations, evidence, privilege, retention, and approval authority require a formal domain manifest.                                                           |

The workbook also contains Platform candidates. Platform is not a thirteenth Work domain; it remains
a fixed shell/control-plane group.

## 7. Preserved specialized compositions

### 7.1 Account Success

Preserve:

- 30 package views and the founder-preserved 32-module filesystem inventory;
- customer health, renewal, success-plan, stakeholder, engagement, risk, growth, and value-stream
  semantics;
- existing Account 360 and CS Today tests;
- Account Success-specific roles, one supervised Twin profile, and governed workflows.

Do not flatten renewals or success plans into generic record tables. Reconcile duplicate IDs such as
`accounts`/`cs-accounts-hub`/`csm-accounts-hub` through explicit compatibility aliases.

### 7.2 Technical Account Success

Preserve:

- its own projection, host, package, dashboard, account list, escalation view, technical health,
  implementation, integration, architecture review, API portfolio, roadmap, and platform usage
  semantics;
- authorized reuse of Account Success 360 components for common account context.

Required:

- TAS-specific fields, KPI sources, capability policy, and empty states;
- explicit AS ↔ TAS handoff and shared-account relationship;
- no leakage of commercial CS actions into technical authority.

### 7.3 Business Operations

Preserve:

- `businessops` projection → `bizops` runtime composition;
- command center, strategy, process, workflow, integration, data source, governance, metrics, and
  operations-center donors;
- existing runtime-closure tests.

Do not substitute Founder Ops for native Operations navigation. Do not collapse `ops` infrastructure
records into Business Operations.

## 8. L0-L5 coverage matrix

| Domain                        | L0         | L1                  | L2                  | L3        | L4        | L5                  |
| ----------------------------- | ---------- | ------------------- | ------------------- | --------- | --------- | ------------------- |
| Executive & Strategy          | `EXISTING` | `PARTIAL`           | `PARTIAL`           | `PARTIAL` | `PARTIAL` | `PARTIAL`           |
| Sales & Pipeline              | `EXISTING` | `PARTIAL`           | `PARTIAL`           | `PARTIAL` | `PARTIAL` | `PARTIAL`           |
| Revenue Operations            | `EXISTING` | `PARTIAL`           | `PARTIAL`           | `PARTIAL` | `PARTIAL` | `PARTIAL`           |
| Customer Success              | `EXISTING` | `EXISTING`          | `PARTIAL`           | `PARTIAL` | `PARTIAL` | `PARTIAL`           |
| Customer Support              | `EXISTING` | `PARTIAL`           | `PARTIAL`           | `PARTIAL` | `PARTIAL` | `PARTIAL`           |
| Marketing & Demand Generation | `EXISTING` | `PARTIAL`           | `PARTIAL`           | `PARTIAL` | `PARTIAL` | `PARTIAL`           |
| Finance & Billing             | `EXISTING` | `PARTIAL`           | `PARTIAL`           | `PARTIAL` | `PARTIAL` | `PARTIAL`           |
| Operations & Process          | `EXISTING` | `EXISTING`          | `PARTIAL`           | `PARTIAL` | `PARTIAL` | `PARTIAL`           |
| Product & Adoption            | `EXISTING` | `CONTRACT_REQUIRED` | `CONTRACT_REQUIRED` | `PARTIAL` | `PARTIAL` | `CONTRACT_REQUIRED` |
| Engineering & Delivery        | `EXISTING` | `PARTIAL`           | `PARTIAL`           | `PARTIAL` | `PARTIAL` | `PARTIAL`           |
| People & Talent               | `EXISTING` | `PARTIAL`           | `CONTRACT_REQUIRED` | `PARTIAL` | `PARTIAL` | `CONTRACT_REQUIRED` |
| Legal & Compliance            | `EXISTING` | `PARTIAL`           | `CONTRACT_REQUIRED` | `PARTIAL` | `PARTIAL` | `CONTRACT_REQUIRED` |

Interpretation:

- L0 is existing because the active route has server-side profile, direct-route denial, and
  projection-bound compose contracts. Deployed authentication is still outside this source audit.
- L3 and L4 are shared implementations. A shared surface is not proof of domain-specific data or
  action completeness.
- L5 remains partial or contract-required because source tests use mocks/in-process paths in several
  journeys and do not prove live retained-owner writeback for every domain.

## 9. Organization-aware variants

Every domain projection may vary presentation by:

- tenant and workspace;
- principal and membership;
- role and department;
- personal, team, and organization scope;
- operating profile, including product versus services;
- industry;
- organization size and lifecycle stage;
- geography, currency, and reporting period;
- connected systems and data readiness;
- entitlements and policy snapshot.

Variants may change labels, KPI definitions, thresholds, default views, grouping, and permitted
actions. They must not change authority.

Required KPI contract:

```text
metric id
+ semantic definition
+ source owner
+ projection/scope
+ time window
+ unit/currency
+ freshness
+ numerator/denominator where applicable
+ threshold policy
+ provenance/evidence
+ unavailable reason
```

Hardcoded KPI values in donors are not valid operational values. A metric with no authorized source
renders unavailable or unbound, never a plausible number.

## 10. Shared component boundaries

Extract or standardize only components that remove real duplication:

- shell group and navigation primitives;
- permission/restricted state;
- page and context header;
- scope selector;
- KPI strip with provenance and unavailable state;
- entity table, board, and detail frame;
- evidence and source badge;
- signal and risk list;
- state panels;
- Canvas mode frame;
- Twin handoff;
- approval decision;
- execution status and receipt;
- responsive drawer and compact navigation.

Keep domain semantics in domain packages:

- entity definitions;
- KPI meanings and thresholds;
- field visibility;
- workflows;
- capability references;
- role defaults;
- signal semantics;
- domain labels and terminology.

No shared component may fetch an unscoped domain payload or infer authorization from its props.

## 11. Donor-tree resolution

The canonicalization unit is **one view binding**, not a directory.

For each view:

1. identify the authorized route and manifest ID;
2. identify the runtime loader;
3. follow re-exports to the implementation file;
4. identify adapter and payload contract;
5. identify focused tests and production-fixture guards;
6. select one implementation owner;
7. retain compatibility re-exports only where imports still require them;
8. remove a duplicate only after importer and test evidence is updated.

Current evidence:

- generated runtime loaders import `domain-views`;
- many `domain-views` files re-export `l1` implementations;
- many `l1` files re-export `domain-views` implementations;
- Account Success donor-runtime tests intentionally exercise adapter files;
- BizOps runtime-closure tests prove route supplements;
- projection registry bindings still refer to numerous `l1` source paths.

Therefore, neither tree can be deleted wholesale.

## 12. Permissions and projection rules

Every request and mutation must resolve:

1. principal and session assurance;
2. tenant and workspace membership;
3. surface;
4. projection/domain;
5. personal, team, or organization scope;
6. resource and field policy;
7. action and capability policy;
8. retained owner;
9. idempotency key or immutable plan;
10. readback, evidence, and receipt.

Rules:

- server-produced navigation controls discoverability;
- the active route independently denies an ungranted direct URL;
- domain access does not imply action access;
- Founder and Business Operations receive broad access only through verified membership or signed
  entitlement, never role display text;
- client tenant/workspace headers are hints, not authority;
- cross-domain Twin coordination is the intersection of all relevant grants;
- field filtering occurs before payload delivery;
- admin and operator controls never appear in ordinary Work projections.

### 12.1 Founder/Business Owner domain switching

- A Founder or Business Owner may switch only among organizational domain Workbenches explicitly
  granted by One Access.
- A standard user remains in the assigned domain Workbench and receives no general-purpose domain
  switcher.
- Platform administrator authority does not automatically grant access to business domains.
- The selected domain updates navigation, data projections, Application Mode, Canvas, goals, KPIs,
  Twin context, and available actions as one authorized context transition.
- A frontend selector, route, query value, role label, or cached profile never grants a domain.
- Direct ungranted routes and forged active-domain values fail closed at the backend.
- Switching preserves principal, tenant, and workspace identity and produces an auditable event.

## 13. Required state model

Every shell group, Work view, entity detail, Canvas, and Twin facet must define:

- `loading` — preserve layout, announce progress, no fabricated values;
- `empty` — authorized and successfully loaded, with zero records;
- `unconfigured` — valid surface but missing connector, source, or setup;
- `restricted` — authenticated but not permitted;
- `not_found` — unknown or retired route/resource;
- `unavailable` — retained owner or Gateway cannot be reached;
- `malformed` — payload failed contract validation;
- `stale` — source is valid but beyond freshness policy;
- `ready` — authorized payload and provenance validated.

An empty state must not be used for a denial or outage. A fallback dashboard must not silently stand
in for an unresolved Work row.

Responsive requirements:

- desktop: persistent or compact common rail, content remains the primary surface;
- tablet: collapsible rail, no loss of scope or mode controls;
- mobile: inert modal navigation drawer, focus return, readable tables via cards or horizontal
  containment, and no hidden approval consequence;
- reduced motion must disable nonessential transitions;
- keyboard access must cover navigation, mode tabs, Canvas controls, and decisions.

## 14. Verification contract

### 14.1 Existing focused evidence to preserve

- shell: `ia-sidebar.test.tsx`, `ia-app-shell.test.tsx`, blueprint and stress tests;
- domain authority: `role-domain-resolver.test.ts`, cross-tenant isolation tests;
- Work routes: `app/workspace/work/[...view]/page.test.tsx`,
  `projection-route-loader.test.ts`, projection runtime tests;
- inventory/runtime: `domain-view-runtime-registry.test.ts`,
  `domain-view-runtime-resolver-stress.test.ts`, `domain-work-spec-reconciliation.test.ts`,
  `work-runtime-closure.test.ts`, workbook catalog tests;
- Account Success: dashboard, Account 360, CS Today, donor-runtime, and projection binding tests;
- Canvas: `canvas-surface.test.tsx`, interactive Canvas, template, and blank-workspace tests;
- Twin: `twin-work-surface.test.tsx`, Twin context, projection, chat, trace, and workspace-owner tests;
- execution: governed capability flow, receipt verifier, approval route, and governed-hop tests;
- zero fabrication: production fixture guards and empty-surface tests.

### 14.2 Required acceptance suites

For every canonical domain:

1. authorized entry resolves the expected default view;
2. an unauthorized direct route is denied;
3. Work menu contains only permitted views;
4. personal/team/organization scope is server-enforced;
5. loading, empty, restricted, unavailable, malformed, and stale states are distinct;
6. entity detail receives only allowed fields and actions;
7. Application → Canvas → Application preserves authority and selection;
8. Work/Canvas → Twin handoff preserves a signed or server-verifiable context envelope;
9. Twin proposal does not imply approval;
10. rejection creates denial evidence and no receipt;
11. approved execution is idempotent, reconciled, receipted, and read back;
12. mobile and keyboard behavior preserve all consequential information;
13. no fixtures or hardcoded operational metrics appear in blank or production paths.

Source-level unit tests are not sufficient for L5. At least one authenticated, retained-owner vertical
slice per action family must prove write, independent readback, reload, and receipt verification.

### 14.3 Spine Network publication acceptance

Publication is complete only when:

1. Plugin Marketplace and MCP Marketplace show the same `iw-spine-network` product identity;
2. both channel listings resolve to the same installation owner and logical Spine Network;
3. OAuth discovery and protected-resource metadata are valid from the published origins;
4. dynamic/public client registration binds `client_id`, redirect URIs, grant type, and scopes;
5. organization and workspace selection is restricted to verified memberships;
6. forged or mismatched client, organization, tenant, workspace, installation, and host identifiers
   fail closed;
7. the public listing, MCP descriptor, `tools/list`, and policy allowlist have exact 29-tool parity;
8. privileged internal and raw provider tools are absent;
9. installation progresses through consent, binding, hydration, and active readback;
10. degraded, revoked, failed, and expired clients disappear from effective discovery;
11. reconnect and revoke update both Marketplace readback and runtime access;
12. no secret or raw token is returned by a listing, status, configuration, or readback API;
13. one authenticated Plugin journey and one authenticated MCP-client journey pass in the target
    Marketplace environments;
14. publication evidence records listing/version, host review status, endpoint health, OAuth client,
    organization/tenant/workspace binding, scopes, tool parity, and revocation proof.

## 15. Freeze blockers

The common shell cannot be declared frozen until:

1. `WORKBENCH_SHELL`, blueprint sidebar, and `domain-shell-ia` agree on My Twin and fixed groups;
2. default and legacy sidebar variants have an explicit migration decision;
3. server-produced Work navigation is the only effective Work menu.

Domain navigation cannot be declared frozen until:

4. the 18 package projections, 15 external-surface catalog entries, 13 domain-shell IDs, and 12
   business domains have an explicit alias/ownership table;
5. `cs` versus `account-success` ownership is resolved;
6. `operations` versus `businessops`/`bizops` versus `ops` ownership is resolved;
7. `product`, `productengineering`, and `product-engineering` ownership is resolved without
   presenting fallback as parity;
8. People and Legal receive formal domain manifest contracts.

Application and Canvas cannot be declared frozen until:

9. one route/query contract owns mode and return state;
10. durable Canvas persistence and conflict/readback behavior are defined;
11. domain canvases are bindings, not labels in an IA-only array.

Twin cannot be declared frozen until:

12. `/workspace/twin` is confirmed as the single durable state owner;
13. embedded panels and `UnifiedWorkbench` state become clients of that owner;
14. role/domain handoff, memory, plan, approval, execution, and continuity share one scoped envelope.

L5 cannot be declared complete until:

15. each action family names the retained backend owner;
16. policy denial, idempotency, reconciliation, receipt verification, and reload readback pass against
    an authenticated environment.

Spine Network Marketplace publication cannot be declared complete until:

17. the catalog represents Plugin and MCP as channels of one `iw-spine-network` product;
18. stale packaging claims are reconciled with the current OAuth2, PKCE, governed-action, endpoint,
    and `private_alpha` runtime contracts;
19. `client_id` and `organization_id` are bound to verified installation and membership authority;
20. the legacy synthetic-tenant/direct-token plugin install path is retired from canonical entry;
21. external Plugin and MCP Marketplace publication, installation, readback, revocation, and tool
    parity are evidenced.

## 16. Refinement sequence

1. Freeze the 12-domain alias and ownership table.
2. Reconcile shell grammars and make My Twin one first-class fixed destination.
3. Make server-authorized Work navigation the only effective menu.
4. Reconcile one view at a time across package descriptor, SSOT inventory, route, runtime loader,
   adapter, and test.
5. Preserve and standardize Account Success, Technical Account Success, and Business Operations.
6. Freeze Application/Canvas authority and return-state contracts.
7. Freeze the single Twin route, context envelope, and durable owner.
8. Add People and Legal manifests and resolve native Product ownership.
9. Replace hardcoded KPI/Canvas donor values with source-bound unavailable/empty behavior.
10. Reconcile Spine Network packaging and publish the same product through Plugin and MCP Marketplace
    channel projections.
11. Verify one narrow governed vertical slice before expanding Platform wiring.

No broad Platform wiring, donor deletion, or independent domain application shell is authorized
before these gates close.
