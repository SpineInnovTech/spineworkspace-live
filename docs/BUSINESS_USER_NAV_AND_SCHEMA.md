# Business User — Nav Strength & Robust Schema

**Purpose:** Single reference for the **Business User** (Customer Success / Account Success) navigation and schema in IntegrateWise OS. Use this to compare with product screenshots (e.g. from Google Drive) or to align integratewise-ai-workspace / integratewise-os with live.

**Note:** Google Drive links cannot be accessed by the agent. If you have screenshots, compare them to the sections and details below; any gaps can be added to the codebase or this doc.

**Screenshot reference:** Product screenshots (e.g. from `drive-download-20260313T063154Z-3-001`) were copied into the repo as `docs/ref_01.png` … `docs/ref_17.png`. Section 2a below documents the **main app sidebar as shown in those screenshots** (general business/demo view). Section 3 documents the **Account Success Deep Dive** (domain-specific shell when inside Customer Success).

---

## 1. Where the Business User lives

- **Context:** `CTX_CS` (Customer Success). Domain id: `account-success`. Department key: `CUSTOMER_SUCCESS` / `CSM`.
- **Entry points:** (1) Main workspace with context **Customer Success** (Work View); (2) **Deep Dive: Account Success** → full Account Success shell with 6 nav sections and 18 views.
- **Code:** `apps/web/src/components/workspace-shell.tsx` (CTX_CS, deep dive account-success), `apps/web/src/components/domains/account-success/shell.tsx` (nav + views), `apps/web/src/components/sidebar.tsx` (main app Personal / Team / Work View).

---

## 2. Main app sidebar

### 2a. Product screenshots (main app sidebar — from ref_01–ref_17)

The **product screenshots** (IntegrateWise OS demo/general business view) show a **single left sidebar** with these top-level items (no Personal/Team/Work section headers in the screenshot set):

| Order | Label             | Expandable    | Content / sub-views (from screenshots)                                                                                                                                                |
| ----- | ----------------- | ------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1     | Home              | No            | —                                                                                                                                                                                     |
| 2     | Strategic Hub     | No            | Goals, Values, Tools, Marketing, ROI; KPIs (Revenue, Deals Won, Leads, Avg ROI)                                                                                                       |
| 3     | Metrics Dashboard | No            | Business Metrics: MRR, Pipeline, Revenue YTD, Active Projects; Sales Pipeline by Stage; Revenue by Service Tier; Revenue Trend; Deal Win Rate; Team Utilization; AI Business Insights |
| 4     | Brainstorming     | No            | Today’s AI Insights; Brainstorm Sessions; AI-Generated Insights                                                                                                                       |
| 5     | Website Manager   | No            | Pages, Forms, Visitors, HubSpot Sync; page views, conversions, bounce rate                                                                                                            |
| 6     | **CRM**           | Yes (chevron) | **Leads** (Total/New/Qualified/Converted); **Sales Pipeline** (Discovery, Qualification, Proposal, Negotiation; Total/Weighted Pipeline, Open Opportunities, Avg Deal Size)           |
| 7     | **Marketing**     | Yes (chevron) | **Content Library** (Total Content, Published, Views, Shares; Articles, Videos, Ebooks, etc.)                                                                                         |
| 8     | Products          | No            | —                                                                                                                                                                                     |
| 9     | Services          | No            | —                                                                                                                                                                                     |
| 10    | Sales Hub         | No            | —                                                                                                                                                                                     |
| 11    | **Clients**       | Yes (chevron) | (Sub-items not shown in the screenshot set.)                                                                                                                                          |
| 12    | Tasks             | No            | —                                                                                                                                                                                     |
| 13    | Knowledge Hub     | No            | —                                                                                                                                                                                     |

**Source:** Extracted from `docs/ref_01.png` … `docs/ref_17.png`. This is the **general business/demo** sidebar. It may correspond to a different domain or route than the CTX_CS Work View below; align code or doc so both are clearly scoped.

### 2b. Code-derived main app sidebar (CTX_CS)

When the user is in the **main workspace** with context **Customer Success**, the **code** defines three sections:

| Section            | Items (modules)                                                                                             |
| ------------------ | ----------------------------------------------------------------------------------------------------------- |
| **Personal View**  | Personal Dashboard (deep dive), Tasks, Calendar, Notes, Profile                                             |
| **Team View**      | Team, Meetings, Knowledge Space, Projects                                                                   |
| **Work View (CS)** | Home, Accounts, Contacts, Meetings, Docs, Tasks, Calendar, Risks, Expansion, Analytics, Workflows, Projects |

**Source:** `workspace-shell.tsx` → `CTX_MODULES.CTX_CS`; `sidebar.tsx` → SectionHeader "Personal View" / "Team View" / "Work View (ctxInfo.label)", with modules filtered by the list above.

**Reconciliation:** Section 2a (screenshots) and 2b (code) describe different UX shapes. Use 2a to align the **shipped product** with docs; use 2b for the **current code** contract. Product and code should be reconciled so either (i) the app shows the screenshot sidebar for a given context, or (ii) the doc explicitly states which context shows which sidebar.

---

## 3. Account Success Deep Dive — Nav sections and details

When the user opens **Deep Dive: Account Success**, the **DomainSidebar** shows **6 sections** and **18 nav items**. Each item maps to a dedicated view (entity or dashboard).

### Section: (no section — main)

| Id        | Label    | Details                                                                                                                                                                   |
| --------- | -------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| dashboard | **Home** | CSM Home Dashboard: today summary, quick actions, activity feed, readiness bar; uses 16-table CSM intelligence data (account master, tasks, engagement, risks, insights). |

### Section: **Executive**

| Id             | Label                    | Details                                                                                    |
| -------------- | ------------------------ | ------------------------------------------------------------------------------------------ |
| product-client | **Product Intelligence** | Product/client lens: accounts, value streams, total business value, MuleSoft capabilities. |
| company-growth | **Company Growth**       | Company growth lens: value streams, total value delivered, initiatives.                    |

### Section: **Core**

| Id             | Label              | Details                                                                                                              |
| -------------- | ------------------ | -------------------------------------------------------------------------------------------------------------------- |
| account-master | **Account Master** | Account-level master: health score, trend, ARR, renewal, executive sponsors, engagement cadence; 8 accounts (badge). |
| people-team    | **People & Team**  | People/team: CSM assignments, account count, ARR managed, avg health, at-risk count.                                 |

### Section: **Strategy**

| Id                   | Label                | Details                                                                                                                                                                                        |
| -------------------- | -------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| business-context     | **Business Context** | Business context: business model, market position, operating environment, key business challenges, strategic priorities, digital maturity, IT complexity, cloud strategy, data classification. |
| strategic-objectives | **Objectives**       | Strategic objectives: pillar, name, business driver, quantified goal, target date, business value USD, status, progress, linked capabilities/value streams/initiatives.                        |
| stakeholder-outcomes | **Outcomes**         | Stakeholder outcomes: stakeholder type, outcome statement, success metric, baseline/current/target, achievement %, status.                                                                     |
| success-plans        | **Success Plans**    | Success plans: executive summary, plan period, status, strategic objectives count, key initiatives, top risks, next QBR date.                                                                  |

### Section: **Capabilities**

| Id            | Label             | Details                                                                                                                                                                                 |
| ------------- | ----------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| capabilities  | **Capabilities**  | MuleSoft capabilities: domain, current/target maturity, gap, investment, priority, implementation status, business impact.                                                              |
| value-streams | **Value Streams** | Value streams: business process, endpoints, APIs consumed, transaction volume, cycle time (baseline/current/target/reduction), total business value, customer satisfaction, risk level. |
| api-portfolio | **API Portfolio** | API portfolio: API type, monthly transactions, response time, SLA, error rate, uptime, business criticality, health status; 7 items (badge).                                            |

### Section: **Operations**

