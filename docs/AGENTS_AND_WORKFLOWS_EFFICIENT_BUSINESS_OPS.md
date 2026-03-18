# Agents and Workflows for IntegrateWise Efficient Business Ops

**Purpose:** Single reference for how **agents** and **workflows** support **efficient business operations** in IntegrateWise — BizOps, RevOps, and cross-department ops.

**References:** [AGENT_WORKFLOWS_INDEX.md](AGENT_WORKFLOWS_INDEX.md), [HAPPY_PATH_WIRING_12_DEPARTMENTS.md](HAPPY_PATH_WIRING_12_DEPARTMENTS.md), [DEPARTMENTS_INDUSTRIES_SPINE_MODEL.md](DEPARTMENTS_INDUSTRIES_SPINE_MODEL.md).

---

## 1. What “efficient business ops” means here

| Term                       | Scope                                                                                                                                                                                       | Who uses it                                                           |
| -------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------- |
| **BizOps**                 | Cross-functional operations: projects, workflows, KPIs, OKRs, resource allocation, ops metrics, cross-dept initiatives. Spine projection `bizops`; context `CTX_BIZOPS`.                    | Business ops roles, admins; often spans Sales + CS + Finance.         |
| **RevOps**                 | Revenue operations: pipeline, forecast, quota, attribution, campaigns, revenue metrics. Spine config `REVOPS`.                                                                              | RevOps, SalesOps; pipeline visibility and forecasting.                |
| **Efficient business ops** | Getting the right data into Spine → **agents** (Twin, Colony, Brainstorm) suggest or draft actions → **workflows** (approval/HITL, cron, workflow ideas) execute only after human approval. | All 12 departments; BizOps/RevOps/Executive are the main “ops” views. |

**Principle:** Agents and workflows make business ops _efficient_ by: (1) unifying data in the Spine, (2) generating recommendations and drafts (agents), (3) running approval workflows (HITL) so nothing executes without human approval, (4) providing department-specific workflow ideas and accelerators.

---

## 2. Agents that serve efficient business ops

All of these are **tenant-scoped** and go through the Gateway. They are **not** department-specific by route; the _context_ (e.g. `x-view-context: CTX_BIZOPS`, or which Work view the user is in) determines what data they see.

| Agent                        | How it helps business ops                                                                                                                                                         | Route / usage                                                                                                    |
| ---------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------- | ------- | ------ | ------- | ---------- |
| **Twin Agent**               | Proactive suggestions (drift, decisions to review), memory browser, draft-only or approve→execute. Surfaces “what needs attention” and “suggested next steps” for any department. | `GET /api/v1/cognitive/twin/proactive`, `GET /api/v1/cognitive/twin/memories`, `POST /api/v1/cognitive/twin/act` |
| **Agent Colony**             | Orchestrator assigns work to RESEARCH, ANALYST, WRITER, PLANNER, EXECUTOR. Use for complex ops tasks: research → analyze → draft plan → execute (via Govern + ACT).               | `POST /api/v1/agents/colony/run`; single-agent: `GET /api/v1/agents/{research                                    | analyst | writer | planner | executor}` |
| **Brainstorm (Brain Agent)** | Turns sessions (meetings, planning) into key_insights and action_items (task, blog_post, pipeline_update, email_campaign, etc.). Feeds HITL for approval then ACT.                | `POST /api/v1/brainstorm`                                                                                        |
| **HITL / approval**          | Pending actions (from Think, Colony, Brainstorm, or signals) appear in the approval queue; user Approve/Reject → Govern → ACT. Core to “efficient” ops: no autonomous execution.  | `GET/POST /api/v1/cognitive/hitl/queue`; frontend: hitlAction(decision)                                          |
| **Triage** (when ported)     | AI + rule-based classification for support/ops queues; auto-task for urgent. Will support efficient routing and prioritization.                                                   | P1 in [ASSET_MIGRATION_PLAN.md](ASSET_MIGRATION_PLAN.md)                                                         |

