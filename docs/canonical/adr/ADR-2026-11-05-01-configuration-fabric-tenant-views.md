# ADR-2026-11-05-01 — Configuration Fabric tenant views (org/user dynamism)

**Status:** ACCEPTED — 2026-11-05 (founder directive; extends ADR-2026-10-06-01)
**Supersedes:** the reading of ADR-2026-10-06-01 and `CONFIGURATION-FABRIC-DOCTRINE.md`
in which *all* tenant/principal-scoped configuration is runtime-bind-only and therefore
outside the Configuration Fabric.
**Does not supersede:** the installation-scoped rule for Discovery Fabric host profiles,
the "configuration never grants" invariant, or Spine's authority over membership,
activation, grants and runtime truth.

## Context

ADR-2026-10-06-01 established the Configuration Fabric as the declarative source of
platform behaviour, with two lanes: **Bootstrap Fabric** (platform contract) and
**Discovery Fabric** (host-derived candidates). Both lanes are platform- or
installation-scoped. Tenant configuration was deliberately left out of the fabric and
described as a **runtime bind** — D1 `tenant_spine_config`, merged per request after
One Access (`CONFIGURATION-PLACEMENT-AND-BOOT-ORDER.md` §1, §5).

Founder directive, 2026-11-05:

> "Configuration fabric is what is going to be the fabric assembly, or it is going to
> contain the dynamism for each and every different user or different organization.
> This will have the complete infra details or the development details, deployment
> details and everything. That is what it is going to have in the YAML. […] Fabric is
> not going to be a chat format. Fabric is what is everywhere, from everything that the
> user sees, everything that the user does, is based on the configuration. Not based on
> the configuration fabric, but it's based on the spine fabric. Configuration fabric is
> what it tells the deployment stage or pre-compilation stage what we'll have to see.
> It is similar to […] views of YAML configurations."

Three requirements follow, and none of them is satisfied by the current fabric:

1. **Per-organization and per-user dynamism is declarative YAML**, not only a runtime
   database bind.
2. **It carries the full operational envelope** for that scope — infrastructure,
   development and deployment detail — not just feature flags.
3. **It resolves at the pre-compilation / deployment stage** and determines *what that
   scope will see*, before any request is served.

## The conflict this ADR resolves

| Existing binding statement | Founder directive | Resolution |
| --- | --- | --- |
| "Generated host profiles are **installation-scoped, never principal-scoped**." (Doctrine, Discovery Fabric) | Org/user dynamism belongs in the fabric | **Rule survives, scope clarified.** It governs *discovered capability profiles*. The new lane holds *configuration views*, which are declarative composition, not discovered capability. Discovery stays installation-scoped. |
| "Runtime truth: membership, tenant activation, grants, Work, sessions, runs, receipts, evidence and outcomes remain **outside both fabrics**." (Doctrine) | Fabric contains per-org/per-user configuration | **Rule survives, boundary clarified.** Membership, activation and grants stay in Spine. The view lane declares *what will be shown*, never *what is permitted*. |
| "Tenant live configuration → D1 / `tenant_spine_config` — **runtime bind**, not shared prod YAML." (Placement §3) | Org/user config is YAML in the fabric | **Superseded for the declarative subset.** The view lane is compiled and hashed; D1 remains the store for *activation state* and for values that are genuinely runtime facts. |
| "Resolution order: … → tenant overlay (**when enabled**) → runtime overrides." (Contract) | Views are first-class | **Promoted.** The tenant overlay becomes a compiled lane with its own kind, schema, resolver and SHA — not an optional afterthought. |

Per `AGENTS.md` source-of-truth order, founder canon outranks the operating pack, so the
directive wins and the operating pack is amended here rather than reinterpreted silently.

## Decision

### 1. Configuration Fabric gains a third lane

```text
                    DESCOPE
             fixed identity class
                    │
                    ▼
               ONE ACCESS
                    │
        ┌───────────┼───────────┬──────────────────┐
        │           │           │                  │
        ▼           ▼           ▼                  ▼
   BOOTSTRAP     DISCOVERY   TENANT VIEWS      (runtime)
   platform      host-derived  org / user      Spine truth
   contract      candidates    composition     membership,
        │           │           │              activation,
        │           │           │              grants
        └───────────┴───────────┘
                    ▼
           ONE CONFIG COMPILER
                    │
     ┌──────────────┼──────────────┐
     ▼              ▼              ▼
env_config_sha  host_discovery_sha  tenant_view_sha
     └──────────────┼──────────────┘
                    ▼
             EffectiveConfig
                    │
                    ▼
        what this scope will see
                    │
                    ▼
                  SPINE
        what this scope may do
                    │
                    ▼
                 GOVERN → HERMES → EXECUTION
```

### 2. New kind: `ConfigurationView`

