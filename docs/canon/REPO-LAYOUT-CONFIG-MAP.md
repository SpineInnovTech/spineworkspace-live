# Monorepo layout, configuration placement, routes, and flows

**Status:** BINDING (placement + routing map for agents)
**Companions:** [`CONFIGURATION-PLACEMENT-AND-BOOT-ORDER.md`](CONFIGURATION-PLACEMENT-AND-BOOT-ORDER.md), [`RUNTIME_FLOWS.md`](RUNTIME_FLOWS.md), [`PLATFORM-URL-BINDINGS.md`](PLATFORM-URL-BINDINGS.md), [`SERVICE_AND_CAPABILITY_CATALOG.md`](SERVICE_AND_CAPABILITY_CATALOG.md)
**URL-P2-A inventory:** `config/infrastructure-config-inventory.json` — evidence `docs/evidence/2026-10-07/infrastructure-config-p2-a-inventory.md`

This document answers: **where things live in git**, **which tree is SSOT for config**, **how hostnames and paths become authorized Work**, and **how that lines up with product flows**. It does not replace canon in `docs/canonical/07-*`; it maps the repo to those flows.

---

## 1. Three runtime boundaries

| Tree | Role |
| --- | --- |
| **`apps/`** | Deployable experiences (Next.js, Wrangler workers). Render **authorized projections** only. |
| **`packages/`** | Shared contracts and loaders (`config`, `config-fabric`, `workbench-config`, `capability`, …). |
| **`services/`** | Cloudflare Workers and backends: **gateway** (API + auth routing), spine, pipeline, govern, hermes, connector, … |

**Human Workbench delivery unit:** `apps/web` UI + **`services/workbench`** edge BFF (static assets + thin BFF → **gateway** service bindings). Do not treat a separate “workspace app” as a second workbench unless an ADR revives `apps/workspace` (currently no tracked package).

---

## 2. Root directory → config relationship

| Path | Layer | EffectiveConfig / SSOT |
| --- | --- | --- |
| **`config/`** | Product definitions | **Yes** — bootstrap YAML, fabric manifests, capabilities, URL bindings |
| **`configs/`** | Tooling templates (turbo, tsconfig, wrangler templates) | **No** — not compiled into EffectiveConfig |
| **`infrastructure/config/`** | Legacy second YAML tree | **Gated only** — classify in `infrastructure-config-inventory.json`; no new files without inventory row |
| **`infrastructure/`** (else) | Ops README, secrets layout | Infra-local |
| **`infra/`**, **`deploy/`** | Cloud/deploy scripts | EXEMPT unless explicitly inventoried |
| **`marketplace/`** | Distribution JSON (`marketplace/apps/*`) | Pairs with packaging manifest (EXEMPT `spine-network/manifest.yaml`) |
| **`mcp/`**, **`mcp-export/`** | MCP implementation / export | Registry SSOT = **`config/capabilities/`**, not infra YAML |
| **`packages/connectors/`** | IW-native adapter code | Execution adapters — not registry SSOT |
| **`contracts/`**, **`migrations/`**, **`sql-migrations/`** | Schema and cross-system contracts | Data plane, not platform config |
| **`scripts/`**, **`tools/`**, **`tests/`** | Gates, seeds, QA | May read legacy YAML for seeds — not runtime authority |

### Config compile path (platform boot)

```text
config/base.yaml
  → config/environments/<SPINE_ENV>.yaml
  → config/deployments/<deployment>.yaml
  → config/services/*.yaml
  → config/platform-bindings.yaml + config/public-sites.yaml
  → config/fabric/manifests/** + config/fabric/discovery/** + config/fabric/lenses/**
        │
        ▼
packages/config (resolvePlatformConfiguration)
packages/config-fabric (compileEffectiveConfig)
        │
        ▼
.fabric/effective-config + env_config_sha + deployment env vars
        │
        ▼
services/gateway (shadow / boot consumer) · apps/marketing · apps/platform (URL bindings)
```

Legacy registry JSON (`config/capabilities/mcp-global.json`, `capability-registry.json`) remains authoritative until fabric F3 parity CI flips — see [`CONFIGURATION-FABRIC-LEGACY-MAP.md`](CONFIGURATION-FABRIC-LEGACY-MAP.md).

---

## 3. `apps/` map (experience → config → backend)

