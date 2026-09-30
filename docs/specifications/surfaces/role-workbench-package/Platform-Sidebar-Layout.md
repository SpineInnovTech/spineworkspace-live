> From: https://chatgpt.com/c/6a736734-cd50-83ee-ba1d-f1339c673c57

# you asked

message time: 2026-08-05 22:09:20

Side bar for platform

---

# chatgpt response

## SpineWorkspace Platform Sidebar

### Workspace

- Home
- Customer Zero Workbench
- Activity
- Approvals
- Tasks

### Connect

- Connector Marketplace
- My Connections
- Integration Manager
- Activation Hub
- Credentials & Secrets
- Webhooks

### Capabilities

- Capability Catalog
- Tools
- Actions
- Triggers
- Resources
- Schemas
- Capability Testing

### Build

- Workbench
- UI Builder
- Pipelines
- Automations
- Agents
- Templates
- API Playground

### MCP Network

- MCP Hub
- MCP Servers
- MCP Pool
- Tool Routing
- Client Access
- Sessions
- Network Health

### Intelligence

- AI Models
- Knowledge
- Memory & Continuity
- Context Projections
- Digital Twin
- Evidence Chain

### Configuration

- Configuration Manager
- Connector-Aware Routing
- Activation Policies
- Discovery Agent
- Schema Agent
- Runtime Environments
- Feature Flags

### Operations

- Deployments
- Runs
- Job Queue
- Reconciliation
- Errors
- Observability
- Usage & Costs

### Governance

- Approval Policies
- Permissions
- Data Governance
- Audit Logs
- Security
- Compliance

### Administration

- Organizations
- Workspaces
- Users
- Teams
- Roles
- API Keys
- Billing
- Platform Settings

## Recommended collapsed navigation

```text
Workspace

Connect
Capabilities
Build
MCP Network
Intelligence

Configuration
Operations
Governance

Administration
```

The **Capabilities** section should be a first-class sidebar item—not buried inside connectors or dashboards. A user should be able to open any capability and immediately see its available tools, supported actions, schemas, authorization requirements, connected providers, execution history, and test interface.

---

# you asked

message time: 2026-08-05 22:09:51

Platform management console

---

# chatgpt response

# SpineWorkspace Platform Management Console

The **Management Console** should operate as the administrative control plane for configuring, governing, deploying, and observing the entire SpineWorkspace platform. Customer-facing work should remain in the Workspace or Workbench.

## Sidebar

### Overview

- Platform Overview
- Operational Status
- Alerts
- Recent Changes
- Pending Approvals

### Organizations

- Organizations
- Workspaces
- Environments
- Domains
- Tenant Provisioning
- Organization Settings

### Identity & Access

- Users
- Teams
- Roles
- Permissions
- Service Accounts
- Access Policies
- Sessions
- SSO & Identity Providers

### Integration Control

- Connector Registry
- Managed Connectors
- Custom Connectors
- Connection Instances
- Integration Manager
- Activation Manager
- Credentials & Secrets
- Webhooks
- Connection Health

### Capability Management

- Capability Catalog
- Tools
- Actions
- Triggers
- Resources
- Schemas
- Capability Mapping
- Provider Coverage
- Capability Versions
- Capability Testing

### MCP Management

- MCP Servers
- MCP Registry
- MCP Pool
- Tool Exposure
- Client Access
- Routing Policies
- MCP Sessions
- Server Health

### Intelligence

- Model Providers
- Model Registry
- Model Routing
- Agents
- Prompt Registry
- Knowledge Sources
- Memory & Continuity
- Projection Definitions
- Digital Twins
- Evidence Chain

### Automation & Runtime

- Automations
- Pipelines
- Jobs
- Schedules
- Event Triggers
- Runtime Environments
- Execution Policies
- Human Approval Gates
- Reconciliation Queue

### Configuration

- Configuration Manager
- Connector-Aware Routing
- Capability Routing
- Environment Variables
- Feature Flags
- Policy Bundles
- Schema Registry
- Discovery Agent
- Schema Agent

### Deployments

- Applications
- Services
- Deployments
- Releases
- Environments
- Deployment Policies
- Rollbacks
- Infrastructure Status

### Governance

- Approval Policies
- Data Policies
- Retention Policies
- Consent Management
- Compliance Controls
- Audit Logs
- Evidence Records
- Risk Management

### Observability

- Platform Health
- Integration Health
- MCP Health
- Execution Traces
- Logs
- Metrics
- Errors
- Incidents
- Usage Analytics
- Cost Analytics

### Developer Platform

- API Keys
- OAuth Applications
- Webhook Endpoints
- SDKs
- API Explorer
- Event Catalog
- Developer Documentation
- Sandbox

### Commercial

- Plans
- Subscriptions
- Billing
- Usage Metering
- Entitlements
- Limits & Quotas
- Invoices

### System Administration

- Platform Settings
- Global Defaults
- Regions
- Data Residency
- Email Templates
- Notifications
- Maintenance
- Internal Operators
- Change History

---

## Recommended collapsed structure

```text
Overview

Organizations
Identity & Access

Integration Control
Capability Management
MCP Management

Intelligence
Automation & Runtime
Configuration

Deployments
Governance
Observability

Developer Platform
Commercial
System Administration
```

## Top-level console switcher

The product should visibly separate its major operating surfaces:

```text
SpineWorkspace
├── Workspace
├── Workbench
├── Management Console
├── Developer Console
└── Network Console
```

- **Workspace:** day-to-day operational work.
- **Workbench:** building tools, interfaces, agents, pipelines, and automations.
- **Management Console:** tenant, platform, policy, deployment, and governance administration.
- **Developer Console:** APIs, SDKs, credentials, events, and testing.
- **Network Console:** connectors, MCP servers, capabilities, routing, and provider health.

## Console header

The management console header should contain:

```text
[Organization] [Workspace] [Environment]
Global Search
Create
Approvals
Alerts
Help
User Menu
```

The **environment selector** should always remain visible because configuration, credentials, deployments, connectors, and policies can differ across development, staging, and production.

## Core management-console principle

Every management object should expose the same operational tabs:

```text
Overview
Configuration
Dependencies
Access
Health
Usage
Activity
Audit
```

For example, opening an MCP server, connector, capability, model, pipeline, or workspace should follow this same object-management pattern. This gives the console a consistent administrative grammar rather than making every module feel like a separate dashboard.

---

# you asked

message time: 2026-08-05 22:15:12

@GitHub Analyse the full repo Spineworkspace-live

---

# chatgpt response

I’ll map the repository structure, identify the main applications and shared contracts, then assess architecture, implementation maturity, risks, and the exact Management Console/sidebar implications.

The repository resolves to **`spineworkspace/spineworkspace-live`** on `main`. I’m now tracing the monorepo boundaries, runtime entry points, navigation model, auth/session contract, data layer, and deployment configuration rather than judging it from the README alone.

A key structural issue has surfaced: the repo contains **multiple administrative surfaces**—`apps/platform`, `apps/platform-console`, and admin routes inside `apps/web`. I’m checking which one is canonical and where responsibilities currently overlap, because that directly affects the sidebar and console design.

---

# you asked

message time: 2026-08-05 22:21:00

Get me one prompt for clearing it off

---

# chatgpt response

Use this as the **single master remediation prompt**. It prioritizes the frozen `apps/platform-console` boundary, removes competing administrative surfaces, resolves the merge-conflicted API package, normalizes runtime wiring, and establishes verifiable release gates. The canonical boundary document assigns platform operations to `apps/platform-console` and treats `apps/web` as transitional. The repository also contains unresolved merge markers in `packages/api/src/index.ts`.

**Document Title: **

You are the lead staff engineer responsible for consolidating and production-hardening the private repository:

`spineworkspace/spineworkspace-live`

Work from the latest `main` branch.

Your objective is to clear the repository’s architectural confusion, duplicated surfaces, broken wiring, stale deployment configuration, and release blockers without redesigning the product doctrine.

## Governing architecture

Treat these files as authoritative, in this order:

1. `docs/architecture/ARCHITECTURE_LOCK.md`
2. `docs/architecture/IMPLEMENTATION_CONTRACT_v1.1.md`
3. `docs/architecture/application-boundaries.md`

Where older documentation, source comments, generated audits, status reports, or application structures conflict with these documents, the governing architecture wins.

Do not invent another architecture document or another product surface.

## Immutable platform rules

Preserve these invariants:

- Neon Postgres owns canonical operational truth.
- D1 and KV contain bounded operational state, caches, idempotency, and runtime indexes only.
- Pipeline promotion is the sole canonical Spine write path.
- Browser code, Twin code, connectors, MCP tools, projections, and UI components must not write canonical truth directly.
- Gateway is the public control boundary.
- Approved external execution must flow through Governance and Hermes.
- The Twin creates drafts and proposals; it does not grant itself authority.
- Provider credentials remain behind the connector credential wall.
- Clerk is the canonical browser identity authority when configured.
- The public Spine MCP exposes only the canonical 19 semantic tools.
- Internal layer names such as L1, L2, L4, and L7 must not appear as customer-facing navigation.
- Failed live projections must not silently become demo or seed data in production.

## Canonical application ownership

Use this application ownership model:

- `apps/platform-console`: internal Platform Management Console.
- `apps/workspace`: customer-facing operational Workbench.
- `apps/marketing`: public marketing and public connector catalogue.
- `apps/docs`: public product, API, SDK, and MCP documentation.
- `apps/portfolio`: portfolio.
- `apps/desktop` and `apps/mobile`: native shells consuming Workspace contracts.
- `apps/web`: transitional application only.

`apps/platform-console` must become the only canonical platform-management surface.

It owns:

- organizations and tenants
- identity infrastructure and access policy
- Integration Manager administration
- connector registry and runtime administration
- MCP servers, tools, pools, routing, and health
- Gateway and AI Gateway administration
- model providers and model routing
- workers, queues, jobs, and workflows
- Spine ingestion and projection health
- capability fabric
- memory and knowledge infrastructure
- governance policies and audit
- provider configuration and credential infrastructure
- environments and feature flags
- billing, entitlements, quotas, and deployment health

It must not contain customer workbenches, customer operational entity views, ordinary tasks, deals, accounts, campaigns, or other day-to-day customer work.

