# Configuration fabric contract

**Status:** BINDING (architecture) — implementation is incremental  
**ADR:** `docs/canonical/adr/ADR-2026-10-06-01-configuration-fabric-declarative-manifests.md`  
**Doctrine:** `docs/canon/CONFIGURATION-FABRIC-DOCTRINE.md` (Bootstrap vs Discovery fabrics, dual SHA, authority boundaries)
**Supersedes:** Softer discovery-as-config interpretations; coexists with legacy env/Wrangler/JSON registries during migration.

---

## Governing rules (locked)

1. **Definitions are declarative.** Version in Git; review via PR.
2. **Runtime is generic.** TypeScript implements engines, not catalog entries.
3. **State is authoritative elsewhere.** Spine and runtime stores hold operational truth.
4. **Secrets are referenced, never stored** in manifest values (`secretRef` only).
5. **One compiler** produces Effective Configuration; services consume compiled output.
6. **Generated deploy vars** (Wrangler, `NEXT_PUBLIC_*`) are outputs, not sources of truth.

---

## Manifest envelope

Every fabric object MUST use:

| Field | Required | Purpose |
| --- | --- | --- |
| `apiVersion` | yes | e.g. `spineworkspace.io/v1` |
| `kind` | yes | Stable kind name (see registry below) |
| `metadata.id` | yes | Stable identifier within kind |
| `metadata.version` | recommended | Semver for package-like objects |
| `metadata.owner` | recommended | `platform`, `tenant`, `marketplace`, … |
| `spec` | yes | Kind-specific body |

Optional composition:

```yaml
extends:
  - workbench/base
  - department/account-success
  - role/manager
```

Resolution order: base → extends (in order) → environment overlay → deployment overlay → tenant overlay (when enabled) → runtime overrides.

Cross-references use typed refs, not free paths:

```yaml
policyRef: governance/crm-write
routeRef: models/business-reasoning
workflowRef: workflows/renewal-risk-followup
```

Bootstrap cross-refs use platform kinds (`Policy/…`, `Service/…`). **Do not** bind semantic capabilities to vendor connectors in Bootstrap Fabric — connector/MCP/tool bindings are Discovery Fabric + Spine activation (see doctrine).

---

## Configuration compiler pipeline

```text
1. load        — read YAML/TOML/JSON manifests from config tree + extends
2. validate    — JSON Schema per kind + envelope schema
3. merge       — deep merge with extends / overlays (later wins)
4. references  — resolve manifestRef, policyRef, … to loaded objects
5. interpolate — ${env.deploy}, ${domain.root}, …
6. invariants  — policy shape, entitlement hooks, compatibility matrix
7. secrets     — resolve secretRef names only; values at deploy/runtime
8. emit        — EffectiveConfiguration + generated artifacts manifest
```

Bootstrap (minimal runtime input):

```text
SPINE_ENV=test
# or
SPINE_CONFIG=config/environments/test.yaml
```

---

## Target configuration tree

Current repo may only implement a **slice** (environments, deployments, services). The target fabric:

```text
config/
├── platform/           # platform.yaml, runtime.yaml, defaults.yaml
├── environments/
├── deployments/
├── services/
├── domains/
├── hosts/
├── apps/
├── tools/
├── plugins/
├── connectors/
├── mcp/
├── agents/
├── skills/
├── models/
├── capabilities/
├── governance/
├── projections/
├── workbenches/
├── workflows/
├── automations/
├── schedules/
├── signals/
├── memory/
├── context/
├── navigation/
├── marketplace/
├── schemas/
└── examples/           # reference samples only
```

Legacy paths (`config/capabilities/`, `config/profiles/`, `config/hosts/`, …) remain until migrated and recorded in `docs/TRACEABILITY.md`.

---

## Kind registry (v1 — extensible)

| Kind | Purpose |
| --- | --- |
| `Environment` | Business/runtime boundary (dev, test, uat, prod) |
| `Deployment` | Cloudflare/local realization (workers, routes, binding names) |
| `Service` | Gateway, Spine, Hermes, web, MCP, … endpoints and deps |
| `Domain` | Hostname class → projection request (work / common / internal) |
| `Host` | IDE/agent host adapter (Cursor, Claude Code, …) |
| `App` | Shell + projection entry (account-success, sales, …) |
| `Tool` | External tool manifest → capability mapping |
| `Plugin` | Marketplace package composition |
| `Connector` | Source adapter manifest |
| `MCPServer` | MCP registration + capability mappings |
| `Agent` | Twin/domain agent definition |
| `Skill` | Reusable reasoning/action package |
| `ModelRoute` | OmniRoute catalog slice |
| `Capability` | Semantic capability + requirements |
| `GovernancePolicy` | Allow/deny/delegation rules |
| `Projection` | Workbench views and composition |
| `Workbench` | Department/role projection package |
| `Workflow` | Declarative step graph |
| `Automation` | Schedule/trigger → workflow binding |
| `Schedule` | Cron / event schedules |
| `SignalRule` | KPI/signal thresholds |
| `MemoryPolicy` | Scopes, promotion, visibility |
| `ContextPolicy` | Context assembly priorities and budgets |
| `FeatureFlag` | Env/tenant flags |
| `ReleaseGate` | Certification gate definitions and proof expectations |

New kinds require: schema under `config/schemas/`, compiler support, and a catalog row here.

---

## What must NOT be configuration

Do not store in YAML/Git manifests:

- Transactional business records, Work state, conversations
- Canonical Spine entity payloads at rest
- Runtime receipts, audit events, outcomes
- Secret values, tokens, raw credentials
- Large documents, embeddings
- High-frequency operational counters

---

## Relationship to product layers

```text
CONFIGURATION FABRIC
        │
        ├─ Environment / Deployment / Service  → routes, URLs, bindings
        ├─ Product (apps, workbenches, projections, navigation)
        ├─ Intelligence (agents, skills, models, prompts)
        ├─ Automation (workflows, automations, schedules)
        └─ Capability plane (tools, connectors, MCP, capabilities, governance)
                │
                ▼
         Effective Configuration
                │
    One Access · Capability · Projection · OmniRoute · MCP Pool · Hermes · Govern
```

MCP remains a **capability gateway** — manifests register surfaces; MCP does not become authority (see MCP estate rules in AGENTS.md).

---

## Migration discipline

1. Do not mix full-fabric migration with UAT-0 certification closure on the same PR unless scoped.
2. Each migrated island: schema + compiler slice + consumer switch + evidence + TRACEABILITY row.
3. Importer/generated navigation drift rules still apply until spreadsheet reconciliation lands.
4. Prefer **new** manifests over editing generated artifacts by hand.

---

## Proof and release

Configuration-only ADRs do not prove runtime. Release certification gates (`ReleaseGate` kind, future) reference expected proofs; UAT-0 pin remains on runtime evidence, not on fabric completeness.

**Future release identity:** `code_sha + effective_config_sha + compiler_version + runtime_revision_set` (see implementation plan). Tenant operational facts remain in Spine at bind time — not compiled from Git as authoritative state.

**Execution:** `docs/canon/CONFIGURATION-FABRIC-IMPLEMENTATION-PLAN.md` · **Repo map:** `docs/canon/CONFIGURATION-FABRIC-ALIGNMENT.md`.
