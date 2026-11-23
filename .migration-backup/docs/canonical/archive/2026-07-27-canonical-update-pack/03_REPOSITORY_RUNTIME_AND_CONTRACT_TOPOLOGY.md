> **ARCHIVED — historical reference, not canon.** Imported 2026-11-15 from the 2026-07-27 IntegrateWise Canonical Update Pack (claude.ai Project `Core docs/Archive.zip`). Original SHA-256 prefix `71e2d4fdaa7a4b69`; the text below is byte-identical to the original. Authority: superseded per record S-01 in [`DECISION-AND-SUPERSESSION-REGISTER.md`](../../DECISION-AND-SUPERSESSION-REGISTER.md); current owners are listed in [`DOCUMENTATION-UPDATE-REGISTER.md`](../../DOCUMENTATION-UPDATE-REGISTER.md).

# IntegrateWise — Repository, Runtime and Contract Topology

**Canonical update:** 2026-07-27  
**Status:** Target organizational and code-ownership model. This document defines the intended repository boundaries; it does not claim that every repository has already been migrated or deployed.

## 1. Repository classes

IntegrateWise uses four repository classes:

1. **Experience repositories** — render and publish human-facing experiences.
2. **Distribution repositories** — publish installable domain apps, connectors, MCP packages and marketplace metadata.
3. **Core-moat repositories** — implement the proprietary continuity, discovery and capability network.
4. **Engineering repositories** — shared packages, deployable services, internal infrastructure and internal MCP tooling.

The hard rule is:

> Frontends may depend on versioned platform contracts. The platform and backend must never depend on a frontend implementation.

## 2. Experience repositories

| Repository | Canonical responsibility | Contains | Must not contain |
|---|---|---|---|
| `integratewise-marketing` | Public acquisition and positioning | Website, landing pages, pricing, campaigns, blog, lead capture, public brand assets | Workbench code, canonical schemas, platform runtimes, provider secrets |
| `integratewise-docs` | Product, platform and developer documentation | Product docs, API references, SDK/MCP/ADK guides, architecture, ADRs, runbooks, security and deployment docs | Runtime services, product business logic, provider adapters |
| `integratewise-product` | Production customer experience | Authentication UX, Workspace Activation, stable shell, Home/My Work/Communications/Personal/Work, Adaptive Workbench, Twin/OODA surfaces, approvals, product admin and billing UX | Direct database access, connector SDKs, provider tokens, normalization, governance decisions, execution routing |
| `integratewise-platform` | Platform control plane and public platform boundary | Tenant/configuration/activation control plane, Gateway/BFF contracts, projection API facade, platform operator console, public OpenAPI/AsyncAPI/MCP surfaces, platform acceptance tests | Marketing, end-user department Workbench implementations, provider-specific UI, raw provider credentials |

### 2.1 Product vs Platform

`integratewise-product` is the customer-facing operating environment.  
`integratewise-platform` is the control plane and contract boundary that the product consumes.

```text
Product
→ renders work
→ captures user intent
→ requests projections and capabilities

Platform
→ authenticates and resolves tenancy
→ compiles effective configuration
→ delegates to backend services
→ exposes versioned read, command, event and MCP contracts
```

## 3. Domain app publishing

### Repository

`integratewise-domain-apps`

This is a publishing repository, not a second product backend. It produces installable domain-app artifacts such as:

- `@integratewise/domain-sales`
- `@integratewise/domain-customer-success`
- `@integratewise/domain-support`
- `@integratewise/domain-marketing`
- `@integratewise/domain-finance`
- `@integratewise/domain-product-engineering`
- `@integratewise/domain-operations`
- `@integratewise/domain-procurement`
- `@integratewise/domain-it-admin`

Each domain app may publish:

- a domain manifest;
- additive Spine schema modules;
- projection definitions and view configurations;
- role/department/industry routing rules;
- field and relationship definitions;
- lifecycle definitions;
- requested capability bindings;
- policy overlays that are stricter than the Base Spine policy;
- KPI and metric definitions;
- onboarding and sample-data templates;
- optional signed UI components that use product UI primitives;
- contract and fixture tests.

A domain app must not contain:

- a private database;
- a separate authentication system;
- provider credentials;
- direct provider mutations;
- its own governance or execution engine;
- a reduced replacement for the mandatory Base Spine.

### Domain app activation

```text
Published domain package
→ Marketplace/registry registration
→ Discovery Engine validation
→ Base Spine compatibility check
→ Additive schema registration
→ Projection compilation
→ Capability binding
→ Product Workbench rendering
```

## 4. Shared packages and deployable services

### 4.1 Shared packages repository

`integratewise-packages`

Packages are pure, versioned libraries and contracts. They do not own network listeners, credentials, long-running state or production queues.

Recommended packages:

- `@integratewise/contracts`
- `@integratewise/api-client`
- `@integratewise/event-contracts`
- `@integratewise/spine-contracts`
- `@integratewise/projection-contracts`
- `@integratewise/domain-sdk`
- `@integratewise/connector-sdk`
- `@integratewise/capability-sdk`
- `@integratewise/mcp-sdk`
- `@integratewise/adk`
- `@integratewise/memory-contracts`
- `@integratewise/governance-contracts`
- `@integratewise/auth-contracts`
- `@integratewise/ui-primitives`
- `@integratewise/testing-fixtures`

### 4.2 Services repository

`integratewise-services`

Services are independently deployable backend runtimes. They may depend on shared packages and core-moat services but not on Product, Marketing or Docs.

Canonical service families:

| Service family | Deployable responsibilities |
|---|---|
| Identity and Tenant | identity exchange, organizations, workspaces, memberships, consent, entitlements |
| Configuration and Activation | configuration compilation, activation manifests, hydration plans |
| Gateway | public REST/event boundary, auth, rate limits, routing, idempotency envelope |
| Integration | connections, OAuth references, provider health, webhooks and sync cursors |
| Loader and Schema | ingest, parse, deterministic normalize, dedupe, entity resolution, schema registration |
| Spine | canonical writers, entity/event/relationship APIs, provenance and lifecycle state |
| Projection | SharedWorkbench composition, projection cache, freshness and coverage |
| Knowledge and Search | document extraction, indexing, retrieval, citations and evidence |
| Twin | contextual reasoning, proposals, plans, monitoring and session management |
| Governance | policies, approval decisions, scoped execution tokens and immutable audit |
| Execution/Hermes | approved capability execution, step orchestration and outcomes |
| Sync and Continuity | queues, schedules, retries, watches, reconciliation and closure |
| Files | blobs, signed URLs, retention, malware/content checks and evidence references |
| Observability | logs, traces, metrics, cost, quality and operational health |
| Commercial | billing, usage, plan enforcement and marketplace metering |

## 5. Distribution repositories

### 5.1 MCP Marketplace

`integratewise-mcp-marketplace`

Publishes externally installable MCP server/tool/resource/prompt manifests, documentation, certification metadata, permissions and version compatibility. It does not store tenant installation state or credentials; those remain backend state.

### 5.2 Connector Marketplace

`integratewise-connector-marketplace`

Publishes provider connector definitions, auth requirements, supported objects/events, sync modes, schema mappings, capability declarations, test fixtures, certification status and version compatibility.

Connector source packages may call Nango, native APIs, webhooks, databases or local adapters, but the marketplace itself is a distribution catalog—not the Integration Manager and not the Capability Fabric.

## 6. Core-moat repositories

### 6.1 Capability Fabric

`integratewise-capability-fabric`

Owns:

- normalized business-intent capability definitions;
- capability versions and input/output schemas;
- provider/adapter bindings;
- capability graph and alternatives;
- execution-mode and sync-mode metadata;
- risk and idempotency metadata;
- resolver and routing policy inputs;
- execution plan construction.