| App directory | Package | Primary surface | Config / navigation source | Backend / BFF |
| --- | --- | --- | --- | --- |
| **web** | `@spineworkspace/web` | Human Workbench, L1 projections, fixed sidebar | `workbench-config`; gateway origin from env / bindings | `services/gateway`, `services/workbench` |
| **platform** | `@spineworkspace/platform` | Platform capability UI, env picker | `@spineworkspace/config` (`platform-bindings`, `compiledUrlBinding`) | Gateway |
| **platform-console** | `@spineworkspace/platform-console` | Platform ops console | Same family as platform | Gateway / admin APIs |
| **one-access** | `@spineworkspace/one-access` | Sign-in, workspace resolution | One Access + Descope env; hosts from bindings (target) | Gateway, identity |
| **one-access-console** | `@spineworkspace/one-access-console` | Access administration | Same | Tenants / One Access |
| **auth** | `@spineworkspace/one-access-auth` | Auth-facing app | Identity plane | One Access |
| **activation** | `@spineworkspace/one-access-activation` | Activation / onboarding | Flow + gateway | Gateway |
| **connector** | `@spineworkspace/one-access-connector` | Connector **UX** | Must converge on capability registry + connector service — **not** `infrastructure/config/connectors/catalog.yaml` at runtime | `services/connector` |
| **marketing** | `@spineworkspace/marketing` | Public marketing, lens doors on apex | `public-sites.yaml` + `runtime-url-bindings`; lens labels ↔ `workbench-config` | Compiled URL SSOT |
| **docs** | `@spineworkspace/docs` | Docs site | Content / app-local | Low fabric coupling |
| **portfolio** | `@spineworkspace/portfolio` | Internal portfolio | App-local | — |
| **mcp-servers** | `spine-mcp-gateway` | MCP gateway worker | **`mcp-global.json`** (target); not `tools-registry.yaml` | `services/mcp-pool`, gateway |
| **desktop** / **mobile** | `@spineworkspace/desktop`, `mobile` | Client shells | Future: same EffectiveConfig slice as web | Gateway |

One Access apps share the **`one-access-*`** package prefix; map them under **Platform capability / One Access**, not as unrelated leaf apps.

---

## 4. Route mapping — four layers (do not conflate)

Routing is **not** one file. Agents must keep these layers separate:

| Layer | What it maps | Authority | Primary source |
| --- | --- | --- | --- |
| **A. Platform URLs** | Origins for gateway, auth, web, MCP, marketing | **Compile SSOT** | `config/platform-bindings.yaml`, `config/public-sites.yaml` → `toDeploymentEnvVars()` |
| **B. DNS estate** | `<host>.spineworkspace.com` → projection **request** + domain class | **Hint only** — Gateway + One Access decide grants | `packages/workbench-config` → `DOMAIN_MAP` (`domain-estate.ts`) |
| **C. HTTP paths (web)** | `/workspace/...`, `/inbox`, `/platform`, session guard | App edge (`apps/web/proxy.ts`) | Path prefixes + headers from layer B |
| **D. Gateway API** | Projection profile, compose, context fetch | **Authority** for what Work may render | `services/gateway` — e.g. `/api/v1/projections/profile`, `compose/{id}`, `/api/v1/context:fetch` |

**Fabric target (incremental):** `config/fabric/manifests/routes/*.yaml` (`kind: Route`) documents host templates such as `gateway.${env.deploy}.${domain.root}` — compiler output should eventually drive layer A; today Wrangler + bindings are co-equal until equivalence is proven.

### Layer B — `DOMAIN_MAP` classes

```text
work     → host requests a Work projection id (sales, finance, account-success, …)
common   → auth, onboarding, activation, connector, platform, mcp, marketplace (no projection id)
internal → docs, brandstore, orgmemory, portfolio, … (internal-company audience only)
```

Rules (canon):

- A host **requests** a projection; it does not **grant** one.
- Internal hosts never resolve for customer tenants.
- `activation` is an alias of `onboarding` in the map.

### Layer C — web entry proxy (hints, not decisions)

`apps/web/proxy.ts`:

1. **Phase A:** Parse hostname → set `x-projection-id`, `DOMAIN_REQUEST_HEADER`, `DOMAIN_CLASS_HEADER` (strip spoofed client copies).
2. **Phase B:** Guard `/workspace`, `/inbox`, `/app`, `/platform` when identity is configured; onboarding is not a hard gate before My Work in dev/test unless `IW_WORK_ENTRY_STRICT_ONBOARDING=true`.

