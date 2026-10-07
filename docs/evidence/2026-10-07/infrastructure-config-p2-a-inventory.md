# URL-P2-A — infrastructure/config inventory (phase 1)

**Date:** 2026-10-07
**Branch:** `feat/url-p2-a-infrastructure-config-fabric`
**Trace:** SPINE-OPS · SPINE-DOC

## Scope

Inventory and classification only — **no YAML migration** in this phase.

Canonical manifest: `config/infrastructure-config-inventory.json`
Generated CSV: `infrastructure-config-inventory.csv` (same folder; regenerate with `pnpm run inventory:infrastructure-config`)

## Disposition summary

| Priority | Path | Disposition | Target SSOT |
| --- | --- | --- | --- |
| 1 | `mcp/tools-registry.yaml` | DEDUPLICATE | `config/capabilities/mcp-global.json` |
| 2 | `connectors/catalog.yaml` | DEDUPLICATE | `config/capabilities/capability-registry.json` (+ connector D1 runtime) |
| 3 | `models.yaml` | DEDUPLICATE | `config/services/intelligence.yaml` (fabric; not yet present) |
| 4 | `adk/manifest.yaml` | DEDUPLICATE | `config/capabilities/capability-registry.json` |
| 5 | `spine-network/manifest.yaml` | EXEMPT | Packaging metadata; hosts from `platform-bindings` when generated |

## Reference graph (code consumers)

Machine-readable: `infrastructure-config-reference-graph.json` (regenerate: `pnpm run graph:infrastructure-config`).

| Path | Direct refs (2026-10-07 scan) | Disposition |
| --- | --- | --- |
| `connectors/catalog.yaml` | 5 (`scripts/seed-*`) | DEDUPLICATE |
| `mcp/tools-registry.yaml` | 2 | DEDUPLICATE |
| `models.yaml` | 0 | DEDUPLICATE |
| `adk/manifest.yaml` | 1 | DEDUPLICATE |
| `spine-network/manifest.yaml` | 1 | EXEMPT |

Dynamic path construction is **unknown** in the graph — not proof of zero runtime use.

## Identifier parity (subset gate)

`parity_mode: identifier_subset` in inventory — **not** semantic equivalence.

| Legacy path | SSOT | Baseline `max_parity_gaps` |
| --- | --- | --- |
| `mcp/tools-registry.yaml` | `config/capabilities/mcp-global.json` | 17 |
| `connectors/catalog.yaml` | `config/capabilities/capability-registry.json` | 48 |
| `adk/manifest.yaml` | `config/capabilities/capability-registry.json` | 31 |

ADK YAML may require regex extract when strict YAML parse fails (embedded pseudo-TS in strings).

### ADK parity baseline (`max_parity_gaps: 31`)

**What the gate measures:** `identifier_subset` only. For each tool name extracted from `infrastructure/config/adk/manifest.yaml`, the check asks whether that string appears anywhere in `config/capabilities/capability-registry.json` (id / name patterns). It does **not** compare schemas, routes, governance, or runtime wiring.

**Measured on 2026-10-07 (repo HEAD on P2-A branch):**

| Metric | Value |
| --- | --- |
| Legacy tool ids extracted | 38 |
| Present in SSOT text | 7 |
| Missing in SSOT text | **31** |

**Why the baseline is 31 (not 12):** An earlier draft used `max_parity_gaps: 12`, which did not match the measured missing count (31). Setting the baseline to **31** records the current deficit and makes CI **fail closed on regression** (more than 31 missing) without implying the gaps were fixed. This is a **baseline correction**, not a parity improvement.

**What remains open:** All 31 missing identifiers (e.g. `discover-capabilities`, `entity-360`, `get-connector-details`, …) still need semantic consolidation into the capability registry (or manifest retirement) before ADK can be treated as DEDUPLICATE-complete. A passing gate means “no worse than documented,” not “aligned.”

## CI gate

`pnpm run check:infrastructure-config-fabric` (in `fabric:check`):

- Rejects unlisted `infrastructure/config/**/*.yaml`
- Baseline caps on `*.spineworkspace.com` literals per classified file
- `MIGRATE` requires `target_path` + `target_fabric_kind`
- `DEPRECATE` fails if path still referenced under scanned trees
- Identifier parity within `max_parity_gaps` per inventory row

`pnpm run test:infrastructure-config-fabric` — gate unit tests.

**Runtime alignment (G-23 phase 2):** `pnpm run check:developer-entry-points-alignment` — blocks `infrastructure/config` string references in `apps/`, `services/`, `packages/` (seed/inventory scripts allowlisted).

### G-23 gate trustworthiness (follow-up)

| Issue | Fix |
| --- | --- |
| Scanner walked `services`/`packages`/`apps` relative to CWD, not `root` | `walkRuntime` uses `path.join(repoRoot, dir)`; unit test asserts violation inside an isolated fixture tree |
| `validate-wrangler-platform-urls` hard-coded `prod` while overlay had `production` | Overlay `wranglerEnv: prod`; validator reads `resolved.effective.deployment.wranglerEnv` and requires matching `[env.<name>]` in gateway `wrangler.toml` |

Proof: `pnpm run test:developer-entry-points-alignment` — 6/6; `pnpm run check:wrangler-platform-urls` — OK; `pnpm run fabric:check` — OK.

## Canon

Binding layout + registry map: `docs/canon/REPO-LAYOUT-CONFIG-MAP.md` (three-tree law, apps matrix, invariants, transitional §9). Boot/compile only: `docs/canon/CONFIGURATION-PLACEMENT-AND-BOOT-ORDER.md`.

## Next (phase 2)

Shrink parity gaps as SSOT absorbs legacy; P2-B compiled URL consumption; mechanical migration per disposition order — with consumer parity evidence beyond identifier subset.
