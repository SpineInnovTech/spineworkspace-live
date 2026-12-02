# Spine Workspace Shared Platform Contracts

## Final stack allocation — 5 November 2026

Read [Final stack](final-stack.md) with this prompt. The current allocation is customer Workbench through Lovable, Platform and other web applications through Vercel, and authoritative backend services on Cloudflare. This user decision supersedes earlier builder/runtime allocations; source observations below retain their original evidence scope. Endpoints, environment bindings, credentials and provider references remain in validated configuration.

This is a shared application/service boundary: Lovable and Vercel surfaces consume the same Cloudflare identity/access, Work/context, connection, governance and continuity owners. Thin application rendering/session adapters are allowed; authoritative business operations remain at the mapped Cloudflare owner. The approved identity provider, storage and managed credential custodians remain explicit dependencies.

## Purpose

These are the common build instructions for every component in this documentation set. Apply them together with the component's complete specification and the service map. They preserve the architecture already agreed in the previous prompts and incorporate the latest instruction to avoid hardcoding infrastructure tools.

## Product and ownership

Spine Workspace is a human–AI shared workspace for Business Context and Work. Spine InnovTech Private Limited is the company; SpineWorkspace is the implementation identifier. The platform serves every authorized domain. A chosen initial Account Success or Technical Account Success proof does not constrain the product to that domain or to a fixed number of domains.

| Owner | Responsibility |
|---|---|
| Platform | Tenant configuration, organization management, installations, activation and operational visibility |
| Platform Console | Separately authorized internal operations, estate diagnostics and release controls |
| One Auth | Product entry, verified identity/session and secure continuation |
| One Access | Membership, effective authorization, consent, client/resource grants and revocation |
| One Access Console | Separately authorized access operations, clients, publication audience and diagnostics |
| Integration Manager | Shared connected-estate control plane, connection lifecycle/reuse, host observations, dependency coordination and operational read models |
| Configuration Manager | Versioned desired state |
| Activation Hub | Evidence that required desired state has actually become usable |
| Capability Manager | Semantic capabilities, schemas, eligible routes and verification requirements |
| Connector Marketplace | Provider discovery, setup entry, account/readiness views |
| Managed Connectors | Authorized connection runtime, source access, synchronization and lifecycle |
| MCP Marketplace | Governed catalogue, installation and distribution of versioned protocol packages |
| Private MCP Pool | Internal MCP inventory, health and eligible routing |
| Spine Tools MCP | Public permission-filtered semantic interface for context, Work, knowledge, memory and governed action preparation |
| Continuity Bridge | Transport-independent bounded context exchange, checkpoint/resume, handoff and outcome return |
| Projection Engine | Sole composer of the canonical SharedWorkbench contract |
| Twin | One role-aware AI counterpart using the same authorized Work and business context as the human |
| Govern and approved execution owners | Exact-plan authority, controlled dispatch, source readback and reconciliation |

Manager names are logical responsibilities. Reuse existing services, packages and state owners. A screen, hostname or app directory does not create a new authority.

## Repository independence and shared authority

Follow [Repository structure](repository-structure.md): Workbench and Platform each have their own source repository and project; smaller supporting applications share a bounded repository; Cloudflare services share a backend repository. Proposed names are `spineworkspace-workbench`, `spineworkspace-platform`, `spineworkspace-support-apps` and `spineworkspace-services`.

Integration Manager, customer Connector/MCP marketplaces and Activation Hub belong to the Platform frontend. Auth/access and operator consoles belong to supporting apps. Keep one canonical UI implementation for each capability and one authoritative backend owner. Grouping source does not combine deployments, audiences or permissions.

Each primary frontend builds from its own checkout using pinned client-safe contracts and design artifacts. Avoid cross-repository filesystem imports, product-wide workspace aliases and copied backend authority. Backend schemas/SDKs have one authoring owner; generated consumer snapshots require version/digest and reproducible regeneration. A dedicated shared-code repository is optional, not a prerequisite.

Each repository has its own reviewed integration branch, lockfile, checks and release record. Preserve compatibility between independently released consumers and services, and keep CircleCI/production promotion policy. One Work/context/access/governance system is shared through APIs rather than through one source tree.

## Infrastructure independence

Follow [Final stack](final-stack.md) for the selected Lovable/Vercel/Cloudflare delivery allocation and [Infrastructure configuration](infrastructure-configuration.md) for implementation boundaries. Resolve origins, bindings, stores, queues, model routes and credential references through trusted configuration and approved adapters. Components depend on logical contracts; infrastructure-specific adapters implement the selected runtime. Historical source names do not override the current user decision.

Preserve a working configured provider until a separately governed migration is implemented. The later One Access source corrected the earlier Platform document: the inspected identity path used Neon Auth, while several Descope-named scaffolds and compatibility types remained. This pack applies that correction without hardcoding either provider into the product contract.

## Shared services and isolated authority

Definitions, reusable components and global platform services may be shared. Tenant, Workspace, principal, provider account, resource, grant and business data remain isolated. Resolve effective authority on the server. A requested tenant, email, role, environment, host or account from a browser is not proof of access.

Keep authentication, membership, commercial entitlement, provider consent, consumer delegation, runtime readiness and action approval distinct. A successful check in one dimension cannot substitute for the others. An internal operator has only the authorized support scope, with acting operator and selected tenant retained in audit.

## One shared Workbench and Twin

There is one dynamically role-aware Twin. Human and Twin share Work IDs, business context, evidence, approvals, outcomes and continuity. The Projection Engine composes canonical SharedWorkbench; a frontend, BFF or agent cannot fabricate another canonical view or write directly to business truth.