## Required execution process

Create a dedicated remediation branch.

Before editing, produce a machine-readable inventory of:

- all workspace packages
- all applications
- all Cloudflare Workers
- every declared Worker name
- every Cloudflare service binding target
- all Next.js and Vercel applications
- all platform/admin routes
- all authentication providers and session mechanisms
- all direct database clients
- all direct provider API calls
- all unresolved conflict markers
- all `.bak`, deprecated, duplicate, archive, and transitional source paths that are included in builds

Save this inventory under:

`docs/internal/remediation/repository-inventory.md`

Do not rely only on historical audit files. Verify every finding against current source and configuration.

## Phase 1 — Restore repository integrity

Immediately fix repository-level correctness failures.

Required actions:

1. Resolve all Git conflict markers, especially in `packages/api/src/index.ts`.
2. Search the entire repository for:
   - `<<<<<<<`
   - `=======`
   - `>>>>>>>`
3. Remove or relocate source backup files such as `.bak` files from compilable source trees.
4. Ensure each workspace has a valid package manifest, TypeScript configuration, and build entry.
5. Remove workspace globs that unintentionally include archived or duplicate projects.
6. Do not delete historical documentation merely because it is old; move it under an explicit archive location when necessary.
7. Make the root commands authoritative:
   - `pnpm install --frozen-lockfile`
   - `pnpm run typecheck`
   - `pnpm run lint`
   - `pnpm run test`
   - `pnpm run build`

No phase is complete while any of these commands fails because of unresolved source defects.

## Phase 2 — Consolidate administrative surfaces

There are currently competing platform-management implementations in:

- `apps/platform-console`
- `apps/platform`
- admin routes and components inside `apps/web`

Consolidate them.

Required outcome:

- `apps/platform-console` is canonical.
- Reusable, correctly scoped components from `apps/platform` and `apps/web` are moved into `apps/platform-console` or an appropriate shared package.
- Customer-facing workbench code is not moved into the Platform Console.
- Duplicate shells and duplicate navigation implementations are removed from active runtime paths.
- Transitional routes in `apps/web` either redirect to the canonical application or remain behind an explicitly documented migration flag.
- Do not maintain two active versions of Configuration Manager, Activation Manager, Integration Manager, MCP administration, or platform governance.

For every migrated component, classify it as:

- move to `apps/platform-console`
- move to `apps/workspace`
- extract to shared package
- retain temporarily in `apps/web`
- archive
- delete because it is an exact obsolete duplicate

Record this mapping in:

`docs/internal/remediation/surface-migration-map.md`

## Phase 3 — Build the canonical Platform Management Console

Replace the current static `apps/platform-console` placeholder with a real routed shell.

Use the following sidebar information architecture:

### Overview

- Platform Overview
- Operational Status
- Alerts
- Pending Approvals
- Recent Changes

### Organizations

- Organizations
- Tenants
- Workspaces
- Environments
- Domains
- Provisioning

### Identity & Access

- Users
- Teams
- Roles
- Permissions
- Service Accounts
- Access Policies
- Sessions
- Identity Providers

### Integration Control

- Integration Manager
- Connector Registry
- Managed Connectors
- Custom Connectors
- Connection Instances
- Activation Policies
- Credentials Infrastructure
- Webhooks
- Connection Health

### Capability Fabric

- Capability Catalog
- Tools
- Actions
- Triggers
- Resources
- Schemas
- Capability Mapping
- Provider Coverage
- Versions
- Capability Testing

### MCP Management

- MCP Registry
- MCP Servers
- MCP Pool
- Tool Exposure
- Routing Policies
- Client Access
- Sessions
- Health

### Intelligence

- Model Providers
- Model Registry
- Model Routing
- AI Gateway
- Agent Registry
- Twin Runtime
- Prompt Registry
- Knowledge Services
- Memory Services
- Projection Definitions

### Runtime & Automation

- Workers
- Queues
- Jobs
- Workflows
- Automations
- Schedules
- Event Triggers
- Runtime Environments
- Human Approval Gates
- Reconciliation

### Spine

- Ingestion Health
- Pipeline Runs
- Canonical Entities
- Schema Registry
- Projection Engine
- Projection Health
- Lineage
- Evidence
- Promotion Queue

### Governance

- Approval Policies
- Execution Policies
- Data Policies
- Retention
- Consent
- Compliance Controls
- Audit Logs
- Evidence Records
- Risk

### Observability

- Platform Health
- Service Health
- Integration Health
- MCP Health
- Execution Traces
- Logs
- Metrics
- Errors
- Incidents
- Usage
- Costs

### Deployments

- Applications
- Services
- Releases
- Environments
- Deployment Policies
- Rollbacks
- Infrastructure Status

### Developer Platform

- API Keys
- OAuth Applications
- Webhook Endpoints
- SDKs
- API Explorer
- Event Catalog
- Sandbox

### Commercial

- Plans
- Subscriptions
- Entitlements
- Limits
- Quotas
- Usage Metering
- Billing
- Invoices

### System

- Platform Settings
- Global Defaults
- Regions
- Data Residency
- Feature Flags
- Notifications
- Maintenance
- Internal Operators
- Change History

Requirements:

- Use real routes, not a single page with static labels.
- Implement route-level loading, error, empty, unauthorized, forbidden, stale, and offline states.
- Apply permission checks at both navigation and route boundaries.
- Keep organization, tenant, workspace, and environment selectors visible in the console header.
- Use a consistent object-detail grammar:
  - Overview
  - Configuration
  - Dependencies
  - Access
  - Health
  - Usage
  - Activity
  - Audit
- Do not expose customer workbench modules in this sidebar.

## Phase 4 — Normalize identity and tenancy

Audit every use of:

- Clerk
- Descope
- Supabase Auth
- custom HMAC cookies
- localStorage sessions
- demo authentication
- mock authentication
- hard-coded tenant IDs
- client-provided tenant headers

Required outcome:

- Clerk is used for canonical browser identity when configured.
- Gateway validates identity and resolves membership.
- Tenant identity is derived from verified server-side claims or membership records.
- Browser-supplied tenant IDs are never trusted as authority.
- Descope remains only where explicitly required for a compatibility or external OAuth lane.
- Remove Supabase browser identity from canonical runtime paths.
- Remove demo and mock authentication from production paths.
- Preserve test fixtures only inside test-specific modules.
- Create one typed session and principal contract shared by Gateway and applications.
- Platform Console access must require explicit operator or delegated-administrator permissions.

## Phase 5 — Correct service topology

Programmatically compare every Cloudflare Worker declaration with every `[[services]]` target.

Fix all mismatches.

Known areas requiring verification include:

- `gateway`
- `spineworkspace-pipeline`
- `connector`
- `spineworkspace-mcp-connector`
- `knowledge`
- `intelligence`
- `continuity`
- `workflow`
- `l2`
- `spineworkspace-mcp-pool`
- Integration Management MCP
- Provider Management MCP
- Hermes
- Spine
- Twin Orchestrator

Required actions:

1. Select one Worker naming convention.
2. Do not rename live Workers casually.
3. For the first safe remediation, align service bindings with actual deployed names.
4. Resolve any duplicate Worker-name collision.
5. Add a repository validation script that fails when:
   - a service binding references an undeclared Worker
   - two deployable projects declare the same Worker name
   - an environment references a non-existent environment-specific Worker
6. Run this validation in CI.
7. Verify dev, test, and production independently.

Create:

`scripts/validate-worker-topology.mjs`

and a corresponding automated test.

## Phase 6 — Restore the canonical execution path

Audit every action and mutation route.

Required execution path:

User or Twin intent  
→ capability resolution  
→ immutable execution plan  
→ governance evaluation  
→ explicit approval when required  
→ approval token  
→ Hermes  
→ provider connector or MCP capability  
→ source-system result  
→ Pipeline normalization  
→ promoted outcome  
→ projection invalidation and reconciliation

Fix any code that:

- calls providers directly from browser code
- calls provider APIs directly from Gateway after approval
- lets Hermes write canonical business state directly
- bypasses Pipeline promotion
- marks actions complete before reconciliation
- grants authority based only on confidence
- treats proposal creation as execution

Hermes may coordinate execution and record execution metadata, but canonical operational-state mutation must reconcile through Pipeline promotion.

## Phase 7 — Close the memory proposal loop

The frontend currently calls:

`POST /api/v1/memory/propose`

Verify whether that route exists and is reachable through Gateway.

Implement one canonical route for the stable capability:

`memory.propose`

Required flow:

Workbench or authorized client  
→ Gateway  
→ capability resolver or internal MCP layer  
→ proposal creation  
→ governance or triage queue  
→ review  
→ approved promotion  
→ Pipeline  
→ canonical memory or Spine state

Requirements:

- No direct write to organizational memory.
- Tenant and user identity come from verified context.
- Evidence references are validated.
- The proposal receives an immutable ID and lineage metadata.
- Duplicate submission is idempotent.
- The frontend displays pending, approved, rejected, failed, and promoted states.
- Add unit, integration, and functional coverage.
- Remove any competing memory-proposal route.

## Phase 8 — Eliminate production fail-open behavior

Search for live API calls that silently fall back to:

- seed data
- mock data
- static demonstration objects
- localhost
- same-origin placeholder APIs
- empty successful responses

Required behavior:

- Development and explicit demo mode may use fixtures.
- Production must show an explicit partial, unavailable, stale, unauthorized, or failed state.
- Production must never represent seed data as live tenant data.
- Centralize application API configuration.
- Remove scattered hard-coded API base URLs.
- Fail the production build when a required public API base URL is absent.
- Route browser access through typed Gateway clients.

## Phase 9 — Consolidate connector and capability administration

Do not treat connectors only as dashboard cards.

The Platform Console must make capabilities first-class.

Each connector detail must expose:

- provider definition
- authentication type
- OAuth application
- requested scopes
- credential owner
- connection instances
- schemas
- resources
- tools
- actions
- triggers
- capability mappings
- supported environments
- tenant overrides
- routing policy
- sync policy
- webhook configuration
- rate limits
- health
- usage
- execution history
- audit history
- test interface

Managed and custom connectors must share a common lifecycle contract while clearly showing differences in ownership and provisioning.

The Configuration Manager must be connector-aware and capability-aware. It must not be a static feature-flag panel.