**Context:** For BizOps/RevOps, the BFF returns a **projection** (e.g. `GET /api/v1/workspace/projection/bizops` or `projection/revops`) so the Work view and agents operate on the right entity set (projects, workflows, KPIs, pipeline, forecast, etc.).

---

## 3. Workflows that serve efficient business ops

### 3.1 BFF (workflow) service — projections and HITL

| Workflow / endpoint       | Role in business ops                                                                                                                                                                                                                                                                                                       |
| ------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Tenant config**         | `GET /api/v1/workspace/tenant-config` — which departments/domains the tenant has; drives nav and projection.                                                                                                                                                                                                               |
| **Projection**            | `GET /api/v1/workspace/projection/:dept` — Spine data shaped for that department. For **BIZOPS**: entity_types include `project`, `workflow`, `kpi`, `okr`, `cross_dept_initiative`, `resource_allocation`, `ops_metric`, `generated_insight`. For **REVOPS**: pipeline_stage, forecast, quota, account, opportunity, etc. |
| **Dashboard / readiness** | Dashboard and readiness bars by department (e.g. bizops) so ops see status at a glance.                                                                                                                                                                                                                                    |
| **HITL queue**            | Pending actions from any agent or signal; Approve/Reject → Govern → ACT.                                                                                                                                                                                                                                                   |
| **Initialize workspace**  | `POST /api/v1/workspace/initialize` — sets up tenant_spine_config (domains, activeCtx). CTX_BIZOPS maps to departments `['SALES', 'CUSTOMER_SUCCESS', 'FINANCE']` for config.                                                                                                                                              |

**Code:** `services/workflow/src/index.ts` — `DOMAIN_SPINE_CONFIG.BIZOPS`, `DOMAIN_SPINE_CONFIG.REVOPS`, `activeCtxToDepartments`, projection and HITL routes.

### 3.2 Workflow ideas (by department)

Cognitive-brain exposes **workflow ideas** per persona (department). These are _suggested_ workflows (e.g. “Auto-flag at-risk deals”, “Revenue reconciliation”) that can be implemented as cron or event-driven flows; they guide efficient ops.

| Department           | Example workflow ideas (from code)                  |
| -------------------- | --------------------------------------------------- |
| **SALES**            | Auto-flag at-risk deals; pipeline sync to forecast. |
| **REVOPS**           | Revenue reconciliation; attribution refresh.        |
| **CUSTOMER_SUCCESS** | Health score → task; renewal reminder.              |
| **FINANCE**          | Invoice-to-cash reminder; revenue recognition.      |
| **PRODUCT**          | Feedback to roadmap; release health check.          |

**BIZOPS** is cross-functional (SALES + CS + FINANCE in config); BizOps users benefit from workflow ideas across those departments. **Route:** `GET /api/v1/cognitive/insights/workflow-ideas` (via INTELLIGENCE).

### 3.3 Scheduled / cron workflows

| What                  | Service        | Purpose for business ops                                                                                      |
| --------------------- | -------------- | ------------------------------------------------------------------------------------------------------------- |
| **Daily aggregation** | BFF (workflow) | Cron `0 0 * * *` — e.g. analytics rollups; feeds dashboards.                                                  |
| **Connector sync**    | Loader         | Cron `*/5 * * * *` — keep Spine up to date from CRM, billing, etc., so agents and projections see fresh data. |

### 3.4 Accelerators (domain-specific analytics)

Accelerators are **read-only** scoring/analytics APIs that help ops make decisions. They are not “workflows” but feed into workflow ideas and Twin/Colony context.

