# Configuration Fabric — codebase alignment

**Status:** EVIDENCE MAP — updated with implementation plan  
**Plan:** `docs/canon/CONFIGURATION-FABRIC-IMPLEMENTATION-PLAN.md`

Authority today is **split** across YAML slice, JSON registries, TOML, TypeScript catalogs, Wrangler, `packages/config` env helpers, D1 tenant config, and generated workbench artifacts. The Fabric **converges** these without a big-bang rewrite.

---

## Phase vs repository (snapshot)

| Phase | Target | Repo today | Gap / next action |
| --- | --- | --- | --- |
| **0** | UAT cert independent of Fabric | `main` certification on code SHA | Keep fabric PRs off cert branch |
| **F0** | Manifest contract | `config/schemas/manifest-envelope.v1.schema.json`, `config/examples/*` | Schemas for 10 fundamental kinds; ID/semver rules |
| **F1** | Single compiler + hash + provenance | `packages/config/src/platform-config.ts`; `pnpm fabric:compile` (bootstrap) | Full pipeline in `packages/config-fabric/`; CI gate |
| **F2** | Env/service/route SSOT | `config/base.yaml`, `environments/*` (`identity`, `vault`, `context`), `services/*`, `deployments/*`; `resolveSpineVaultContext()` | Add `bindings`, `infrastructure`, `projections.*.coverage`; wire compiler → Wrangler; equivalence diff vs `env.ts` / client-env |
| **F3** | Semantic capability plane | `packages/capability/src/resolver.ts`, `config/capabilities/*`, `validate-capability-registry.mjs` | Feed resolver from compiled index; YAML manifests for MCP/host |
| **F4** | Policy refs | `services/govern/` | Pilot `Policy` kind; remove one scattered role branch |
| **F5** | Agents/skills/models | `model-routing.toml`, `config/profiles/*.json` | Manifest migration after F3 |
| **F6** | Workbench `extends` | `packages/workbench-config`, D1 `tenant_spine_config`, view registry | **Blocked** on spreadsheet/importer reconciliation |
| **F7** | Workflows YAML | Hermes in code; `config/examples/workflow.*` | Generic engine loader |
| **F8** | Legacy retirement | `mcp-global.json`, etc. still **source** | Generate-only after equivalence |

---

## Already aligned with doctrine

| Concern | Location |
| --- | --- |
| Capability intent, no silent fallback | `packages/capability/src/resolver.ts` |
| Tenant spine config (runtime bind) | `services/gateway/src/workspace-spine.ts`, D1 `tenant_spine_config` |
| Server env discipline | `packages/config/src/env.ts` |
| URL / domain estate (marketing vs work) | `packages/workbench-config`, apps/marketing middleware |
| Registry cross-check (partial) | `scripts/validate/validate-capability-registry.mjs` |
| Architecture direction (docs) | ADR-2026-10-06-01, `CONFIGURATION-FABRIC-CONTRACT.md` |

---

## Highest drift (address in F2–F3 first)

1. **Dual URL authority:** Fabric YAML vs Wrangler / `NEXT_PUBLIC_*` / `client-env.ts`.  
2. **Dual catalog authority:** JSON registries vs TS `packages/capability` catalog (CI build debt).  
3. **No EffectiveConfig artifact** in deploy or certification traces.  
4. **MCP / host** multiple shapes and client-specific configs (AGENTS.md L1 registry vs audit findings).

---

## Authority model (target)

| Concern | Best authority |
| --- | --- |
| Tool, host, capability, skill, workflow **definitions** | Git manifests (+ future registry UI with same schema) |
| Tenant selections, enabled modules | Spine / `tenant_spine_config` |
| Observed fields, completeness | Spine runtime registry |
| Work, runs, receipts, sessions | Runtime stores |
| Governance decisions, audit | Govern + audit stores |
| Compiled env + tenant **allowed** overlays | Effective-config artifact (hash-addressed) |

---

## Diagram: today vs target

```text
TODAY (split)
─────────────
config/base.yaml ──► platform-config (F1 bootstrap)
config/capabilities/*.json ──► validate script + MCP + web
packages/capability/resolver ◄── D1 / API / TS catalog
Wrangler + client-env.ts ──► live URLs
workbench-config (generated) ──► UI

TARGET (single compile path)
────────────────────────────
Definitions (Git/registry)
        │ compile (F1)
        ▼
EffectiveConfig (configSha)
        │ bind tenant (Spine)
        ▼
Generic engines + generated Wrangler/Next/MCP projections
```

---

## Traceability

Each migrated island requires: schema slice, compiler slice, consumer switch, equivalence proof, `docs/TRACEABILITY.md` row (see contract migration discipline).
