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

| Path | Referenced from |
| --- | --- |
| `connectors/catalog.yaml` | `scripts/seed-connector-catalog.ts`, `seed-connector-catalog-d1.ts`, `seed-d1-connector-catalog.ts`, `seed-marketplace-apps.ts` |
| `mcp/tools-registry.yaml` | docs / archive only |
| `models.yaml` | docs / PHASE-1 inventory (no runtime loader) |
| `adk/manifest.yaml` | docs / `infrastructure/README.md` |
| `spine-network/manifest.yaml` | docs; release scripts use `marketplace/apps/iw-spine-network.json` |

## CI gate

`pnpm run check:infrastructure-config-fabric` (in `fabric:check`):

- Rejects unlisted `infrastructure/config/**/*.yaml`
- Baseline caps on `*.spineworkspace.com` literals per classified file
- `MIGRATE` requires `target_path` + `target_fabric_kind`
- `DEPRECATE` fails if path still referenced under `apps/`, `packages/`, `services/`, `scripts/`

## Next (phase 2)

Dependency graph tooling, equivalence tests, then mechanical migration per disposition order above.
