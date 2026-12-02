# Spine Workspace — Repository and Project Structure

## Decision and scope

Decision date: **5 November 2026, Asia/Kolkata**. The user requires separate projects/repositories for the customer Workbench and Platform. Smaller supporting applications may share a repository. The [final stack](final-stack.md) remains customer Workbench through Lovable, other web applications through Vercel, and authoritative backend services on Cloudflare.

Use **four primary repository boundaries**. Workbench and Platform must each install, build, test and release from their own checkout. Supporting apps and backend services may each use a bounded internal workspace. Neither workspace may pull the two primary applications back into a product-wide monorepo.

Names below are proposed target names, not claims that repositories have been created or renamed. Reuse an existing suitable repository identity where possible. This document specifies the split and migration gates; no source extraction, project relinking, DNS cutover or live deployment is represented as completed.

## Target repository map

| Target repository | Scope | Builder / delivery | Release boundary |
|---|---|---|---|
| `spineworkspace-workbench` | Customer Workbench, Application Mode, Canvas Mode, the one role-aware Twin experience, Work/context presentation and human approval UX | Lovable workstream; record the selected hosting target in deployment configuration | Dedicated repository, project connection, dependencies, CI and frontend release |
| `spineworkspace-platform` | Customer Platform, Integration Manager, customer connector/MCP marketplaces, activation and organization administration | Vercel | Dedicated repository and primary Vercel application project |
| `spineworkspace-support-apps` | One Auth, One Access, operator consoles, documentation and other genuinely small supporting web apps | Vercel | One shared source repository; independent deployable app roots where needed |
| `spineworkspace-services` | Gateway, authoritative access operations, integrations, intake, context, projections, Twin orchestration, governance, execution, MCP and continuity | Cloudflare | One backend repository with independently mapped service deployments and dependency-aware builds |

The existing `spineworkspace-live` repository can remain the service/source home while frontends are extracted. Renaming it is optional after the migration proves stable. Avoid creating an empty new backend repository and duplicating the full backend merely to match the proposed name.

Repository, deployment and permission boundaries are different. A repository controls source ownership. A deployment has its own build/runtime/environment. Permissions determine who can invoke an operation or see data. Combining small app source does not combine their sessions, audiences, credentials or administrative powers.

## Exact build list for the four projects

Use **four source projects/repositories**. A source project is not the same as one deployment: the two main frontends each have their own application project; grouped support apps may retain several Vercel deployment projects; the backend repository contains the existing separately deployable Cloudflare services. A build document names a capability scope, not automatically a repository.

### Project 1 — Customer Workbench — Lovable

Proposed source: `spineworkspace-workbench`. Build these together as one customer application:

1. Unified customer shell, navigation, granted role/domain/workspace views and Platform/access links.
2. Human Workbench and exactly one dynamically role-aware Twin experience.
3. Application Mode and its configured business/domain views.
4. Canvas Mode, durable collaborative documents/artifacts and supported human/Twin edits.
5. Business Context and entity/relationship/evidence presentation.
6. Work inbox, objectives, tasks/assignments, commitments, decisions and outcome tracking.
7. Goals, KPIs and operational metric presentation using the approved definitions and source-backed values.
8. Twin conversations, bounded context, specialist delegation visibility and intervention/escalation UI.
9. Exact action-plan review, verified human approval, execution timeline and accepted outcome evidence.
10. Authorized personal/contextual memory interaction and review links to the canonical owner.
11. Work/session continuity, checkpoints, supported handoff/resume and secure cross-app returns.

These belong to the same Workbench UI project. Twin is a capability within this shared product experience; it is not another frontend repository. The backend owners for all of these are in Project 4.

### Project 2 — Customer Platform — Vercel

Proposed source: `spineworkspace-platform`. Build the following nine groups together in one customer Platform app and primary Vercel project. The complete contracts are in [platform.md](platform.md), with stable page IDs and a [target operation manifest](platform-page-manifest.json).

