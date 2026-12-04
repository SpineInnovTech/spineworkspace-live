# ADR-2026-12-02-02: Spine Fabric becomes an application; domain packages compose the customer product

**Status:** Accepted (founder direction and decisions, 2026-12-02). **Partially superseded (2026-12-02):** founder
decision 1 (One Auth on Neon Auth) is superseded by ADR-2026-12-02-04 — Clerk is the canonical identity authority
behind One Auth and Neon Auth is a transitional compatibility path. Decisions 2–5 and the Decision section stand.
**Evolves:** ADR-2026-11-26-05 (six applications), ADR-2026-11-27-02 decision 3 ("One Domain = Human Workbench +
Platform"), ADR-2026-11-25-02 (Spine-owned services shown under Platform Capabilities), and the Spine Fabric Store
placement in `docs/plans/2026-12-02-pure-platform-completion.md` (module of `apps/platform`).
**Unchanged:** experience layers hold no business logic, persistence or credentials (ADR-2026-11-26-05 decision 4);
one canonical backend behind the Gateway; one role-aware Twin; one MCP pool per organization (ADR-2026-11-17-02);
UI calls through `spine.invoke` in `@spineworkspace/sdk` (ADR-2026-11-27-02); role-scoped Console (ADR-2026-12-02-01).

## Context

The Console currently carries two different jobs: managing integrations and capabilities, and maintaining business
context, data, knowledge, memory and continuity. The UX Pilot freeze already treats the second as its own product
(the Spine Fabric Store screens use their own frame), and customers buy outcomes per business domain, not seven
separate applications. The founder's direction: build applications independently, package them by domain, distribute
them through Marketing and the Product Marketplace.

## Decision

1. **Seven shared applications plus independent Human Workbenches.**

   | Application | Directory | Job | Exists today |
   | --- | --- | --- | --- |
   | Platform Console | `apps/platform` | Connect, configure, activate, govern and operate the organization's integrations and capabilities | yes |
   | Spine Fabric | `apps/spine-fabric` | Maintain business context: records, entities, relationships, projections, events, objects, vectors, knowledge, memory, continuity, triage, lineage, schemas, search, data governance | **new** |
   | Platform Admin | `apps/admin` | Internal operator console | yes |
   | Agentic Home | `apps/agentic-home` | Twin, agents, models, skills and workflows in use | yes (placeholder) |
   | One Auth | `apps/one-auth` | Sign-in, organization resolution, onboarding, entitlement-aware routing | **new** (today inside `apps/web`) |
   | Marketing | `apps/marketing` | Public product, solutions, marketplace, pricing, signup | yes |
   | Documentation | `apps/docs` | Customer and developer documentation | yes |
   | Human Workbench | independent domain repositories | Where people do domain work (13 domains) | `account-success`, `human-workbench` |

   The distinction: Human Workbench is where people work; Agentic Home is where AI works; the Console is where
   integrations and capabilities are managed; Spine Fabric is where context is maintained. Spine Fabric is a view
   onto the canonical backend (Adaptive Spine, memory, continuity), never a second data platform.

2. **The Console is the control plane; Spine Fabric is the context plane.** Modules move by that rule:

   | Module today in `apps/platform` | Goes to |
   | --- | --- |
   | Memory & Knowledge, Memory Planes & Triage, Book of Records & Spine Fabric, Context Bundles & Projections, Files & Media, Continuity & Checkpoints, Spine Fabric Store (PLT-SFS-*) | **Spine Fabric** |
   | Connector, MCP and plugin marketplaces; AI hosts; Integration, Activation and Configuration Managers; routes and mappings; Capability Fabric & MCP Pool | Console |
   | Approvals & Execution, Governance Policies, Hermes Executions, Fortress Audit | Every customer application, for its own scope (founder decision 3); the Console keeps the organization-wide views |
   | Observability & Health | Console |
   | Pipelines & Event Backbone | Console runs pipelines; the **Event Store** view of their output is Spine Fabric |
   | Developers (API keys, webhooks, logs), Organization & Workspaces, Members & One Access, Security, Billing & Metering | Console (organization administration) |

   Spine Fabric's "Data Governance" (access, retention and integrity of data) is distinct from the Console's action
   governance (what people and agents may do). Each keeps its own name to avoid a second "Governance".

3. **Domain packages compose the product.** A domain package is the existing `DomainProductManifest`
   (`packages/workbench-config/src/domain-product-manifest.ts`) extended, not a new registry service. It gains
   `applications` (references to the domain Human Workbench and the shared apps, never copies), `marketing`
   (slug, route, availability), `commercial` (entitlement and pricing reference; today in
   `domain-pricing-contract.ts`) and `skills`. Manifests are published through the existing `spine-marketplace`
   catalog (`SPINE_MARKETPLACE_REPO_URL`); the Platform resolves publication and entitlements. The other proposed
   registries (application, connector, MCP, skill, workflow, schema, entitlement, policy, deployment) extend
   existing contracts: `config/platform-bindings.yaml` and `config/deployments/` (applications, deployments), the
   Unified MCP Registry (MCP, capabilities), `connector-contracts` (connectors), `spine-schema` (schemas),
   `rbac`/One Access (policies).

4. **One shared application shell** (`packages/app-shell`, new) gives Console, Spine Fabric, Agentic Home and the
   domain Workbenches one topbar, application and domain switcher, organization/workspace context and status bar,
   as the UX Pilot freeze's "Shared Application Shell" note specifies. The switcher lists only activated domains and
   applications the person is entitled to. Each application stays independently deployed.

5. **Marketing reads published package metadata** instead of a hard-coded catalog. (Today's
   `apps/marketing/lib/platform-app-links.ts` is hard-coded; it becomes a reader of the published manifests.)

6. **Proposed packages map to existing ones**, no duplicates: `frontend-sdk` is `@spineworkspace/sdk`;
   `spine-contracts` is `@spineworkspace/contracts` (with `context-contracts`, `projection-contracts`);
   `domain-contracts` is `@spineworkspace/workbench-config`'s domain modules; `projection-client` is
   `projection-contracts` + `projection-engine`. Only `app-shell` is new.

## Founder decisions (2026-12-02)

1. ~~**One Auth stays on Neon Auth.** ADR-2026-11-27-01 stands and Clerk stays superseded. "One Auth" is the product;
   Neon Auth is its provider.~~ **Superseded by ADR-2026-12-02-04 (founder ruling, same day):** One Auth is the
   product and Clerk is its provider; Neon Auth remains only as a transitional path until an approved migration.
2. **`apps/web` becomes `apps/one-auth`:** identity, onboarding and the application launcher. Its workbench routes
   retire in favour of the domain repositories, and the Console's retired domain URLs resolve the domain package's
   entry host (for Account Success, `cs.spineworkspace.com`) instead of `apps/web` paths.
3. **Governance in all applications; authentication wiring deferred.** Approvals, policies, Hermes executions and
   audit are a shared capability: every customer application shows them for its own scope through shared components
   (approval queue, decision card, audit trail) over the Gateway's governance operations. There is one authority
   (Govern, Hermes, Fortress behind the Gateway) and no application keeps its own. The Console keeps the
   organization-wide policy and audit views. Authentication is not wired into the new applications and moved modules
   now: until it is, they render the signed-out or unavailable states and read no customer data. Nothing bypasses
   One Auth, and no fixture stands in for live data.
4. **Account Success is proven read-only now.** Its package manifest is published and One Auth, Agentic Home, Spine
   Fabric and the Console are wired around it; the frozen Account Success Workbench is linked through the manifest's
   entry host and not modified until the YC demo freeze lifts.
5. **One builder per surface.** Unchanged from the Pure Platform plan's decision 1: the Lovable app is a design
   reference, not a second implementation of these applications.

## Consequences

- The Pure Platform plan re-baselines after acceptance: Spine Fabric gets its own steps (scaffold, move the
  context modules with redirects as in step 3, port its UX Pilot screens), and the app shell precedes page ports.
- The UX Pilot freeze section "07 — Spine Fabric Store" and the six screens added on 2026-12-02 become Spine
  Fabric's design of record; its shell note gains Spine Fabric in the application switcher.
- Deployment: `apps/spine-fabric` and `apps/one-auth` need Worker names, hosts and deployment-ownership entries.
  Nothing deploys and no DNS changes without founder approval.
- **One design system for every customer application** (founder, 2026-12-02): primary `#0176D3` (hover `#0B5CAB`),
  navy `#032D60`, ice blue `#EAF4FF`, canvas `#F5F7FA`, white `#FFFFFF`, Inter, applied through tokens only. The
  shared app shell (plan step 5) puts these into `@spineworkspace/design-system` and supersedes the palette in
  `docs/canonical/UI-UX-REFERENCE-GUIDE.md` (blue `#00A1E0`, navy `#0F172A`). The UX Pilot freeze's token note still
  says canvas `#F3F6F9`; the founder's later value `#F5F7FA` is the one implemented.
- Screens are tracked in the Master Screen Registry (`config/screens/`, report `docs/frontend/screen-registry.md`),
  which cites the UX Pilot design of record, the page that serves each screen today and its page contract.
- Execution order: `docs/plans/2026-12-02-pure-platform-completion.md`, "Re-baselined steps".