A `ConfigurationView` is a declarative, versioned, reviewable description of what a
scope sees. It is a **view over** the compiled platform contract, not a replacement for
it and not a grant.

```yaml
apiVersion: spineworkspace.io/v1
kind: ConfigurationView

metadata:
  id: org.acme
  version: 1.0.0
  owner: tenant

extends:
  - view.base

spec:
  scope:
    level: organization        # base | organization | user
    organizationId: org_acme
  surfaces: [...]
  projections: {...}
  infrastructure: {...}
  development: {...}
  deployment: {...}
```

`level: user` additionally requires `userId` and an `organizationId`; a user view is
always subordinate to its organization view.

### 3. Resolution order (locked)

```text
base view(s)
  → organization view (matching organizationId)
  → user view (matching organizationId + userId)
  → EffectiveConfig (bootstrap + discovery)
  → tenant_view_sha
```

Later layers win. Arrays replace unless a schema declares keyed merge. Unknown keys are
rejected at compile. A view that references a scope it does not own is a compile error.

### 4. Configuration never grants (unchanged, now enforced in code)

The view lane may declare **what is shown**: surfaces, projections, navigation,
infrastructure and deployment detail, development defaults, feature flags.

It may **not** declare authority. The following are rejected at compile time in a
`ConfigurationView` spec: `grants`, `roles`, `authority`, `activation`, `entitlements`,
`permissions`, `scopes`. Those remain Spine facts, written only through the governed
writer and decided only by Governance.

This is the load-bearing boundary that lets the founder's requirement be satisfied
without turning YAML into an authority bypass.

### 5. Two hashes, not one

The lane needs two distinct hashes, because a deployment has one view lane but many
scopes:

| Hash | Computed over | Used for |
| --- | --- | --- |
| `tenant_view_sha` | The whole view lane — every view's id, version, `extends` and spec | Release identity |
| `resolved_view_sha` | One resolved scope view (base → org → user) plus its contributing view ids/versions | Proving which view a scope actually saw |

Release identity becomes:

```text
code_sha + effective_config_sha + tenant_view_sha + compiler_version + runtime_revision_set
```

`effective_config_sha` keeps its existing meaning (bootstrap + discovery) so existing
pins and equivalence gates are unaffected. Both new hashes are additive.

The lane is versioned separately (`CONFIGURATION_VIEW_LANE_VERSION`) rather than by
bumping `COMPILER_VERSION`. Bumping the compiler version would change `env_config_sha`
for unchanged configuration and trip the gateway's fail-closed pin check — the lane must
land without invalidating existing pins.

### 6. Placement

| Path | Lane |
| --- | --- |
| `config/fabric/manifests/` | Bootstrap (unchanged) |
| `config/fabric/discovery/` | Discovery (unchanged) |
| `config/fabric/views/` | **Tenant views (new)** |

Views are loaded and resolved by `@spineworkspace/config-fabric`; no service parses them
directly. An empty `config/fabric/views/` tree is valid and yields a stable
`tenant_view_sha` over the empty set, so the lane can land before any tenant is onboarded.

## Consequences

- Tenant composition becomes reviewable in Git, diffable, and hash-pinned, instead of
  existing only as rows in D1.
- `tenant_spine_config` keeps activation state and genuinely runtime facts; it stops
  being the only place org/user behaviour can be expressed.
- Every consumer that already reads `EffectiveConfig` can read a resolved view without a
  new parsing path.
- New invariant to hold in review: a `ConfigurationView` diff that adds authority keys
  must fail CI, not pass review.
- Discovery Fabric's installation-scoped rule is untouched; the two lanes must not be
  merged.

## Alternatives considered

- **Keep tenant config as a runtime D1 bind only** — rejected: not reviewable, not
  diffable, not hash-pinned, and cannot express the infra/dev/deploy envelope the
  founder requires at pre-compilation.
- **Put org/user config in Bootstrap Fabric** — rejected: bootstrap is the platform
  contract; per-tenant rows there would make every tenant edit a platform release.
- **Let views carry grants so one file describes everything** — rejected: it would make
  YAML an authority source and break "configuration never grants" and "governance
  decides on every consequential invocation".
- **A fourth compiler** — rejected: one compiler, three lanes, three hashes.

## References

- `docs/canon/CONFIGURATION-FABRIC-DOCTRINE.md` — three lanes, boundaries
- `docs/canon/CONFIGURATION-FABRIC-CONTRACT.md` — envelope, kinds, resolution order
- `docs/canon/CONFIGURATION-PLACEMENT-AND-BOOT-ORDER.md` — boot order, tenant bind
- `docs/canonical/adr/ADR-2026-10-06-01-configuration-fabric-declarative-manifests.md`
- `docs/canonical/30-SPINE-FABRIC-STATE-MODEL.md` — Spine Fabric runtime truth
- `packages/config-fabric/src/resolve-configuration-view.ts` — resolver
