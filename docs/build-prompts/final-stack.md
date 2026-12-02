# Spine Workspace — Final Application and Service Stack

## Decision and precedence

Decision date: **5 November 2026, Asia/Kolkata**. Authority: the user's latest instruction in this conversation.

- **Customer Workbench: Lovable.**
- **Platform and the other web application surfaces: Vercel.**
- **Backend services: Cloudflare.**

This allocation is the current implementation target for every build prompt in this folder. It supersedes earlier builder or deployment allocations where they conflict. The existing service ownership, One Access, Work/context, governance, managed-credential and continuity contracts continue to apply.

Lovable is explicitly assigned the customer Workbench build/project. Its exact production hosting target, project and domain are deployment-manifest fields to record; this decision does not establish an already deployed host or implicitly move Workbench to Vercel. Vercel owns the other web application projects and their application delivery. Cloudflare is the target runtime for Spine's authoritative backend services.

This document records a build/deployment decision. It does not claim that projects, DNS, routes, pipelines or running services have already been migrated. Earlier source observations retain their original evidence scope.

## Repository and project separation

The subsequent user decision requires standalone source repositories and projects for the customer Workbench and Platform. Use [Repository structure](repository-structure.md) for the complete mapping and migration gates. The selected Lovable/Vercel/Cloudflare allocation remains unchanged.

| Proposed repository | Owning scope | Delivery |
|---|---|---|
| `spineworkspace-workbench` | Customer Workbench, Application/Canvas modes and Twin UX | Lovable workstream; configured production host |
| `spineworkspace-platform` | Customer Platform, Integration Manager, marketplaces and activation | Dedicated Vercel application project |
| `spineworkspace-support-apps` | Auth/access, operator consoles, docs and smaller supporting apps | Grouped source; explicit Vercel app roots/projects |
| `spineworkspace-services` | Authoritative services, internal server packages, MCP and continuity | Cloudflare service deployments |

These are target role/name proposals, not created repositories. The existing source repository may remain the backend home during extraction. Customer marketplace and activation UI are modules of Platform; their separate build prompts do not mandate separate repositories. Supporting app source can be combined while its permissions and deployments stay explicit.

The two primary frontends must build from clean independent checkouts. Share versioned frontend-safe schema/client/design artifacts and configured service endpoints; avoid sibling-source imports or a product-wide workspace. Preserve one access, Work/context, connection, governance and continuity authority through the Cloudflare services.

## Product surface allocation

| Product surface | Application/build owner | Backend/service authority | Required boundary |
|---|---|---|---|
| Customer Workbench | Lovable | Cloudflare services | One shared Human/Twin experience, domain-aware views, Application Mode, Canvas Mode, Work, context, approvals and continuity |
| Twin experience inside Workbench | Lovable | Cloudflare Twin/context/capability/execution owners | One dynamically role-aware Twin; frontend presentation uses the same authorized Work/context and governance |
| Platform | Vercel | Cloudflare platform/configuration/tenant owners | Customer administration and operational configuration |
| Platform Console | Vercel | Cloudflare operational owners | Separately authorized operator diagnostics and bounded recovery |
| One Auth | Vercel application surface | Existing approved identity provider plus Cloudflare access/session authority as mapped | Sign-in/consent/continuation UI; no new identity provider created by a hosting change |
| One Access | Vercel | Cloudflare authoritative access operations | Personal memberships, grants, hosts, sessions and consent |
| One Access Console | Vercel | Cloudflare access-policy operations | Separate operator authority and publication/resource-audience policy |
| Integration Manager | Vercel, within the Platform experience | Cloudflare integration/connection/registry owners | Hosts, accounts, bindings, consumers, readiness, sync and recovery |
| Connector Marketplace | Vercel | Cloudflare catalogue/installation/connection owners | Discover and set up providers; reuse the shared connection lifecycle |
| MCP Marketplace | Vercel | Cloudflare catalogue/installation/publication owners | Versioned listings, installation, compatibility and distribution controls |
| Managed Connectors administration | Vercel, through Platform/Integration Manager | Cloudflare orchestration plus the approved managed provider or host | Account/grant visibility and lifecycle UI; credential custody remains with the approved owner |
| Activation Hub | Vercel | Cloudflare activation and checked service owners | Desired-versus-achieved readiness and resumable setup |
| Spine Tools MCP | No separate public UI required; configuration/diagnostics in Vercel apps | Cloudflare public semantic endpoint and authorized handlers | Shared One Access, public tool contract and exact-plan governance |
| Continuity Bridge | Work/resume UX in Lovable; configuration/diagnostics in Vercel | Cloudflare continuity/boundary/delivery coordination | Transport-independent context exchange, outcome return and current-authority resume |
| Other existing web surfaces | Vercel under the user's “Platform and others” allocation | Cloudflare where a backend operation is needed | Record each actual project/route and its purpose before migration |