## Phase 10 — Clean workspace and package boundaries

For each shared package, determine whether it is:

- actively used
- canonical but not yet integrated
- duplicated by application-local code
- obsolete
- experimental

Do not keep multiple implementations of:

- design system
- UI primitives
- authentication
- analytics
- database access
- Gateway clients
- projection contracts
- connector contracts
- capability registries

Prefer extraction and reuse over copying.

Services and packages must never import application code.

Applications must consume services through typed APIs, SDKs, and contracts.

## Phase 11 — Repair CI and deployment topology

Current deployment configuration contains stale and duplicate Vercel project integrations.

Required actions:

1. Establish a documented canonical deployment matrix for:
   - marketing
   - platform-console
   - workspace
   - docs
   - portfolio
   - Cloudflare Workers
2. Disable or remove obsolete Vercel project hooks.
3. Ensure each Vercel project has the correct root directory.
4. Do not treat account-access or team-invitation failures as source-code build failures.
5. Ensure GitHub reports distinct required checks for:
   - repository integrity
   - typecheck
   - lint
   - unit tests
   - integration tests
   - build
   - Worker topology validation
   - architecture invariant validation
6. Keep production Worker deployment manual and approval-gated.
7. Deploy Gateway last.
8. Require successful test-environment evidence before production.
9. Do not place credentials or API tokens in source code, commits, logs, or documentation.

The Cloudflare API token is an external deployment prerequisite. Code and configuration must be ready without embedding the token.

## Phase 12 — Add architecture enforcement

Create automated checks for the stop-ship invariants.

At minimum, CI must fail when:

- unresolved conflict markers exist
- production browser code imports Supabase Auth
- mock authentication is reachable in production
- UI code writes directly to Neon
- an application imports a service implementation
- a service imports application code
- production projection code silently returns demo data
- a provider action bypasses Hermes
- Hermes directly mutates canonical operational truth
- a public MCP tool list differs from the canonical 19 tools
- a service binding points to an undeclared Worker
- duplicate Worker names exist
- multiple active platform-management shells exist
- L1, L2, L4, or L7 appear in customer-facing navigation
- required production environment configuration is missing

Add these checks to the root `preflight` command.

## Required verification

Run and report the exact results of:

```bash
pnpm install --frozen-lockfile
pnpm run typecheck
pnpm run lint
pnpm run test
pnpm run build
pnpm run test:e2e
pnpm run check:deployment-policy
pnpm run verify:continuity
node scripts/validate-worker-topology.mjs
```

Also run targeted tests for:

- Gateway identity and tenant resolution
- Platform Console authorization
- capability resolution
- memory.propose
- Governance approval
- Hermes execution
- Pipeline promotion
- reconciliation
- connector activation
- MCP tool enumeration
- production no-mock/no-seed behavior

Do not claim a test passed unless it was executed successfully.

## Commit strategy

Use small, intentional commits grouped by responsibility:

1. repository integrity
2. canonical application boundaries
3. Platform Console shell
4. identity and tenancy
5. Worker topology
6. execution path
7. memory proposal path
8. connector and capability administration
9. production data-state behavior
10. CI and deployment cleanup
11. architecture enforcement
12. documentation and final verification

Do not combine unrelated changes into a single massive commit.

## Final deliverables

Produce:

1. A working remediation branch.
2. `docs/internal/remediation/repository-inventory.md`
3. `docs/internal/remediation/surface-migration-map.md`
4. `docs/internal/remediation/runtime-topology.md`
5. `docs/internal/remediation/auth-and-tenancy-map.md`
6. `docs/internal/remediation/release-readiness-report.md`
7. The canonical routed `apps/platform-console`.
8. Worker topology validation.
9. Architecture invariant validation.
10. Passing verification commands or an exact blocker report.
11. A final summary containing:

- what was moved
- what was removed
- what remains transitional
- what is still blocked externally
- test results
- deployment readiness
- rollback considerations

## Decision standard

Do not optimize for preserving every existing file.

Optimize for:

- one canonical owner per responsibility
- one identity path
- one truth path
- one projection path
- one governed execution path
- one Platform Management Console
- explicit production failure states
- verifiable deployment topology
- minimal duplication
- auditable authority boundaries

Do not stop after creating documentation or UI shells. Complete the actual wiring, route ownership, tests, and enforcement needed to make the repository internally coherent and releaseable.

This prompt is designed for a repository-capable coding agent with GitHub and terminal access; it should create a remediation branch rather than changing `main` directly.

---

# you asked

message time: 2026-08-05 22:46:02

Tool capabilities

---

# chatgpt response

**Tool Capabilities must be the central operating object**, not a submenu hidden beneath connectors or MCP.

Add this section to the remediation prompt:

**Document Title: **

## Tool Capability Control Plane

Make Tool Capabilities a first-class platform domain in `apps/platform-console`.

A connector, MCP server, agent, model, or provider is infrastructure. A **Tool Capability** is the governed operation the platform can actually perform.

Examples:

- `github.issue.create`
- `github.pull_request.review`
- `slack.message.send`
- `hubspot.contact.update`
- `salesforce.opportunity.advance`
- `spine.entity.read`
- `memory.propose`
- `twin.assign`
- `workflow.execute`

### Canonical capability model

Create one canonical capability contract containing:

```ts
interface ToolCapability {
  id: string;
  namespace: string;
  name: string;
  version: string;
  description: string;

  capabilityType:
    | "read"
    | "search"
    | "create"
    | "update"
    | "delete"
    | "execute"
    | "trigger"
    | "subscribe"
    | "derive";

  providerId?: string;
  connectorId?: string;
  connectionId?: string;
  mcpServerId?: string;
  agentId?: string;
  modelId?: string;

  inputSchema: JsonSchema;
  outputSchema: JsonSchema;

  requiredScopes: string[];
  requiredPermissions: string[];
  supportedEnvironments: string[];
  supportedTenants?: string[];

  executionMode: "synchronous" | "asynchronous" | "queued" | "streaming";

  approvalPolicy: "none" | "policy-dependent" | "always-required";

  riskLevel: "low" | "medium" | "high" | "critical";

  readOnly: boolean;
  idempotent: boolean;
  reversible: boolean;

  timeoutMs?: number;
  retryPolicy?: RetryPolicy;
  rateLimitPolicy?: RateLimitPolicy;

  routingPolicy: CapabilityRoutingPolicy;
  fallbackRoutes?: CapabilityRoute[];

  healthStatus: "healthy" | "degraded" | "unavailable" | "disabled";

  lifecycleStatus: "draft" | "testing" | "active" | "deprecated" | "retired";

  createdAt: string;
  updatedAt: string;
}
```

Do not create separate incompatible capability definitions inside ADK, MCP Pool, connectors, Gateway, agents, and UI code. Consolidate them around one canonical contract or clearly defined projections of that contract.

### Capability source hierarchy

A capability may be discovered from:

1. Managed connector manifests
2. Custom connector manifests
3. MCP server tool discovery
4. OpenAPI specifications
5. Provider APIs
6. Internal platform services
7. Agents
8. Models
9. User-defined workflows
10. Composite capabilities

Discovered capabilities must enter a controlled lifecycle:

```text
Discovered
→ Parsed
→ Schema validated
→ Security classified
→ Permission mapped
→ Routing configured
→ Tested
→ Approved
→ Published
→ Monitored
→ Versioned
→ Deprecated or retired
```

Discovery must not automatically make a capability executable.

### Platform Console navigation

Under **Capability Fabric**, implement:

```text
Capability Fabric
├── Capability Catalog
├── Tools
├── Actions
├── Triggers
├── Resources
├── Schemas
├── Capability Mapping
├── Routing
├── Access Matrix
├── Provider Coverage
├── Versions
├── Testing
└── Execution History
```

### Capability Catalog

The catalog must support:

- search by capability name and description
- filtering by provider
- filtering by connector
- filtering by MCP server
- filtering by capability type
- filtering by risk level
- filtering by lifecycle status
- filtering by health
- filtering by environment
- filtering by tenant availability
- filtering by approval requirement
- filtering by permission or scope

Each catalog row must show:

- capability name
- provider or internal owner
- capability type
- lifecycle status
- health
- risk level
- approval requirement
- active version
- available routes
- last successful execution
- error rate

### Capability detail page

Every Tool Capability must expose these tabs:

```text
Overview
Input & Output
Routing
Providers
Connections
Access
Governance
Testing
Health
Usage
Executions
Versions
Dependencies
Audit
```

#### Overview

Display:

- stable capability identifier
- description
- operation type
- owning domain
- provider
- connector
- MCP server
- implementation route
- risk level
- lifecycle state
- environment coverage
- tenant coverage

#### Input & Output

Display and validate:

- JSON input schema
- JSON output schema
- required fields
- optional fields
- field descriptions
- examples
- validation constraints
- sensitive fields
- redacted fields
- schema compatibility history

#### Routing

Expose the complete routing chain:

```text
Intent
→ Capability Resolver
→ Governance
→ Hermes
→ Omni Router or MCP Pool
→ Selected Provider Route
→ Source System
→ Result
→ Pipeline
→ Spine reconciliation
```

Show:

- primary route
- fallback routes
- routing conditions
- tenant overrides
- environment overrides
- connector-aware routing
- connection-aware routing
- region restrictions
- latency policy
- cost policy
- provider selection rules
- circuit-breaker status

#### Providers and connections

Show which providers and connection instances can satisfy the capability.

Example:

```text
Capability: message.send

Providers:
- Slack
- Microsoft Teams
- Discord

Available tenant connections:
- Acme Slack Production
- Acme Teams Operations
```

Do not bind a capability permanently to one provider when multiple providers can fulfil the same intent.

### Capability Access Matrix

Implement an effective-access matrix across:

- organization
- tenant
- workspace
- environment
- user
- team
- role
- agent
- application
- OAuth client
- MCP client

The matrix must answer:

- Who can discover this capability?
- Who can prepare it?
- Who can invoke it?
- Who can approve it?
- Which connection may it use?
- In which environment may it run?
- Which data scopes may it read?
- Which fields may it change?

Access must be calculated from verified identity, tenancy, permissions, policies, connection ownership, and environment—not from frontend state.

### Governance

Every mutating capability must support:

- risk classification
- policy evaluation
- approval requirements
- immutable execution plan
- evidence requirements
- authority verification
- approval token
- separation of proposer and approver where required
- audit trail
- reconciliation status

Confidence must never replace authorization.

### Capability Testing Workbench

Provide an operator testing interface comparable to an API or tool workbench.

It must allow an authorized operator to:

- select tenant
- select workspace
- select environment
- select provider connection
- enter validated test input
- preview the execution plan
- inspect resolved routing
- inspect required permissions
- inspect required approvals
- run in dry-run mode
- request approval
- execute an approved test
- inspect raw provider response
- inspect normalized result
- inspect Pipeline promotion
- inspect Spine reconciliation
- inspect evidence and audit records

Test execution must never bypass Governance, Hermes, tenant isolation, or normal credential resolution.

### Execution history

For each execution, show:

- execution ID
- capability and version
- tenant and workspace
- initiating user or agent
- selected connection
- selected provider route
- approval record
- execution plan
- start and completion time
- latency
- retries
- provider response
- normalized outcome
- reconciliation status
- evidence references
- correlation ID
- trace
- failure reason

The UI must distinguish:

```text
Prepared
Awaiting approval
Approved
Executing
Provider succeeded
Normalizing
Reconciling
Completed
Partially completed
Failed
Rolled back
```

Provider success alone must not be displayed as final completion.

### Capability composition

Support composite capabilities built from multiple underlying capabilities.

Example:

```text
customer.renewal.prepare
├── crm.account.read
├── billing.subscription.read
├── support.tickets.search
├── knowledge.policy.search
├── twin.recommendation.generate
└── document.renewal_draft.create
```

Composite capabilities must expose:

- dependency graph
- execution order
- parallel stages
- compensation behavior
- partial-failure policy
- approval boundaries
- total risk classification
- total cost estimate
- complete lineage

### Connector relationship

A connector detail page must show the capabilities it contributes.

A capability detail page must show every connector, provider, MCP server, or internal service capable of implementing it.

The relationship is many-to-many:

```text
Connector → contributes capabilities
Capability → may resolve through multiple connectors
Connection → provides tenant-specific executable access
```

Do not equate:

```text
Connector = Capability
```

### Capability API

Provide typed administrative APIs such as:

```text
GET    /api/platform/v1/capabilities
GET    /api/platform/v1/capabilities/:id
POST   /api/platform/v1/capabilities
PATCH  /api/platform/v1/capabilities/:id
POST   /api/platform/v1/capabilities/:id/publish
POST   /api/platform/v1/capabilities/:id/deprecate
GET    /api/platform/v1/capabilities/:id/routes
PUT    /api/platform/v1/capabilities/:id/routes
GET    /api/platform/v1/capabilities/:id/access
GET    /api/platform/v1/capabilities/:id/health
GET    /api/platform/v1/capabilities/:id/executions
POST   /api/platform/v1/capabilities/:id/test
POST   /api/platform/v1/capabilities/resolve
```

Administrative APIs must be separated from normal capability invocation APIs.

### Required repository consolidation

Audit and reconcile capability definitions currently located in areas such as:

- `packages/adk`
- `packages/core`
- `packages/types`
- `packages/contracts`
- `packages/omni-router`
- `packages/connectors`
- `services/mcp-pool`
- `services/gateway`
- `services/integration-management-mcp`
- `services/provider-management-mcp`
- frontend capability matrices and mock registries

Produce:

`docs/internal/remediation/capability-contract-map.md`

The document must identify:

- current capability definitions
- duplicated concepts
- conflicting identifiers
- canonical contract destination
- migration plan
- compatibility adapters
- code scheduled for removal

### Capability validation gates

Add CI checks that fail when:

- duplicate capability IDs exist
- a published capability lacks input or output schemas
- a mutating capability lacks governance classification
- a capability route references an unavailable service
- a capability references an unknown connector or provider
- a capability is executable without effective permissions
- a high-risk capability bypasses approval
- a deprecated capability is selected as the primary route
- frontend-only capability definitions diverge from the canonical registry
- an MCP-discovered tool becomes active without validation and publication
- execution is marked completed before reconciliation

### Completion standard

Tool Capability management is complete only when an operator can:

1. Discover a capability.
2. Understand exactly what it does.
3. See which provider or connector implements it.
4. See which tenant connections can execute it.
5. Inspect its schemas.
6. Inspect its permissions and governance.
7. Test its resolution safely.
8. Approve and execute it through the canonical path.
9. Trace the execution end to end.
10. Verify the reconciled outcome in the Spine.

The main sidebar section should therefore be named **Capability Fabric**, with **Tools** as a first-class page—not merely “Capability Manager” or a connector dashboard.

---

# you asked

message time: 2026-08-05 23:04:38

Side bar

---

# chatgpt response

Use this as the **canonical Platform Management Console sidebar**:

**Document Title: **

# SpineWorkspace Platform Console

## Overview

- Platform Overview
- Operational Status
- Alerts
- Pending Approvals
- Recent Changes

## Organizations

- Organizations
- Tenants
- Workspaces
- Environments
- Domains
- Provisioning

## Identity & Access

- Users
- Teams
- Roles
- Permissions
- Service Accounts
- Access Policies
- Sessions
- Identity Providers

## Integration Control

- Integration Manager
- Connector Registry
- Managed Connectors
- Custom Connectors
- Connection Instances
- Activation Manager
- Credentials & Secrets
- OAuth Applications
- Webhooks
- Connection Health

## Tool Capabilities

- Capability Catalog
- Tools
- Actions
- Triggers
- Resources
- Schemas
- Capability Mapping
- Capability Routing
- Access Matrix
- Provider Coverage
- Connection Coverage
- Capability Versions
- Capability Testing
- Execution History

## MCP Management

- MCP Registry
- MCP Servers
- MCP Pool
- Tool Exposure
- Client Access
- Routing Policies
- MCP Sessions
- Server Health

## Intelligence

- Model Providers
- Model Registry
- Model Routing
- AI Gateway
- Agent Registry
- Twin Orchestrator
- Prompt Registry
- Knowledge Services
- Memory Services
- Projection Definitions

## Spine

- Spine Overview
- Ingestion Health
- Pipeline Runs
- Canonical Entities
- Schema Registry
- Projection Engine
- Projection Health
- Lineage
- Evidence Chain
- Promotion Queue

## Automation & Runtime

- Automations
- Pipelines
- Workflows
- Workers
- Queues
- Jobs
- Schedules
- Event Triggers
- Runtime Environments
- Human Approval Gates
- Reconciliation Queue

## Configuration

- Configuration Manager
- Connector-Aware Routing
- Capability-Aware Routing
- Environment Variables
- Feature Flags
- Policy Bundles
- Schema Configuration
- Discovery Agent
- Schema Agent

## Governance

- Approval Policies
- Execution Policies
- Data Policies
- Retention Policies
- Consent Management
- Compliance Controls
- Audit Logs
- Evidence Records
- Risk Management

## Observability

- Platform Health
- Service Health
- Integration Health
- Capability Health
- MCP Health
- Execution Traces
- Logs
- Metrics
- Errors
- Incidents
- Usage Analytics
- Cost Analytics

## Deployments

- Applications
- Services
- Deployments
- Releases
- Environments
- Deployment Policies
- Rollbacks
- Infrastructure Status

## Developer Platform

- API Keys
- OAuth Clients
- Webhook Endpoints
- SDKs
- API Explorer
- Tool Explorer
- Event Catalog
- Sandbox

## Commercial

- Plans
- Subscriptions
- Entitlements
- Limits & Quotas
- Usage Metering
- Billing
- Invoices

## System Administration

- Platform Settings
- Global Defaults
- Regions
- Data Residency
- Notifications
- Maintenance
- Internal Operators
- Change History

The collapsed primary navigation should be:

**Overview · Organizations · Identity & Access · Integration Control · Tool Capabilities · MCP Management · Intelligence · Spine · Automation & Runtime · Configuration · Governance · Observability · Deployments · Developer Platform · Commercial · System Administration**

**Tool Capabilities should appear immediately after Integration Control**, because connectors provide access, while capabilities define what the platform can actually do.

---

# you asked

message time: 2026-08-05 23:05:26

Including work

---

# chatgpt response

Yes. **Work** should be the first operational section, but in the **Platform Management Console** it should represent operator work—not customer deals, campaigns, accounts, or departmental workbenches.

**Document Title: **

# SpineWorkspace Platform Management Console

## Work

- Work Overview
- My Work
- Assigned Tasks
- Pending Approvals
- Incidents
- Support Cases
- Change Requests
- Deployment Tasks
- Reconciliation Tasks
- Failed Executions
- Runbooks
- Activity

## Overview

- Platform Overview
- Operational Status
- Alerts
- Recent Changes
- Platform Readiness

## Organizations

- Organizations
- Tenants
- Workspaces
- Environments
- Domains
- Provisioning

## Identity & Access

- Users
- Teams
- Roles
- Permissions
- Service Accounts
- Access Policies
- Sessions
- Identity Providers

## Integration Control

- Integration Manager
- Connector Registry
- Managed Connectors
- Custom Connectors
- Connection Instances
- Activation Manager
- Credentials & Secrets
- OAuth Applications
- Webhooks
- Connection Health

## Tool Capabilities

- Capability Catalog
- Tools
- Actions
- Triggers
- Resources
- Schemas
- Capability Mapping
- Capability Routing
- Access Matrix
- Provider Coverage
- Connection Coverage
- Capability Versions
- Capability Testing
- Execution History

## MCP Management

- MCP Registry
- MCP Servers
- MCP Pool
- Tool Exposure
- Client Access
- Routing Policies
- MCP Sessions
- Server Health

## Intelligence

- Model Providers
- Model Registry
- Model Routing
- AI Gateway
- Agent Registry
- Twin Orchestrator
- Prompt Registry
- Knowledge Services
- Memory Services
- Projection Definitions

## Spine

- Spine Overview
- Ingestion Health
- Pipeline Runs
- Canonical Entities
- Schema Registry
- Projection Engine
- Projection Health
- Lineage
- Evidence Chain
- Promotion Queue

## Automation & Runtime

- Automations
- Pipelines
- Workflows
- Workers
- Queues
- Jobs
- Schedules
- Event Triggers
- Runtime Environments
- Human Approval Gates
- Reconciliation Queue

