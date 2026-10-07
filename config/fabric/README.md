# Configuration Fabric (`config/fabric/`)

See **`docs/canon/CONFIGURATION-FABRIC-DOCTRINE.md`** — two fabrics, one compiler.

## Bootstrap Fabric (`config/fabric/manifests/`)

Platform-owned, reviewed manifests: environments, deployments, services, routes, **semantic** capabilities (policy only), host **types**, policies.

Validated by `pnpm fabric:validate`. **Not runtime authority** until equivalence passes and an explicit authority-flip is recorded.

**Banned here:** hardcoded connector/provider lists on capabilities, per-installation host profiles, discovered MCP/tool catalogs. Those are **Discovery Fabric** (candidates → propose → govern → activate in Spine).

## Discovery Fabric (planned)

Host-derived artifacts under `config/fabric/discovery/` (generated/proposed; installation-scoped `HostProfile`, normalized semantic capabilities, binding metadata). Never principal-scoped IDs.

## Shadow compile

Topology slice YAML (`config/base.yaml`, `config/environments/`, `config/deployments/`) merges in **shadow mode** for gateway/web F2 equivalence against Wrangler/Next authorities.

## Tenant boundary

`tenant_spine_config` and Spine runtime stores hold tenant activation and grants. Fabric defines what *may* exist; Spine records what *is* enabled and what happened.