The final row includes supporting web surfaces such as documentation or portfolio when they are within the implementation scope. It does not invent a new application for each page. Native desktop/mobile distribution remains a separate client packaging concern; those clients consume the same Cloudflare service contracts.

## Customer Workbench contract for Lovable

Build the complete customer Workbench through Lovable using [twin-workbench.md](twin-workbench.md). Preserve the unified shell, authorized domain views, Application Mode, collaborative Canvas Mode, Work queues, communications/personal views, context, inline Twin interactions, proposals, approvals and verified outcomes. The initial test domain is an example; it does not define a fixed domain limit.

The Workbench consumes permission-filtered API and projection contracts from the Cloudflare backend. Projection Engine remains the sole composer of canonical SharedWorkbench. Frontend rendering and local interaction state must not become another canonical business store, authorization engine or execution authority.

Platform links inside Workbench resolve to the configured Vercel application destination through the approved identity/continuation contract. Maintain Work/context references and navigation continuity. The customer must experience one coherent product even when the screens have different build owners.

Reuse the agreed design system, navigation identifiers, schema contracts and service adapters. Resolve whether the existing customer app or a generated project is the serving Workbench before relocating routes. Keep one recorded owner for each route and avoid parallel competing implementations of the same customer surface.

## Vercel application contract

Build and deliver Platform and the other web application surfaces through Vercel. These applications own their UI, navigation, rendering, forms, loading/error states and permitted application-level session or transport adapters. A thin backend-for-frontend may serve those needs through the established authority model.

Authoritative business services remain on Cloudflare: access decisions, tenant membership operations, connection lifecycle, capability eligibility, approval decisions, execution, synchronization, canonical writes, projections and continuity. A Vercel application adapter forwards a verified request and presents the result; it does not create a second implementation of those owners.

Separate customer Platform permissions from Platform Console permissions, and One Access self-service from One Access Console. Cross-application SSO uses the approved issuer/client/session and callback contracts. Shared product branding does not justify trusting browser-supplied tenant headers, copying credentials between applications or granting every preview origin production access.

Resolve the actual existing app directories and serving routes into the repository boundaries above. Platform is its own Vercel project; smaller access/console/docs apps share the supporting-apps repository with explicit deployable app roots. Shared frontend package reuse is allowed through versioned artifacts. This allocation does not require one deployment per menu item or a duplicate business backend inside the UI project.

## Cloudflare service contract

Cloudflare owns the deployed Spine backend service plane. Map the existing services and packages by operation rather than creating a Worker for every logical manager name. Use [service-map.md](service-map.md) to trace authenticated Gateway entry, authoritative owner, state reader/writer, asynchronous dependencies and user-visible return evidence.

| Service family | Cloudflare responsibility |
|---|---|
| Gateway and authority | Verified entry, membership/resource context, scoped routing and internal assertions |
| Platform administration | Tenant/configuration/activation operations, usage and approved administrative commands |
| Integration management | Host metadata, connection/binding coordination, registry access and capability eligibility inputs |
| Connector operations | Approved provider/host invocation, sync, events, callbacks and operational recovery |
| Intake and canonical data | Loader, normalization, pipeline, provenance, accepted canonical writers and their storage adapters |
| Work and context | Work lifecycle, context retrieval, knowledge/memory interfaces and canonical projection composition |
| Twin and capabilities | Role-aware orchestration, semantic action preparation and eligible route resolution |
| Governed execution | Exact-plan policy/approval, approved dispatch, provider readback and reconciliation |
| MCP | Public Spine Tools protocol/semantic handling and private MCP Pool operations |
| Continuity | Bounded context exchange, checkpoints, delivery/return coordination and authorized resume |
| Operations | Service telemetry, supported schedules/events and bounded operator recovery |

Service runtime ownership does not move every external infrastructure dependency to Cloudflare. Retain the approved identity provider, canonical/operational stores, model providers and managed credential custodians through explicit configured adapters. A database, identity or credential migration requires its own compatibility, cutover and rollback work.

Where an existing managed connector mechanism depends on a provider-specific runtime identity, verify that the Cloudflare service can use an approved supported path. Record a concrete compatibility blocker if it cannot. Keep credential custody and refresh with the approved provider/host. Do not invent operator-token fallback or silently relocate business execution to Vercel to hide a missing adapter.

## Cross-layer request and outcome contract

The Lovable Workbench and Vercel applications use the same authenticated service plane. Each user operation retains actor, tenant/workspace, selected account, resource, request identity and applicable configuration/contract versions. Server-side authority is resolved by the existing Cloudflare owner.