- **Overview:** Platform Overview (PL01); Administrative Activity & Notifications (PL02).
- **Organization & Access:** Organization & Operating Model (PL03); Workspaces & Business-Account Scopes (PL04); Teams, Members & Invitations (PL05); Roles & Effective Access (PL06); Security & Enterprise Access (PL07).
- **Connections & Hosts:** Integration Manager (PL09); AI Hosts & Connected Estate (PL10); Connections, Provider Accounts & Consumer Bindings (PL11); Connector Marketplace (PL12); MCP Marketplace (PL13); Activation Hub (PL14); MCP Pool & Capability Routing (PL15).
- **Capabilities & AI:** Capability Manager (PL16); AI Models & Model Routing (PL17); Agents & Delegation (PL18); Skills, Plugins & Domain Packages (PL19); Sentinel Signals & Monitoring Rules (PL20); Adaptive Tuning (PL21).
- **Data & Continuity:** Business Context & Coverage (PL22); Base Spine & Schema Releases (PL23); Mappings & Identity Resolution (PL24); Data Quality & Provenance (PL25); Knowledge & Retrieval (PL26); Memory & Review (PL27); Continuity & Handoffs (PL28); Goals, Objectives & Metric Definitions (PL39).
- **Automation:** Automations & Workflows (PL29); Pipelines & Hydration (PL30); Schedules, Events & Run History (PL31).
- **Governance:** Policies & Controls (PL32); Administrative Changes & Approvals (PL33); Audit & Evidence (PL34).
- **Operations & Commercial:** Health & Observability (PL35); Usage, Budgets & Limits (PL36); Billing & Subscription (PL37); Data Lifecycle, Export & Retention (PL38).
- **Developer & Configuration:** Environments & Configuration Releases (PL08); APIs, Service Identities & Webhooks (PL40); Spine Tools & Host Publication (PL41); Application Settings & Support (PL42).

Integration Manager, Connector Marketplace, MCP Marketplace and Activation Hub are explicit modules here. Customer-managed hosts, provider accounts, consumer bindings and tenant routing controls use this same app. They share one shell and the existing authoritative service records; their separate build prompts do not create additional frontend projects.

### Project 3 — Supporting Apps — Vercel

Proposed source: `spineworkspace-support-apps`. Group these smaller applications in one source repository:

1. **One Auth:** sign-in, signup, recovery, authentication/assurance steps, membership selection and secure continuation.
2. **One Access:** personal identity/profile, organization memberships, current roles/scopes, sessions/devices where supported, connected hosts, consents/grants and access history.
3. **Platform Console:** internal tenant/service operations, service/binding inventory, infrastructure release visibility, approved recovery, incidents, global catalog/publisher lifecycle, internal agent/model/runtime diagnostics and capacity/health.
4. **One Access Console:** internal identity/access policy, clients/audiences, grants, consent/revocation, support-access controls and access diagnostics.
5. **Documentation/support web application:** user/admin/developer documentation and shared help surfaces, when an app is needed.

One Auth and One Access can share an access application root if current sessions/routes support it. The two operator consoles can share an operator root while retaining their distinct scopes. Keep documentation separate where useful. These are source-grouping options, not a mandate to consolidate live applications or put every surface under one Vercel project. Record actual app roots/deployments and preserve server-enforced customer/operator separation.

### Project 4 — Shared Backend Services — Cloudflare

Proposed source: `spineworkspace-services`; retaining the existing backend repository during extraction is acceptable. Keep these logical responsibilities together in the backend source boundary, mapped to existing service/package owners:

1. API Gateway, verified ingress, request validation, tenant/workspace/resource resolution and scoped service routing.
2. Approved identity integration and One Access authority: membership, grants, consent, clients/service identities and revocation.
3. Tenant, organization, workspace and lifecycle administration.
4. Versioned configuration, package/schema compatibility and activation coordination.
5. Integration Manager operations, provider/host discovery metadata, connection intents, provider-account records and consumer bindings.
6. Managed Connectors runtime, authorized source reads, sync/checkpoints, provider-event admission and approved managed execution adapters.
7. Connector/MCP catalog metadata and tenant installation lifecycle.
8. Private MCP Pool and semantic capability/route resolution.
9. **Spine Tools MCP:** the approved public semantic tool interface delegating to shared Work/context/governance owners.
10. **Continuity Bridge:** scoped context boundaries, transport/delivery, checkpoints, approved execution-package handoff, same-Work resume and outcome return.
11. Loader/normalizer/pipeline, mappings, source admission, hydration, data quality and governed canonical promotion.
12. Base Spine, canonical entities/relationships, identity resolution, provenance and accepted business outcomes.
13. Business Context, metric computation and the sole canonical SharedWorkbench Projection Engine.
14. Knowledge ingestion/retrieval/index lifecycle and scoped memory staging/review/promotion.
15. Twin orchestration, registered specialist agents, bounded agent runtime, observation signals/Sentinels and approved model/inference adapters.
16. Work/task/workflow/scheduler ownership and durable run/event coordination.
17. Govern policy and exact-plan approval authority; Hermes/approved execution, provider readback and reconciliation.
18. Telemetry, audit/evidence, trusted usage metering, billing/entitlements, exports/retention and approved operational administration.
19. Versioned client-safe API schemas, event contracts and SDK/type artifacts consumed independently by the other projects.

