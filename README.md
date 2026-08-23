# IntegrateWise

> **Operational continuity for work across connected systems.**
>
> **One Auth is the ecosystem entry. The User Workbench is the product. Tool Capabilities are the execution surface. The Spine preserves governed operational context.**

**Documentation baseline:** 2026-08-11  
**Canonical architecture:** [`docs/architecture/INTEGRATEWISE_ARCHITECTURE_v2.2.md`](docs/architecture/INTEGRATEWISE_ARCHITECTURE_v2.2.md)

IntegrateWise is an Operational Continuity Platform that sits beneath the SaaS stack and above models and agents. It keeps enterprise business context in owned infrastructure, projects that context into role/subdomain workbenches, and routes every executable operation through a governed Tool Capability runtime.

The product is intentionally narrow at the surface and broad underneath:

```text
HOST
Identity + existing connected apps + connector authority
        │
        ▼
ONE AUTH
Host-controlled ecosystem entry + tenant/session binding
        │
        ▼
PRODUCT PACKAGE
Discovery + Capabilities + Spine Cache + ADK + Orchestrator
+ Business Context + Loader + Normalizer + MCP Connector + Tool Capability
        │
        ▼
USER WORKBENCH
Role/subdomain projection + contextual Twin + Execution Mode
        │
        ▼
PLATFORM BACKEND
Package Control Plane + Services + AI + Agents + Memory + Pipelines
        │
        ▼
GOVERNED OUTCOME LOOP
Governance → Hermes/execution → provider → reconciliation → Spine
```

## Product boundaries

### One Auth — ecosystem entry

One Auth is the single entry into the IntegrateWise ecosystem. Authentication and connector authority remain host-controlled wherever the host already owns those relationships.

A host connector is **not copied** into IntegrateWise. IntegrateWise creates a governed **projection** of the host-owned connector containing identity references, effective capabilities, policy bindings, lifecycle/health state and schema metadata. Provider refresh tokens, provider secrets and unrestricted host grants are never part of the projection.

**Rule:** one host connection should be reusable throughout the IntegrateWise ecosystem instead of creating N×M reconnections.

### Product — User Workbench

The User Workbench is the human product surface. Role, department, subdomain and business context change the projection; they do not create independent products or independent truth stores.

The Twin is a contextual Workbench capability, not a second product or a permanent panel. It may reason, draft and propose from grounded context. It does not bypass Governance.

### Product Package

The Product Package is the reusable domain/runtime package installed behind a Workbench:

| Component            | Responsibility                                                                                                                       |
| -------------------- | ------------------------------------------------------------------------------------------------------------------------------------ |
| **Discovery**        | Discover host connector projections, packages, schemas, MCP endpoints, capabilities, versions and health.                            |
| **Capabilities**     | Resolve the effective typed/versioned capabilities available to an identity, connector projection, package, workflow, Twin or agent. |
| **Spine Cache**      | Rebuildable, freshness-aware operational cache/materialized view for fast Workbench navigation.                                      |
| **ADK**              | Stable development/runtime kernel for context access, capability invocation, package lifecycle, policy hooks, errors and telemetry.  |
| **Orchestrator**     | Coordinate durable workflows, retries, compensation, approvals, tools, services and bounded agent tasks.                             |
| **Business Context** | Governed semantic context: entities, relations, assertions, provenance, policy and temporal validity.                                |
| **Loader**           | Ingest pages, webhooks, cursors, raw envelopes and replayable connector events.                                                      |
| **Normalizer**       | Convert provider data into canonical entities/relations with validation, deduplication, identity resolution and lineage.             |
| **MCP Connector**    | Expose/consume approved capabilities through MCP without bypassing policy or copying provider credentials.                           |
| **Tool Capability**  | A typed, versioned executable operation with side-effect class, schema, policy, approval rule, idempotency and audit contract.       |

### Platform Backend

The Platform Backend supplies shared infrastructure to all Product Packages and Workbenches:

```text
Package Control Plane
+ Services
+ AI
+ Agents
+ Memory
+ Pipelines
```

The Platform Management Console configures and operates this backend. It is an operator/admin surface, not the User Workbench.

## Execution Mode

Every configured Workbench can project Tool Capabilities into an **Execution** surface. Execution Mode is not a dashboard-only feature: capabilities are first-class actions available in entity context and subdomain context.

```text
Select capability
→ bind entity/subdomain context
→ validate typed parameters
→ optional dry-run
→ Governance decision
   ├─ allowed            → execute
   ├─ approval_required  → create proposal → human approval → execute
   └─ blocked            → deny
→ structured output + telemetry
→ evidence/audit capture
→ reconcile outcome into the Spine
```

Governance is mandatory for every invocation. Human approval is mandatory when policy returns `approval_required`. Consequential external mutations should default to `approval_required`; only explicit tenant policy may pre-authorize narrowly bounded operations.

See [`docs/architecture/EXECUTION_MODE_TOOL_CAPABILITIES.md`](docs/architecture/EXECUTION_MODE_TOOL_CAPABILITIES.md).

## Platform Management Console

The canonical operator navigation is:

- Integration Manager
- Connector Marketplace
- Activation Hub
- Capability Manager
- MCP Pool
- AI Models
- Knowledge
- Memory & Continuity
- Automation
- Pipelines
- Governance
- Observability
- Administration
  - Organizations
  - Users
  - Roles
  - Permissions
  - Audit
  - Billing
  - Deployments
  - API Keys
  - Security

Connector-aware routing is a hard platform constraint. Configuration, activation, integration, discovery and schema workflows must resolve against the actual connector/projection/capability registry rather than assume a provider.

See [`docs/architecture/PLATFORM_MANAGEMENT_CONSOLE.md`](docs/architecture/PLATFORM_MANAGEMENT_CONSOLE.md).

## Truth, context and memory

- **Neon/Postgres** holds canonical governed business truth and control-plane records.
- **D1/KV** holds bounded, reconstructable operational state and Spine Cache materializations.
- **R2/object storage** may hold evidence bytes; canonical metadata and lineage remain governed records.
- **Memory** helps reasoning and continuity but does not silently become operational truth.
- **Agents/models** do not write canonical truth directly. Mutations enter through governed pipeline/writer contracts.

## Core runtime

```text
Host identity / grants
→ One Auth
→ Discovery
→ connector projections
→ Loader
→ Normalizer
→ Business Context / canonical promotion
→ Spine Cache
→ Projection Engine
→ User Workbench
→ Twin / operator intent
→ Tool Capability
→ Governance
→ Orchestrator / Hermes
→ provider or internal service
→ Sync / reconciliation
→ outcome promotion
→ refreshed Workbench projection
```

## Repository map

The monorepo is organized around applications, reusable packages and backend services:

```text
integratewise-live/
├── apps/          # User, auth, platform, connector, activation and channel surfaces
├── packages/      # Contracts, projection, ADK/kernel, auth, RBAC, schemas and shared libraries
├── services/      # Gateway, pipeline, Spine, intelligence, MCP, orchestration and operational services
├── contracts/     # Cross-runtime frozen/versioned contracts
├── docs/          # Canonical docs, subordinate specs, runbooks, playbooks and historical evidence
├── scripts/       # Validation, architecture and repository tooling
└── infrastructure/# Deployment/runtime infrastructure definitions
```

Do not infer architecture from folder names alone. The canonical architecture document defines ownership and boundaries.

## Quick start

Prerequisites: Node.js 20+, pnpm 9+ and the environment/secrets required by the selected application or service.

```bash
git clone https://github.com/integratewise/integratewise-live.git
cd integratewise-live
pnpm install
cp .env.example .env.local
pnpm dev
```

Common checks:

```bash
pnpm lint
pnpm typecheck
pnpm test
pnpm build
```

## Hard invariants

1. **One Auth is the ecosystem entry; host authority is not duplicated.**
2. **Connector projections reference host-owned connections; they do not copy provider credentials.**
3. **The User Workbench is the product surface; role/subdomain differences are projections.**
4. **The Spine/Business Context owns governed operational truth; Memory does not.**
5. **The Workbench projects Tool Capabilities; it does not rebuild every connected SaaS UI.**
6. **Every capability invocation passes Governance.**
7. **`approval_required` actions cannot execute without a scoped approval artifact.**
8. **Execution captures audit/evidence and reconciles the resulting outcome.**
9. **Agents and models are bounded participants, not identity, credential or truth authorities.**
10. **Connector-aware routing is required across configuration, activation, integration, discovery and schema flows.**
11. **Public/client surfaces do not own provider credentials or canonical workflow truth.**
12. **New concepts must compose from existing contracts or explicitly version the architecture.**

## Documentation

Start here:

1. [`docs/CANON.md`](docs/CANON.md) — documentation authority and disposition.
2. [`docs/architecture/INTEGRATEWISE_ARCHITECTURE_v2.2.md`](docs/architecture/INTEGRATEWISE_ARCHITECTURE_v2.2.md) — single canonical architecture.
3. [`docs/architecture/ONE_AUTH_HOST_CONTROLLED_PROJECTIONS.md`](docs/architecture/ONE_AUTH_HOST_CONTROLLED_PROJECTIONS.md) — identity/connector authority boundary.
4. [`docs/architecture/PRODUCT_PACKAGE_RUNTIME.md`](docs/architecture/PRODUCT_PACKAGE_RUNTIME.md) — Product Package component contracts.
5. [`docs/architecture/EXECUTION_MODE_TOOL_CAPABILITIES.md`](docs/architecture/EXECUTION_MODE_TOOL_CAPABILITIES.md) — capability runtime and approval semantics.
6. [`docs/architecture/PLATFORM_MANAGEMENT_CONSOLE.md`](docs/architecture/PLATFORM_MANAGEMENT_CONSOLE.md) — platform operator information architecture.
7. [`docs/operations/GO_LIVE_SEQUENCE.md`](docs/operations/GO_LIVE_SEQUENCE.md) — promotion and go-live evidence gates.

Historical files remain useful as lineage, evidence and implementation detail only when they conform to the canonical baseline.
