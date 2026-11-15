# Configuration Fabric (`config/fabric/`)

See **`docs/canon/CONFIGURATION-FABRIC-DOCTRINE.md`** — three lanes, one compiler.

## Bootstrap Fabric (`config/fabric/manifests/`)

Platform-owned, reviewed manifests: environments, deployments, services, routes, **semantic** capabilities (policy only), host **types**, policies.

Validated by `pnpm fabric:validate`. **Not runtime authority** until equivalence passes and an explicit authority-flip is recorded.

**Banned here:** hardcoded connector/provider lists on capabilities, per-installation host profiles, discovered MCP/tool catalogs. Those are **Discovery Fabric** (candidates → propose → govern → activate in Spine).

## Discovery Fabric (planned)

Host-derived artifacts under `config/fabric/discovery/` (generated/proposed; installation-scoped `HostProfile`, normalized semantic capabilities, binding metadata). Never principal-scoped IDs.

## Tenant view lane (`config/fabric/views/`)

Declarative composition of **what one organization or one user sees** — surfaces,
projections, navigation, infrastructure, development and deployment detail. Resolved
`base → organization → user` at pre-compilation and hashed as `tenant_view_sha`.

A view may never declare `grants`, `roles`, `authority`, `activation`, `entitlements`,
`permissions` or `scopes`; those are Spine facts decided by Governance and are rejected
at compile. See `config/fabric/views/README.md` and
`docs/canonical/adr/ADR-2026-11-05-01-configuration-fabric-tenant-views.md`.

## Shadow compile

Topology slice YAML (`config/base.yaml`, `config/environments/`, `config/deployments/`) merges in **shadow mode** for gateway/web F2 equivalence against Wrangler/Next authorities.

## Tenant boundary

`tenant_spine_config` and Spine runtime stores hold tenant **activation and grants**.
The view lane declares what a scope **sees**; Spine records what *is* enabled and what
happened. Fabric defines what *may* exist; Spine decides what *may be done*.