These are logical responsibilities, not an instruction to create nineteen new Workers. The [service map](service-map.md) retains the pinned directory/route inventory and identifies actual mapping work. Existing stores, approved identity/model providers and managed credential custodians remain configured dependencies; no browser app receives backend secret or database authority.

### Names that cross projects

| Named capability | UI owner | Backend owner |
|---|---|---|
| Twin Workbench | Project 1 | Project 4: Twin/Work/context/projection/governance services |
| Integration Manager | Project 2 | Project 4: connection/registry/configuration/activation owners |
| Connector Marketplace and MCP Marketplace | Project 2 | Project 4: catalog/installation/connection/capability owners |
| Managed Connectors | Project 2 for customer management; Project 3 for operator diagnostics | Project 4; approved host/provider retains credentials |
| Activation Hub | Project 2 | Project 4: coordinator and step owners |
| One Auth and One Access | Project 3 | Project 4 and the approved configured identity provider |
| Platform Console and One Access Console | Project 3 | Project 4: explicitly scoped operational/access handlers |
| Spine Tools MCP | Project 2 for tenant setup; Project 3 for global operator publication | Project 4: approved public protocol/semantic interface |
| Continuity Bridge | Project 1 for resume; Project 2 for customer administration; Project 3 for operator diagnostics | Project 4: one shared continuity authority |

Customer Platform exposes the tenant’s administrative operations. Platform Console exposes separately authorized internal operations. A module may link to another app’s canonical view without copying its state or creating a new backend. Keep each actual command’s handler/writer/permission recorded in the service map.

## Canonical UI and service ownership

Each capability must have one canonical UI implementation and one authoritative backend owner. A deep link from another surface may expose that capability without copying its UI or state machine.

| Capability / surface | Canonical frontend repository | Backend repository |
|---|---|---|
| Customer Workbench and Twin UX | `spineworkspace-workbench` | `spineworkspace-services` |
| Application Mode and collaborative Canvas | `spineworkspace-workbench` | `spineworkspace-services` |
| Human action review/approval in Workbench | `spineworkspace-workbench` | `spineworkspace-services` for exact-plan approval authority |
| Customer Platform and organization settings | `spineworkspace-platform` | `spineworkspace-services` |
| Integration Manager | `spineworkspace-platform` | `spineworkspace-services` |
| Customer Connector Marketplace and MCP Marketplace | `spineworkspace-platform` | `spineworkspace-services` |
| Activation Hub customer setup | `spineworkspace-platform` | `spineworkspace-services` |
| Capability, model, knowledge/memory, automation and pipeline administration | `spineworkspace-platform` | The existing owners in `spineworkspace-services` |
| Customer governance, audit, billing and usage views | `spineworkspace-platform` | The existing owners in `spineworkspace-services` |
| One Auth and One Access | `spineworkspace-support-apps` | Approved identity integration and authoritative services in `spineworkspace-services` |
| Platform Console and One Access Console | `spineworkspace-support-apps` | Separately authorized operational owners in `spineworkspace-services` |
| Documentation and small public/supporting web apps | `spineworkspace-support-apps` when consolidation is useful | `spineworkspace-services` only where an operation is required |
| Spine Tools MCP and private MCP Pool | Administration in Platform or operator consoles | `spineworkspace-services` |
| Continuity Bridge | Work/resume UX in Workbench; administration in Platform/consoles | `spineworkspace-services` |
| Managed Connectors | Connection/setup UI in Platform | `spineworkspace-services`, with approved provider/host credential custody |

Marketplace and activation build documents remain complete capability specifications, but their customer UI should be implemented as modules/routes of the Platform project. They do not each require another repository or deployment. Where an existing dedicated origin must remain compatible, map it to the canonical implementation through an explicit supported route or redirect; avoid maintaining duplicate setup workflows.

The supporting-apps repository contains auth/access and operator surfaces with distinct authorization rules. Existing app roots may remain separate. Consolidating two app roots into a single shell is optional and requires preserving route, audience, session and release behavior. Shared repository membership is never sufficient reason to expose internal console pages to customer sessions.

## Workbench repository contract

