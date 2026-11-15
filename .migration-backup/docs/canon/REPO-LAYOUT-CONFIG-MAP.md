# Repository layout, registry authority, and classification map

**Status:** BINDING (repo tree + SSOT boundaries for agents)
**Companions:** [`CONFIGURATION-PLACEMENT-AND-BOOT-ORDER.md`](CONFIGURATION-PLACEMENT-AND-BOOT-ORDER.md) (compile + boot only), [`CONFIGURATION-FABRIC-CONTRACT.md`](CONFIGURATION-FABRIC-CONTRACT.md), [`CONFIGURATION-FABRIC-LEGACY-MAP.md`](CONFIGURATION-FABRIC-LEGACY-MAP.md), [`RUNTIME_FLOWS.md`](RUNTIME_FLOWS.md), [`PLATFORM-URL-BINDINGS.md`](PLATFORM-URL-BINDINGS.md)
**Inventory authority:** `config/infrastructure-config-inventory.json` (no second manifest)
**Evidence:** `docs/evidence/2026-10-07/infrastructure-config-p2-a-inventory.md`, `infrastructure-config-reference-graph.json`

This document answers:

```text
what does each top-level repo tree mean
→ which layer owns it
→ runtime vs config vs tooling vs packaging
→ which app/service consumes what
→ what is authoritative vs transitional legacy
```

`config/` is the authority for **product definitions** used to produce compiled runtime contracts—not for live business truth (tenant state, grants, bindings, health, source-system facts keep their runtime authorities).

---

## 1. Three-tree law

| Tree | Responsibility |
| --- | --- |
| **`config/`** | Product/platform **definitions** that feed the Configuration Compiler and produce **EffectiveConfig** (and generated deploy outputs). |
| **`configs/`** | Monorepo **tooling** templates (Turbo, tsconfig, Wrangler templates, symlinks). **Not** EffectiveConfig input; tooling may read it during builds. |
| **`infrastructure/config/`** | **Transitional classified infrastructure metadata** (seed inputs, documentation, packaging descriptors). **Never an independent platform SSOT.** Must not grow as a competing definition authority. |

**Migration rule:** any move from `infrastructure/config/` requires a named authoritative target, identified consumers, explicit disposition (`MIGRATE` \| `DEDUPLICATE` \| `EXEMPT` \| `DEPRECATE`), and **equivalence evidence** for fields consumers actually rely on—not identifier subset alone.

---

## 2. Runtime boundaries (experience · contracts · backend)

| Tree | Layer |
| --- | --- |
| **`apps/`** | Experience — deployable UIs and edge workers; render **authorized projections** only. |
| **`packages/`** | Contracts — loaders (`config`, `config-fabric`, `workbench-config`, `capability`, …). |
| **`services/`** | Runtime — Workers and backends (gateway, spine, connector, govern, hermes, …). |

**Human Workbench delivery unit:** `apps/web` + **`services/workbench`** (edge BFF → **gateway**). Do not introduce `apps/workspace` as a second product host without an ADR (no tracked `package.json` today).

---

## 3. Root-directory ownership matrix

| Path | Layer | Runtime / compile | Notes |
| --- | --- | --- | --- |
| **`config/`** | Definition | **Compiler input → EffectiveConfig** | SSOT for platform YAML, fabric manifests, URL bindings, capability JSON |
| **`configs/`** | Tooling | **Excluded** from EffectiveConfig | See `configs/README.md` |
| **`infrastructure/config/`** | Transitional metadata | **Inventory-gated**; seeds/packaging only | `check:infrastructure-config-fabric` |
| **`infrastructure/`** (else) | Ops | Infra-local | README lineage; not product SSOT |
| **`infra/`**, **`deploy/`** | Delivery | Scripts / cloud shape | EXEMPT unless separately inventoried |
| **`marketplace/`** | Packaging | Install/distribution JSON | Pairs with EXEMPT spine-network manifest |
| **`mcp/`**, **`mcp-export/`** | Implementation | MCP code/export | Registry SSOT = `config/capabilities/` |
| **`packages/connectors/`** | Adapters | IW-native execution | Not registry SSOT |
| **`contracts/`**, **`migrations/`**, **`sql-migrations/`** | Data / contracts | Schema | Not platform config |
| **`scripts/`**, **`tools/`**, **`tests/`** | Gates / QA | May read legacy YAML for seeds | Not runtime authority |
| **`docs/`** | Canon + evidence | — | Binding placement in `docs/canon/` |

