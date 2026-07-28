# IntegrateWise Implementation Lineup

_Derived from codebase audit against Final Canonical Model (23-table Spine)_

---

## ✅ EXISTING & WORKING

| Canonical Component                        | Status        | Location                                   |
| ------------------------------------------ | ------------- | ------------------------------------------ |
| **Connectors** (5 registries scaffolded)   | ✅ Scaffolded | `packages/connectors/src/`                 |
| **Gateway** (Ingress + TenantGate)         | ✅ Built      | `services/gateway/src/`                    |
| **Loader Runtime**                         | ✅ Built      | `services/loader/src/`                     |
| **Normalizer + Triage**                    | ✅ Built      | `services/normalizer/src/`                 |
| **Core Spine Schema** (23 tables)          | ✅ Documented | `docs/platform/CANONICAL_MODEL.md`         |
| **Projection Engine** (types, interfaces)  | ✅ Scaffolded | `packages/projection-engine/src/`          |
| **Capability Engine**                      | ✅ Built      | `packages/core/capability-engine/`         |
| **Capability Registry**                    | ✅ Built      | `packages/core/capability-registry/`       |
| **Execution Orchestrator**                 | ✅ Built      | `packages/core/execution-orchestrator/`    |
| **Workflow Router**                        | ✅ Built      | `packages/core/workflow-router/`           |
| **Governance** (policy engine, guardrails) | ✅ Built      | `packages/governance/src/`                 |
| **Hermes Runtime**                         | ✅ Built      | `services/hermes/src/`                     |
| **MCP Server**                             | ✅ Built      | `services/mcp-server/src/`                 |
| **Unified Registry Schema**                | ✅ Documented | `docs/platform/UNIFIED_REGISTRY_SCHEMA.md` |
| **Marketing Site**                         | ✅ Deployed   | `integratewise.ai`                         |

---

## 🔴 MISSING — BLOCKERS FOR GO-LIVE

| #   | Component                                                           | Canonical Spec                         | Effort | Priority |
| --- | ------------------------------------------------------------------- | -------------------------------------- | ------ | -------- |
| 1   | **Neon/D1 Schema** — 23 tables + migrations                         | CANONICAL_MODEL.md § Spine Tables      | 3 days | P0       |
| 2   | **Projection Engine Core** — materialization, invalidation, caching | CANONICAL_MODEL.md § Projection Engine | 5 days | P0       |
| 3   | **Twin Orchestrator** — per-object activation, context assembly     | CANONICAL_MODEL.md § Twin              | 4 days | P0       |
| 4   | **Chat AI** — Flow C entry point, Triage bridge                     | CANONICAL_MODEL.md § Chat AI           | 3 days | P0       |
| 5   | **Evidence Tables** — `source_links`, `intelligence_evidence`       | CANONICAL_MODEL.md § Evidence Chain    | 2 days | P0       |
| 6   | **Continuity Fabric** — 17-stage loop, OODA, memory persistence     | CANONICAL_MODEL.md § Continuity        | 4 days | P1       |
| 7   | **Sync + Reconciliation** — Spine↔External, drift detection         | CANONICAL_MODEL.md § Sync              | 3 days | P1       |
| 8   | **Capability Fabric Wiring** — registry→engine→orchestrator→gateway | CANONICAL_MODEL.md § Capability Fabric | 2 days | P1       |
| 9   | **Environment Variables** — 24 keys across Doppler/Vercel/CF        | deployment docs                        | 1 day  | P0       |

---

## 🟡 PARTIAL — NEEDS COMPLETION

| Component                        | Gap                                                | Effort |
| -------------------------------- | -------------------------------------------------- | ------ |
| **Workbench Shell**              | Being built separately (excluded from this lineup) | —      |
| **Gateway→Normalizer wiring**    | Flow routing exists but Normalizer not called      | 1 day  |
| **Normalizer→Spine writers**     | Triage exists but governed writers incomplete      | 2 days |
| **Loader→Flow A/B/C/D**          | Loader built; flow dispatch needs wiring           | 1 day  |
| **Governance→Hermes→Execution**  | Policy engine built; Hermes handoff needs wiring   | 1 day  |
| **Connector Schema Algorithm**   | Registry exists; versioning algorithm missing      | 2 days |
| **Phase 1–6 Registry Migration** | Schema documented; migrations not executed         | 3 days |

---

## 📋 IMPLEMENTATION ORDER (Critical Path)

```
WEEK 1 (Go-Live Blockers)
├── Day 1-3: Neon/D1 23-table schema + migrations
├── Day 1-2: Environment variables (24 keys) — parallel
├── Day 3-5: Projection Engine core (materialization, caching, invalidation)
├── Day 3-5: Evidence tables (source_links, intelligence_evidence) — parallel
├── Day 4-7: Twin Orchestrator (per-object activation, context assembly)
├── Day 5-7: Chat AI (Flow C entry, Triage bridge) — parallel
└── Day 6-8: Sync + Reconciliation (drift detection, Spine↔External)

WEEK 2 (Platform Completeness)
├── Day 8-10: Capability Fabric wiring (registry→engine→orchestrator→gateway)
├── Day 8-10: Continuity Fabric (17-stage loop, OODA, memory)
├── Day 9-10: Connector Schema Algorithm (versioning, diffing)
├── Day 10-12: Phase 1–6 Registry migrations (execute)
├── Day 10-11: Gateway→Normalizer→Spine writers (complete wiring)
├── Day 11-12: Loader→Flow A/B/C/D dispatch (complete wiring)
└── Day 11-12: Governance→Hermes→Execution handoff (complete wiring)

WEEK 3 (Hardening)
├── Integration testing across all flows
├── Load testing (Spine, Projection Engine, Twin)
├── Security review (tenant isolation, secrets, audit trails)
└── Documentation sync (API docs, runbooks)
```

---

## 🏗️ ARCHITECTURAL DECISIONS NEEDED

| Decision                | Options                                              | Recommendation                                                            |
| ----------------------- | ---------------------------------------------------- | ------------------------------------------------------------------------- |
| Neon vs D1 for Spine    | Neon (Postgres) for core, D1 (SQLite) for edge cache | Neon primary, D1 read replicas                                            |
| Projection invalidation | Event-driven (KV) vs poll-based                      | Event-driven via Cloudflare Queues                                        |
| Twin context window     | Full entity graph vs curated slices                  | Curated slices (evidence + linked records)                                |
| Chat AI model           | OpenAI via gateway vs local                          | Gateway-routed (provider-neutral)                                         |
| Evidence storage        | JSON in Neon vs separate D1 table                    | Neon `jsonb` for `source_links`, Neon `jsonb` for `intelligence_evidence` |

---

## 📦 DELIVERABLE CHECKLIST

- [ ] Neon schema deployed (23 tables, indexes, RLS policies)
- [ ] Projection Engine materializes views on write + invalidates on change
- [ ] Twin activates on click, assembles context in <500ms
- [ ] Chat AI accepts prompts, routes to Flow C, surfaces Triage candidates
- [ ] Evidence chain complete: source_links → intelligence_evidence → governance
- [ ] Continuity loop runs 17 stages, persists memory, compounds knowledge
- [ ] Sync engine detects drift, reconciles Spine↔External nightly
- [ ] All 24 env vars populated in Doppler/Vercel/CF
- [ ] Marketing site verified live at integratewise.ai
- [ ] App deployed to Vercel (app.integratewise.ai)

---

_Generated from audit: 2026-07-25_
