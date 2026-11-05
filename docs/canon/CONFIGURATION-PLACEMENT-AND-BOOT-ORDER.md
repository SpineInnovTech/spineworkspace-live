# Configuration placement, boot order, and monorepo map

**Status:** BINDING (placement + boot doctrine); **audit** section is point-in-time evidence  
**Constitutional authority:** [`../canonical/07-FULL-ARCHITECTURE-ASCII-MAP-AND-FLOWS.md`](../canonical/07-FULL-ARCHITECTURE-ASCII-MAP-AND-FLOWS.md) §2  
**Companions:** [`CONFIGURATION-FABRIC-DOCTRINE.md`](CONFIGURATION-FABRIC-DOCTRINE.md), [`CONFIGURATION-FABRIC-CONTRACT.md`](CONFIGURATION-FABRIC-CONTRACT.md), [`STEP-BY-STEP-OPERATING-MAP.md`](STEP-BY-STEP-OPERATING-MAP.md) §0  
**Loader (today):** `packages/config` (`resolvePlatformConfiguration`), `packages/config-fabric` (`compileEffectiveConfig`)

**Rule:** Configuration is **first in platform initialization**, **not first on the person’s screen**. A failed bootstrap compile **stops the platform**; it must **not** stop the person behind a setup form.

---

## 1. Two meanings of “picked first”

| Meaning | What happens | Failure mode |
| --- | --- | --- |
| **Platform boot** | Git YAML → compiler → `EffectiveConfiguration` → services start | **Fail closed** — no routing until compile succeeds |
| **User session** | Lens → Descope → One Access → **read** already-compiled contract → My Work | User never edits YAML; discovery is background |
| **Tenant bind** | After trusted identity + membership → resolve the compiled tenant view for that scope onto EffectiveConfig | **Identity first** — never resolve a view from a client-supplied tenant id alone |

**Governance** remains above configuration: YAML cannot widen grants, bypass approval, or weaken mandatory controls.

---

## 2. Platform boot — YAML first

```text
PLATFORM BOOT — YAML FIRST
Git
  config/environments
  config/deployments
  config/services
  config/fabric/manifests
        │
        ▼
Config compiler
        │
        ▼
EffectiveConfig          env_config_sha
        │
        ▼
Services start against that contract
  gateway · loader · projection · capability · governance
Nothing routes until this compile succeeds.
```

**Request path** (session uses the contract compiled at boot):

```text
REQUEST — SESSION, THEN THE ALREADY-LOADED CONTRACT
Lens door
  → Descope
  → One Access: tenant, workspace, actor
  → read EffectiveConfig          already compiled
  → projection id, return URL, allow-list
  → My Work
Discovery runs after this, in the background.
It does not recompile the bootstrap.
It proposes host_discovery_sha.
Spine grants bind later.
```

**Full stack (top to bottom — product layers):**

```text
1. YAML bootstrap              what the product is allowed to be
2. EffectiveConfig             compiled, no secrets, no business records
3. Descope                     who is signing in
4. One Access                  tenant, workspace, actor
5. My Work                     opens from the compiled projection
6. Discovery probe             what this host currently exposes
7. Flow D                      bind consent and host-connection reference
8. Flow A / Flow B             structured context, unstructured evidence
9. Flow C                      session, then triage
10. Governed writer            only path into Spine
11. Capability → governance → Hermes → source → verify
```

---

## 3. Where YAML lives in the monorepo (ownership)

The repository is a **pnpm/Turborepo** monorepo (`SpineInnovLabs/spineworkspace-live`). Three runtime boundaries:

| Tree | Role |
| --- | --- |
| **`apps/`** | Deployable experiences (web workbench, marketing, one-access, platform, activation, connector, …) |
| **`packages/`** | Versioned contracts and shared loaders (`config`, `config-fabric`, `workbench-config`, `spine-schema`, `capability`, …) |
| **`services/`** | Workers: gateway, spine, pipeline, govern, hermes, intelligence, … |

### Canonical roots (do not conflate)

| Path | Purpose |
| --- | --- |
| **`config/`** | **Product/platform YAML** — environments, deployments, fabric manifests, examples (`config/base.yaml` is the bootstrap anchor); **`config/platform-bindings.yaml`** + **`config/public-sites.yaml`** for if/then URL rules |
| **`configs/`** | **Tooling monorepo layout** — templates, `turbo.json` / `tsconfig` mirrors, Wrangler templates — **not** runtime EffectiveConfig source |
| **`config/capabilities/`**, **`config/profiles/`** | Legacy MCP/registry JSON — migrate into fabric kinds per `CONFIGURATION-FABRIC-CONTRACT.md` |