---

## 4. Applications matrix

| App | Package | Surface | Config consumption (today → target) | Backend |
| --- | --- | --- | --- | --- |
| **web** | `@spineworkspace/web` | Human Workbench, L1, fixed sidebar | `workbench-config` + env gateway URLs → **EffectiveConfig slice** | `services/gateway`, `services/workbench` |
| **platform** | `@spineworkspace/platform` | Platform UI, env picker | `@spineworkspace/config` resolver + `compiledUrlBinding` → compiled bindings | Gateway |
| **platform-console** | `@spineworkspace/platform-console` | Platform ops | Same family | Gateway / admin |
| **one-access** | `@spineworkspace/one-access` | Sign-in, workspace resolution | Descope + env (heavy) → bindings / EffectiveConfig | Gateway, identity |
| **one-access-console** | `@spineworkspace/one-access-console` | Access admin | Same | Tenants |
| **auth** | `@spineworkspace/one-access-auth` | Auth-facing | Identity plane | One Access |
| **activation** | `@spineworkspace/one-access-activation` | Activation | Flow + gateway | Gateway |
| **connector** | `@spineworkspace/one-access-connector` | Connector **UX only** | Registry via services — **not** infra `catalog.yaml` at runtime | `services/connector` |
| **marketing** | `@spineworkspace/marketing` | Public + lens doors | `public-sites` / `runtime-url-bindings` | Compiled URL SSOT |
| **docs** | `@spineworkspace/docs` | Docs site | App-local | Low fabric coupling |
| **portfolio** | `@spineworkspace/portfolio` | Internal portfolio | App-local | — |
| **mcp-servers** | `spine-mcp-gateway` | MCP worker deploy | **`mcp-global.json`**; not `tools-registry.yaml` | `services/mcp-pool`, gateway |
| **desktop** / **mobile** | `@spineworkspace/desktop`, `mobile` | Client shells | Future: web-equivalent slice | Gateway |

Apps **never** own MCP or semantic capability registry SSOT.

---

## 5. Registry authority table

| Concern | Authoritative source | Transitional / duplicate | Disposition (P2-A) |
| --- | --- | --- | --- |
| MCP server registry | `config/capabilities/mcp-global.json` | `infrastructure/config/mcp/tools-registry.yaml` | DEDUPLICATE |
| Semantic capabilities | `config/capabilities/capability-registry.json` + `packages/capability` | connectors catalog, ADK manifest | DEDUPLICATE |
| Connector runtime catalog | `services/connector` (D1) | `infrastructure/config/connectors/catalog.yaml` (seeds) | DEDUPLICATE |
| Platform URLs | `config/platform-bindings.yaml`, `config/public-sites.yaml` | Literals in infra YAML / wrangler | Governed via URL gates |
| Model routing | `config/model-routing.toml`, intelligence service | `infrastructure/config/models.yaml` | DEDUPLICATE |
| Marketplace package | `marketplace/apps/*.json` | `infrastructure/config/spine-network/manifest.yaml` | EXEMPT (packaging) |
| Workbench nav / projections | `packages/workbench-config` (generated) | Fabric `Projection` / `Workbench` kinds (target) | F3 / importer blocked |

---

## 6. Classification contract (infrastructure/config)

Each row in `config/infrastructure-config-inventory.json` must be explainable with:

| Field | Meaning |
| --- | --- |
| **Layer** | Always `infrastructure/config` for this inventory |
| **Disposition** | `MIGRATE` \| `DEDUPLICATE` \| `EXEMPT` \| `DEPRECATE` |
| **SSOT** | `existing_ssot` — where authority already lives |
| **Consumers** | `runtime_consumer` + `direct_references` from reference graph |
| **Contains** | URLs, secrets, capabilities (flags + baselines) |
| **Target** | `target_path` + `target_fabric_kind` for `MIGRATE` |
| **Parity** | `parity_mode: identifier_subset` where enabled — **not** full semantic equivalence; `max_parity_gaps` is a **regression ceiling** (passing gate ≠ gaps resolved; see evidence ADK §) |

