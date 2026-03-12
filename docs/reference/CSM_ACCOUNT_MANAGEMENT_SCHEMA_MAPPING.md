# CSM Account Management Schema — Mapping to IntegrateWise

**Reference schema:** [CSM_ACCOUNT_MANAGEMENT_SCHEMA_REFERENCE.sql](CSM_ACCOUNT_MANAGEMENT_SCHEMA_REFERENCE.sql)

This document describes the **CSM Account Management System** PostgreSQL schema (n8n-driven, standalone app DB `csm_app_db`) and how it maps to IntegrateWise’s Spine and Accounts Intelligence.

---

## 1. What the reference schema is

- **Purpose:** Standalone CSM app backed by PostgreSQL, with **n8n** as the automation layer (sync, rules, notifications). Designed for Salesforce + Asana + Slack.
- **Tables:** `accounts`, `metrics_history`, `initiatives`, `risks`, `automation_rules`, `sync_log`, `workflow_variables`, `notifications_queue`, `asana_webhooks`, `renewal_pipeline`.
- **Features:** Health score, RAG (Green/Amber/Red), component scores (platform_health, growth, adoption, consumption), engagement metrics, renewal pipeline, threshold/schedule/event/webhook rules, Slack/email/Asana notifications.
- **Views:** `v_account_dashboard`, `v_at_risk_accounts`, `v_renewal_pipeline`, `v_csm_workload`.
- **Grants:** Intended for `n8n_user` (run in your own DB; adjust user as needed).

This schema is **not** applied as a migration in integratewise-live. It is kept as a **reference** for alignment, n8n workflows, or a dedicated CSM app that can later sync into or from Spine.

---

## 2. Mapping to IntegrateWise

| Reference schema (CSM app) | IntegrateWise live |
|----------------------------|--------------------|
| **accounts** (SERIAL, sf_account_id, asana_project_gid, health_score, rag_status, arr_value, renewal_date, …) | **account_master** (`sql-migrations/002_accounts_intelligence_os.sql`) — account_id TEXT, health_score, health_band, arr_current, contract dates, csm_owner_id. **csm_account_master** (`sql-migrations/050_adaptive_spine_12_domains.sql`) — UUID, tenant_id, renewal_date, health_score, arr, executive_sponsor, etc. **spine_accounts** (`026_universal_spine_schema.sql`, `033_spine_accounts_intelligence.sql`) — tenant_id, scope (JSONB), data (JSONB) for universal/CSM accounts. |
| **metrics_history** (account_id, metric_date, metric_type, metric_value, health_score_snapshot, source_system n8n) | Time-series can live in **Spine-shaped** tables or a dedicated metrics table; BFF/cognitive-brain read from Spine or entity 360 views. No 1:1 table; use spine + views or a dedicated metrics_history keyed by tenant + account. |
| **initiatives** (account_id, asana_task_gid, title, type, status, due_date, …) | **account_master** + related context; **initiatives** / **task_manager** in Accounts Intelligence (`002_accounts_intelligence_os.sql`); Work modules (e.g. CS) show initiatives as tasks/projects from Spine or from domain views. |
| **risks** (account_id, asana_task_gid, risk_category, severity, mitigation_plan, arr_at_risk) | **risk_register** in Accounts Intelligence; **spine** risk/account views. CS domain entity types include risk; BFF projection for CUSTOMER_SUCCESS can expose risks. |
| **renewal_pipeline** (account_id, renewal_date, stage, close_probability, outcome) | **account_master** / **csm_account_master** renewal_date, renewal_risk_level; renewal stages can be in Spine data or a dedicated renewal table keyed by tenant + account. |
| **automation_rules** (trigger_type threshold/schedule/event/webhook, trigger_conditions JSONB, actions JSONB) | IntegrateWise uses **Govern** (approval gate), **Think** (signals), **BFF** (workflow). Threshold/schedule logic can live in Think, accelerator jobs, or n8n; no direct “automation_rules” table in Spine. Use as **reference** for n8n workflow design. |
| **sync_log** (workflow_id, execution_id, sync_type, status) | Connector/pipeline **sync state** and **DLQ**; see `docs/EVENT_DRIVEN_QUEUE_CHECKLIST.md`. n8n sync_log is app-specific; we don’t replicate it in Spine. |
| **workflow_variables** (health_score_weights, rag_thresholds, slack_webhook_*, asana_*) | **tenant_spine_config** and env/secrets (e.g. Slack, Asana) in Gateway/Loader. Weights/thresholds can be tenant config or env. |
| **notifications_queue** (account_id, channel slack/email/asana/teams, status) | Notifications can be implemented via BFF + HITL, or external queue; no 1:1 table in Spine. |
| **asana_webhooks** | Webhook tracking in Loader/Gateway; Asana in CONNECTOR_WEBHOOK_PROVIDERS. |

---

## 3. Summary

- **Use the reference schema** for: (1) a standalone n8n-driven CSM app, (2) designing n8n workflows that read/write this shape, (3) comparing field coverage (health_score, RAG, ARR, renewal, risks, initiatives) with IntegrateWise.
- **In IntegrateWise:** Account and CS data live in **account_master** / **csm_account_master** / **spine_accounts** and related Spine/Accounts Intelligence tables. Automation is via **Govern**, **Think**, **BFF**, and optional **n8n** (e.g. 10-agent control center). Sync and observability follow `docs/EVENT_DRIVEN_QUEUE_CHECKLIST.md` and `docs/BEST_PRACTICES_IMPLEMENTATION.md`.
- **RAG / health:** Reference uses `determine_rag_status(score)` (Green ≥75, Amber ≥50, Red &lt;50). Align with **accelerator** health-score and any tenant-level RAG thresholds in config.

For full Accounts Intelligence and Spine layout in live, see:

- [MULESOFT_ACCOUNT_SUCCESS_SPINE.md](../MULESOFT_ACCOUNT_SUCCESS_SPINE.md)
- [RELATED_REPOS_AUDIT_AND_EXCAVATION.md](../RELATED_REPOS_AUDIT_AND_EXCAVATION.md) (§3.2 ACCOUNTS_INTELLIGENCE_SCHEMA)
- `sql-migrations/002_accounts_intelligence_os.sql`, `050_adaptive_spine_12_domains.sql`, `033_spine_accounts_intelligence.sql`