**Repository tree classification** (apps matrix, registry SSOT, three-tree law, route layers): [`REPO-LAYOUT-CONFIG-MAP.md`](REPO-LAYOUT-CONFIG-MAP.md). This file covers **compile and boot only**.

### Placement by configuration type

| Configuration type | Owner / location |
| --- | --- |
| Shared platform defaults | `config/base.yaml` + `config/platform/` (target) |
| Environment overlays | `config/environments/*.yaml` |
| Deployment / binding names | `config/deployments/*.yaml` |
| Bootstrap fabric kinds | `config/fabric/manifests/**` |
| Discovery fabric | `config/fabric/discovery/**` |
| Load, merge, validate, compile | **`packages/config`** + **`packages/config-fabric`** |
| Service-specific **defaults** (non-secret) | `services/<service>/config/defaults.yaml` (target; merge into compile) |
| App-specific **defaults** | `apps/<app>/config/defaults.yaml` (target; public subset only for browser) |
| Work lens / projection manifests | **`packages/workbench-config`** + fabric `Projection` / `Workbench` kinds (converge off TS-only lenses) |
| Connector **package** definitions | `packages/connectors/**` + fabric `Connector` / `MCPServer` |
| Tenant **view** configuration (what a scope sees) | `config/fabric/views/**` — declarative, compiled, `tenant_view_sha` |
| Tenant **activation state** (what a scope may do) | D1 / `tenant_spine_config` — **runtime bind**, never YAML |
| Credentials | Secret store / host — **`secretRef` in YAML only** |

**Target tree** (incremental; see contract § Target configuration tree):

```text
config/
├── base.yaml
├── environments/
├── deployments/
├── services/              # legacy slice; migrating to fabric/manifests
├── fabric/manifests/
├── fabric/discovery/
├── schemas/               # JSON Schema per kind (target)
└── examples/

packages/config/src/       # resolvePlatformConfiguration
packages/config-fabric/    # compileEffectiveConfig, equivalence
```

---

## 4. Override precedence (operational settings only)

```text
Lowest → highest
1. Shared platform defaults (base + fabric bootstrap)
2. Component defaults (service/app config/defaults.yaml when adopted)
3. Environment + deployment overlay
4. Tenant view lane: base view → organization view → user view (after identity)
5. Allowlisted deployment env vars (Wrangler, CI)
```

Layer 4 is compiled and hashed (`tenant_view_sha`), not an ad hoc runtime merge. It
decides what the scope **sees**; it never widens grants, activation or policy.

Arrays: **replace** unless schema defines keyed merge. Unknown keys: **reject** at compile. Record provenance (source path + sha), never log secret values.

---

## 5. Startup order (every Worker / Next server)

```text
Resolve deployment identity (SPINE_ENV, deployment name)
→ compileEffectiveConfig() or load pinned artifact (.fabric/effective-config.json)
→ validate required blocks for this service role
→ resolve secretRef names (Infisical / bindings at runtime)
→ immutable in-memory snapshot for this process
→ initialize clients (Descope refs, gateway routes, capability registry view)
→ accept traffic
```

**Per request (tenant-scoped):**

```text
Authenticate (Descope) → One Access claims
→ membership + tenant + workspace
→ resolve compiled tenant view for this scope (base → organization → user)
→ policy constraints
→ projection / capability resolution
→ handler
```

---

## 6. Deployment-safe loading

- **Do not** assume repo `config/` exists on the Worker filesystem in production unless the build **embeds** or **uploads** the compiled bundle.
- **Preferred:** CI runs `scripts/fabric-compile.ts` → artifact in deploy bundle or KV; Workers load **EffectiveConfig** by `env_config_sha`.
- **Browser:** only validated public subset (`NEXT_PUBLIC_*` from generated deploy vars — outputs, not sources).
- **Turbo:** include `config/**` and compiler version in task inputs when compile is a build dependency.

---

## 7. Simplified product architecture (repo alignment)