The Workbench repository contains the customer frontend, required frontend configuration, assets, tests, typed API clients and pinned contract dependencies. It must build without a checkout of Platform, support apps, backend services or the old monorepo. Avoid parent-directory imports, cross-repository workspace aliases and build steps that clone private backend source.

Keep the unified shell and one role-aware Twin. Frontend state supports interaction and collaboration; canonical context, access decisions, approvals and effect verification remain at the Cloudflare service owner. The frontend consumes the SharedWorkbench contract and approved action/continuity APIs. Platform and access navigation use configured application origins and secure continuation references.

Lovable currently links a project to one repository and synchronizes one active branch at a time. Its Git sync creates a new repository; its documented route for starting from existing code is Upload code followed by Git sync. During extraction, use the actual supported project link or import flow and record the resulting repository identity. Do not promise that an arbitrary existing repository can simply be attached through Git sync. [Lovable Git integration][RS_LOVABLE]

An existing Lovable project and its linked repository may already be the right destination. Reconcile that relationship before creating another project. Preserve the agreed review/promotion policy and keep the build tool's active editing branch distinct from the question of which revision is approved for production.

## Platform repository contract

The Platform repository contains the tenant-scoped Platform app and its customer administration modules. Integration Manager, marketplaces and Activation Hub share its shell, navigation, API adapter conventions and design system. They reference the same Cloudflare account, binding, installation, configuration and activation records.

Keep Platform independent from the Workbench's source and release cycle. It consumes versioned public contracts and configured links to Workbench/access. It must not import Workbench components through a filesystem path or depend on the latest Workbench branch to compile. Conversely, an administrative UI change must not force a customer Workbench rebuild.

A thin Vercel application adapter can handle rendering, session integration and transport. Authoritative access, connection lifecycle, policy, canonical data, execution and continuity remain on Cloudflare. Moving Platform to a repository does not move all old application API handlers into its backend by default; classify those handlers by responsibility first.

## Supporting applications repository contract

Group the smaller applications in one repository with explicit app roots, owners and deployment configuration. A reasonable initial source grouping retains separate access, console and documentation app areas, with existing One Auth/One Access or console sub-apps preserved where that minimizes migration risk. Do not introduce another complete Workbench or Platform shell here.

Vercel supports multiple projects connected to one repository, with the relevant app root selected for each project. Use this for the smaller grouped applications when separate origins, release cycles or runtime settings are required. [Vercel projects][RS_VERCEL_PROJECTS] [Vercel grouped application builds][RS_VERCEL_MONOREPOS]

Record for each deployable app: repository path, project identity, runtime/framework, domain, approved environment bindings, auth audience, build/install command, contract version, CI checks and rollback revision. A repository can have more than one deployable project. A new menu page does not automatically require another project.

Internal workspace dependencies are acceptable inside this repository when their dependency graph and build contexts are explicit. Keep access UI and console UI packages frontend-safe. A shared package must not import a service database client, runtime secret binding or privileged policy implementation into a browser bundle.

Public marketing or portfolio sites can join this grouping when they are small and migration is useful. Existing independent public-site repositories need not move merely to reduce the repository count. Native desktop/mobile packaging is also a separate decision; the web split does not silently replace native distribution with a Vercel app.

## Backend services repository contract

Keep the Cloudflare services together initially. A source repository containing multiple services is compatible with this decision: the requested separation concerns independently built product applications, while a bounded backend workspace can retain the services' real internal dependencies.

Preserve one authoritative owner for each operation in [service-map.md](service-map.md). Services may share internal server packages and schemas. Each deployable service retains its named entrypoint, environment/binding map, migration ownership, release checks and rollback identity. Changes to a shared backend package must trigger the affected service checks; an unrelated frontend change must not redeploy every service.

Spine Tools MCP, private MCP Pool, Integration Manager backend operations and Continuity Bridge remain here. Their UI projects are clients. Do not create a public Integration Manager MCP server or duplicate Bridge authority to mirror repository names.

Approved identity, data stores, model providers and managed credential custodians remain configured dependencies. Where source currently places a business API or connector runtime under an app directory, trace its runtime requirements and move or adapt its authoritative operation to the correct Cloudflare owner. A source-file move does not make a Node-dependent handler Cloudflare-compatible.

## Sharing contracts and design without a product monorepo

Use an API boundary for runtime behavior and versioned artifacts for shared build-time contracts. Each shared artifact has one authoring owner and a deliberate consumer update process.