## Configuration

- Configuration Manager
- Connector-Aware Routing
- Capability-Aware Routing
- Environment Variables
- Feature Flags
- Policy Bundles
- Schema Configuration
- Discovery Agent
- Schema Agent

## Governance

- Approval Policies
- Execution Policies
- Data Policies
- Retention Policies
- Consent Management
- Compliance Controls
- Audit Logs
- Evidence Records
- Risk Management

## Observability

- Platform Health
- Service Health
- Integration Health
- Capability Health
- MCP Health
- Execution Traces
- Logs
- Metrics
- Errors
- Incidents
- Usage Analytics
- Cost Analytics

## Deployments

- Applications
- Services
- Deployments
- Releases
- Environments
- Deployment Policies
- Rollbacks
- Infrastructure Status

## Developer Platform

- API Keys
- OAuth Clients
- Webhook Endpoints
- SDKs
- API Explorer
- Tool Explorer
- Event Catalog
- Sandbox

## Commercial

- Plans
- Subscriptions
- Entitlements
- Limits & Quotas
- Usage Metering
- Billing
- Invoices

## System Administration

- Platform Settings
- Global Defaults
- Regions
- Data Residency
- Notifications
- Maintenance
- Internal Operators
- Change History

The primary collapsed navigation becomes:

**Work · Overview · Organizations · Identity & Access · Integration Control · Tool Capabilities · MCP Management · Intelligence · Spine · Automation & Runtime · Configuration · Governance · Observability · Deployments · Developer Platform · Commercial · System Administration**

For the customer-facing product, **Work** should instead contain **Home, My Work, Tasks, Projects, Cases, Approvals, Activity, Calendar, and departmental Workbenches**.

---

# you asked

message time: 2026-08-05 23:28:39

https://github.com/spineworkspace/spineworkspace-live @Deep research

---

# chatgpt response

I’ll inspect the repository’s current architecture, application boundaries, capability/work model, runtime wiring, and deployment state, then return a prioritized remediation assessment grounded in the live repo.

# Deep research: `spineworkspace/spineworkspace-live`

## Executive assessment

The repository contains a strong and unusually explicit architecture canon, but the implementation is still split across three generations:

1. **Canonical architecture and contracts** — coherent and mostly well defined.
2. **Recently added kernel/runtime packages** — capability, Spine, discovery, loader, normalizer, MCP, agents.
3. **Legacy and transitional product surfaces** — particularly `apps/web`, `apps/platform`, and the placeholder `apps/platform-console`.

The central issue is no longer a lack of functionality. It is **consolidation and enforcement**.

The repository already defines:

- Work as the primary platform object.
- Spine as canonical operational truth.
- Workbench as the role-specific projection of Work.
- Capability as a governed operation.
- Governance as authority.
- Hermes as the execution coordinator.
- Pipeline promotion as the only canonical write path.

Those concepts should now become the actual repository structure, APIs, navigation, runtime wiring, and CI gates—not remain primarily architectural documentation.

---

# 1. The correct product hierarchy

The architecture lock defines **WORK** as:

> A human or machine moving an objective through state.

It also defines the Workbench as the role-specific projection of Work, and a Capability as a registered operation that may read, derive, or change Work state.

That creates the following canonical hierarchy:

```text
Work
├── Context
├── Canonical state in Spine
├── Workbench projection
├── Twin assistance
├── Available capabilities
├── Governance
├── Execution
├── Reconciliation
└── Outcome
```

Therefore:

- **Work is the product-level primary object.**
- **Tool Capabilities are the action fabric around Work.**
- **Connectors are infrastructure that make capabilities executable.**
- **MCP is a transport and capability-distribution mechanism.**
- **Spine owns the state and evidence of Work.**
- **Twin interprets or prepares Work but does not own truth or authority.**

This distinction should drive the entire user experience.

---

# 2. Platform Console versus Workspace

The repository has already frozen the correct application boundaries.

## Platform Console

`apps/platform-console` is the operator control plane. It owns:

- organizations and tenants
- identity infrastructure
- Integration Manager administration
- connector registry and runtime health
- MCP servers and routing
- gateways and model routing
- workers, queues, and workflows
- Spine ingestion and projection health
- capability fabric
- governance and audit
- provider configuration
- deployments, billing, flags, and entitlements

It must not contain normal customer workbenches.

## Workspace

`apps/workspace` owns:

- Home
- My Work
- operational workbenches
- entity collections
- Entity 360
- activity and conversations
- Twin
- knowledge and memory
- proposals and approvals
- customer-facing connection activation
- workspace settings

It must not expose runtime internals such as queues, worker topology, provider credentials, gateway rules, or projection compiler details.

## Important conclusion

There should be **two different meanings of Work**.

### Customer Workspace

Work means:

```text
Home
My Work
Tasks
Projects
Cases
Accounts
Opportunities
Approvals
Prepared Work
Activity
Workbenches
```

### Platform Console

Work means operator work:

```text
Operational Work
Pending Approvals
Incidents
Support Cases
Deployment Tasks
Failed Executions
Reconciliation Tasks
Change Requests
Runbooks
```

The Console should not recreate sales, marketing, success, finance, or other customer workbenches.

---

# 3. Current Platform Console condition

The canonical `apps/platform-console` currently exists, but it is only a placeholder shell.

Its navigation is a flat array:

```text
Overview
Organizations
Identity
Connections
Connectors
Spine
Projections
Capabilities
AI
Workers
Workflows
Governance
Observability
Infrastructure
Configuration
```

The page explicitly states that the boundary has been established but service projections and route migration remain to be attached.

That means the correct application boundary exists, but the actual operator product has not yet been assembled.

### Current shortcomings

- No route-level navigation.
- No nested information architecture.
- No operator Work queue.
- Capabilities are represented as one generic item.
- Connections and Connectors are separated without an Integration Manager hierarchy.
- MCP is not a primary domain.
- Deployment, commercial, identity, governance, and runtime areas are incomplete.
- The shell uses one large inline-styled component.
- No permission-aware navigation.
- No tenant/environment context switcher.
- No global command palette.
- No service health or live backend projections.
- No canonical shared console shell package.

This file should be replaced rather than extended indefinitely.

---

# 4. Canonical sidebar recommendation

The Platform Console should use this top-level navigation:

```text
Work
Overview
Organizations
Identity & Access
Integration Control
Tool Capabilities
MCP Management
Intelligence
Spine
Automation & Runtime
Configuration
Governance
Observability
Deployments
Developer Platform
Commercial
System Administration
```

## 4.1 Work

```text
Work
├── Work Overview
├── My Work
├── Assigned Tasks
├── Pending Approvals
├── Incidents
├── Support Cases
├── Change Requests
├── Deployment Tasks
├── Reconciliation Tasks
├── Failed Executions
├── Runbooks
└── Activity
```

This is the operator queue for maintaining the platform.

## 4.2 Overview

```text
Overview
├── Platform Overview
├── Operational Status
├── Platform Readiness
├── Active Alerts
├── Recent Changes
└── Environment Summary
```

## 4.3 Organizations

```text
Organizations
├── Organizations
├── Tenants
├── Workspaces
├── Environments
├── Domains
├── Provisioning
├── Entitlements
└── Tenant Health
```

## 4.4 Identity & Access

```text
Identity & Access
├── Users
├── Teams
├── Roles
├── Permissions
├── Service Accounts
├── Access Policies
├── Sessions
├── Identity Providers
├── OAuth Clients
└── Delegated Administration
```

## 4.5 Integration Control

```text
Integration Control
├── Integration Manager
├── Connector Registry
├── Managed Connectors
├── Custom Connectors
├── Connection Instances
├── Activation Manager
├── Provider Applications
├── OAuth Configuration
├── Credentials & Secrets
├── Webhooks
├── Synchronization Policies
└── Connection Health
```

## 4.6 Tool Capabilities

```text
Tool Capabilities
├── Capability Catalog
├── Tools
├── Actions
├── Triggers
├── Resources
├── Schemas
├── Capability Mapping
├── Capability Routing
├── Access Matrix
├── Provider Coverage
├── Connection Coverage
├── Versions
├── Testing
└── Execution History
```

This should be one of the most important areas in the platform.

## 4.7 MCP Management

```text
MCP Management
├── MCP Registry
├── MCP Servers
├── MCP Pool
├── Tool Exposure
├── Client Access
├── Routing Policies
├── Sessions
├── Authentication
├── Public Spine MCP
└── Server Health
```

## 4.8 Intelligence

```text
Intelligence
├── Model Providers
├── Model Registry
├── Model Routing
├── AI Gateway
├── Agent Registry
├── Twin Orchestrator
├── Prompt Registry
├── Knowledge Services
├── Memory Services
└── Projection Definitions
```

## 4.9 Spine

```text
Spine
├── Spine Overview
├── Canonical Entities
├── Ingestion Health
├── Pipeline Runs
├── Schema Registry
├── Projection Engine
├── Projection Health
├── Promotion Queue
├── Lineage
├── Evidence Chain
└── Reconciliation
```

## 4.10 Automation & Runtime

```text
Automation & Runtime
├── Automations
├── Pipelines
├── Workflows
├── Workers
├── Queues
├── Jobs
├── Schedules
├── Event Triggers
├── Runtime Environments
├── Approval Gates
└── Reconciliation Queue
```

## 4.11 Configuration

```text
Configuration
├── Configuration Manager
├── Connector-Aware Routing
├── Capability-Aware Routing
├── Environment Configuration
├── Feature Flags
├── Policy Bundles
├── Schema Configuration
├── Discovery Agent
├── Schema Agent
└── Tenant Overrides
```

## 4.12 Governance

```text
Governance
├── Approval Policies
├── Execution Policies
├── Data Policies
├── Access Decisions
├── Retention Policies
├── Compliance Controls
├── Risk Management
├── Evidence Records
└── Audit Logs
```

## 4.13 Observability

```text
Observability
├── Platform Health
├── Service Health
├── Integration Health
├── Capability Health
├── MCP Health
├── Execution Traces
├── Logs
├── Metrics
├── Errors
├── Incidents
├── Usage Analytics
└── Cost Analytics
```

## 4.14 Deployments