| Id              | Label              | Details                                                                                                                               |
| --------------- | ------------------ | ------------------------------------------------------------------------------------------------------------------------------------- |
| platform-health | **Health Metrics** | Platform health metrics: category, type, current/target value, thresholds, health status, trend.                                      |
| initiatives     | **Initiatives**    | Initiatives: type, priority, phase, status, investment, expected/realized benefit, payback, success criteria, blockers, days overdue. |
| tasks           | **Tasks**          | Task manager: linked risk/initiative, source, external task id; 3 (badge).                                                            |

### Section: **Risk & Insights**

| Id             | Label              | Details                                                                                                                               |
| -------------- | ------------------ | ------------------------------------------------------------------------------------------------------------------------------------- |
| risk-register  | **Risk Register**  | Risk register: category, impact, probability, risk score/level, mitigation strategy/initiative, target resolution, status; 2 (badge). |
| engagement-log | **Engagement Log** | Engagement log: type, attendees, seniority, topics, action items, sentiment, relationship depth, next steps.                          |
| insights       | **Insights**       | Generated insights: insight text, recommended action, status, linked metric/risk/initiative/objective; 3 (badge).                     |

**Source:** `apps/web/src/components/domains/account-success/shell.tsx` (`navItems` + `renderView` + `viewTitles`). Section labels rendered by `DomainSidebar` from `item.section`.

---

## 4. Robust schema for Business User (CUSTOMER_SUCCESS)

Two layers: **BFF/Spine config** (entity types + priority fields) and **cs.** Supabase tables + **CSM table registry** (seed/UI data).

### 4.1 BFF — DOMAIN_SPINE_CONFIG.CUSTOMER_SUCCESS

**Source:** `services/workflow/src/index.ts` → `DOMAIN_SPINE_CONFIG.CUSTOMER_SUCCESS`.

**Entity types (18):**  
`account`, `contact`, `success_plan`, `ticket`, `engagement`, `contract`, `people_team`, `business_context`, `strategic_objective`, `capability`, `value_stream`, `api_portfolio`, `platform_health_metric`, `initiative`, `risk_register`, `stakeholder_outcome`, `generated_insight`, `task`.

**Priority fields (summary):**

| Entity                 | Key fields                                                                                                                                                                                                                                                          |
| ---------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| account                | health*score, health_score_trend, renewal_risk_level, arr, acv, csm_narrative, contract*\_, renewal\_\_, executive*sponsor*\*, engagement_cadence, last_engagement_date, next_engagement_due, geography, industry_vertical, employee_count, customer_annual_revenue |
| people_team            | accounts_assigned, account_count, total_arr_managed, avg_health_score, at_risk_account_count                                                                                                                                                                        |
| business_context       | business_model, market_position, operating_environment, key_business_challenges, strategic_priorities, digital_maturity, it_complexity_score, legacy_system_count, cloud_strategy, data_classification                                                              |
| strategic_objective    | strategic_pillar, objective_name, business_driver, quantified_goal, target_date, business_value_usd, status, progress_percent, health_indicator, linked_capabilities, linked_value_streams, linked_initiatives                                                      |
| capability             | capability_domain, current_maturity, target_maturity, maturity_gap, gap_status, investment_required, priority, implementation_status, business_impact_status                                                                                                        |
| value_stream           | business*process, integration_endpoints, apis_consumed, annual_transaction_volume, cycle_time*\*, total_business_value, customer_satisfaction, operational_risk_level                                                                                               |
| api_portfolio          | api_type, monthly_transactions, avg_response_time, sla_target, sla_compliance, error_rate, uptime, business_criticality, health_status                                                                                                                              |
| platform_health_metric | metric*category, metric_type, current_value, target_value, threshold*\*, health_status, trend_is_good                                                                                                                                                               |
| initiative             | initiative_type, priority, phase, status, investment_amount, expected_annual_benefit, expected_payback_months, realized_annual_benefit, success_criteria, blockers, days_overdue                                                                                    |
| risk_register          | risk_category, impact, impact_score, probability, risk_score, risk_level, mitigation_strategy, mitigation_initiative, target_resolution_date, status                                                                                                                |
| stakeholder_outcome    | stakeholder_type, outcome_statement, success_metric, baseline_value, current_value, target_value, target_achievement_percent, status                                                                                                                                |
| engagement             | engagement_type, attendees_customer, customer_seniority, topics_discussed, action_items, sentiment, relationship_depth_score, next_steps                                                                                                                            |
| success_plan           | executive_summary, plan_period, plan_status, strategic_objectives_count, key_initiatives, top_3_risks, next_qbr_date                                                                                                                                                |
| generated_insight      | insight_text, recommended_action, status, linked_metric, linked_risk, linked_initiative, linked_objective                                                                                                                                                           |
| ticket                 | severity, priority, category, resolved_at, status                                                                                                                                                                                                                   |
| contract               | end_date, auto_renew, value, payment_terms                                                                                                                                                                                                                          |
| task                   | linked_risk, linked_initiative, source, external_task_id                                                                                                                                                                                                            |

