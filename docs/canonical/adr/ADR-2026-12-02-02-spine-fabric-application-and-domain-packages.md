# ADR-2026-12-02-02: Spine Fabric becomes an application; domain packages compose the customer product

**Status:** Proposed (founder direction 2026-12-02; open decisions below must be settled before code moves)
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

## Decision (proposed)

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
   | Approvals & Execution, Governance Policies, Hermes Executions, Fortress Audit, Observability & Health (action governance and operations) | Console (open decision 3) |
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

## Open decisions (founder)

1. **One Auth provider.** The direction says "Clerk authentication". ADR-2026-11-27-01 (accepted) made **Neon Auth**
   the canonical sign-in and superseded Clerk; the MCP OAuth hand-off and Console sign-in (PR #895, ADR-2026-11-20-01)
   are built on it. Recommendation: keep Neon Auth behind the One Auth name unless there is a specific reason to
   switch; the provider is an implementation detail of One Auth.
2. **`apps/web` after the split.** It hosts One Auth, onboarding and a legacy workbench (`/workspace/...`). Proposal:
   it becomes `apps/one-auth` (identity, onboarding, launcher); its workbench routes retire in favour of the domain
   repositories. Consequence: the Console's retired domain URLs (step 3) should resolve the domain package's entry
   host (for Account Success, `cs.spineworkspace.com`) instead of `apps/web` paths.
3. **Action governance placement.** Confirm approvals, policies, Hermes executions and audit stay in the Console
   (recommended: they govern capabilities and actions, the Console's job), with Agentic Home and Workbenches showing
   only the decision card in context.
4. **Account Success first, while frozen.** The end-to-end proof starts with Account Success, but
   `NirmalPrinceJ/account-success` is `editable: false` during the YC demo. Either the proof connects it read-only
   through the SDK and manifest, or it waits until the freeze lifts.
5. **One builder per surface.** The Lovable app (`archive-to-app-bridge-85`) is building a combined five-app preview
   and preparing upstream patches for this repository. Founder decision 1 of the Pure Platform plan already makes it
   a design reference; confirm it stops producing application code for these surfaces.

## Consequences

- The Pure Platform plan re-baselines after acceptance: Spine Fabric gets its own steps (scaffold, move the
  context modules with redirects as in step 3, port its UX Pilot screens), and the app shell precedes page ports.
- The UX Pilot freeze section "07 — Spine Fabric Store" and the six screens added on 2026-12-02 become Spine
  Fabric's design of record; its shell note gains Spine Fabric in the application switcher.
- Deployment: `apps/spine-fabric` and `apps/one-auth` need Worker names, hosts and deployment-ownership entries.
  Nothing deploys and no DNS changes without founder approval.
- Execution order (founder checklist, mapped): (1) accept this ADR; (2) finish React alignment; (3) shared app shell;
  (4) scaffold Spine Fabric and move the context modules; (5) extend the domain manifest and publish the Account
  Success package; (6) Marketing reads it; (7) split One Auth from `apps/web` with entitlement-aware routing;
  (8) prove the Account Success package end to end; (9) repeat with Business Operations, then the remaining domains.
