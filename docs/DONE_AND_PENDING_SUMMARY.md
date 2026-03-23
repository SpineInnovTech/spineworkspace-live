# Done and Pending — Summary

Single reference for what's done vs pending. **Last updated:** March 23, 2026 (post-schema-wiring commit).

**Full consolidated table:** [AGENT_WORK_CONSOLIDATED_TABLE.md](AGENT_WORK_CONSOLIDATED_TABLE.md) | **Replan TODO:** [REPLAN_TODO.md](REPLAN_TODO.md)

---

## Done (recent / this session)

### Schema-Driven Architecture Wiring (committed 2fdb57c)

| Area | What's done |
|------|-------------|
| **DOMAIN_SPINE_CONFIG** | 12 departments with entity_types and priority_fields; 11 industry overrides |
| **SchemaAccessor** | Service-side schema resolution with caching; stage helpers (S3 Filter, S5 Extract, S6 Validate) |
| **BFF Transform Layer** | Technical names → organic UI labels; `schemaToUISections()`, `transformEntityForUI()`, `buildDashboardView()` |
| **Normalizer Integration** | S3 (Filter), S5 (Extract), S6 (Validate) stages use schema; schema-driven entity filtering and field pruning |
| **Schema-Driven UI** | `SchemaSection`, `SchemaDashboard` components; `useSchemaDashboard` hook |
| **Architecture Docs** | `SCHEMA_DRIVEN_ARCHITECTURE.md`, `SCHEMA_WIRING_IMPLEMENTATION.md` |

**Principle:** Schema is Backend IP — Frontend NEVER sees entity_type or field names.

### §17 Flow C and Intelligence (committed cb96deb)

| Area                                 | What's done                                                                                               |
| ------------------------------------ | --------------------------------------------------------------------------------------------------------- |
| **§17.1 link_knowledge_ui consumer** | `getTenantLinkKnowledgeToEntity360`; Entity 360, Think, Twin gated by onboarding choice                   |
| **§17.2 Flow C approval gate**       | `approval_status` on triage_results; PATCH /v1/triage/:id; Memory Consolidator `fetchApprovedTriageItems` |
| **§17.3 Two spaces**                 | GET /v1/knowledge/inbox (triage); Search = compounding                                                    |
| **§17.4 Think → actions**            | Think queue persists proposals with requires_approval to Supabase actions                                 |
| **§17.5 Strategic Hub**              | GET /api/v1/workspace/goals; StrategicHubView; strategic-hub module                                       |
| **§17.6 Twin Library-only**          | Twin endpoints call getLinkKnowledgeUI; link_knowledge_ui in response                                     |

### Earlier (OpenRouter, MCP, Cursor)

| Area                    | What's done                                                                                                   |
| ----------------------- | ------------------------------------------------------------------------------------------------------------- |
| **OpenRouter SDK**      | `@openrouter/sdk` in `packages/lib`; `createOpenRouterFromEnv(env)`; exported from `@integratewise/lib`.      |
| **Domains**             | App = **app.integratewise.ai**, Marketing = **integratewise.ai**                                              |
| **MCP (IntegrateWise)** | `docs/MCP_ACTIVATION_AND_TESTING.md`; MCP API key via Bearer + x-tenant-id                                    |
| **Cursor workspace**    | `docs/CURSOR_WORKSPACE_SETUP.md`; `docs/CURSOR_DEVELOPMENT_BEST_PRACTICES.md`; lefthook; `.vscode/tasks.json` |

### Latest wiring and consolidation updates (current repo state)

| Area                        | What's done                                                                                                                                            |
| --------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **Spine routing**           | Primary write path is `POST /v1/spine/{entity_type}` with legacy `/api/write` compatibility; mapped schema-table upserts with PK mapping are in place. |
| **Normalizer publish path** | Sectorize + normalizer-accelerator publish `{ tenant_id, entities, trace_id }` to routed Spine endpoint.                                               |
| **Think accelerators**      | Health/churn accelerators call Python Intelligence API paths in active flow.                                                                           |
| **Knowledge embeddings**    | Active ingestion uses real provider embeddings (OpenAI/OpenRouter).                                                                                    |
| **Connector execution**     | `POST /api/v1/connector/execute` route exists for governed write-back + re-ingest.                                                                     |
| **Connector sync adapters** | 18 real-API sync adapters are exported (`packages/connectors/src/sync-adapters.ts`).                                                                   |
| **Billing UI pickup**       | Billing hook + paywall components + entitlements helper + test setup are present in active `apps/web/src`.                                             |

---

## Pending (high level)

### 1. Intelligence Layer Activation (NEW)

Activate the full intelligence loop: **Entity 360 → THINK → GOVERN → HITL → ACT → ADJUST → Audit/Evidence**

