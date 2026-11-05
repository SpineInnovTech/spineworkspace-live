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

### Behavioral SSOT (logical stack, not one physical file)

The platform **YAML configuration stack** is the only behavioral source of truth. A configuration change must **not** require mirrored literals in application code, Wrangler, or deploy scripts.

```text
config/base.yaml
    + config/environments/<lane>.yaml
    + config/deployments/<deployment>.yaml   (optional)
    + config/services/<service>.yaml         (optional)
        ↓
resolvePlatformConfiguration()  →  (future) validate + compile
        ↓
EffectiveConfiguration
        ↓
runtime + generated artifacts only
```

**Hard invariant:** a *known* behavior or binding change is **YAML-only**. Code changes are reserved for registering a **new** adapter/handler/gate **type**; every subsequent instance of that type is YAML-only.

### Provider resolution (locked)

For every swappable provider:

```text
Code names the role.
YAML names the provider.
Registry resolves the implementation.
Adapter executes it.
```

**Invariants:**

- **Provider names are configuration values, not orchestration vocabulary.** Application code must not expose provider-specific getters (`resolveDescopeProjectId`, `openNeon`, `createSalesforceClient`, …). It consumes semantic configuration via `resolve(effectiveConfig())` from `@spineworkspace/config` (see `packages/config/src/resolve-providers.ts`).
- **Cloudflare binding names are runtime contracts; their deployment targets remain configuration-driven.** Code may read `env.PROJECTION_AUTHORITY`, `env.CACHE`, `env.EVIDENCE_BUCKET`, `env.SPINE_EVENTS`, and other generated binding names. It must not embed worker hostnames or deployment script names — those come from `workers.*.deployment` and the compiler/Wrangler outputs.
- **Cloudflare-native primitives** (KV/R2/Queues) are strongly bound runtime interfaces (`infra_tool_wiring.cache|blob|queue.binding`), not swappable `adapter` fields.
- **Vendor names** (`descope`, `neon`, `salesforce`, …) may appear only in: (1) YAML adapter/provider values, (2) adapter implementation packages (`packages/adapters/*`, connector packages), (3) the provider registry (`packages/config/src/provider-registry.ts`).

Changing a **registered** provider: YAML edit → compile → deploy. Adding a **new adapter type** is the only code change.

### Two Mule mechanisms — do not mix (locked)

| Mechanism | What it secures | Spine YAML / code |
| --- | --- | --- |
| RAML **`secured` trait** | The method — **who may call** | `traits.*`, `resource_types.*`, `gate` on routes/endpoints |
| **Secure configuration properties** | The **secret value** — password, token, key | `secrets.access: secure::`, `secure_property_bindings`, `secrets.entries[].secretRef: secure::…` |

- **Access policy** composes from `traits` + `resource_types` (see `expandResourceTypeInstances` in `@spineworkspace/config/expand-config-fabric`). Orchestration checks auth/tenant/govern — not vault fetches.
- **Secret values** resolve through `secure::logical.path` → `secure_property_bindings` → `env.*` → vault key name at deploy/runtime. Git holds **names and refs only**; `${SECURE_KEY}` / `INFISICAL_TOKEN` bootstrap at deploy; values live in the vault adapter (`infra_tool_wiring.vault.adapter`).
- Code must not call provider-specific secret getters; it resolves pointers via `resolveSecretPointer` / `resolveVaultSecretName`.

Reference sample for *app-behavior slice* (surfaces, routing, govern tiers, model aliases): `config/examples/app-behavior-fabric-sample.yaml` — illustrative only; not the full platform SSOT until expanded below.

---

## Platform envelope (`config/config.yaml`)

The **canonical section inventory** for SpineWorkspace lives in `config/config.yaml` (merged after `config/base.yaml`, before environment overlays). It declares where each domain is defined during migration:

| Section in `config.yaml` | You configure |
| --- | --- |
| `connectors` | Connector instances → adapter ids |
| `objectMappings` | Source → Spine field/entity maps |
| `tools` | Tool manifests + capability links |
| `apiEndpoints` | HTTP API routes and gateway route packs |
| `mcp` | MCP server registry and service wiring |
| `routes` | Public sites, platform bindings, fabric routes |
| `plugins` | Marketplace / ecosystem plugins |
| `skills` | Skill packages |
| `workflows` | Declarative workflow graphs |
| `agents` | Agent definitions |
| `models` | Model aliases and provider env refs |
| `workers` | Logical Cloudflare Worker ids |
| `serviceEndpoints` | Service host templates and URLs |
| `environment` | Environment variable **names** (not values) |
| `secrets` | Vault target + secretRef rules |
| `infrastructure` | DB/KV/R2/vector adapters and binding names |
| `bindings` | Inter-service Worker binding graph |
| `capabilities` | Semantic capability catalog |
| `hosts` | Host adapters (Cursor, Claude Code, …) |
| `identity` | Auth / Descope (values in env overlays) |
| `projections` / `govern` / `features` | Work surfaces, policy, flags |

Adding a **known** connector, route, tool, MCP entry, or binding must be an edit to this stack (or the manifest path it points at)—not a new hardcoded branch in services.

---

## Target effective-config top-level shape (platform SSOT)

The governing statement “change config → behavior changes” is **binding** but **not yet true** for every domain. Expand manifests until this envelope is complete; do not weaken the rule.

| Section | Purpose | Repo slice today |
| --- | --- | --- |
| `runtime` | Provider, reload, fail-on-unknown | Partial (`base.yaml`) |
| `env` | Lane identity; secret **names** only | Partial (`environments/*`) |
| `identity` | Descope / One Access refs | Partial (`identity.descope` in env YAML) |
| `vault` | Infisical project/env/path | Partial (`vault.infisical` in `base.yaml`) |
| `hosts` | Host adapters, access-key secret refs | Legacy `config/hosts/` + bootstrap JSON |
| `infrastructure` | relational / KV / R2 adapters + `secretRef` / binding names | Wrangler + migrations (drift) |
| `services` | Logical service ids + host templates | Partial (`base.yaml`) |
| `bindings` | Gateway → projection authority, spine, continuity, govern, … | Wrangler service bindings (drift) |
| `features` | Feature flags | Partial (env YAML) |
| `visibility` / `surfaces` / `routing` | Docs/app surfaces, ordered routes | Sample only (examples) |
| `connectors` | Connector **instances** → registered adapter ids | JSON registries + `services/connector` |
| `capabilities` | Semantic capability catalog | `config/capabilities/`, `packages/capability` |
| `projections` | Workbench views + **coverage / eligibility** | TS contracts + partial YAML; not unified |
| `context` | Context assembly, assertion secrets | Partial (`context` in env YAML) |
| `continuity` | Resume / entity binding policy | Code + D1 (not fabric yet) |
| `govern` | Policy tiers | Sample in app-behavior example |
| `models` | Model aliases; provider keys via env refs | TOML + profiles JSON (drift) |
| `deployment` | Worker names, routes, revision identity | `deployments/*` + Wrangler (equivalence pending) |

**503 / binding mismatches** (e.g. projection authority unavailable) must become visible as:

```text
canonical YAML bindings  ≠  compiled artifact  ≠  deployed Worker revision
```

not as scattered literals across Wrangler and TypeScript.

### Identity (target pattern)

Environment overlay — no project id in Wrangler as authority:

```yaml
identity:
  provider: descope
  descope:
    projectId: <lane-specific>
    baseUrl: https://api.descope.com
    hostTenant: iw-customer-zero
    managementKey:
      secretRef: DESCOPE_MANAGEMENT_KEY
    # issuer, jwks, discovery: compiled from projectId + baseUrl or explicit refs
```

Flow: **YAML → effective config → generated Wrangler/Next vars → gateway runtime**.

### Service bindings (target pattern)

```yaml
services:
  gateway:
    id: gateway
  projection_authority:
    id: projection-authority

bindings:
  gateway:
    projection_authority:
      service: projection-authority
    spine:
      service: spine
```

Deployment overlay supplies Cloudflare **deployment name** / binding target; compiler emits Wrangler fragments for equivalence checks.

### Infrastructure (target pattern)

```yaml
infrastructure:
  relational:
    adapter: neon
    connection:
      secretRef: DATABASE_URL
  cache:
    adapter: cloudflare-kv
    binding: CACHE
```

Changing `adapter` switches implementation when the adapter type is already registered in code.

### Projections and coverage (Account 360 and Work)

A feature flag alone is insufficient (e.g. `features.entity_360: true`). Declarative **coverage + eligibility** belongs under `projections`:

```yaml
projections:
  entity_360:
    enabled: true
    coverage:
      required: [customer, commercial, support, communications, work]
      supporting: [product_usage, documents, meetings, goals, kpis]
    eligibility:
      minimum_required_coverage: 1.0
```

Runtime evaluates: configured projection + tenant sources + normalized context + policy → `eligible` | `partial` | `unavailable`. See `packages/context-contracts` projection coverage contracts for the product path; fabric must **declare** the policy, not duplicate computation in UI.

### Connector instances

Instances reference registered `adapter` ids and **semantic** auth refs — never unrelated env keys (e.g. `auth_ref: env.database_url` for Salesforce is invalid). Prefer `secretRef` / named env map entries aligned with `vault` and `env` sections.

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

Resolution order: base → extends (in order) → environment overlay → deployment overlay → **tenant view lane** (base view → organization view → user view) → runtime overrides.

The tenant view lane is a compiled lane with its own kind, resolver and `tenant_view_sha`
(ADR-2026-11-05-01). It is not an optional afterthought and it is not a grant.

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
├── fabric/
│   ├── manifests/      # Bootstrap lane
│   ├── discovery/      # Discovery lane
│   └── views/          # Tenant view lane (base / organization / user)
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
| `ConfigurationView` | **Tenant view lane** — what one organization or user sees (base / organization / user) |
| `ReleaseGate` | Certification gate definitions and proof expectations |

New kinds require: schema under `config/schemas/`, compiler support, and a catalog row here.

---

## Tenant view lane (`ConfigurationView`)

**ADR:** `docs/canonical/adr/ADR-2026-11-05-01-configuration-fabric-tenant-views.md`

A `ConfigurationView` declares what one organization or one user **sees**. It is
declarative, versioned, reviewable and compiled — the same envelope and compiler as the
other two lanes, with its own hash.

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
    # userId: usr_...          # required when level: user

  surfaces: [...]              # ordered surface ids this scope sees
  projections: {...}           # projection enablement + coverage policy
  navigation: {...}            # ordered nav composition
  infrastructure: {...}        # adapter + binding detail for this scope
  development: {...}           # non-secret dev defaults
  deployment: {...}            # deployment detail for this scope
  features: {...}              # flags
```

### Scope rules (locked)

| `level` | Requires | Forbids |
| --- | --- | --- |
| `base` | — | `organizationId`, `userId` |
| `organization` | `organizationId` | `userId` |
| `user` | `organizationId` + `userId` | — |

A user view is always subordinate to its organization view. A view whose `scope` does not
match the requested resolution scope is never applied.

### Resolution

```text
base view(s)  →  organization view  →  user view
        ↓
resolved view + contributing view ids/versions
        ↓
tenant_view_sha
```

Later layers win. Arrays replace unless a schema declares keyed merge. Unknown keys are
rejected at compile. An empty `config/fabric/views/` tree is valid and yields a stable
`tenant_view_sha` over the empty set.

### Authority ban (compile-enforced)

A `ConfigurationView` spec may **not** contain any of:

```text
grants · roles · authority · activation · entitlements · permissions · scopes
```

These are Spine facts, written only through the governed writer and decided only by
Governance. A view diff that adds one of these keys must fail CI, not pass review. This
is what keeps the lane from becoming an authority bypass.

### Provenance

Two hashes, because a deployment has one view lane but many scopes:

| Hash | Computed over | Used for |
| --- | --- | --- |
| `tenant_view_sha` | The whole view lane — every view's id, version, `extends` and spec | Release identity |
| `resolved_view_sha` | One resolved scope view plus its contributing view ids/versions | Proving which view a scope saw |

Both are additive. `effective_config_sha` keeps its existing meaning (bootstrap +
discovery), so existing pins and equivalence gates are unaffected.

```text
code_sha + effective_config_sha + tenant_view_sha + compiler_version + runtime_revision_set
```

The lane is versioned by `CONFIGURATION_VIEW_LANE_VERSION`, not by bumping
`COMPILER_VERSION` — a compiler bump would change `env_config_sha` for unchanged
configuration and trip the gateway's fail-closed pin check.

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
        ├─ Capability plane (tools, connectors, MCP, capabilities, governance)
        └─ Tenant views (org / user composition — what this scope sees)
                │
                ▼
         Effective Configuration
                │
    One Access · Capability · Projection · OmniRoute · MCP Pool · Hermes · Govern
                │
                ▼
              SPINE
    what this scope may do (never from YAML)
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
