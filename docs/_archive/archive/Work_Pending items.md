# Work — Pending Items

**Purpose:** Summaries and findings for agent work, with a focused view of **pending items**. The canonical todo/status tables are in [AGENT_WORK_CONSOLIDATED_TABLE.md](./AGENT_WORK_CONSOLIDATED_TABLE.md) and [AGENT_WORK_CONSOLIDATED_TODO_TABLE.md](./AGENT_WORK_CONSOLIDATED_TODO_TABLE.md).

**Last updated:** March 2026.

---

## Summaries

### 1. Consolidated work scope

- **AGENT_WORK_CONSOLIDATED_TABLE.md** — Single table of **50 items** (1–50) plus session work (S1–S8). Columns: **Suggested todo | Present status | Pending action**.
- **AGENT_WORK_CONSOLIDATED_TODO_TABLE.md** — Alternate consolidation with same structure; overlaps with the table above and adds implementation-reference items (BYOM, templates, paywall, etc.).
- **Sources:** AGENTS.md, DONE_AND_PENDING_SUMMARY.md, CONSOLIDATED_WORK_REVIEW.md, CONSOLIDATED_HARDENING_PLAN.md, AGENT_WORKFLOWS_INDEX.md, INTEGRATEWISE_PORTFOLIO.md, SLACK_WORKFLOWS_AND_CONNECTIVITY_PLAN.md, DESIGN_SOURCES_INTEGRATION.md.

### 2. Status legend

| Status                | Meaning                                                                  |
| --------------------- | ------------------------------------------------------------------------ |
| **Wired**             | Implemented and connected; verified in flow.                             |
| **Partial**           | Some pieces done; nav or one path or UI present but not full end-to-end. |
| **Stub**              | Placeholder or schema only; no full implementation.                      |
| **Pending**           | Agreed work; not started or not yet verified.                            |
| **Not started**       | Explicitly not started (e.g. SGA after Automotive).                      |
| **Optional**          | In plan but not required for current phase.                              |
| **Action if exposed** | Do only if condition (e.g. key exposure) applies.                        |

### 3. Recommended execution order

1. **Phase 0 (items 6–10)** — Verify 0.3 content routing; mark Phase 0 done.
2. **Next-phase 1–5** — Fallback domains → Flagship Work → Real flows → Governance UI → Onboarding drives Work.
3. **Hardening A.1 (11)** — MuleSoft Account Success to completion.
4. **Hardening B (15–20)** — Complete 5 departments + nav checklist.
5. **Hardening A.2 (12)** — IntegrateWise Business Ops.
6. **Hardening C (21–28)** — 7 departments + DESIGN_SOURCES_INTEGRATION updates.
7. **D (29–33)** — Flow B queue, Initial Sync, Governance UI, Onboarding → Work, full wiring verification.
8. **A.3–A.4 (13–14)** — Automotive expansion, then SGA when in scope.
9. **CI/quality (35–37)** — Lint, typecheck, tests so commits don’t need `--no-verify`.
10. **Slack (42–46)** — When product prioritizes Slack hub.
11. **E (34)** — Personal view when capacity allows.

---

## Findings

### Status at a glance

| Area                                                          | Status                                      | Note                                                                                                      |
| ------------------------------------------------------------- | ------------------------------------------- | --------------------------------------------------------------------------------------------------------- |
| **Next-phase 1–5**                                            | Pending                                     | Execute in order: fallback domains → Flagship Work → Real flows → Governance UI → Onboarding drives Work. |
| **Phase 0 (workspace robust)**                                | Wired (0.3 Partial)                         | Verify content routing (0.3); then mark Phase 0 done in hardening plan.                                   |
| **First hardening A**                                         | Partial (MuleSoft) / Pending or Stub (rest) | MuleSoft deepest; Business Ops after 5 deps; Automotive/SGA when in scope.                                |
| **5 departments (B)**                                         | Partial                                     | Nav checklist and one Flow A path per department pending.                                                 |
| **7 departments (C)**                                         | Stub                                        | Support through Service Ops; same checklist as B when expanding.                                          |
| **Governance UI / Flow B / Initial Sync / Onboarding → Work** | Pending                                     | D items 29–33; align with next-phase 4 and 5.                                                             |
| **CI/quality**                                                | Pending                                     | Lint, typecheck, tests; fix so commits don’t require `--no-verify`.                                       |
| **Slack**                                                     | Pending                                     | Phases 1–4 (mapping, Workflow endpoints, interactivity, outbound, connector-reduction).                   |