Application Mode and Canvas Mode use the same authorized data and capability contracts. Preserve durable collaborative documents, connected blocks, conflicts, save state and role/resource filtering from the Twin Workbench prompt. A role profile is not a privilege grant.

## Connection and capability rules

Reuse eligible existing host or managed-provider access first. Managed hosts/providers retain their provider credential lifecycle. Do not copy refresh tokens into Spine stores or create a parallel in-house provider OAuth estate. Transient short-lived credential use, when required, stays inside an approved server executor and out of browsers, models, logs and business records.

Maintain explicit account identity and consumer grants. Tenant plus provider name is only candidate discovery. Preserve operational Connection, host ConnectionBinding and Spine-native authority as their proper lifecycle types under a common resolver. Distinguish connected, executable, ingestible and persistent.

Permission denial is terminal for that attempt. Do not broaden credentials, use a different person's account or replace a denied user grant with an app subject. An eligible fallback must satisfy the same approved authority and operation constraints.

## Governed actions and canonical state

Prepare the exact plan and bind actor, tenant, Workspace, account, target, inputs, capability/version, route, configuration, required authority and expiry. Govern evaluates that plan. Hermes or an approved execution adapter dispatches it. Obtain provider/source readback and reconcile before declaring a verified business outcome or promoting canonical state.

An acknowledgement is not business completion. An unknown post-dispatch outcome requires reconciliation and safe idempotency handling. A material target, parameter, account, route or version change requires the applicable new authorization. Keep model proposals, observations, candidates and canonical truth distinct.

## Memory and continuity

Preserve distinct personal, conversational, agent, staging and published organizational memory scopes. Triage stages candidates; governance authorizes review; the approved promotion/canonical writer publishes accepted organizational memory. Preserve source, revision, evidence, supersession, conflict, retention and resource permissions.

Cross-host continuation retains Work, actor/delegation, approvals, execution attempts and outcome state. Switching hosts cannot expand permission or turn an unverified receipt into completion.

## Integration Manager, Spine Tools and Continuity Bridge

Use the dedicated [Integration Manager](integration-manager.md), [Spine Tools MCP](spine-tools-mcp.md) and [Continuity Bridge](continuity-bridge-mcp.md) build prompts. Integration Manager tracks the connected estate and coordinates bindings; Capability Manager owns operation semantics and route eligibility; Spine Tools exposes the permitted semantic interface; Continuity Bridge preserves scoped Work/context and outcome lineage. These responsibilities share One Access, Work, governance, canonical state and the existing execution owners.

Continuity Bridge is transport-independent. MCP is one supported adapter to validate, not a reason to create a second public server or copy the five internal continuity operations into the public tool catalogue. Host discovery is metadata; it does not grant access to native tools, other MCP connections, private conversations, credentials, ingestion or memory persistence.

The initial proof is one complete host loop: authorized host/account → permitted context → eligible capability → prepared plan → required human Workbench approval → approved execution → provider readback/reconciliation → accepted Work/context → same-Work resume. Explicit cross-host transfer follows that proof. Reauthorize every resumed or delivered operation and preserve exact account, route, plan and revision lineage.

The current exported base contract contains 29 public semantic tools in both the server and client source. Four optional RAG candidates and five internal continuity operations are separate inventories. MCP `approve_action` continues to verified interactive Workbench approval; it cannot grant that approval itself. Host observations submitted with `store_in_spine` remain queued/non-canonical until their owning intake/review process accepts them.

Keep three data paths distinct: authorized deterministic provider intake through validation/normalization; cognitive memory through candidate/review/promotion; external effects through approved execution/readback/reconciliation. Neither a queued receipt nor a delivered context envelope establishes canonical business completion. Sources and current code constraints are pinned in the three dedicated prompts.

## Configuration, activation and user-visible state

Desired configuration, active configuration and observed runtime state are separate. Versioned changes require validation, impact and the applicable authority. Activation records real prerequisite and verification results. Missing dependencies remain blocked or unavailable, and partial readiness identifies what can actually be used.

Use loading, empty, unavailable, denied, stale, degraded, expired, paused, failed, uncertain and verified states honestly. Every actionable control maps to a supported command or a real destination. Clear cache/invalidate projections when relevant scope, grant, configuration or source permission changes.

## Service mapping and verification

For each operation, retain the surface/page/control, actor and scope, typed adapter/BFF, Gateway route/RPC, service/package owner, environment binding, state reader/writer, command versions, event/return path, projection consumer and verification evidence. The [service map](service-map.md) preserves all previously supplied maps.

Classify inventory present, code wired, environment configured, runtime verified and missing/blocked separately. Revalidate source snapshots against the implementation checkout. Perform focused tests for the remaining risk and one bounded complete end-to-end proof before broad optimizations.

## Delivery constraints

Use the current repository stack, design system and existing TypeScript/JavaScript patterns. Preserve the no-Python product rule. Respect the current CircleCI and release/promotion process; do not introduce automatic production deployment on push. Do not rotate secrets to make tests pass. Respect existing authorization for real messages, grants, production rollout and destructive changes.

For a frontend-only builder, finish the surface, typed adapter contract and honest unavailable states, then name the exact missing backend operation and owner. For full repository work, repair the required contract within its existing owner when authorized. Ordinary customers should not be asked to provision infrastructure to use the product.

## Precedence and source traceability

Apply the latest explicit user instruction first, then these shared rules and the component specification, with current verified code/runtime evidence used to resolve implementation details. Historical provider names, deployment reports and fixture states cannot override that authority. See [Coverage and sources](coverage-map.md) for every original section's destination.
