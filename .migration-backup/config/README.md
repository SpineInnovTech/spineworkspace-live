# Configuration fabric (`config/`)

Declarative, versioned platform configuration for SpineWorkspace.

**Binding contract:** [`docs/canon/CONFIGURATION-FABRIC-CONTRACT.md`](../docs/canon/CONFIGURATION-FABRIC-CONTRACT.md)  
**Implementation plan:** [`docs/canon/CONFIGURATION-FABRIC-IMPLEMENTATION-PLAN.md`](../docs/canon/CONFIGURATION-FABRIC-IMPLEMENTATION-PLAN.md)  
**Codebase alignment:** [`docs/canon/CONFIGURATION-FABRIC-ALIGNMENT.md`](../docs/canon/CONFIGURATION-FABRIC-ALIGNMENT.md)  
**ADR:** [`docs/canonical/adr/ADR-2026-10-06-01-configuration-fabric-declarative-manifests.md`](../docs/canonical/adr/ADR-2026-10-06-01-configuration-fabric-declarative-manifests.md)

## Locked principles

- **Behavioral SSOT** → the **YAML stack** (`base` + environment + deployment overlays), not literals in code or Wrangler. One logical SSOT; several files by design.
- **Definitions** → YAML/manifests in Git (tools, agents, MCP, hosts, workflows, skills, plugins, apps, …).
- **Effective configuration** → output of the **Configuration Compiler** (single path).
- **Runtime state** → Spine and runtime stores — not YAML.
- **Secrets** → `secretRef` or env **names** only; never literal values in Git.
- **Wrangler / Next env vars** → generated artifacts, not independent sources of truth.
- **Known change** → YAML-only. **New primitive type** → register once in code, then YAML-only for instances.

Target top-level domains and coverage map: [`docs/canon/CONFIGURATION-FABRIC-CONTRACT.md`](../docs/canon/CONFIGURATION-FABRIC-CONTRACT.md) (section *Target effective-config top-level shape*).

## Current vs target

This directory already contains legacy and in-flight registries (`capabilities/`, `profiles/`, `hosts/`, …). The **target tree** is documented in the fabric contract. Migration is **incremental after UAT baseline pin** — no big-bang rewrite.

**Implemented slice (WIP on feature branch):**

- `config.yaml` — **platform envelope**: connectors, object mappings, tools, API endpoints, MCP, routes, plugins, skills, workflows, agents, models, workers, service endpoints, environment variable names, secrets/vault rules, infrastructure wiring, bindings (see file for migration sources).
- `base.yaml`, `environments/`, `deployments/`, `services/` — environment topology and host templates (`gateway.${env.deploy}.${domain.root}`).
- Merge order: `base.yaml` → `config.yaml` → `environments/<SPINE_ENV>.yaml` → `deployments/*` (via `resolvePlatformConfiguration()`).
- `schemas/manifest-envelope.v1.schema.json` — shared envelope.
- `examples/` — reference Tool, Agent, MCP, Host, Workflow manifests (non-authoritative).

**Compiler bootstrap (F1):** `pnpm fabric:compile` — writes `.fabric/effective-config/` (see implementation plan).

**Planned:** `packages/config-fabric` full pipeline (`extends`, refs, provenance, equivalence CI).

## Bootstrap

```text
SPINE_ENV=test
# or
SPINE_CONFIG=config/environments/test.yaml
```

## Host template rule

When `env.deploy` is empty (production canonical), the deploy DNS segment is omitted:

```text
gateway.test.spineworkspace.com
gateway.spineworkspace.com
```

Public product hosts are always under `spineworkspace.com` (SpineWorkspace). Parent is Spine InnovTech (legal entity Spine InnovTech Private Limited). `integratewise.ai` is a retired domain, not a live host. The compiler rejects `gateway.{env}.integratewise.ai` and any other owned product hostname off `domain.root`. Host access keys bind to an explicit Descope tenant (`--host-tenant` or YAML `identity.descope.hostTenant`); they never default to Customer Zero.