```text
Deployments
├── Applications
├── Services
├── Releases
├── Deployments
├── Environments
├── Deployment Policies
├── Rollbacks
└── Infrastructure Status
```

## 4.15 Developer Platform

```text
Developer Platform
├── API Keys
├── OAuth Clients
├── Webhook Endpoints
├── SDKs
├── API Explorer
├── Tool Explorer
├── Event Catalog
└── Sandbox
```

## 4.16 Commercial

```text
Commercial
├── Plans
├── Subscriptions
├── Entitlements
├── Limits & Quotas
├── Usage Metering
├── Billing
└── Invoices
```

## 4.17 System Administration

```text
System Administration
├── Platform Settings
├── Global Defaults
├── Regions
├── Data Residency
├── Notifications
├── Maintenance
├── Internal Operators
└── Change History
```

---

# 5. Tool Capabilities must not be treated as connector metadata

Recent repository commits show that the project is already moving toward:

- universal discovery
- tool-capability matrices
- connected-tool matrices
- capability access
- tenant-scoped MCP pools
- unified kernel integration
- capability-driven platform operation

However, this should be consolidated into one model rather than remaining spread across ADK, MCP, discovery, connector, Spine, frontend, and routing packages.

The repository architecture defines Capability as a registered operation and states that the Workbench projects tool capabilities instead of duplicating tools.

The correct relationship is:

```text
Provider
  ↓
Connector definition
  ↓
Tenant connection
  ↓
Discovered provider operation
  ↓
Canonical Tool Capability
  ↓
Governance policy
  ↓
Executable route
  ↓
Workbench projection
```

A connector is not itself a capability.

A connection is not itself a capability.

An MCP server is not itself a capability.

They are execution or discovery sources for capabilities.

---

# 6. Work and capability relationship

The platform should resolve capabilities from the current Work context.

Example:

```text
Current Work:
Renew Acme Corporation account

Context:
- ARR: $240,000
- Renewal date: 28 days
- Health score: 71
- Open support cases: 2
- Decision-maker engagement declining

Available capabilities:
- crm.account.read
- crm.opportunity.update
- billing.subscription.read
- support.case.search
- slack.message.prepare
- document.renewal_draft.create
- task.followup.create
```

The user should not manually enter a generic tool catalogue and determine what tool to run.

The Workbench should ask:

```text
Given this Work, context, identity, role, tenant, policy,
connections, and environment:

Which capabilities are:
- relevant
- permitted
- executable
- healthy
- evidence-backed
- approval-ready?
```

That is the practical meaning of the Capability Law.

---

# 7. Governed execution is the core invariant

The implementation contract defines this execution path:

```text
Twin or user intent
→ capability resolution
→ immutable execution plan
→ Governance policy and evidence check
→ explicit approval where required
→ approval token
→ Hermes
→ provider connector or MCP capability
→ source-system result
→ Pipeline normalization
→ promoted outcome in Neon
→ projection invalidation
```

It explicitly prohibits Gateway or UI code from directly invoking provider APIs after approval and establishes Hermes as the sole coordinator for approved external execution.

This must be visible in the UI.

An execution should have distinct states:

```text
Prepared
Awaiting approval
Approved
Executing
Provider succeeded
Normalizing
Reconciling
Completed
Partially completed
Failed
Compensating
Rolled back
```

The UI must not mark an operation complete merely because Slack, Salesforce, GitHub, or another provider returned success.

Completion means:

```text
provider result received
+ result normalized
+ canonical promotion completed
+ Spine reconciled
+ projection invalidated or refreshed
+ evidence recorded
```

---

# 8. Canonical truth and write authority

The implementation contract is clear:

- Neon owns canonical operational truth.
- R2 owns files, raw evidence, and immutable payloads.
- D1 owns bounded active or operational state.
- KV owns short-lived status and cache state.
- Pipeline promotion is the only canonical Spine writer.
- UI, Twin, MCP tools, connectors, and projections must not write Neon directly.

This has several consequences:

## Platform Console

Administrative pages must not mutate canonical data directly through database helpers.

## Workspace

Customer interactions submit:

- observations
- proposals
- approved mutations
- source-system actions

through Gateway and the governed execution path.

## Capability testing

Even an internal operator testing a capability must not bypass:

- tenant resolution
- permissions
- Governance
- Hermes
- provider credential boundaries
- Pipeline normalization
- reconciliation

A testing page can support dry-run, but not an uncontrolled direct-provider mode.

---

# 9. Public MCP versus internal capability fabric

The repository distinguishes between:

- a broad internal MCP Pool and capability registry
- an exact public 19-tool Spine MCP

The public contract is deliberately semantic, including tools such as:

- `get_my_continuity`
- `get_active_context`
- `ask_twin`
- `assign_twin`
- `prepare_action`
- `approve_action`
- `store_in_spine`

The internal provider, connector, routing, raw transport, and administration capabilities must not leak into the public MCP surface.

This means the Platform Console needs two separate management views:

### Public MCP

Manage the stable external semantic contract.

### Internal MCP Pool

Manage:

- provider tools
- integration tools
- routing
- health
- versions
- transport
- discovery
- internal execution

Combining these into one undifferentiated “MCP Tools” page would violate the product boundary.

---

# 10. Current repository branch and PR condition

The default branch is `main`, and the latest inspected commit is:

```text
f160b93622ec7cf10d25e64fbeed4914496a8abc
```

It merged PR #116 on August 2, 2026.

The recent commit history shows rapid additions around:

- One Access Network
- tenant Spine schema
- Loader and Normalizer
- unified Kernel connector
- tenant-scoped MCP configuration
- agent definitions
- platform UI prompts
- OAuth tenant binding

This pace explains why the conceptual platform is ahead of consolidation.

There is also one current open PR:

```text
#115 — Add activation readiness and activity management pages
```

It is currently reported as non-draft and non-mergeable, and its base is behind the latest `main`. It introduces activation, readiness, activity, capabilities, and connections pages, but it should not be merged without rebasing and checking its routes against the frozen Workspace/Platform Console ownership model.

---

# 11. Major architectural risks

## P0 — Multiple management surfaces

The repository has historically contained management functionality across:

- `apps/platform-console`
- `apps/platform`
- admin routes inside `apps/web`

Only `apps/platform-console` should remain the canonical platform operator surface.

Do not delete old routes immediately. First produce a route ownership matrix:

```text
Current route
Current application
Canonical destination
User type
Required permission
Backend contract
Parity status
Migration status
Retirement condition
```

## P0 — Capability definition fragmentation

Capability definitions are likely distributed across:

- ADK
- MCP Pool
- connector contracts
- Spine entities
- discovery
- Omni Router
- agents
- frontend matrices
- service manifests

Create one canonical contract and projection adapters.

## P0 — Execution-path violations

Audit every direct invocation of:

- provider APIs
- Connector runtime
- Spine mutation routes
- Neon clients
- source-system SDKs

outside Hermes and Pipeline.

## P0 — Canonical writer violations

Search for all Neon writes and prove that Pipeline promotion is the only production writer.

## P1 — Transitional authentication

The implementation contract selects Clerk for browser identity and Gateway for tenant resolution. Descope browser-session handling is compatibility-only when Clerk is configured.

All applications should consume one normalized identity/session contract.

## P1 — Placeholder console

`apps/platform-console` should become a real routed application, not a static landing page.

## P1 — Frontend mock leakage

The implementation contract prohibits silently replacing failed live projections with demo seed data.

Development fixtures need explicit modes:

```text
live
fixture
storybook
test
```

Never automatic production fallback.

## P1 — Service binding drift

Cloudflare Worker names, service bindings, environments, and routes need an automated topology validator.

## P2 — Documentation generations

The repo contains multiple architecture documents and UI prompts created at different times.

Every document should declare:

```text
Status:
- canonical
- implementation guide
- migration reference
- historical
- superseded
```

---

# 12. Recommended implementation architecture

## Shared packages

```text
packages/
├── platform-contracts/
│   ├── capability.ts
│   ├── work.ts
│   ├── execution.ts
│   ├── identity.ts
│   ├── organization.ts
│   └── observability.ts
│
├── platform-sdk/
│   ├── organizations.ts
│   ├── integrations.ts
│   ├── capabilities.ts
│   ├── mcp.ts
│   ├── spine.ts
│   ├── runtime.ts
│   └── governance.ts
│
├── console-ui/
│   ├── app-shell.tsx
│   ├── sidebar.tsx
│   ├── command-menu.tsx
│   ├── environment-switcher.tsx
│   ├── tenant-switcher.tsx
│   └── data-table.tsx
│
└── workspace-contracts/
    ├── shared-workbench.ts
    ├── my-work.ts
    ├── entity360.ts
    ├── twin.ts
    └── approvals.ts
```

## Console route structure

```text
apps/platform-console/src/app/
├── work/
├── overview/
├── organizations/
├── identity/
├── integrations/
├── capabilities/
├── mcp/
├── intelligence/
├── spine/
├── runtime/
├── configuration/
├── governance/
├── observability/
├── deployments/
├── developer/
├── commercial/
└── system/
```

## Workspace route structure

```text
apps/workspace/src/app/
├── home/
├── my-work/
├── workbenches/
├── accounts/
├── contacts/
├── cases/
├── projects/
├── activity/
├── approvals/
├── knowledge/
├── memory/
├── twin/
└── settings/
```

---

# 13. Required context selectors

The Platform Console header should expose:

```text
Organization
Tenant
Environment
Region
Time range
Operator identity
```

Not every page needs every selector, but the resolved context must always be visible.

Example:

```text
SpineWorkspace
Customer Zero
Production
India
Last 24 hours
Nirmal Prince J
```

All API calls should receive context from authenticated server-side resolution, not trust arbitrary browser-supplied tenant identifiers.

---

# 14. Permission-aware navigation

The sidebar should be projected from operator permissions.

Example roles:

```text
Platform Super Admin
Platform Operator
Support Engineer
Security Administrator
Integration Administrator
AI Administrator
Billing Administrator
Deployment Operator
Read-Only Auditor
Delegated Tenant Administrator
```

Navigation visibility and backend authorization must be separate controls.

Hiding a navigation item is not authorization.

---

# 15. Work page design

The Platform Console Work page should aggregate operational work from multiple services.