Marketing lens doors (`apps/marketing` + `workspace-lenses.ts`) use the same **host labels** as `DOMAIN_MAP` for sign-in entry; after auth, **web + gateway** own projection authority.

### Layer D — projection route loader (web → gateway)

`apps/web/lib/projection-route-loader.ts`:

```text
Browser request (path + hint headers)
  → configured gateway origin (IW_GATEWAY_URL / NEXT_PUBLIC_IW_API_URL)
  → GET /api/v1/projections/profile   (who may see what)
  → GET /api/v1/projections/compose/{projectionId}   (authorized payload)
  → optional POST /api/v1/context:fetch   (active context bundle)
  → L1 DomainViewShell renders AuthorizedProjectionPayload only
```

Path routes such as `/workspace/work/{projectionId}/{viewPath}` bind **projection id in the URL** to the resolved profile; a mismatch is **forbidden**, not a soft hint.

---

## 5. End-to-end request flow (person → Work)

Aligns with [`RUNTIME_FLOWS.md`](RUNTIME_FLOWS.md) §1 and [`CONFIGURATION-PLACEMENT-AND-BOOT-ORDER.md`](CONFIGURATION-PLACEMENT-AND-BOOT-ORDER.md) §2.

```text
PLATFORM (already happened at deploy)
  Git config/ → compile EffectiveConfig → Workers start with deployment vars

SESSION (per person)
  Lens door or marketing host (layer B hint)
    → Descope sign-in (apps/one-access*, apps/auth)
    → One Access: tenant, workspace, role, profile claims
    → apps/web proxy annotates hints (layer C)
    → Gateway /api/v1/projections/* (layer D) — authority
    → My Work / L1 projection renders

MISSING CONTEXT (parallel product loop)
  Work needs source → capability / connector / MCP discovery
    → Marketplace or host binding → govern → normalize → Spine
    → projection refresh → Work continues

EXTERNAL ACTION
  CapabilityIntent → resolver → govern → Hermes → source → reconcile → Spine
```

**Config’s role in the flow:** YAML defines **what hosts and services exist** and **URL rules** at boot; it does **not** replace One Access grants or gateway projection composition at request time.

---

## 6. Registry duplication (URL-P2-A)

| Legacy file | Disposition | SSOT to converge on |
| --- | --- | --- |
| `infrastructure/config/mcp/tools-registry.yaml` | DEDUPLICATE | `config/capabilities/mcp-global.json` |
| `infrastructure/config/connectors/catalog.yaml` | DEDUPLICATE | `config/capabilities/capability-registry.json` (+ D1 via seeds today) |
| `infrastructure/config/models.yaml` | DEDUPLICATE | `config/services/intelligence.yaml` / model-routing |
| `infrastructure/config/adk/manifest.yaml` | DEDUPLICATE | capability registry |
| `infrastructure/config/spine-network/manifest.yaml` | EXEMPT | `marketplace/apps/*` packaging |

Do not add runtime loaders for infra YAML without an inventory row and equivalence tests.

---

## 7. Agent checklist (mapping a new path)

1. **Layer:** experience (`apps/`) | runtime (`services/`) | definition (`config/`) | tooling (`configs/`) | infra-local.
2. **Disposition** (if under `infrastructure/config/`): MIGRATE | DEDUPLICATE | EXEMPT | DEPRECATE — update `config/infrastructure-config-inventory.json`.
3. **SSOT:** one `existing_ssot` path; grep consumers in `apps`, `services`, `packages`, `scripts`.
4. **Routes:** if it exposes a URL, say which layer (A–D) and whether it is hint or authority.
5. **Proof:** extend `fabric:check` or domain tests — do not move YAML until equivalence exists.

---

## 8. Related evidence

| Topic | Path |
| --- | --- |
| URL bindings P1/P2 | `docs/evidence/2026-10-07/platform-url-bindings-p1.md`, `platform-url-bindings-p2-plan.md` |
| P2-A inventory | `docs/evidence/2026-10-07/infrastructure-config-p2-a-inventory.md` |
| Host map (marketing) | `docs/marketing/HOST-MAP.md` |
| Full architecture ASCII | `docs/canonical/07-FULL-ARCHITECTURE-ASCII-MAP-AND-FLOWS.md` |