It does not own credentials, approval authority or canonical operational truth.

### 6.2 Discovery Engine

`integratewise-discovery-engine`

Discovers and validates:

- connector objects, events and schemas;
- MCP tools, resources and prompts;
- domain app manifests;
- provider capabilities;
- APIs and OpenAPI surfaces;
- agents and ADK packages;
- schema changes and capability candidates.

Its output is attributed discovery state and registration proposals. It cannot silently promote unverified provider structure into canonical truth.

### 6.3 Spine Network

`integratewise-spine-network`

Provides the hosted distribution and federation boundary through which AI marketplaces, MCP clients, developer tools, domain apps and connectors enter one governed tenant relationship.

Owns:

- public OAuth/OIDC and installation handshake;
- hosted MCP/API façade;
- tenant/workspace binding;
- Base Spine compatibility negotiation;
- package and tool registration contracts;
- capability federation metadata;
- context and projection access contracts;
- network-level health and compatibility.

It federates governed capabilities and context—not raw credentials and not unrestricted tenant data.

## 7. Internal infrastructure

### Repository

`integratewise-internal-infra`

This repository defines shared engineering environments and all software used to develop, test, release and operate IntegrateWise.

Contains:

- infrastructure-as-code;
- Cloudflare/Vercel/container/service deployment definitions;
- local development stack and devcontainers;
- preview, development, staging, Customer Zero, production and certification environments;
- GitHub Actions and release workflows;
- environment/service-binding catalog;
- observability and alerting configuration;
- database migration orchestration;
- test data, sandbox and ephemeral-environment automation;
- secret **references**, required-key manifests and rotation policy;
- engineering SaaS inventory and ownership.

Must never contain plaintext production credentials.

### Shared environments

```text
local
preview
integration-test
development
staging
customer-zero
marketplace-certification
production
```

Every service and frontend declares which environments it supports and which versioned contracts it requires.

## 8. Internal MCP Pool

### Repository

`iw-mcp-pool`

This is the internal engineering and Customer Zero MCP registry. It is not the public MCP Marketplace.

It registers internal tools and connectors such as:

- GitHub and source control;
- Cloudflare and Vercel;
- databases and object stores;
- observability and incident systems;
- documentation and knowledge tools;
- CRM, email, calendar and communication tools used by Customer Zero;
- package registries, deployment systems and testing tools;
- local/remote development agents.

Each registration carries:

- server identity and transport;
- environment scope;
- tool/resource/prompt inventory;
- input/output schema hashes;
- allowlist and policy tags;
- tenant/workspace scope;
- credential reference;
- health, cost and latency profile;
- data classification and permitted Spine/memory scopes;
- owning team and incident contact.

The pool feeds Discovery Engine and Capability Fabric. Frontends never invoke arbitrary MCP servers directly.

## 9. Dependency direction

```text
Marketing ───────────────► public Platform/Product endpoints only
Docs ────────────────────► generated contracts and published references
Domain Apps ─────────────► Packages + registries; no backend ownership
Product ─────────────────► Platform APIs, SDKs, projections and event streams
Platform ────────────────► Core services and shared packages
Marketplaces ────────────► Discovery/registry ingestion contracts
Capability/Discovery/Network ─► shared packages + backend infrastructure
Services ────────────────► shared packages + core-moat contracts
Internal Infra ──────────► deploys everything; imported by nothing at runtime
Platform/Core/Services ──X Product, Marketing, Docs implementations
```

## 10. Backend exposure contract

The backend exposes five contract classes.

### 10.1 Bootstrap and identity

- `GET /v1/bootstrap`
- `GET /v1/me`
- `GET /v1/organizations`
- `GET /v1/workspaces`
- `POST /v1/activation/compile`

Outputs identity, tenant/workspace choices, entitlements, effective configuration version, navigation visibility and initial projection references.

### 10.2 Projection and query