| Accelerator           | Relevant to             | Route                                                    |
| --------------------- | ----------------------- | -------------------------------------------------------- |
| **health-score**      | CS, RevOps              | `GET /api/v1/intelligence/accelerator/health-score`      |
| **churn-prediction**  | CS, RevOps              | `GET /api/v1/intelligence/accelerator/churn-prediction`  |
| **revenue-forecast**  | RevOps, BizOps, Finance | `GET /api/v1/intelligence/accelerator/revenue-forecast`  |
| **pipeline-velocity** | Sales, RevOps, BizOps   | `GET /api/v1/intelligence/accelerator/pipeline-velocity` |
| **nps-analysis**      | CS, Support             | `GET /api/v1/intelligence/accelerator/nps-analysis`      |
| **data-quality**      | BizOps, RevOps          | `GET /api/v1/intelligence/accelerator/data-quality`      |

**BizOps** (from old repo accelerator-panel): typically `revenue_forecast`, `data_quality`, `pipeline_velocity`. Use in Work views (e.g. BizOps Dashboard, RevOps Shell) for efficient ops.

---

## 4. Spine config for BizOps and RevOps

So agents and workflows have the right entities and fields:

| Department key | Entity types (examples)                                                                                                                                                         | Priority fields (examples)                                                                                                                                                                                       |
| -------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **BIZOPS**     | account, contact, opportunity, task, campaign, activity, **project**, **workflow**, **kpi**, **okr**, cross_dept_initiative, resource_allocation, ops_metric, generated_insight | workflow: workflow_name, status, trigger, steps_count, executions, success_rate, avg_duration; project: project_name, status, owner, budget, progress_percent; kpi: kpi_name, current_value, target_value, trend |
| **REVOPS**     | account, opportunity, contact, activity, campaign, pipeline_stage, forecast, quota, territory, comp_plan, revenue_metric, attribution, segment_rule, generated_insight          | forecast: period, committed, best_case, pipeline, closed, gap_to_target; quota: period, target_amount, attainment_percent; pipeline_stage: stage_name, conversion_rate, avg_days_in_stage                        |

**Code:** `services/workflow/src/index.ts` — `DOMAIN_SPINE_CONFIG.BIZOPS`, `DOMAIN_SPINE_CONFIG.REVOPS`; `DEPARTMENT_TO_CONFIG_KEY` maps LEGAL, HR, PROJECTS to BIZOPS.

---

## 5. Happy path for BizOps / RevOps (summary)

- **RevOps:** Nav: Home, Pipeline, Deals, Accounts, Analytics, Workflows. Happy path: unified pipeline/forecast/risk; AI recommendation in approval queue; weekly forecast review with approve/reject. See [HAPPY_PATH_WIRING_12_DEPARTMENTS.md](HAPPY_PATH_WIRING_12_DEPARTMENTS.md) §3.
- **BizOps:** Cross-cutting; uses `CTX_BIZOPS`; spine projection `bizops`; Ops Command Center, BizOps Today, BizOps Queue, BizOps Decisions (when domain shell is used). Executive view reuses BizOps/analytics and governance.

**Efficient business ops loop:** Data in (connectors) → Spine → Projection (bizops/revops) → **Agents** (Twin, Colony, Brainstorm) suggest/draft → **HITL** (approve/reject) → **ACT** executes → audit visible. All agents and workflows listed above support this loop.

---

## 6. Quick reference

| Need                                      | Use                                                                            |
| ----------------------------------------- | ------------------------------------------------------------------------------ |
| **List of all agent workflows** (no gaps) | [AGENT_WORKFLOWS_INDEX.md](AGENT_WORKFLOWS_INDEX.md)                           |
| **12 departments wiring**                 | [HAPPY_PATH_WIRING_12_DEPARTMENTS.md](HAPPY_PATH_WIRING_12_DEPARTMENTS.md)     |
| **Department × industry Spine model**     | [DEPARTMENTS_INDUSTRIES_SPINE_MODEL.md](DEPARTMENTS_INDUSTRIES_SPINE_MODEL.md) |
| **API routes**                            | [API_ROUTES.md](API_ROUTES.md)                                                 |

This doc is the **agents and workflows** view for **IntegrateWise efficient business ops** (BizOps, RevOps, cross-department). Nothing executes without approval; agents and workflows are the levers for efficiency within that gate.
