# MuleSoft Account Success — Same Spine as Accounts Intelligence

We use **the same spine** for **MuleSoft Account Success** as the **Accounts Intelligence** model (e.g. from the “Accounts Intelligence” reference). No parallel schema; one spine, strict adherence.

**Source of truth for the model:** Accounts Intelligence (Account_Master, People_Team, Business_Context, Strategic_Objectives, MuleSoft Capabilities, Value_Streams, API_Portfolio, Platform_Health_Metrics, Initiatives, Risk_Register, Stakeholder_Outcomes, Engagement_Log, Success_Plan_Tracker, Task_Manager, Generated_Insights).

---

## 1. Entity mapping: Accounts Intelligence (PDF) → Our spine

| Accounts Intelligence (PDF)     | Our spine entity_type    | Our tables / config                                          |
| ------------------------------- | ------------------------ | ------------------------------------------------------------ |
| Account_Master                  | `account`                | account_master; CUSTOMER_SUCCESS priority_fields for account |
| People_Team                     | `people_team`            | people_team; spine_people (033)                              |
| Business_Context                | `business_context`       | business_context; spine_business_context (033)               |
| Strategic_Objectives            | `strategic_objective`    | strategic_objectives; spine_strategic_objectives (033)       |
| MuleSoft_Capabilities           | `capability`             | spine_capabilities (033)                                     |
| Value_Streams                   | `value_stream`           | value_streams; spine_value_streams (033)                     |
| API_Portfolio                   | `api_portfolio`          | api_portfolio; spine_api_portfolio (033)                     |
| Platform_Health_Metrics         | `platform_health_metric` | platform_health_metrics; spine_platform_metrics (033)        |
| Initiatives                     | `initiative`             | initiatives; spine_initiatives (033)                         |
| Technical*Debt*&\_Risk_Register | `risk_register`          | risk_register; spine_technical_debt (033)                    |
| Stakeholder_Outcomes            | `stakeholder_outcome`    | stakeholder_outcomes; spine_stakeholder_outcomes (033)       |
| Engagement_Log                  | `engagement`             | engagement_log; spine_engagements (033)                      |
| Success_Plan_Tracker            | `success_plan`           | success_plan_tracker; spine_success_plans (033)              |
| Task_Manager                    | `task`                   | task_manager; spine tasks                                    |
| Generated_Insights              | `generated_insight`      | generated_insights; spine_generated_insights (033)           |

Contact and contract are in the same spine as `contact` and `contract` where used for Account Success.

---

## 2. Where this is implemented

| Layer                                                | Location                                                                                                                                                                                                                                                                                                                                                                                                                                          |
| ---------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Spine config (entity types + priority fields)**    | `services/workflow/src/index.ts` — `DOMAIN_SPINE_CONFIG.CUSTOMER_SUCCESS`                                                                                                                                                                                                                                                                                                                                                                         |
| **Core schema (normalized tables)**                  | `sql-migrations/002_accounts_intelligence_os.sql`                                                                                                                                                                                                                                                                                                                                                                                                 |
| **Spine tables (tenant-scoped, scope + data JSONB)** | `sql-migrations/033_spine_accounts_intelligence.sql`                                                                                                                                                                                                                                                                                                                                                                                              |
| **Supabase (same spine)**                            | **`supabase/migrations/20260313100000_cs_mulesoft_account_success_spine.sql`** — creates `cs.people_team`, `cs.business_context`, `cs.strategic_objective`, `cs.capability`, `cs.value_stream`, `cs.api_portfolio`, `cs.platform_health_metric`, `cs.initiative`, `cs.stakeholder_outcome`, `cs.engagement_log`, `cs.success_plan`, `cs.task`, `cs.generated_insight`. Requires `tenant_spine_config` (051) and `spine.account` (20260312200000). |
| **Loader / Normalizer**                              | Map MuleSoft (and Salesforce) connector output to these entity types and canonical fields only; strict schema.                                                                                                                                                                                                                                                                                                                                    |

**Applying in Supabase:** Run migrations in order: `20260312100000_tenant_spine_config.sql` → `20260312200000_adaptive_spine_12x11_full.sql` → `20260313100000_cs_mulesoft_account_success_spine.sql` → `20260313200000_spine_account_account_master_detail.sql` (extends `spine.account` to Account_Master-level detail) → `20260313300000_seed_integratewise_workspaces.sql` (seeds `integratewise-business` and `integratewise-ai-workspace-temp` with same spine). Same spine is then available in Supabase.

**Seeded workspaces (same spine):** `integratewise-business` (manage IntegrateWise business / dogfooding) and `integratewise-ai-workspace-temp` (temp workspace with same spine). Both have the same `domains` (all 12 departments), `industry` SAAS_TECH, and full Account Success / MuleSoft spine.

---

## 3. Key account fields (aligned with PDF)

Account_Master-style fields in our spine for `account`: health_score, health_score_trend, health_score_change, renewal_risk_level, arr, acv, csm_narrative, contract_type, contract_start_date, contract_end_date, renewal_date, days_to_renewal, executive_sponsor_customer, executive_sponsor_mulesoft, customer_annual_revenue, employee_count, geography, industry_vertical, industry_sub_sector, engagement_cadence, last_engagement_date, next_engagement_due. Plus identifiers and data_source/modified_by where applicable.

---

## 4. References

- **Product emphasis (CSM, Salesforce, MuleSoft):** [PRODUCT_ARCHITECTURE_FROM_CODE.md](PRODUCT_ARCHITECTURE_FROM_CODE.md) §2 — Frontline leads, CSM/Account Success, Salesforce and MuleSoft.
- **12×11 and CUSTOMER_SUCCESS:** [PRODUCT_ARCHITECTURE_FROM_CODE.md](PRODUCT_ARCHITECTURE_FROM_CODE.md) §7.1; [HAPPY_PATH_WIRING_12_DEPARTMENTS.md](HAPPY_PATH_WIRING_12_DEPARTMENTS.md) §4 Customer Success.
- **Strict schema:** `.cursor/rules/hard-rules-execution.mdc` Rule 13; `.cursor/rules/spine-ssot-wiring.mdc`.