## Work item contract

```ts
interface PlatformWorkItem {
  id: string;
  type:
    | "approval"
    | "incident"
    | "support_case"
    | "deployment"
    | "failed_execution"
    | "reconciliation"
    | "change_request"
    | "security_review"
    | "connector_activation";

  title: string;
  status: string;
  priority: "low" | "medium" | "high" | "critical";

  organizationId?: string;
  tenantId?: string;
  environmentId?: string;

  assignee?: PrincipalReference;
  dueAt?: string;

  relatedEntity?: EntityReference;
  relatedExecution?: ExecutionReference;
  relatedCapability?: CapabilityReference;

  evidence: EvidenceReference[];
  availableCapabilities: CapabilityReference[];

  createdAt: string;
  updatedAt: string;
}
```

## Work views

```text
My Work
Team Work
Unassigned
Overdue
Critical
Awaiting Approval
Failed
Recently Completed
```

## Work action model

Every work item should expose relevant governed capabilities:

```text
Incident
├── assign
├── acknowledge
├── inspect traces
├── restart affected workflow
├── initiate rollback
├── create change request
└── resolve
```

This makes Work and Tool Capabilities one integrated system.

---

# 16. Capability page design

Each capability detail page should contain:

```text
Overview
Input & Output
Routing
Providers
Connections
Access
Governance
Testing
Health
Usage
Executions
Versions
Dependencies
Audit
```

The most important visual is the resolved execution route:

```text
Capability intent
→ Resolver
→ Effective access
→ Governance
→ Hermes
→ Omni Router / MCP Pool
→ Provider route
→ Source system
→ Pipeline
→ Spine reconciliation
```

The operator should be able to see why one provider route was selected over another.

---

# 17. CI enforcement required

Add repository checks for:

- unresolved merge markers
- duplicate capability IDs
- invalid capability schemas
- mutating capabilities without governance classifications
- Worker bindings pointing to unknown services
- direct Neon writes outside Pipeline
- direct provider calls outside Hermes-approved paths
- application imports from service implementation code
- platform routes inside Workspace
- customer workbench routes inside Platform Console
- public MCP tool count not equal to 19
- production mock-data fallback
- deprecated capability selected as primary
- execution completion before reconciliation
- unowned `apps/web` routes
- undocumented environment variables
- secrets committed to source

These must be executable checks, not review guidelines.

---

# 18. Recommended remediation sequence

## Phase 1 — Integrity

- Eliminate merge markers and dead backup files.
- Make install, typecheck, lint, test, and build reliable at root.
- Validate package scripts and workspace membership.
- Add architectural CI scans.

## Phase 2 — Application ownership

- Inventory every route.
- Establish `apps/platform-console` and `apps/workspace` as canonical.
- Stop adding new canonical functionality to transitional surfaces.
- Rebase or redesign PR #115 according to destination ownership.

## Phase 3 — Shared contracts

- Canonicalize Work.
- Canonicalize Capability.
- Canonicalize Execution.
- Canonicalize Identity and tenant context.
- Canonicalize evidence and reconciliation status.

## Phase 4 — Platform Console shell

- Build the full sidebar.
- Add tenant/environment selectors.
- Add permission-aware navigation.
- Add shared table, detail, status, and trace patterns.
- Connect read-only projections first.

## Phase 5 — Tool Capability Fabric

- Consolidate capability registries.
- Implement catalog, detail, routing, testing, access, and executions.
- Add discovery-to-publication lifecycle.
- Connect capabilities to Work.

## Phase 6 — Governed execution

- Audit Gateway, Hermes, Omni Router, connector runtime, and Pipeline.
- Remove bypasses.
- Implement immutable plans and approval tokens.
- Make reconciliation completion explicit.

## Phase 7 — Workspace

- Build Home and My Work around `SharedWorkbench`.
- Project role-specific entities and capabilities.
- Integrate Twin contextually.
- Keep platform internals out of the customer product.

## Phase 8 — Runtime and deployment

- Validate Cloudflare topology.
- Normalize Vercel project ownership.
- Remove stale deployment contexts.
- Add release-readiness evidence.

---

# Final conclusion

The correct SpineWorkspace product model is:

```text
WORK is the objective moving through state.

SPINE holds the canonical state and evidence.

WORKBENCH projects relevant Work and Context.

TWIN interprets and prepares.

TOOL CAPABILITIES define what may be done.

GOVERNANCE decides whether it is permitted.

HERMES coordinates execution.

PIPELINE normalizes and promotes outcomes.

SYNC reconciles the result.

WORK continues with new canonical context.
```

The immediate strategic move should be to stop adding isolated pages and instead implement this model as the repository’s enforced operating system.

The **Platform Console sidebar should include Work first**, but strictly as operator work. The **customer Workspace should independently contain Home and My Work** as the primary product experience. Tool Capabilities should be first-class in both applications: managed broadly in Platform Console and narrowly projected against relevant Work inside Workspace.

---

# you asked

message time: 2026-08-05 23:36:13

One answer that will stop all confusion is if this repo should be platform repo or ui projections as well

---

# chatgpt response

## Final decision

**`spineworkspace-live` should be the canonical SpineWorkspace platform monorepo, including its official UI projections.**

It should be neither:

- a backend-only “platform repo”, nor
- a frontend/UI repository that owns business logic.

The correct model is:

```text
spineworkspace-live
│
├── Platform kernel, contracts and runtime
├── Platform services
├── Shared SDKs and UI primitives
└── Official UI projections
    ├── Platform Console
    ├── Customer Workspace
    ├── Marketing
    ├── Documentation
    ├── Desktop shell
    └── Mobile shell
```

The repository’s frozen application boundaries already establish `apps/platform-console` as the operator control plane and `apps/workspace` as the customer continuity product, alongside the public marketing, documentation, desktop, and mobile applications. `apps/web` is explicitly transitional.

# The invariant

> **The platform owns truth, contracts, policy, execution and state.  
> Applications only project those capabilities and states for particular users.**

Therefore:

```text
Services and packages own behavior.
Apps own presentation and interaction.
Spine owns canonical truth.
Projection Engine owns composed views.
Gateway owns the external boundary.
Governance owns authority.
Hermes owns approved execution coordination.
Pipeline owns canonical promotion.
```

The implementation contract explicitly says applications consume platform APIs, SDKs, projections, and contracts; browser components, Twin runtimes, connectors, and projections must not write canonical truth directly.

# What belongs in this repo

## Platform foundation

```text
services/
├── gateway
├── pipeline
├── spine
├── projection-engine
├── governance
├── hermes
├── connector-runtime
├── integration-manager
├── mcp-pool
├── mcp-connector
├── intelligence
└── observability
```

## Shared platform packages

```text
packages/
├── contracts
├── platform-sdk
├── spine-schema
├── capability-registry
├── connector-contracts
├── projection-contracts
├── governance-contracts
├── identity-contracts
├── model-gateway
├── omni-router
└── shared-ui
```

## Official UI projections

```text
apps/
├── platform-console
├── workspace
├── marketing
├── docs
├── portfolio
├── desktop
└── mobile
```

These applications belong in the repository because they are the official projections of the SpineWorkspace platform contracts.

# What UI projections may own

A UI application may own:

- routes
- layouts
- navigation
- presentation components
- interaction state
- forms
- optimistic display state
- accessibility behavior
- frontend telemetry
- calls through approved SDKs
- role-specific projection rendering

For example:

```text
apps/platform-console
```

owns the operator presentation for Tool Capabilities, Integration Control, Spine health, Governance, Deployments, and Runtime.

```text
apps/workspace
```

owns Home, My Work, Workbenches, Entity 360, Twin interaction, approvals, and customer-facing connection activation.

# What UI projections must never own

Applications must not own:

- canonical entities
- provider credentials
- connector execution
- capability resolution
- authorization decisions
- tenant resolution
- governance evaluation
- workflow execution
- canonical KPI computation
- direct Neon writes
- provider-specific truth
- reconciliation completion
- duplicate capability registries

A page may display a capability, but the page does not define the capability.

A page may submit an approval, but the page does not determine whether the action is authorized.

A Workbench may display Work, but it does not construct canonical Work state.

# Dependency direction

Use one strict dependency direction:

```text
Apps
  ↓
SDKs and projection contracts
  ↓
Gateway
  ↓
Platform services
  ↓
Canonical packages and infrastructure
```

Never allow:

```text
Service → application import
Package → application component
Gateway → frontend route implementation
Application → direct database client
Application → direct provider API
```

The frozen application-boundary document already states that applications consume platform APIs, SDKs, and contracts, while services and packages must never import application code.

# Deployment does not require repository separation

Each application and service should remain independently deployable even though they live in one monorepo.

```text
One repository
≠
One deployment
```

For example:

```text
apps/platform-console  → independent Vercel project
apps/workspace         → independent Vercel project
apps/marketing         → independent Vercel project

services/gateway       → independent Cloudflare Worker
services/pipeline      → independent Cloudflare Worker
services/hermes        → independent Cloudflare Worker
services/mcp-pool      → independent Cloudflare Worker
```

The repository already specifies separate Vercel projects for Platform Console and Workspace while retaining `apps/web` temporarily during route migration.

# What to do with the current duplicate surfaces

Adopt these canonical destinations:

```text
apps/platform-console
→ all platform operator and infrastructure administration

apps/workspace
→ all customer Work, Workbench, Twin and continuity experiences

apps/web
→ transitional only; no new canonical features

apps/platform
→ migrate useful components/contracts into platform-console or shared packages,
  then retire it as a competing application
```

Do not create another admin, dashboard, capability, workbench, or control-plane app.

# The one-sentence rule

> **`spineworkspace-live` is the platform monorepo, and its apps are governed UI projections of that platform—not separate sources of truth or business logic.**

That should be written into the root architecture documentation and enforced in CI.

---

# you asked

message time: 2026-08-05 23:49:47

@GitHub customer-zero

---

# chatgpt response

I’m locating the exact Customer Zero repository and checking its current role relative to `spineworkspace-live`.

The repository is not merely tenant configuration today—it contains a second product shell, admin surfaces, platform clients, API/MCP routes, migrations, and architectural documentation. I’m checking the main duplication points before giving the final boundary.

## Final decision for `spineworkspace/customer-zero`