| Shared concern | Authoring owner | Consumer contract |
|---|---|---|
| API schemas, error envelopes and event contracts | Backend services repository | Versioned schema/release artifact with compatibility checks |
| Frontend-safe typed SDK/client | Backend contract release process | Pinned package or reproducibly generated client snapshot in each frontend repository |
| Entity/projection/Work/approval/continuity data types | Existing authoritative contract owner in services | Exported client-safe schemas; no server implementation import |
| Design tokens and reusable UI primitives | Platform repository as initial UI artifact owner | Versioned frontend-only package or generated token snapshot, compatible with each consumer's actual framework |
| Business policy and resource authorization | Backend services | Evaluated through authenticated APIs; frontend hints do not become an authority copy |
| App origins and environment routing | Each deployment's approved configuration | Logical destination identifiers resolved through validated environment profiles |

An additional shared-code repository is not required initially. The services repository can publish contract artifacts, and Platform can publish frontend-only design artifacts. Extract a dedicated package repository later only if ownership or release needs justify it.

Verify that Lovable, Vercel and CI can actually obtain a selected private package through supported credentials. If that is unavailable, generate the permitted client/types/tokens into each consumer from a versioned source artifact and record its version/digest. Generated snapshots are acceptable when regeneration is reproducible and manual divergence is prevented. Do not copy backend business logic or privileged policy into those snapshots.

Pin versions and commit lockfiles. Avoid floating branch dependencies, cross-repository `workspace:*` references, sibling directory imports and implicit build-time downloads of unrelated source. Local workspace references remain valid inside the supporting-apps or backend repository if those dependencies are part of that same checkout.

Backend changes should preserve compatible consumer contracts while independently released frontends upgrade. For a breaking contract change, publish the new version, support the required transition window and retire the old contract only after its consumers have migrated. Do not require atomic commits across the four repositories as the routine release strategy.

## Source-to-target migration inventory

The paths below refer to the previously inspected `spineworkspace-live` baseline. They are extraction candidates to revalidate against the actual checkout, not evidence that the split has occurred.

| Source area | Target | Migration requirement |
|---|---|---|
| Customer UI under `apps/web` | Workbench repository | Extract actual serving UI and its transitive frontend dependencies; preserve current route and Work/context behavior |
| Server handlers and connector runtime under `apps/web` | Classify: Cloudflare service owner or necessary thin app/session adapter | Trace authority, secrets, Node/runtime dependencies, callbacks and consumers before relocation |
| `apps/platform` | Platform repository | Standalone build configuration, explicit packages, same customer route/service contracts |
| Customer setup UI under `apps/connector` and `apps/activation` | Platform modules | Consolidate canonical customer routes and shared records; retire duplicate routes only after equivalent behavior/redirects are verified |
| `apps/auth`, `apps/one-access` | Supporting-apps repository | Preserve distinct identity/session/consent contracts and secure continuation; one source owner for each screen |
| `apps/platform-console`, `apps/one-access-console` | Supporting-apps repository | Separate operator access and app/deployment boundaries as required |
| `apps/docs` and small public/supporting apps | Supporting-apps repository where appropriate | Preserve route/link ownership and avoid disrupting established independent sites without need |
| `services/*` | Backend services repository, initially the retained source repository if useful | Preserve service bindings, internal package graph, state/migration owners and release identity |
| MCP implementation under an app/package path | Backend services or a deliberately versioned host client artifact | Classify protocol/server behavior separately from presentation; keep the public/internal boundary |
| Shared `packages/*` | Backend-internal package or deliberately released client/UI artifact | Classify exports and dependency graph; never copy the entire packages tree into every frontend |
| Root CI/build/configuration and instructions | The owning target repositories | Each repo gets required build scripts, lockfiles, instructions, fixtures and configuration templates without secrets |

Carry forward applicable repository instructions, licensing and source provenance. Preserve extraction lineage through retained history or a documented source revision/change record using the supported migration process. Keep destination branches reviewable; this design does not require rewriting or deleting the original repository's history.

## Migration order and concrete gates

| Stage | Deliverable | Completion evidence |
|---|---|---|
| 1 — ownership audit | Serving route/project inventory and transitive dependency map | Every page, handler, package, callback and state owner has one recorded destination |
| 2 — contract boundary | Client-safe schemas/SDK, origin configuration and frontend dependency closure | Workbench/Platform no longer require backend source or sibling app source to build |
| 3 — standalone Workbench | Dedicated Lovable-compatible project/repository | Clean checkout builds; real scoped context, proposals/approval and Work continuity use Cloudflare contracts |
| 4 — standalone Platform | Dedicated Vercel project/repository with administration modules | Clean checkout builds; connection, activation and Workbench/access handoffs work |
| 5 — grouped support apps | Explicit app roots/projects and permissions | Auth/access/console routes work independently and operator scope remains separate |
| 6 — service source cleanup | Backend-only serving/source ownership with required internal packages | Frontends use published contracts; service-specific CI/deployment mapping is intact |
| 7 — controlled cutover | One current source/project owner per public route | Named revisions pass the complete cross-layer proof, redirects/callbacks are correct and rollback is available |