### Single source of truth for todos

- **Todo and status:** Use [AGENT_WORK_CONSOLIDATED_TABLE.md](./AGENT_WORK_CONSOLIDATED_TABLE.md) as the single table for suggested work, present status, and pending action.
- **Update flow:** When completing an item, update its row in the consolidated table and, if applicable, the source doc (e.g. CONSOLIDATED_HARDENING_PLAN, DESIGN_SOURCES_INTEGRATION).

---

## Pending items (by area)

Below are **pending** (or Partial/Stub with pending action) items, grouped for quick reference. Row numbers refer to [AGENT_WORK_CONSOLIDATED_TABLE.md](./AGENT_WORK_CONSOLIDATED_TABLE.md).

### Next-phase (1–5) — all Pending

| #   | Todo                     | Pending action                                                                                                  |
| --- | ------------------------ | --------------------------------------------------------------------------------------------------------------- |
| 1   | Upgrade fallback domains | Add 1–2 real modules per fallback domain; run nav checklist; update DESIGN_SOURCES_INTEGRATION.                 |
| 2   | Flagship Work experience | One department (REVOPS or CUSTOMER_SUCCESS) end-to-end with real data; full AI → review → action → audit.       |
| 3   | Real flows               | One CRM/ERP path + health UI; one doc ingest → Knowledge; AI signals → spine → Work.                            |
| 4   | Governance UI            | Approval queues (Pending/Approved/Rejected), role/domain routing, audit log view; wire BFF + api-client.        |
| 5   | Onboarding drives Work   | Who/Why + domain → initial domain, recommended connectors, first Work modules; Getting Started → hydrated Work. |

### Phase 0 — one Partial

| #   | Todo                  | Pending action                                                                                               |
| --- | --------------------- | ------------------------------------------------------------------------------------------------------------ |
| 8   | Content routing (0.3) | Audit in-scope routes; fix 404/blank; ensure DOMAIN_CONTENT_MAP and role-domain modules cover all nav items. |

### Hardening A (11–14)

| #   | Todo                       | Pending action                                                                                             |
| --- | -------------------------- | ---------------------------------------------------------------------------------------------------------- |
| 11  | MuleSoft Account Success   | Complete end-to-end flow with real data; verify all 18 views and spine cs.\*; mark done in hardening plan. |
| 12  | IntegrateWise Business Ops | After 5 deps; run IntegrateWise on-platform; verify 12 deps and spine.                                     |
| 13  | Automotive expansion       | Add industry schema, connectors, Loader/Normalizer entity types; extend Spine and Depth Matrix.            |
| 14  | SGA Automobiles            | After Automotive; onboard SGA; full experience end-to-end.                                                 |

### Hardening B (15–20) — all Partial

| #     | Todo                                  | Pending action                                                                                                  |
| ----- | ------------------------------------- | --------------------------------------------------------------------------------------------------------------- |
| 15–19 | Sales, CS, RevOps, Marketing, Finance | Complete nav checklist; verify one connector path end-to-end per department; update DESIGN_SOURCES_INTEGRATION. |
| 20    | Nav checklist for all 5               | Run checklist for each of 5 deps; update DESIGN_SOURCES_INTEGRATION status.                                     |

### Hardening C (21–28) — all Stub

| #     | Todo                                                                | Pending action                                                                                      |
| ----- | ------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------- |
| 21–27 | Support, Engineering, Product, Legal, HR, Supply Chain, Service Ops | Add nav, modules, ContentRouter entry, connector + entity types; update DESIGN_SOURCES_INTEGRATION. |
| 28    | DESIGN_SOURCES_INTEGRATION                                          | Update doc as each of 7 deps is completed.                                                          |