| # | Item | Status | Action |
|---|------|--------|--------|
| 1.1 | **Signals ingestion** | Pending | Wire Normalizer S8 (sectorize) → Signal queue; store signals in `signals` table with `entity_type`, `entity_id`, `signal_type`, `severity`, `confidence` |
| 1.2 | **Evidence refs loading** | Pending | THINK produces `evidence_refs` linking proposals to: spine signals, context artifacts (Flow B), AI sessions; persist to `evidence_refs` table |
| 1.3 | **Entity 360 fusion** | Pending | `fuseSources()` fetches Spine + Knowledge + Signals; produces unified view for THINK reasoning |
| 1.4 | **THINK → Proposal** | Pending | THINK consumes Entity 360; produces `action_proposals` with `requires_approval`, `confidence`, `evidence_refs[]` |
| 1.5 | **GOVERN gate** | Partial | Policy check on proposals; route to HITL if `requires_approval` or policy denies |
| 1.6 | **HITL queue UI** | Pending | Approval queue UI (Pending/Approved/Rejected); role/domain routing; audit trail |
| 1.7 | **ACT execution** | Partial | Execute approved actions via connectors; write-back to Spine; emit audit events |
| 1.8 | **Evidence Drawer** | Pending | UI component showing evidence for any AI recommendation; fetches `evidence_refs` by `proposal_id` |
| 1.9 | **ADJUST feedback** | Pending | Capture outcome of actions; feed back to THINK for learning |
| 1.10 | **Audit trail** | Pending | Full audit log: Signal → Proposal → Approval → Action → Outcome |

### 2. §17 remaining (P2)

| Item                        | Action                                                |
| --------------------------- | ----------------------------------------------------- |
| **§17.7** Slack Flow C path | Slack app for session summaries; emoji → PATCH triage |
| **§17.8** Analytics wiring  | Verify frontend → analytics; RUM collection           |

### 3. Immediate (before next deploy)

| #   | Todo              | Action                                                       |
| --- | ----------------- | ------------------------------------------------------------ |
| 1   | Run migration 058 | Apply `058_triage_approval_status.sql` on triage DB          |
| 2   | Inbox UI          | Wire TriageView Approve/Discard/Defer → PATCH /v1/triage/:id |
| 3   | Strategic Hub     | Verify spine.goal/spine.metric schema and Accept-Profile     |

### 4. Next-phase priorities (AGENTS.md / ENGINEERING_COPILOT)

Execute in order of impact:

1. **Upgrade fallback domains** — First 1–2 real modules per fallback domain (e.g. Incident Queue, Invoice Approvals); wire via nav checklist; update design doc.
2. **Flagship Work experience** — REVOPS or CUSTOMER_SUCCESS end-to-end with real data (Flow A/B/C); one full AI recommendation → review → action flow with audit.
3. **Real flows** — One CRM/ERP path (auth→sync→spine→Work) + health UI; one doc type (e.g. PDF) ingest→extract→Knowledge/analytics; AI summaries/signals → spine → Work.
4. **Governance UI** — Approval queues, Pending/Approved/Rejected, role/domain routing, audit log view.
5. **Onboarding drives Work** — Who/Why + domain → initial domain, recommended connectors, first Work modules; Getting Started → hydrated Work view.

### 5. Consolidated hardening plan (24 items)

**Phase 0 (prerequisite):** Workspace robust first

- 0.1 Two-view model
- 0.2 Nav from tenant config
- 0.3 Content routing (no 404/blank for in-scope routes)
- 0.4 Shell and layout
- 0.5 Workspace wiring (frontend → Gateway → BFF, x-tenant-id, x-view-context)

**A. First hardening (4):** MuleSoft Account Success, IntegrateWise Business Ops, Automotive expansion, SGA Automobiles.

**B. Workspace hardening — 5 departments (6):** Sales, CS, RevOps, Marketing, Finance + nav checklist.

**C. Workspace hardening — 7 departments (8):** Support, Engineering, Product, Legal, HR, Supply Chain, Service Ops + DESIGN_SOURCES_INTEGRATION.

**D. Other (5):** Flow B Knowledge queue, Initial Sync post-onboarding, Governance UI, Onboarding drives Work, full wiring verification.

**E. Optional (1):** Personal view hardening.

_Source:_ `docs/architecture/CONSOLIDATED_HARDENING_PLAN.md`.

### 6. Pre-existing CI / quality (AGENTS.md)

- **Lint:** Some packages (e.g. connectors, types, lib) fail: missing `eslint.config.*` or `eslint-config-prettier`.
- **Typecheck:** Failures in several packages (e.g. lib, db, web tsconfig); not caused by OpenRouter SDK.
- **Tests:** Several services (govern, normalizer, think) have failures due to missing DB mocks.
- **Commits:** Recent security fix commit and push used `--no-verify` to bypass hooks until lint/typecheck are fixed.

### 7. Security follow-up

- **Rotate OpenRouter API key** if it was ever committed or shared; use only in local `.env` / `.dev.vars` or Wrangler secrets.

---

## Quick links

| What                           | Where                                              |
| ------------------------------ | -------------------------------------------------- |
| **Replan TODO (flow-aligned)** | **docs/REPLAN_TODO.md**                            |
| **Full agent work table**      | **docs/AGENT_WORK_CONSOLIDATED_TABLE.md**          |
| **Schema Architecture**        | **docs/SCHEMA_DRIVEN_ARCHITECTURE.md**             |
| Flow spec §17                  | `docs/FULL_DATA_FLOW_SPEC.md`                      |
| Completeness audit             | `docs/END_TO_END_COMPLETENESS_AUDIT.md`            |
| Architecture, quick start      | `CLAUDE.md`                                        |
| Agent instructions, next-phase | `AGENTS.md`                                        |
| Hardening 24-item checklist    | `docs/architecture/CONSOLIDATED_HARDENING_PLAN.md` |
| Cursor hooks, rules, MCP       | `docs/CURSOR_DEVELOPMENT_BEST_PRACTICES.md`        |
| Doc index                      | `docs/README.md`                                   |
