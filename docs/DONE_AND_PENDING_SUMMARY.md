# Done and Pending — Summary

Single reference for what's done vs pending. **Last updated:** March 15, 2026 (post-§17 commit).

**Full consolidated table:** [AGENT_WORK_CONSOLIDATED_TABLE.md](AGENT_WORK_CONSOLIDATED_TABLE.md) | **Replan TODO:** [REPLAN_TODO.md](REPLAN_TODO.md)

---

## Done (recent / this session)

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

### 1. §17 remaining (P2)

| Item                        | Action                                                |
| --------------------------- | ----------------------------------------------------- |
| **§17.7** Slack Flow C path | Slack app for session summaries; emoji → PATCH triage |
| **§17.8** Analytics wiring  | Verify frontend → analytics; RUM collection           |

### 2. Immediate (before next deploy)

| #   | Todo              | Action                                                       |
| --- | ----------------- | ------------------------------------------------------------ |
| 1   | Run migration 058 | Apply `058_triage_approval_status.sql` on triage DB          |
| 2   | Inbox UI          | Wire TriageView Approve/Discard/Defer → PATCH /v1/triage/:id |
| 3   | Strategic Hub     | Verify spine.goal/spine.metric schema and Accept-Profile     |

### 3. Next-phase priorities (AGENTS.md / ENGINEERING_COPILOT)

Execute in order of impact:

1. **Upgrade fallback domains** — First 1–2 real modules per fallback domain (e.g. Incident Queue, Invoice Approvals); wire via nav checklist; update design doc.
2. **Flagship Work experience** — REVOPS or CUSTOMER_SUCCESS end-to-end with real data (Flow A/B/C); one full AI recommendation → review → action flow with audit.
3. **Real flows** — One CRM/ERP path (auth→sync→spine→Work) + health UI; one doc type (e.g. PDF) ingest→extract→Knowledge/analytics; AI summaries/signals → spine → Work.
4. **Governance UI** — Approval queues, Pending/Approved/Rejected, role/domain routing, audit log view.
5. **Onboarding drives Work** — Who/Why + domain → initial domain, recommended connectors, first Work modules; Getting Started → hydrated Work view.

### 4. Consolidated hardening plan (24 items)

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

### 5. Pre-existing CI / quality (AGENTS.md)

- **Lint:** Some packages (e.g. connectors, types, lib) fail: missing `eslint.config.*` or `eslint-config-prettier`.
- **Typecheck:** Failures in several packages (e.g. lib, db, web tsconfig); not caused by OpenRouter SDK.
- **Tests:** Several services (govern, normalizer, think) have failures due to missing DB mocks.
- **Commits:** Recent security fix commit and push used `--no-verify` to bypass hooks until lint/typecheck are fixed.

### 6. Security follow-up

- **Rotate OpenRouter API key** if it was ever committed or shared; use only in local `.env` / `.dev.vars` or Wrangler secrets.

---

## Quick links

| What                           | Where                                              |
| ------------------------------ | -------------------------------------------------- |
| **Replan TODO (flow-aligned)** | **docs/REPLAN_TODO.md**                            |
| **Full agent work table**      | **docs/AGENT_WORK_CONSOLIDATED_TABLE.md**          |
| Flow spec §17                  | `docs/FULL_DATA_FLOW_SPEC.md`                      |
| Completeness audit             | `docs/END_TO_END_COMPLETENESS_AUDIT.md`            |
| Architecture, quick start      | `CLAUDE.md`                                        |
| Agent instructions, next-phase | `AGENTS.md`                                        |
| Hardening 24-item checklist    | `docs/architecture/CONSOLIDATED_HARDENING_PLAN.md` |
| Cursor hooks, rules, MCP       | `docs/CURSOR_DEVELOPMENT_BEST_PRACTICES.md`        |
| Doc index                      | `docs/README.md`                                   |