### D — Other roadmap (29–33)

| #   | Todo                         | Pending action                                                                    |
| --- | ---------------------------- | --------------------------------------------------------------------------------- |
| 29  | Flow B — Knowledge queue     | Wire ingestion to Knowledge queue; tenant-scoped consumer; document entry points. |
| 30  | Initial Sync post-onboarding | After initialize, trigger initial sync per connected app.                         |
| 31  | Governance UI                | Same as next-phase #4.                                                            |
| 32  | Onboarding drives Work       | Same as next-phase #5.                                                            |
| 33  | Full wiring verification     | Execute full HARDENING_AND_WIRING checklist; mark all steps.                      |

### CI / quality (35–37)

| #   | Todo      | Pending action                                                             |
| --- | --------- | -------------------------------------------------------------------------- |
| 35  | Lint      | Add eslint config to failing packages; fix lint errors.                    |
| 36  | Typecheck | Fix tsconfig/type errors in lib, db, web.                                  |
| 37  | Tests     | Add DB mocks or fixtures for govern, normalizer, think; get tests passing. |

### Slack (42–46)

| #     | Todo                                         | Pending action                                                     |
| ----- | -------------------------------------------- | ------------------------------------------------------------------ |
| 42    | Tenant ↔ Slack mapping                       | Document where to store slack_workspace_id per tenant.             |
| 43    | Slack Workflow Builder endpoints             | Implement POST endpoints; document public URLs and payload shapes. |
| 44–46 | Interactivity, outbound, connector-reduction | Per Slack plan phases 2–4.                                         |

### Wiring roadmap (47–50)

| #     | Todo                                | Pending action                                            |
| ----- | ----------------------------------- | --------------------------------------------------------- |
| 47    | Workspace robust                    | Verify and mark 0.1–0.5 done in hardening plan.           |
| 48–49 | Phase 1 (5 deps), expand to 12 deps | Complete items 15–20; then 21–28.                         |
| 50    | Full wiring verification            | Same as item 33; run full HARDENING_AND_WIRING checklist. |

---

## Key docs

| Doc                                                                                          | Purpose                                                                          |
| -------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------- |
| [AGENT_WORK_CONSOLIDATED_TABLE.md](./AGENT_WORK_CONSOLIDATED_TABLE.md)                       | Single table: 50 items + S1–S8; status legend; execution order; source doc list. |
| [AGENT_WORK_CONSOLIDATED_TODO_TABLE.md](./AGENT_WORK_CONSOLIDATED_TODO_TABLE.md)             | Alternate consolidation with implementation-reference items.                     |
| [DONE_AND_PENDING_SUMMARY.md](./DONE_AND_PENDING_SUMMARY.md)                                 | Done vs pending summary; quick links.                                            |
| [AGENTS.md](../AGENTS.md)                                                                    | Next-phase priorities, invariants, Cursor instructions.                          |
| [architecture/CONSOLIDATED_HARDENING_PLAN.md](./architecture/CONSOLIDATED_HARDENING_PLAN.md) | 24-item hardening checklist (Phase 0, A–E).                                      |
| [architecture/DESIGN_SOURCES_INTEGRATION.md](./architecture/DESIGN_SOURCES_INTEGRATION.md)   | 12×11 department/industry status; nav checklist.                                 |
| [architecture/HARDENING_AND_WIRING.md](./architecture/HARDENING_AND_WIRING.md)               | Wiring and hardening checklist.                                                  |
| [CONSOLIDATED_WORK_REVIEW.md](./CONSOLIDATED_WORK_REVIEW.md)                                 | Code changes by theme; summary table; next-phase.                                |

---

_Summaries and findings; canonical status and todos live in AGENT_WORK_CONSOLIDATED_TABLE.md. Update this file when execution order or pending groupings change._