Retain working deployments while their replacement is verified. After each cutover, stop active feature development in the superseded frontend path so the old and new copies do not become competing sources of truth. Keep only the bounded rollback/archive evidence required by the release plan; removal of old serving paths follows their verified replacement.

The full proof is: access resolves the right user/workspace, Platform establishes a usable binding, Workbench receives permitted context, a concrete action obtains its required human approval, Cloudflare performs and verifies the effect, and the same Work resumes with its accepted outcome. This test spans repositories through contracts; it must not rely on one shared source checkout.

## Independent CI, environments and releases

Each repository has its own reviewed integration branch, dependency lockfile, checks, version and release record. Retain the established CircleCI and production-promotion policy. Generated code or a connected project does not authorize automatic production deployment on every push.

Apply change-aware checks inside grouped repositories. A shared package change builds/tests its consumers; a docs-only change should not force unrelated business services through a release. Preserve safe contract compatibility across repository versions. Record a tested environment's frontend revisions, service deployments, contract versions and relevant migration versions so a failure can be reproduced and rolled back coherently.

Configure preview/test/staging/production origins and callback audiences independently. Keep SSO and One Access shared at the service level. Repository separation cannot grant one frontend's preview access to another app's production session, nor can a trusted UI-supplied tenant label replace server-derived authority.

## Definition of done

- Workbench and Platform are separate source repositories and separate project connections.
- Each primary frontend installs and builds from a clean standalone checkout.
- Smaller apps are grouped deliberately, with recorded app roots and separate permissions/deployments where needed.
- The backend service source and state ownership remain coherent and independent from frontend releases.
- Every capability has one canonical UI owner and one authoritative service owner.
- No required source import crosses a repository boundary through the filesystem or a product-wide workspace.
- Client/design artifacts are versioned, frontend-safe and obtainable through supported build paths.
- Auth callbacks, account scope, approval authority and continuity survive cross-app navigation and deployment boundaries.
- One real end-to-end operation, verification and same-Work resume pass at recorded revisions.
- Legacy serving paths are retired only after their replacement and rollback are established.

## Copy-ready instructions

**Workbench builder:** Implement only the customer Workbench in its standalone Lovable project/repository. Preserve the complete Workbench/Twin specification, consume versioned Cloudflare contracts, use configured Platform/access destinations and prove clean-checkout independence. Do not import Platform or backend source to make the build succeed.

**Platform builder:** Implement the standalone Vercel Platform repository and its full PL01–PL42 page catalogue. Own customer Integration Manager, marketplaces and activation as modules of the Platform experience. Use Cloudflare state/authority and configured Workbench/access handoffs. Release independently from the customer Workbench.

**Supporting-apps builder:** Group the smaller access, operator and documentation apps in one repository. Preserve their actual route/session/permission boundaries and separate deployable roots where needed. Reuse frontend-safe packages without taking over customer Workbench or Platform ownership.

**Services builder:** Retain one coherent Cloudflare backend source repository, publish client-safe contract artifacts and keep each service's deployment/state ownership explicit. Classify old app API handlers before migration. Preserve One Access, canonical projections, governed execution, managed credentials and continuity across independently released frontend consumers.

## Sources and related decisions

The repository allocation follows the user's latest instruction. Vendor integration facts below were checked on 5 November 2026; revalidate the applicable project integration before performing a migration.

- [Final application/service stack](final-stack.md).
- [Shared platform contracts](shared-platform-contracts.md).
- [Infrastructure configuration](infrastructure-configuration.md).
- [Detailed service ownership and wiring](service-map.md).
- [Lovable Git integration][RS_LOVABLE].
- [Vercel project model][RS_VERCEL_PROJECTS].
- [Vercel grouped application builds][RS_VERCEL_MONOREPOS].

[RS_LOVABLE]: https://docs.lovable.dev/integrations/github
[RS_VERCEL_PROJECTS]: https://vercel.com/docs/projects
[RS_VERCEL_MONOREPOS]: https://vercel.com/docs/monorepos