```text
                         Public / product entry
      ┌────────────────────────────────────────────────┐
      │ apps/marketing · apps/docs · apps/one-access    │
      └──────────────────────┬─────────────────────────┘
                             │
              EffectiveConfig (compiled) + identity
                             │
      ┌──────────────────────▼─────────────────────────┐
      │ apps/web · desktop · mobile — Human Workbench     │
      └──────────────────────┬─────────────────────────┘
                             │
      ┌──────────────────────▼─────────────────────────┐
      │ services/gateway · workbench · projection ·     │
      │ context-fetch · task-management · knowledge       │
      └──────────────────────┬─────────────────────────┘
                             │
      ┌──────────────────────▼─────────────────────────┐
      │ services/spine · pipeline · continuity · signals  │
      │ packages/spine-* · context-contracts              │
      └──────────────────────┬─────────────────────────┘
                             │
      ┌──────────────────────▼─────────────────────────┐
      │ services/capability · govern · hermes           │
      └──────────────────────┬─────────────────────────┘
                             │
      ┌──────────────────────▼─────────────────────────┐
      │ Connectors · MCP · host-controlled execution    │
      └────────────────────────────────────────────────┘
```

Operational path: identity/tenant scope → gateway → loader/normalizer → spine/context → projection/workbench → capability → govern → hermes → provider → reconcile → rehydrate.

---

## 8. Audit snapshot (dated observations — not deployed proof)

**As of 2026-10-07.** Separate **shadow**, **enforced**, **deployed**, and **unknown** when citing runtime behavior.

| Check | Status (repo evidence) |
| --- | --- |
| Compiler + tests | **Proven locally** — `packages/config-fabric`, `scripts/fabric-compile.ts`, vitest |
| Platform YAML merge | **Proven locally** — `packages/config/src/platform-config.ts` (`config/base.yaml` root) |
| Gateway EffectiveConfig boot | **Shadow / optional compiled** — `services/gateway/src/effective-config-boot.ts`; `EFFECTIVE_CONFIG_AUTHORITY=compiled` fails closed without bundle; default `legacy` does not block |
| Other `services/**` EffectiveConfig at boot | **Unknown / env-first** — no fleet-wide fail-closed proof |
| Apps vs EffectiveConfig | **Partial** — platform/marketing use `@spineworkspace/config` resolver; web uses `workbench-config` + env (see [`REPO-LAYOUT-CONFIG-MAP.md`](REPO-LAYOUT-CONFIG-MAP.md) §9) |
| `config/` vs `configs/` vs `infrastructure/config/` | **Documented** — three-tree law in layout map; P2-A gates on infra tree |
| Release identity includes `config_sha` | **Target** — `CONFIGURATION-FABRIC-IMPLEMENTATION-PLAN.md` |

**P1 convergence (frozen):** gateway (or workbench edge) as first **deployed** compiled-authority consumer with equivalence vs legacy env — see `FABRIC-STORAGE-CODE-ALIGNMENT.md`.

---

## 9. Implementation checklist (for engineering agents)

1. Inventory all YAML/JSON config files and **consumers** (grep imports, `SPINE_ENV`, Wrangler vars) — **no blind moves**.
2. Single canonical compile path: `compileEffectiveConfig` → pinned artifact per env.
3. Component defaults beside owner (`services/*/config`, `apps/*/config`) merged at compile, not read ad hoc at runtime from git paths in prod.
4. Gateway/workbench: **fail boot** if EffectiveConfig missing or invalid.
5. Lens/projection: migrate from TS-only to fabric `Host` / `Projection` / `Workbench` kinds; marketing reads compiled ids.
6. Tenant overlay only after One Access; never trust client tenant id pre-auth.
7. Tests: precedence, invalid YAML, missing file, denied override, tenant isolation, packaged deploy load.
8. Document final ownership map in this file §3 when migration completes.

---

## 10. Related paths

| Area | Path |
| --- | --- |
| Apps | `apps/web`, `apps/marketing`, `apps/one-access`, `apps/platform`, `apps/activation`, `apps/connector` |
| Key packages | `packages/workbench-config`, `packages/spine-schema`, `packages/capability`, `packages/contracts` |
| Key services | `services/gateway`, `services/spine`, `services/pipeline`, `services/govern`, `services/hermes`, `services/intelligence` |
| Migrations | `sql-migrations/`, `migrations/` |
| Docs canon | `docs/canon/`, `docs/canonical/` |

Structural map only — not every service is production-complete; see Phase-1 inventory and gap register.
