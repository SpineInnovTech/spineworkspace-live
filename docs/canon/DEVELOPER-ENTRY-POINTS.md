# Developer entry points

**Status:** OPERATIONAL CANON — normative for contributors (what you **should** use)
**Not evidence:** Point-in-time assessments live under `docs/evidence/` only; they do not amend this file.
**Authority:** Product semantics remain in founder canon + ADRs; this file names **where to hook code**
**Gap:** **G-23** — Phase 1 (this map) complete; phases 2–5 remain **OPEN** (see gap register)
**Context (observational):** `docs/evidence/2026-10-07/architecture-discipline-external-assessment.md`

## Principle

```text
Many concepts internally  →  few supported entry points externally
```

Internals (Spine domains, fabric kinds, MCP registry layers, continuity planes) stay deep.
**New product/runtime code should start from a row in the tables below**, not from ad hoc env reads,
duplicate YAML trees, or cross-service table access from `apps/web`.

If you need a new entry point, add it here + a test + a gate (or an ADR) in the same change.

---

## 1. Configuration and URLs

| Task | Use | Package / command | Do not use |
| --- | --- | --- | --- |
| Resolve platform hosts for an env | `resolvePlatformConfiguration({ spineEnv, deployment, configRoot? })` | `@spineworkspace/config` | Hardcoded `*.spineworkspace.com` in app code |
| Deployment env vars from bindings | `toDeploymentEnvVars(resolved)` | `@spineworkspace/config` | Hand-copying wrangler vars |
| Strict compiled URL in Worker/app | `compiledUrlBinding(...)` / `SPINE_URL_BINDINGS_STRICT` | `@spineworkspace/config` `runtime-url-binding` | `process.env` product URLs when strict is on |
| Load pinned EffectiveConfig bundle | `parseEffectiveConfigJson`, `verifyPinnedSha` | `@spineworkspace/config-fabric` | Re-parsing raw YAML in services |
| Gateway boot slice | `loadEffectiveConfigAtBoot` pattern | `services/gateway/src/effective-config-boot.ts` | New Workers reading env for platform SSOT |
| Validate fabric + infra gates | `pnpm run fabric:check` | root `package.json` | One-off scripts skipping inventory |
| Repo tree / registry SSOT | Read canon | [`REPO-LAYOUT-CONFIG-MAP.md`](REPO-LAYOUT-CONFIG-MAP.md) | `infrastructure/config/**` as authority |
| Compile / boot doctrine | Read canon | [`CONFIGURATION-PLACEMENT-AND-BOOT-ORDER.md`](CONFIGURATION-PLACEMENT-AND-BOOT-ORDER.md) | Mixing layout rules into boot doc |

---

## 2. Human Workbench (experience)

| Task | Use | Location | Do not use |
| --- | --- | --- | --- |
| Render authorized Work projection | `loadProjectionRoute(...)` | `apps/web/lib/projection-route-loader.ts` | Direct Neon/D1 or gateway table fetches from L1 |
| Work shell / sidebar grammar | L1 components + generated nav | `apps/web/components/l1`, `workbench-config` | New top-level nav areas bypassing projection |
| Edge BFF to gateway | Workbench worker bindings | `services/workbench` | Second backend from browser |
| Session / onboarding cookie | Existing onboarding API + middleware | `apps/web` | Custom auth bypass |

---

## 3. Business context and reads

| Task | Use | Location | Do not use |
| --- | --- | --- | --- |
| Bounded context for UI/Twin | `POST /api/v1/context:fetch` | `services/gateway` | Raw org_memory or tool tables from browser |
| Entity list/get/search | Gateway spine routes / MCP `iw-spine` tools | `services/gateway`, `services/spine` | Supabase-era paths; unscoped queries |
| Projections API | `/api/v1/projections/*` | `services/gateway` `projection-route-loader.ts` | Ad hoc JSON shapes in apps |

Tenant scoping (R20) is mandatory on every query path.

---

## 3b. Infrastructure stores vs provider systems (do not conflate)

