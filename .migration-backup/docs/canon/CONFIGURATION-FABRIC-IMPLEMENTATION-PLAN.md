# Configuration Fabric — implementation plan

**Status:** BINDING (execution order) — architecture  
**ADR:** `docs/canonical/adr/ADR-2026-10-06-01-configuration-fabric-declarative-manifests.md`  
**Contract:** `docs/canon/CONFIGURATION-FABRIC-CONTRACT.md`  
**Alignment:** `docs/canon/CONFIGURATION-FABRIC-ALIGNMENT.md`

Strategy: **convergence, not rewrite**. Every phase switches authority only after **equivalence** between legacy runtime config and Fabric output.

---

## Phase 0 — Finish UAT certification first

Do not mix Fabric migration into the current certification candidate.

```text
58e3cb394… (or successor main SHA)
→ runtime ledger
→ personas
→ C03
→ browser proof
→ Gates 2–6
→ UAT-0 freeze
→ golden journey
```

Fabric work proceeds on a **separate branch** (`feat/platform-config-yaml` or `feat/config-fabric-*`). It is **not** a prerequisite for freezing the current release. Do **not** add `effective_config_sha` to UAT pin until F1 equivalence is green on `test`.

---

## Release identity (future certification)

Today:

```text
release identity = code_sha
```

Target:

```text
release identity =
  code_sha
  + effective_config_sha
  + compiler_version
  + runtime_revision_set (gateway, web, …)
```

Example trace metadata:

```yaml
release:
  code_sha: 58e3cb394…
  config_sha: 42db980…
  compiler: fabric-1.3.0
  environment: test
```

---

## Critical migration rule

```text
OLD (legacy source)
    │
    ├──── comparison ────┐
    │                    │
    ▼                    ▼
Current runtime       Fabric output
    │                    │
    └──── equivalence ───┘
              │
              ▼
          switch authority
```

Never delete legacy configuration and hope YAML replacement works.

**Tenant bind:** D1 `tenant_spine_config` and tenant selections are **runtime bind** on EffectiveConfig, not inputs that replace Spine operational truth during compile (compiler may validate *allowed* tenant overlay fields only).

---

## F0 — Lock the manifest contract

Canonical envelope (see contract). Initially support **fundamental kinds**:

```text
Environment
Deployment
Service
Route
Capability
Connector
MCPServer
Host
Policy
Role
```

Expand later: Agent, Skill, Model, App, Plugin, Workbench, Projection, Workflow, Automation, Schedule, Signal, Pipeline.

Per kind: JSON Schema, stable ID rules, semver, reference rules, compatibility policy, deprecation metadata.

**Deliverable:** schemas + validation CLI; **no** runtime wiring.

---

## F1 — Configuration Compiler

Promote `packages/config/src/platform-config.ts` into a full compiler (target package: `packages/config-fabric/` depending on `@spineworkspace/config` for env bridge during F2).

Pipeline:

```text
loadDefinitions()
validateManifest()
resolveReferences()
resolveExtends()
applyOverlays()
resolveInterpolation()
validateSecretRefs()
validateCompatibility()
compileEffectiveConfig()
generateProvenance()
hashEffectiveConfig()
```

Output directory (committed only as CI artifacts / release bundles, not as SSOT):

```text
dist/effective-config/
├── effective-config.json
├── provenance.json
├── capabilities.json
├── routes.json
├── services.json
├── hosts.json
└── validation-report.json
```

Provenance record (minimum):

```json
{
  "codeSha": "...",
  "configSha": "...",
  "compilerVersion": "...",
  "environment": "test"
}
```

**Repo entrypoint (bootstrap):** `pnpm fabric:compile` → `scripts/fabric-compile.ts`.

---

## F2 — Environment, service, route convergence

**First runtime migration.** Move gateway/web/context-fetch/pipeline/Hermes/MCP URLs, Descope project IDs, worker/route identity into `kind: Environment` / `kind: Service` manifests (see `config/base.yaml` host templates).

Generate (do not hand-maintain): Wrangler vars, Next public env, test fixtures, service URL maps, deployment verification inputs.

Bootstrap:

```text
SPINE_ENV=test
```

**First milestone (Fabric):**

> One **test** environment compiled from manifests, producing a hashed EffectiveConfig whose Gateway/Web routes and capability index **exactly match** the existing runtime configuration.

---

## F3 — Capability + MCP + tool + host convergence

Legacy islands:

```text
mcp-global.json
capability-registry.json
host-adapters.json
TS catalogs (packages/capability)
integration-management registry
client-specific MCP JSON
```

Target tree under `config/` (manifests). Semantic chain unchanged: intent → Capability Resolver → Governance → Hermes → provider. Remove MCP identity divergence (single contract, generated client configs).

---

## F4 — Governance / roles / grants

Replace scattered `if (role === …)` with `kind: Policy` + `policyRef` on capabilities. Runtime: CapabilityIntent → principal → policy → Govern → decision.

---

## F5 — Models, agents, skills

After F0–F4 stable. Converge `model-routing.toml`, `profiles/*.json`, agent/skill/host model prefs, OmniRoute settings into Fabric kinds.

---

## F6 — Workbench + projection composition

```yaml
kind: Workbench
spec:
  extends:
    - workbench/base
    - department/account-success
    - role/manager
```

**Do not** migrate spreadsheet/generated workbench nav until importer reconciliation (see AGENTS.md temporary rule).

---

## F7 — Workflows, automations, schedules

Workflow definitions as manifests; generic workflow engine issues capability requests through Govern → Hermes.

---

## F8 — Retire legacy sources of truth

After equivalence tests: legacy JSON/TOML become **generated compatibility output**, then removed when no consumer remains.

---

## Recommended execution order

```text
CURRENT RELEASE → finish certification / UAT-0
        ↓
F0 Manifest contract
        ↓
F1 Compiler + provenance
        ↓
F2 Environment / routes / services
        ↓
F3 Capabilities / MCP / tools / hosts
        ↓
F4 Governance / roles
        ↓
F5 Models / agents / skills
        ↓
F6 Workbenches / projections
        ↓
F7 Workflows / automations / schedules
        ↓
F8 Legacy registry retirement
```

---

## Doctrine (locked)

> SpineWorkspace is a manifest-driven operating platform. Definitions are declarative and versioned. The Configuration Fabric compiles them into immutable effective configuration. Generic engines depend on stable contracts and semantic capabilities rather than concrete products or providers. Governance determines authority, Hermes executes approved routes, and Spine/runtime stores remain authoritative for business and execution state.

Shorter:

> Definitions are declarative. Engines are generic. Capabilities are semantic. Authority is governed. Execution is routed. State stays authoritative.

---

## Post-bootstrap status (F1 slice)

After `feat(config-fabric)` bootstrap on `feat/platform-config-yaml` (orthogonal to `remediation/uat-certification`):

```text
Fabric doctrine          LOCKED
F1 bootstrap             WIRED
F0 schemas               NOT COMPLETE
F2 equivalence           NOT COMPLETE
Runtime authority flip   NOT STARTED
config_sha certification NOT ACTIVE
UAT certification        UNCHANGED
```

Next Fabric work: **F0 fail-closed schemas**, then **F2 equivalence**; promote full compiler to `packages/config-fabric` only after equivalence is green. Do not make the bootstrap runtime authority before F2 passes.