For an ordinary read, the frontend requests a permitted operation and renders the owner's bounded response with provenance, freshness and honest unavailable states. For a governed action, it prepares the exact plan, completes required human approval through the verified Workbench session, and receives status from the original execution owner. Provider readback and reconciliation precede verified completion and accepted canonical publication.

Spine Tools remains a Cloudflare service entry for approved external hosts. Continuity Bridge remains a Cloudflare-owned capability whose UX appears where the user works. Integration Manager is a Vercel application area over Cloudflare control-plane operations. These components share One Access and Work identity across all three delivery responsibilities.

Use the existing approved browser-to-Gateway or application-adapter-to-Gateway pattern. Validate origins, resource audiences, callbacks, replay protections and current grants for that pattern. Choose explicit configurations for local, preview, test, staging and production; a preview must not inherit production authority from a default URL.

## Configuration rule under the selected stack

The vendors are now selected for these delivery responsibilities. The earlier no-hardcoding requirement still applies to implementation details: application/service origins, project identifiers, issuer/client configuration, account/resource references, service bindings, stores, queues, callbacks, model routes and secrets.

Use logical operation contracts and the supported Cloudflare/Vercel/Lovable integration points for the assigned role. Platform-specific adapter code is legitimate implementation code. There is no requirement to build a generic multi-cloud abstraction or prove a second infrastructure provider before delivering the selected stack.

Missing required configuration must produce an actionable blocker. Preserve typed errors and environment separation. Product configuration cannot choose arbitrary privileged URLs or load unreviewed code. A configuration change that alters an approved write's account, target, route or semantics must follow the existing re-plan/approval rules.

## Build and release ownership

Maintain one reviewed integration/source-of-truth branch per repository, with independent checks, dependency lockfiles and release records. Keep a clear project/root-directory map for each deployable surface. Record the Workbench's selected production host in the deployment manifest when configured. Do not infer deployed success from the presence of a Lovable project, a Vercel project or a Cloudflare service directory.

Retain the current CircleCI and release/promotion policy unless the user changes it. Builder-generated changes and app previews can support review; production promotion remains governed by the established process. Coordinate frontend/service contract versions, required schema changes, redirects and rollback. No secret rotation is required merely to verify this allocation.

Suggested implementation order:

1. Record each serving application route, build owner, target project, runtime and backend operation owner.
2. Verify the Cloudflare identity/Gateway/projection contracts needed by both application families.
3. Complete Vercel One Auth/One Access and the Platform/Integration Manager/activation handoffs.
4. Connect the Lovable Workbench to real authorized context and the shared Work/projection contracts.
5. Prove one exact-plan approval, approved action, provider verification and same-Work resume.
6. Expand page/provider/host coverage and operational recovery after that complete proof.

## Acceptance and evidence

- The customer Workbench has one serving implementation owned by the Lovable workstream.
- Platform and the other web application routes have recorded Vercel project ownership.
- Authoritative backend operations resolve to their Cloudflare service/package owners.
- Both application families resolve the same verified tenant/workspace/principal/account/resource context.
- An unauthorized resource remains denied across application boundaries and after cached discovery.
- Workbench projection and approval flows use the existing backend owners; no UI-side canonical writer exists.
- MCP and continuity endpoints remain service contracts with explicit public/internal boundaries.
- Managed connection/credential custody survives the selected runtime allocation without broad fallback credentials.
- Preview/test/staging/production configuration and redirects remain isolated and explicit.
- The full action/readback/reconciliation/resume proof passes at a named source revision and environment before the stack is described as live.

## Copy-ready instruction for every builder

> Follow the final stack decision dated 5 November 2026: customer Workbench is the Lovable workstream; Platform and other web application surfaces are the Vercel workstream; authoritative backend services run on Cloudflare. Read this document, the shared platform contracts, the infrastructure configuration and the relevant component/service mapping before implementation. Preserve one shared identity, Work/context, governance, connection and continuity system across the application boundaries.
>
> Implement only the owning layer and consume the existing typed contracts for the others. Keep endpoints, environment bindings, credentials and provider references in validated configuration. Preserve the selected infrastructure allocation without building duplicate business services in frontend projects. Reconcile actual routes/projects and record the Workbench hosting target in the deployment manifest. Complete one real cross-layer context/action/evidence/resume proof, report exact evidence and blockers, and follow the established release policy.

## Related contracts

- [Shared platform contracts](shared-platform-contracts.md).
- [Infrastructure configuration](infrastructure-configuration.md).
- [Service ownership and wiring map](service-map.md).
- [Customer Twin Workbench](twin-workbench.md).
- [Platform](platform.md) and [Platform Console](platform-console.md).
- [Integration Manager](integration-manager.md), [Spine Tools MCP](spine-tools-mcp.md) and [Continuity Bridge](continuity-bridge-mcp.md).

- [Repository and project structure](repository-structure.md).