**Tooling:** `pnpm run inventory:infrastructure-config` (CSV), `pnpm run graph:infrastructure-config` (JSON graph), `pnpm run check:infrastructure-config-fabric` (CI gate).

---

## 7. Route mapping (four layers)

Do not conflate host/URL configuration with projection authority.

| Layer | Maps | Authority | Source |
| --- | --- | --- | --- |
| **A** | Platform origins (gateway, auth, MCP, marketing) | Compile SSOT | `platform-bindings.yaml` → deploy vars |
| **B** | `<host>.spineworkspace.com` → projection **request** | Hint only | `workbench-config` `DOMAIN_MAP` |
| **C** | Web paths `/workspace`, `/inbox`, `/platform` | Edge guard + headers | `apps/web/proxy.ts` |
| **D** | `/api/v1/projections/*`, `context:fetch` | **Authority** | `services/gateway`; loader in `projection-route-loader.ts` |

Person path: lens/host hint (B) → Descope → One Access → web proxy (C) → gateway (D) → My Work. See [`RUNTIME_FLOWS.md`](RUNTIME_FLOWS.md).

---

## 8. Hard invariants

1. **`apps/`** do not own registry SSOT.
2. **`services/`** consume **compiled** configuration slices (target); env-first is transitional.
3. **`configs/`** never feeds EffectiveConfig.
4. **`infrastructure/config/`** cannot gain new YAML without an inventory row; cannot become platform SSOT.
5. **Product spineworkspace URLs** in classified files are baseline-governed; runtime URLs come from compiled bindings (P2-B).
6. **Discovery** proposes bindings; it does not silently change active grants or the pinned deployment contract.
7. **One definition authority per concern**; no authority transfer without consumer parity proof.

---

## 9. Known transitional state (2026-10-07)

Evidence-based; not deployment certification.

| Item | State | Notes |
| --- | --- | --- |
| Gateway EffectiveConfig boot | **Shadow / optional compiled** | `effective-config-boot.ts`: `legacy` default; `compiled` fails closed on missing bundle |
| Other Workers | **Env-first** | EffectiveConfig boot not proven fleet-wide |
| `apps/web` | **Partial** | `workbench-config` + env; not full EffectiveConfig-driven |
| `apps/marketing` / `platform` | **Resolver path** | `resolvePlatformConfiguration` / `compiledUrlBinding`; target = EffectiveConfig slice |
| One Access apps | **Env-heavy** | Host templates from bindings (target) |
| MCP endpoints | **Partly Wrangler-bound** | Converge on `mcp-global.json` + bindings |
| Connector seeds | **Legacy YAML** | `seed-connector-catalog*.ts` still read `catalog.yaml` |
| Identifier parity gates | **Baseline locked** | Subset overlap only; shrink `max_parity_gaps` as SSOT absorbs legacy |

**Milestones (separate tracks):** P2-A inventory + graph + equivalence · P2-B compiled URL consumption · F3 registry→fabric parity · per-consumer deployed fail-closed gates.

---

## 10. Agent checklist

1. Classify new `infrastructure/config/**/*.yaml` in the inventory manifest.
2. Run reference graph; treat dynamic references as **unknown**, not unused.
3. Do not expand inventory to all of `infrastructure/` without an explicit decision.
4. Do not create `apps/*/config/defaults.yaml` unless adopted with compile merge proof.
5. Link boot/compile questions to [`CONFIGURATION-PLACEMENT-AND-BOOT-ORDER.md`](CONFIGURATION-PLACEMENT-AND-BOOT-ORDER.md) only.
6. For “where do I wire this feature?” use [`DEVELOPER-ENTRY-POINTS.md`](DEVELOPER-ENTRY-POINTS.md) — not this layout map.
