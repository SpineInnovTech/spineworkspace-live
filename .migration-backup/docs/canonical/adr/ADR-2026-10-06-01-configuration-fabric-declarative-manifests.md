# ADR-2026-10-06-01 — Configuration fabric and declarative manifests

**Status:** ACCEPTED — 2026-10-06 (architecture direction; incremental migration after UAT baseline pin)

## Context

Environment topology, service URLs, host behavior, tools, plugins, MCP servers, agents,
skills, workflows, automations, projections, capabilities, governance rules, and deployment
bindings are scattered across TypeScript, Wrangler, `.env` patterns, and JSON registries.
That produces drift between `test` / UAT / prod, duplicates identity-specific logic in
engines, and makes new hosts, tools, and workbenches expensive to add.

SpineWorkspace already composes Work from Role × Department × Industry × policy; the same
**composition-by-configuration** pattern should apply platform-wide where behavior can be
expressed declaratively without becoming a database.

## Decision

### 1. Configuration-first rule

> **If something is declarative, versionable, reviewable, environment-dependent,
> policy-driven, or compositional, prefer YAML (or structured manifest) as its source
> configuration — not hard-coded application logic or ad hoc environment variables.**

Engines implement **how** (generic runtime). Configuration defines **what** (definitions,
topology, composition, policy references).

### 2. Three information classes (never conflate)

| Class | Examples | Authority |
| --- | --- | --- |
| **Definition** | Agent, workflow, tool, MCP server, projection, host | Versioned YAML/Git manifests |
| **Effective configuration** | Resolved test config for tenant + deployment | Configuration compiler + registry/cache |
| **Runtime state** | Work items, workflow runs, receipts, outcomes, sessions | Spine, D1/Neon, governed runtime stores |

YAML is **not** transactional business data, secrets, embeddings, or high-frequency operational state.

### 3. Engine discovery rule

> **SpineWorkspace engines must not hard-code identities of individual tools, agents,
> plugins, MCP servers, hosts, workflows, skills, models, connectors, projections, or
> automations. They discover and compose them from validated declarative manifests.**

Identity-specific routing in product code is a defect unless explicitly exempted in the gap register.

### 4. Configuration compiler (single canonical path)

Services **do not** each parse arbitrary YAML. One compiler pipeline:

```text
load manifests
  → validate schema (apiVersion / kind / metadata / spec)
  → resolve extends / inheritance
  → resolve aliases and cross-references (manifestRef, policyRef, routeRef, …)
  → interpolate environment (env.deploy, domain.root, …)
  → validate invariants (policy, compatibility, entitlement shape)
  → bind secret references (never inline secret values)
  → emit Effective Configuration
```

Consumers: One Access, Capability Resolver, Projection Engine, OmniRoute, MCP Pool, Hermes,
Governance, Workbench shell, deployment generators (Wrangler/Next vars as **outputs**).

### 5. Manifest envelope (Kubernetes-style)

All first-class configuration objects share:

```yaml
apiVersion: spineworkspace.io/v1
kind: Agent   # Tool | MCPServer | Host | Skill | Plugin | App | Workflow | Automation | …

metadata:
  id: example
  version: 1.0.0
  owner: platform

spec:
  # kind-specific; references only for secrets
```

Secret values use `secretRef` (Infisical, Cloudflare Secrets Store, CI vault) — never literal credentials in Git.

### 6. Scope of declarative configuration (target fabric)

Includes, incrementally: environments, deployments, domains, services, hosts, apps, tools,
plugins, connectors, MCP, agents, skills, models, capabilities, governance, projections,
workbenches, workflows, automations, schedules, signals, memory/context policies,
observability, feature flags, marketplace packages, release-certification gate definitions.

Existing registries (e.g. `config/capabilities/mcp-global.json`, workbench spreadsheets,
generated navigation) are **lineage** during migration — not dismissed, but superseded by the
fabric contract over time without big-bang rewrite.

### 7. Phasing

**Phase 0 (current release):** Complete UAT certification on the pinned **code SHA** only.
Fabric work on a separate branch must not block UAT-0 freeze. Do not require
`effective_config_sha` in the UAT pin until F1 equivalence is proven on `test`.

**F0–F8 (post–UAT-0 baseline, incremental):**

| Phase | Focus |
| --- | --- |
| F0 | Manifest contract — schemas, kinds, IDs, semver (no runtime wiring) |
| F1 | Configuration Compiler — merge, validation, provenance, `configSha` |
| F2 | Environment / routes / services — first runtime migration |
| F3 | Capabilities / MCP / tools / hosts — semantic plane convergence |
| F4 | Governance / roles / grants — `policyRef`, remove scattered role branches |
| F5 | Models / agents / skills |
| F6 | Workbench / projection composition (after importer reconciliation) |
| F7 | Workflows / automations / schedules |
| F8 | Legacy registry retirement (generated compatibility only, then remove) |

**First Fabric milestone:** compile **test** → hashed EffectiveConfig whose Gateway/Web
routes and capability index match existing runtime (equivalence gate before authority switch).

Full execution order, migration rule, and release identity:
`docs/canon/CONFIGURATION-FABRIC-IMPLEMENTATION-PLAN.md`.

Codebase map: `docs/canon/CONFIGURATION-FABRIC-ALIGNMENT.md`.

- **Not in this ADR:** Rewriting all engines or deleting legacy config in one change.

## Alternatives considered

- **Env-var-only centralization** — rejected: not reviewable, not compositional, no extends/policy graph.
- **Database-stored definitions** — rejected for definitions: wrong lifecycle (Git review, semver, diff).
- **Per-service YAML parsers** — rejected: duplicated validation and drift.

## Consequences

- New subsystems add **kinds** + schema + registry reader; engines stay generic.
- Wrangler and Next public env vars become **generated artifacts** from effective config.
- Gap register tracks each legacy hard-coded island until migrated.
- Configuration Fabric work is **orthogonal** to UAT-0 runtime certification until explicitly tied to a release gate.

## References

- `docs/canon/CONFIGURATION-FABRIC-CONTRACT.md` — envelope, compiler stages, target tree, kind registry
- `docs/canon/CONFIGURATION-FABRIC-IMPLEMENTATION-PLAN.md` — F0–F8, Phase 0, equivalence rule
- `docs/canon/CONFIGURATION-FABRIC-ALIGNMENT.md` — repo audit vs phases
- `config/schemas/manifest-envelope.v1.schema.json`
- `config/examples/` — reference manifests (non-authoritative samples)
- ADR-2026-09-04-09 host-first capability routing (manifest refs align with HostCapability model)
