# Configuration Fabric Doctrine

**Status:** BINDING — supersedes softer interpretations where discovery could be read as configuration authority
**ADR:** `docs/canonical/adr/ADR-2026-10-06-01-configuration-fabric-declarative-manifests.md`
**Tenant view lane:** `docs/canonical/adr/ADR-2026-11-05-01-configuration-fabric-tenant-views.md`
**Contract detail:** `docs/canon/CONFIGURATION-FABRIC-CONTRACT.md`

> **Three lanes. One compiler. One identity provider class.**
>
> **Descope** is the fixed identity provider class.
> **Bootstrap Fabric** defines the platform contract.
> **Discovery Fabric** defines the discovered host ecosystem.
> **Tenant Views** define what a given organization or user will see.
> All three use the same manifest envelope and compiler.
> **Spine remains runtime truth. Governance remains authority. Hermes remains execution.**

```text
                        DESCOPE
                 fixed identity class
                          │
                          ▼
                     ONE ACCESS
                          │
        ┌─────────────────┼─────────────────┐
        │                 │                 │
        ▼                 ▼                 ▼
   BOOTSTRAP          DISCOVERY         TENANT VIEWS
   FABRIC             FABRIC            org / user
   platform-owned     host-derived      composition
   reviewed/          discovered/       views of YAML
   configured         proposed          configuration
        │                 │                 │
        │                 ▼                 │
        │          Discovery Agent          │
        │          inspect → identify       │
        │          → normalize → classify   │
        │          → map → generate →       │
        │          validate → diff →        │
        │          PROPOSE                  │
        │                 │                 │
        └─────────────────┼─────────────────┘
                          ▼
                 ONE CONFIG COMPILER
                          │
        ┌─────────────────┼─────────────────┐
        ▼                 ▼                 ▼
  env_config_sha   host_discovery_sha   tenant_view_sha
        └─────────────────┼─────────────────┘
                          ▼
                  EffectiveConfig
             what this scope will see
                          │
                          ▼
                        SPINE
              what this scope may do
          membership / activation / grants
                          │
                          ▼
                       GOVERN
                          │
                          ▼
                       HERMES
                          │
                          ▼
                     EXECUTION
                          │
                          ▼
          receipts / outcomes / evidence
```

**Read the two arrows separately.** The compiler answers *what will be seen*; Spine
answers *what may be done*. A tenant view can change the first and can never change the
second. Spine is not a fourth lane — it is the runtime truth the lanes feed.

## Hard boundaries

| Boundary | Frozen rule |
| --- | --- |
| **Identity** | Descope is the fixed auth provider class. Project IDs, issuer, callbacks, keys and environment values are references/configuration, never service literals. |
| **Bootstrap Fabric** | Owns environments, deployments, topology, domains, core services, storage bindings, compiler/schema compatibility and fail-closed platform invariants. Discovery cannot modify it. |
| **Discovery Fabric** | Owns discovered tools, connectors, plugins, MCP, skills, agents, models, apps and workflows belonging to the host ecosystem. It produces **candidates only**. |
| **Tenant Views** | Owns the declarative composition of what one organization or one user **sees**: surfaces, projections, navigation, infrastructure, development and deployment detail. Compiled and hashed as `tenant_view_sha`. |
| **Views never grant** | A `ConfigurationView` may not declare `grants`, `roles`, `authority`, `activation`, `entitlements`, `permissions` or `scopes`. Those are Spine facts decided by Governance. Rejected at compile time. |
| **Scope** | Generated host profiles are **installation-scoped**, never principal-scoped. Tenant views are **organization- or user-scoped composition**, never capability discovery. Identity and usage rights remain in Spine/One Access. |
| **Rediscovery** | Removal/reduction may fail closed immediately. Expansion or newly discovered capability remains `proposed` until consent + governance. |
| **Normalization** | Engines consume semantic capabilities. Concrete implementation names remain binding metadata only. Unclassified tools remain unroutable. |
| **Compiler** | All three lanes use `spineworkspace.io/v1` and one compiler, but produce separate `env_config_sha`, `host_discovery_sha` and `tenant_view_sha`. |
| **Runtime truth** | Membership, tenant activation, grants, Work, sessions, runs, receipts, evidence and outcomes remain outside all three lanes. |
| **Authority** | Discovery never grants. Configuration never grants. Availability never grants. Governance decides on every consequential invocation. |
| **Execution** | Approved capability route goes through Hermes. No discovery path bypasses the governed execution boundary. |

## Installation identity (Discovery Fabric)

Host profiles are installation-scoped, not user-scoped:

```yaml
apiVersion: spineworkspace.io/v1
kind: HostProfile

metadata:
  id: host.cursor
  installationFingerprint: sha256:...
  discoverySession: ds_...

spec:
  hostRef: host.cursor
  discoveredCapabilities:
    - repository.read
    - repository.pr.create
```

**Not** `id: cursor:user-123`. The principal binds later:

```text
Descope principal
+ membership
+ tenant/workspace
+ installation
+ active host profile
+ tenant activation
+ grants
+ policy
────────────────────────
authorized capability binding
```

## Rediscovery state machine

```text
DISCOVERED → NORMALIZED → VALIDATED → CANDIDATE
    │
    ├── equivalent/reduced → reconcile safely
    │
    └── expanded/widened → PROPOSED → CONSENT → GOVERN → ACTIVATED
```

## Normalization boundary

```text
github.create_pull_request   (discovery implementation)
        │
        ▼
repository.pr.create       (semantic platform contract)
        │
        ▼
Capability Resolver → Govern → Hermes
```

If normalization cannot establish a known semantic contract: **unclassified → visible for review → NOT routable → NOT executable**.

## Precedence

```text
Platform Bootstrap
        ↓
Environment / Deployment
        ↓
Base view → Organization view → User view
        ↓
Validated Discovery Candidate
        ↓
Consented Active Host Profile
        ↓
Spine Tenant/User Activation
        ↓
Governance Decision
        ↓
Hermes Execution
```

Views sit **above** activation and governance in this ladder because they only decide
what is shown. They never move a scope past activation or past a governance decision.

## Canonical line

> **Descope is the fixed identity class; Bootstrap Fabric is the platform contract; the Host is the discovery root; the Discovery Agent maintains installation-scoped governed host profiles; Tenant Views declare what an organization or user will see; one compiler produces EffectiveConfig from all three lanes; Spine remains what is true; Governance decides what is allowed; Hermes executes what was approved.**

## Repository layout (this track)

| Path | Lane |
| --- | --- |
| `config/fabric/manifests/` | **Bootstrap only** — platform contract manifests |
| `config/fabric/discovery/` (planned) | Discovery candidates / generated host profiles (not bootstrap authority) |
| `config/fabric/views/` | **Tenant views** — base / organization / user composition (not authority) |
| `config/base.yaml`, `config/environments/`, `config/deployments/` | Bootstrap topology slice (legacy envelope; shadow merge for F2) |

**Banned in Bootstrap manifests:** hardcoded connector/provider bindings on semantic capabilities (`providerRefs`, per-vendor `Connector/*` rows used as capability implementation lists). Those belong to Discovery Fabric + Spine activation, not platform bootstrap YAML.