- `GET /v1/workbenches/{projectionKey}`
- `GET /v1/entities/{entityType}/{entityId}`
- `POST /v1/entities/query`
- `POST /v1/search`
- `POST /v1/context/assemble`
- `POST /v1/memory/query`
- `POST /v1/knowledge/query`

Outputs versioned read models, not raw tables.

### 10.3 Commands, proposals and governance

- `POST /v1/commands`
- `POST /v1/proposals`
- `POST /v1/approvals/{id}/decision`
- `POST /v1/capability-runs`
- `GET /v1/capability-runs/{id}`
- `POST /v1/capability-runs/{id}/cancel`

Every command carries tenant, actor, correlation, causation, idempotency and projection-version context.

### 10.4 Integrations and marketplaces

- `GET /v1/marketplace/connectors`
- `GET /v1/marketplace/mcp`
- `POST /v1/connections`
- `GET /v1/connections/{id}/health`
- `POST /v1/connections/{id}/refresh`
- `POST /v1/discovery/runs`
- `GET /v1/capabilities`

### 10.5 Events, files and subscriptions

- `GET /v1/events/stream` or equivalent WebSocket/SSE contract;
- signed blob upload/download endpoints;
- AsyncAPI topics for projection invalidation, task/approval changes, capability outcomes, sync status and tuning updates;
- hosted MCP endpoint for governed external AI/tool access.

## 11. Frontend consumption contract

Frontends consume:

- `SharedWorkbench`/projection payloads;
- entity summaries and details;
- view, column and action schemas;
- capability descriptors and risk/approval requirements;
- proposal, approval and execution state;
- memory and knowledge results with source/evidence references;
- connector and MCP catalog state;
- freshness, coverage, sync and conflict metadata;
- tuning profile and explainability metadata;
- signed blob URLs;
- real-time invalidation and outcome events.

Frontends do not consume:

- SQL tables directly;
- provider SDKs or access tokens;
- queue messages;
- raw model prompts or hidden policy internals;
- connector implementation code;
- unfiltered audit or cross-tenant state.

## 12. Frontend autonomy

A frontend can be deployed, versioned and redesigned independently when it preserves the platform contract.

It may autonomously own:

- routing and navigation presentation;
- layout, responsive behavior and accessibility;
- local view state and personal preferences;
- optimistic rendering and offline command queueing;
- design system and UI primitives;
- domain component composition;
- feature flags delivered through effective configuration;
- mocks and fixtures conforming to versioned contracts.

It must remain autonomous **from**:

- the physical database and storage provider;
- the model provider;
- OAuth/token handling;
- provider-specific schemas and SDKs;
- normalization and entity resolution;
- canonical memory promotion;
- capability routing and provider selection;
- governance and approval authority;
- retries, sync, reconciliation and dead-letter handling;
- server-side auto-tuning evaluation.

## 13. Backend moat

The backend moat is not ordinary CRUD. It is the compound system created by:

1. **Mandatory Base Spine and ontology** — a durable cross-system operational model.
2. **Entity resolution and provenance graph** — persistent identity and lineage across providers.
3. **Projection compiler** — role/context-aware work surfaces over the same truth.
4. **Discovery Engine** — continuous discovery of schemas, tools, providers and capability candidates.
5. **Enterprise capability graph** — normalized intent mapped to multiple governed providers.
6. **Governance and execution lineage** — authority, evidence, approval, scoped tokens, outcomes and audit.
7. **Continuity and reconciliation** — schedules, retries, watches, closure and provider convergence beyond one session.
8. **Memory promotion model** — separation of operational truth, cognitive memory, knowledge, sessions and institutional memory.
9. **Spine Network** — one governed relationship that distributes context and capabilities across AI/tool ecosystems.
10. **Auto-Tuning control plane** — measurable optimization of Workbench composition, hydration and execution routing without surrendering policy.

The Product can be replaced or redesigned. These accumulated graphs, policies, mappings, histories, evidence chains and optimization signals are the defensible platform asset.
