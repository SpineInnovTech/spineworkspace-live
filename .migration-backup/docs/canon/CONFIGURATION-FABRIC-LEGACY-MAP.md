# Configuration Fabric — legacy source map (F3 prep)

**Status:** EVIDENCE — not authority migration
**Rule:** legacy remains authoritative until equivalence + deliberate flip.

| Legacy source | Target kind | Current consumer | Future compiler output | Migration risk |
| --- | --- | --- | --- | --- |
| `config/capabilities/mcp-global.json` | **Discovery:** `MCPServer`, `HostProfile` (not Bootstrap `Connector/*` hardcoding) | MCP pool, IDE sync, `validate-capability-registry.mjs` | `hosts.json`, `mcp-servers.json` | **P0** — contract drift; migrate via Discovery Agent → propose → govern |
| `config/capabilities/capability-registry.json` | `Capability`, `Policy` | `packages/capability`, integration-management MCP API | `capabilities.json` | **P0** — semantic plane SSOT |
| `config/hosts/host-adapters.json` | `Host` | Host-first resolver | `hosts.json` | Medium |
| `packages/capability/src/catalog.ts` | `Capability` | Resolver, CI proof tests | `capabilities.json` | Medium — TS build coupling |
| `services/integration-management-mcp` registry API | `Capability` routes | Runtime registration | generated index | High — runtime vs Git |
| `config/model-routing.toml` | `Model`, `Route` | OmniRoute / intelligence | `models.json` | Medium |
| `config/profiles/*.json` | `Role`, `Workbench` profile | MCP profile projections | `profiles.json` | Low–medium |
| `config/base.yaml` + env/deploy YAML | `Environment`, `Deployment`, `Service` | `platform-config.ts` (shadow) | `effective-config.json` | **F2 active** |
| Wrangler / `apps/web/wrangler.jsonc` | `Deployment`, `Service` | **Runtime authority** today | generated vars | **High** — do not flip early |
| `packages/config` env.ts / client-env.ts | `Environment`, `Route` | Services, web defaults | generated env | Medium |
| Generated workbench nav | `Workbench`, `Projection` | `apps/web`, projection-engine | workbench slice | **Blocked** on importer reconciliation |

**F3 slice proof (shadow):** `capabilities.json` from Fabric manifests vs subset of `capability-registry.json` — see `pnpm fabric:compile` output; resolver **must not** switch until parity CI is green.
