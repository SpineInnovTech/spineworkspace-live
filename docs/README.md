# IntegrateWise Documentation

**Baseline:** 2026-08-11  
**Authority routing:** [`CANON.md`](CANON.md)

The documentation tree contains current specifications, implementation references, commercial material, runbooks, generated mirrors and historical evidence. File names alone do not establish authority.

## Start here

1. [`CANON.md`](CANON.md) — authority order and disposition rules.
2. [`architecture/INTEGRATEWISE_ARCHITECTURE_v2.2.md`](architecture/INTEGRATEWISE_ARCHITECTURE_v2.2.md) — single canonical architecture.
3. [`architecture/ONE_AUTH_HOST_CONTROLLED_PROJECTIONS.md`](architecture/ONE_AUTH_HOST_CONTROLLED_PROJECTIONS.md) — host identity/connector authority.
4. [`architecture/PRODUCT_PACKAGE_RUNTIME.md`](architecture/PRODUCT_PACKAGE_RUNTIME.md) — Product Package contracts.
5. [`architecture/EXECUTION_MODE_TOOL_CAPABILITIES.md`](architecture/EXECUTION_MODE_TOOL_CAPABILITIES.md) — Tool Capability Execution Mode.
6. [`architecture/PLATFORM_MANAGEMENT_CONSOLE.md`](architecture/PLATFORM_MANAGEMENT_CONSOLE.md) — operator/admin console.
7. [`operations/GO_LIVE_SEQUENCE.md`](operations/GO_LIVE_SEQUENCE.md) — release promotion and evidence gates.

## Current product model

```text
Host identity + host connections
→ One Auth
→ connector projections
→ Product Package
→ User Workbench
→ Tool Capability
→ Governance
→ orchestrated execution
→ reconciliation
→ Spine / Business Context
```

Product Package:

```text
Discovery + Capabilities + Spine Cache + ADK + Orchestrator
+ Business Context + Loader + Normalizer + MCP Connector + Tool Capability
```

Platform Backend:

```text
Package Control Plane + Services + AI + Agents + Memory + Pipelines
```

## Documentation classes

### Canonical

Only `architecture/INTEGRATEWISE_ARCHITECTURE_v2.2.md` defines the complete architecture.

### Normative focused contracts

The One Auth, Product Package, Execution Mode, Platform Management Console and Go-Live documents are normative for their bounded topics and subordinate to v2.2.

### Active implementation references

Files under `architecture/`, `specifications/`, `platform/`, `api/`, `operations/`, `runbooks/`, `playbooks/`, `wiki/`, `product/`, `commercial/`, `marketing/` and related directories may be used where they conform to the canonical baseline.

### Historical / evidence

`archive/`, `outbox/`, `internal/status/`, `architecture/source/` and files explicitly marked historical/superseded are lineage and evidence. They do not override current architecture.

### Published mirror

`apps/web/public/docs/**` is a published copy of documentation. Source edits belong under `docs/**`; public copies should be generated or synchronized from the source tree.

## Core invariants for documentation

- One Auth is the ecosystem entry.
- Host connectors remain host-owned; IntegrateWise stores governed projections, not copied provider credentials.
- User Workbench is the product surface.
- Twin is contextual and non-authoritative.
- Business Context/Spine owns governed operational truth; Memory does not.
- Tool Capabilities are first-class executable contracts.
- Every execution passes Governance.
- Governance returns `allowed`, `approval_required` or `blocked`.
- Approved/executed outcomes are reconciled and captured as evidence/audit.
- Platform configuration, activation, integration, discovery and schema flows are connector-aware.

## Operations

Key operational references:

- [`operations/GO_LIVE_SEQUENCE.md`](operations/GO_LIVE_SEQUENCE.md)
- [`operations/DEPLOYMENT_GUIDE.md`](operations/DEPLOYMENT_GUIDE.md)
- [`runbooks/deployment-and-rollback.md`](runbooks/deployment-and-rollback.md)
- [`runbooks/incident-response.md`](runbooks/incident-response.md)
- [`runbooks/connector-oauth-troubleshooting.md`](runbooks/connector-oauth-troubleshooting.md)
- [`playbooks/connector-go-live.md`](playbooks/connector-go-live.md)
- [`playbooks/tenant-onboarding-and-initial-hydration.md`](playbooks/tenant-onboarding-and-initial-hydration.md)

## Change rule

When a new document conflicts with v2.2, either change the proposal to conform or explicitly version the canonical architecture. Do not create another implicitly canonical `FINAL`, `COMPLETE`, `LOCKED` or `CANONICAL` document.