### 4.2 Supabase — cs.\* (MuleSoft Account Success spine)

**Source:** `supabase/migrations/20260313100000_cs_mulesoft_account_success_spine.sql`, [MULESOFT_ACCOUNT_SUCCESS_SPINE.md](MULESOFT_ACCOUNT_SUCCESS_SPINE.md).

**Tables (cs schema):**  
`people_team`, `business_context`, `strategic_objective`, `capability`, `value_stream`, `api_portfolio`, `platform_health_metric`, `initiative`, `stakeholder_outcome`, `engagement_log`, `success_plan`, `task`, `generated_insight`.  
Plus `spine.account` (with Account_Master detail from `20260313200000_spine_account_account_master_detail.sql`).

### 4.3 CSM table registry (seed / UI data)

**Source:** `apps/web/src/components/domains/account-success/csm-intelligence-data.ts` → `CSM_TABLE_REGISTRY`.

**Tables (15):**  
`account_master`, `people_team`, `business_context`, `strategic_objectives`, `capabilities`, `value_streams`, `api_portfolio`, `platform_health`, `initiatives`, `risk_register`, `stakeholder_outcomes`, `engagement_log`, `success_plans`, `task_manager`, `generated_insights`.

Each entry: `idField` + `data` (array). Used by domain data registry and views for consistent IDs and seed data.

---

## 5. Quick comparison checklist (vs screenshots)

When comparing with IntegrateWise OS / ai-workspace screenshots (`docs/ref_01.png` … `ref_17.png`):

- [ ] **Product sidebar (screenshots):** Home, Strategic Hub, Metrics Dashboard, Brainstorming, Website Manager, CRM (Leads, Sales Pipeline), Marketing (Content Library), Products, Services, Sales Hub, Clients, Tasks, Knowledge Hub — see §2a.
- [ ] **Code main sidebar (CTX_CS):** Personal View, Team View, Work View (CS) with Home, Accounts, Contacts, Meetings, Docs, Tasks, Calendar, Risks, Expansion, Analytics, Workflows, Projects — see §2b.
- [ ] **Deep Dive Account Success:** 6 sections — Executive, Core, Strategy, Capabilities, Operations, Risk & Insights.
- [ ] **Executive:** Home, Product Intelligence, Company Growth.
- [ ] **Core:** Account Master, People & Team.
- [ ] **Strategy:** Business Context, Objectives, Outcomes, Success Plans.
- [ ] **Capabilities:** Capabilities, Value Streams, API Portfolio.
- [ ] **Operations:** Health Metrics, Initiatives, Tasks.
- [ ] **Risk & Insights:** Risk Register, Engagement Log, Insights.
- [ ] **Schema:** 18 entity types for CUSTOMER_SUCCESS; priority fields and cs.\* tables as above.

---

**References:** [MULESOFT_ACCOUNT_SUCCESS_SPINE.md](MULESOFT_ACCOUNT_SUCCESS_SPINE.md), [DESIGN_SOURCES_INTEGRATION.md](DESIGN_SOURCES_INTEGRATION.md) § Customer Success, [HAPPY_PATH_WIRING_12_DEPARTMENTS.md](HAPPY_PATH_WIRING_12_DEPARTMENTS.md) §4.