| Concern | Plane | Use | Do not use |
| --- | --- | --- | --- |
| Where platform persists relational/cache/blob state | **1 — Infrastructure** | `RelationalStoreAdapter`, `CacheStoreAdapter`, `BlobStoreAdapter` (`@spineworkspace/adapters`) | Customer Supabase/Azure “as the Spine” without ADR + ingest contract |
| Which CRM/ERP/work app a tenant connected | **2 — Source** | `CapabilityIntent`, mapping plane (`tenant_id` + `provider`), connector sync | `if (tenant === X) use HubSpot` in Workbench |
| Account, Work, KPI, Signal | **3 — Canonical** | `@spineworkspace/spine-schema`, projections, gateway context | Provider object names in L1/L2 |

Canon: [ADR-2026-10-07-01](../canonical/adr/ADR-2026-10-07-01-three-adapter-planes-and-store-contracts.md) · gap **G-24**.

---

## 4. Capabilities and execution

| Task | Use | Location | Do not use |
| --- | --- | --- | --- |
| Semantic intent type | `CapabilityIntent` + contracts | `@spineworkspace/capability` | Provider SDK names in Work/Twin UI |
| Resolve binding (server) | Capability resolver + govern prepare | `services/govern`, gateway workbench routes | Direct connector HTTP from UI |
| Human browser prepare/execute | `POST /api/capability/prepare`, `.../execute` | `apps/web/app/api/capability/*` | Nango/connector bypass |
| Runtime execution | Hermes after govern authority | `services/hermes` | “Fire and forget” tool calls |
| Registry SSOT | `config/capabilities/mcp-global.json`, `capability-registry.json` | `config/capabilities/` | `infrastructure/config/mcp/*.yaml` at runtime |

**Closure chain:** prepare → approval (if required) → execute → outcome → evidence → reconciliation → Spine (see [`RUNTIME_FLOWS.md`](RUNTIME_FLOWS.md)).

---

## 5. Governance and proposals

| Task | Use | Location | Do not use |
| --- | --- | --- | --- |
| Prepare capability plan | Govern `/v1/capability/prepare` | `services/govern` | Local approval flags |
| Approvals / authority | Govern `/v1/approvals`, authority endpoints | `services/govern` | Hermes self-authorizing |
| Propose org memory | Triage pipeline (`memory.propose` / MCP) | `services/intelligence`, gateway MCP | Direct `org_memory` writes |

Govern is a **hard gate**: no approval token → no execution.

---

## 6. Memory and continuity

| Task | Use | Location | Do not use |
| --- | --- | --- | --- |
| Org memory writes | Governed promote path | `services/pipeline` memory-promoter | Direct D1 org_memory from agents |
| Personal boundary | Personal surfaces + separate stores | apps Personal routes | Silent promotion to Business Context |
| Agent session handoff | `pnpm continuity:read` / `pnpm continuity:handoff` | [`DEVELOPMENT-AGENT-CONTINUITY.md`](DEVELOPMENT-AGENT-CONTINUITY.md), `docs/continuity/LATEST-HANDOFF.md` | Isolated per-IDE dot-folder memory silos |

Single-function `getBusinessContext()` / `getWork()` **facades are not yet unified** — use gateway projection + context-fetch until G-23 narrows further.

---

## 7. Agents and MCP

| Task | Use | Location | Do not use |
| --- | --- | --- | --- |
| Agent tool surface (product) | `https://mcp.spineworkspace.com/mcp` (`iw-spine`) | MCP gateway worker | Legacy bridge URLs in new code |
| Register MCP server | `config/capabilities/mcp-global.json` + profile projection | `config/` | Hand-editing `.mcp.json` as SSOT |
| Semantic tool names | Capability registry | `config/capabilities/capability-registry.json` | Server names (`hubspot-mcp`) in skills |

---

## 8. Checklist before opening a PR

1. Did you use an entry point above (or extend one with docs + tests)?
2. Did you avoid new authority in `infrastructure/config/` or `configs/`?
3. For URLs: run `check:governed-url-literals` / `fabric:check` when touching bindings.
4. Never reference `infrastructure/config/` from `apps/`, `services/`, or `packages/` — CI: `pnpm run check:developer-entry-points-alignment`.
5. For execution: does the path pass govern + Hermes?
6. For UI: is the surface an authorized projection?

---

## Maintenance

When a facade is promoted (e.g. shared `getEffectiveConfig()` for all Workers), update this file and close the corresponding G-23 sub-item in TRACEABILITY.