**Customer Zero should not be a second platform repository or a second product implementation.**

Customer Zero is a **tenant and operating environment of SpineWorkspace**, not an independently evolving codebase.

```text
spineworkspace-live
├── canonical platform runtime
├── canonical contracts
├── canonical Platform Console
├── canonical Workspace
└── tenant-aware deployment

Customer Zero
└── tenant_id: iw-customer-zero
```

## What the repository is today

The current `customer-zero` repository is effectively a competing product fork.

It contains:

- a complete Next.js application generated and continuously deployed through v0
- a public SpineWorkspace marketing homepage and activation flow
- its own admin application using Supabase authentication
- tenant connector-management UI
- platform service-topology documentation describing Gateway, Pipeline, Intelligence, BFF, Admin, Billing, Tenants and other services
- its own MCP server, tool registry, tenant resolution and mock execution fallbacks
- both Clerk and Supabase dependencies, multiple AI SDKs and a separate ChatGPT application build path

That makes it a second implementation of:

- Workspace
- Platform Console
- marketing
- authentication
- connector management
- MCP
- API routing
- platform documentation
- data migrations

This is exactly the duplication causing the architectural confusion.

# Correct role of Customer Zero

Customer Zero should be:

> **The first production tenant running the exact same SpineWorkspace platform and Workspace that future customers will use.**

It should validate the product, not fork it.

```text
Canonical code:
spineworkspace/spineworkspace-live

Canonical tenant:
iw-customer-zero

Canonical customer UI:
spineworkspace-live/apps/workspace

Canonical operator UI:
spineworkspace-live/apps/platform-console
```

Customer Zero should receive tenant-specific behavior through:

- tenant configuration
- organization and workspace records
- connected applications
- enabled capabilities
- permissions
- feature flags
- projection configuration
- schemas
- policies
- workflows
- business context
- KPI definitions
- branding where permitted
- test and acceptance scenarios

It should not receive tenant-specific copies of platform source code.

# Repository disposition

## Recommended outcome

Decompose `spineworkspace/customer-zero`, migrate the reusable work, and then archive the current application repository.

```text
customer-zero
├── migrate reusable Workspace UI
├── migrate platform administration UI
├── migrate MCP and API concepts
├── migrate valid tests and fixtures
├── preserve tenant configuration
└── archive duplicated product implementation
```

## Migrate into `spineworkspace-live`

### Move to `apps/workspace`

- My Work and workbench components
- tasks
- approvals
- activity
- entity projections
- customer-facing connector activation
- Twin interactions
- customer settings

### Move to `apps/platform-console`

- platform administration
- connector registry administration
- capability administration
- runtime health
- integration diagnostics
- MCP management
- platform governance

### Move to services and packages

- MCP implementation
- capability definitions
- Gateway clients
- projection contracts
- connector contracts
- authentication contracts
- platform API clients
- schemas and reusable types

### Move to `apps/marketing`

- public homepage
- product pages
- public capability descriptions
- public connector catalogue

# What may remain separate

A smaller private repository may remain, but only as a **Customer Zero operations repository**.

A suitable replacement would be:

```text
spineworkspace/customer-zero-ops
├── tenant/
│   ├── tenant.yaml
│   ├── environments.yaml
│   ├── entitlements.yaml
│   └── feature-flags.yaml
│
├── projections/
│   ├── roles.yaml
│   ├── workbenches.yaml
│   └── kpis.yaml
│
├── policies/
│   ├── capability-access.yaml
│   ├── approvals.yaml
│   └── retention.yaml
│
├── connections/
│   └── manifests-without-secrets/
│
├── fixtures/
│   ├── demo-data/
│   └── acceptance-scenarios/
│
├── tests/
│   ├── smoke/
│   ├── continuity/
│   └── release-acceptance/
│
└── runbooks/
```

It must contain no:

- duplicated Workspace source
- duplicated Platform Console
- MCP server
- Gateway
- platform services
- canonical capability registry
- database implementation
- provider credentials
- production secrets
- independent authentication system

# Authentication correction

The current repository has both Clerk and Supabase packages, while its admin route authenticates directly through Supabase.

That must not survive migration.

The canonical path should be:

```text
Clerk identity
→ Gateway validation
→ tenant membership resolution
→ iw-customer-zero
→ permission-scoped projection
```

Customer Zero must not maintain its own authentication architecture.

# MCP correction

The repository currently implements an independent Next.js MCP endpoint with its own tools and fallback responses.

That MCP endpoint should be removed after migration.

Customer Zero should consume:

```text
Canonical public Spine MCP
or
Canonical internal MCP Pool
```

It must not publish a tenant-specific fork of the public MCP contract.

# Deployment model

```text
spineworkspace-live/apps/workspace
        ↓ deploy once
workspace.spineworkspace.com
        ↓ tenant resolution
iw-customer-zero
```

Customer Zero may have a dedicated hostname:

```text
customer-zero.spineworkspace.com
```

But that hostname should point to the canonical Workspace deployment or the same immutable Workspace build—not to a separate source repository.

Similarly:

```text
platform.spineworkspace.com
```

should point to the canonical Platform Console, with Customer Zero selected as the tenant context when authorized.

# Non-negotiable rule

> **Customer Zero may configure, exercise and validate the platform. It may not redefine or duplicate the platform.**

Therefore, the unambiguous repository model is:

```text
spineworkspace-live
= platform + official UI projections

customer-zero
= tenant configuration + operating data + acceptance evidence

customer-zero
≠ another platform

customer-zero
≠ another Workspace

customer-zero
≠ another Platform Console
```

The existing `spineworkspace/customer-zero` repository should be treated as a **migration source and prototype archive**, not as a continuing canonical application.

---

# you asked

message time: 2026-08-05 23:52:49

Before fixig if we have a ui so we can simulatanoyly check the fixres

---

# chatgpt response

Yes. **Do not remove or archive the existing UI before fixing the platform.** Use it as a temporary **reference UI and acceptance harness** while the canonical platform is repaired.

The current `customer-zero` repository already contains a usable Next.js product shell, workbenches, approvals, connector pages, admin views, and other projections.

## Correct transition model

```text
Existing Customer Zero UI
        ↓ temporary API adapter
Canonical spineworkspace-live Gateway
        ↓
Platform services being repaired
        ↓
Spine / Projection Engine / Capabilities
```

This lets you:

- preserve something visible and usable
- test every platform fix immediately
- compare expected UI behavior with actual API behavior
- migrate page by page instead of rebuilding blindly
- avoid deleting working UI before replacement parity exists

## Customer Zero’s temporary role

During remediation:

```text
customer-zero
= reference UI
+ acceptance environment
+ Customer Zero tenant
+ migration source

customer-zero
≠ canonical backend
≠ canonical MCP server
≠ canonical capability registry
≠ canonical authentication system
```

The UI may remain deployed, but its internal platform implementations should progressively be replaced with calls to `spineworkspace-live`.

## Use three operating modes

### 1. Fixture mode

For visual development when a service is not ready:

```text
DATA_MODE=fixture
```

Use explicit, deterministic fixtures. Never silently fall back to fixtures when a live request fails.

### 2. Live read mode

Connect pages to the canonical Gateway for:

- Workbench projections
- My Work
- entities
- capabilities
- connection health
- approvals
- activity
- Spine evidence

```text
DATA_MODE=live
PLATFORM_API_URL=https://gateway.dev.spineworkspace.com
```

### 3. Governed action mode

Mutations must use the canonical path:

```text
UI
→ Gateway
→ capability resolution
→ Governance
→ approval
→ Hermes
→ provider
→ Pipeline
→ Spine reconciliation
```

The UI must not retain local execution logic merely to make buttons appear functional.

## Recommended simultaneous workflow

### Track A — Platform repair

Work inside `spineworkspace-live` on:

- Gateway
- identity and tenant resolution
- Projection Engine
- capability registry
- Governance
- Hermes
- Pipeline
- Spine
- connector runtime
- MCP Pool

### Track B — UI verification

Keep Customer Zero running and replace its data sources one domain at a time:

```text
Mock Workbench
→ canonical Workbench API

Local connectors
→ canonical Integration Manager

Local capability definitions
→ canonical Capability API

Local admin endpoints
→ Platform Console APIs

Local MCP endpoint
→ canonical Spine MCP

Supabase authentication
→ Clerk + Gateway tenant resolution
```

### Track C — Canonical UI migration

Move validated UI into:

```text
spineworkspace-live/apps/workspace
```

for customer-facing surfaces, and:

```text
spineworkspace-live/apps/platform-console
```

for platform administration.

The application-boundary contract already identifies those two destinations and treats `apps/web` as transitional until parity is established.

## Page-by-page parity matrix

Create one migration table:

| Current UI            | Canonical destination                | API contract                   | Mode    | Status  |
| --------------------- | ------------------------------------ | ------------------------------ | ------- | ------- |
| Customer Zero My Work | `apps/workspace/my-work`             | `SharedWorkbench`              | Live    | Pending |
| Approvals             | `apps/workspace/approvals`           | Governance API                 | Live    | Pending |
| Connectors            | Workspace Settings                   | Integration Manager projection | Live    | Pending |
| Admin Connectors      | `apps/platform-console/integrations` | Platform Integration API       | Live    | Pending |
| Capabilities          | `apps/platform-console/capabilities` | Capability Registry            | Live    | Pending |
| MCP endpoint          | Remove                               | Canonical Spine MCP            | Replace | Pending |

Every migrated page should pass:

- visual parity
- permission parity
- tenant-isolation tests
- loading and failure states
- contract validation
- telemetry validation
- action reconciliation tests

## Important constraint

Do not allow the temporary UI to dictate platform architecture.

For example, the Customer Zero repository currently contains its own Supabase-authenticated admin path. It also contains a local MCP route with its own tool definitions and fallback responses.

Keep those working only long enough to replace them. Do not expand them.

## Final decision

```text
Keep the UI visible.
Freeze its architecture.
Connect it to the canonical platform.
Validate every repair through it.
Migrate validated projections into spineworkspace-live.
Archive the duplicate implementation only after parity.
```

So yes: **the existing Customer Zero UI should remain operational while fixes happen simultaneously—but as a test and migration surface, not as a second platform.**

---

Powered by [AI Exporter](https://saveai.net)
