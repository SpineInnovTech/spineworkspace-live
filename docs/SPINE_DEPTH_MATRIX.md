# Spine Depth Matrix — 12 Departments

> **Single source of truth** for: per department, which connectors → which canonical fields → which metrics/features unlock.  
> All stages resolve `(tenant_id, user_id)` → tenant's Spine schema + this matrix → drive entities, fields, metrics, modules.  
> **Ref:** `docs/SPINE_AS_FOUNDATION_ARCHITECTURE.md`, `docs/ADAPTIVE_SPINE_CREATION_AND_NEXT_STEPS.md`

---

## Depth levels (all departments)

| Level | Meaning |
|-------|--------|
| **1** | Minimal connector set → core canonical fields → basic metrics. |
| **2** | Expanded connector set → more canonical fields → richer metrics and Entity 360. |
| **3** | Full profile → full canonical depth → full intelligence features. |

---

## Matrix: Department → Connectors → Canonical fields → Metrics / intelligence

| Department | Connectors (expand as needed) | Canonical fields (when populated) | Metrics / intelligence unlocked |
|------------|--------------------------------|-----------------------------------|----------------------------------|
| **Sales/RevOps** | CRM, pipeline, forecasting, territories | `deal_id`, `account_id`, `stage`, `forecast_category`, `quota`, `amount`, `close_date`, `owner_id`, `pipeline_id`, `weighted_amount` | Pipeline value, forecast accuracy, stage distribution, MEDDPICC depth |
| **Finance** | Billing, ERP, rev-rec, AP/AR | `invoice_id`, `amount`, `aging_bucket`, `rev_rec_schedule`, `dso_days`, `contract_id`, `payment_terms`, `currency` | Revenue, DSO, cash flow, rev rec, aging |
| **CSM** | CRM, health, product usage, support, NPS | `health_score`, `renewal_risk`, `adoption`, `outcomes_met`, `risk_register`, `renewal_date`, `arr`, `engagement_cadence` | Account health, renewal risk, Entity 360, playbooks |
| **Engineering** | CI/CD, incidents, sprints, deploys | `sprint_velocity`, `incident_rca`, `deploy_frequency`, `change_size`, `mttr`, `lead_time` | DORA, incident risk, release health |
| **Marketing** | Campaigns, attribution, MQL | `mql_count`, `attribution`, `pipeline_by_channel`, `campaign_id`, `channel`, `roi` | Pipeline by channel, MQL targets, ROI |
| **Legal** | Contracts, clauses, obligations | `contract_id`, `expiry`, `clauses`, `obligation_status`, `counterparty`, `governing_law` | Contract lifecycle, compliance flags |
| **HR/People** | HRIS, comp, engagement, attrition | `comp_band`, `engagement_score`, `attrition_risk`, `perf_rating`, `department`, `hire_date` | Headcount, flight risk, comp equity |
| **Supply Chain** | Orders, inventory, suppliers | `order_id`, `lead_time`, `stock_level`, `supplier_id`, `fulfilment_status` | Fulfilment, stock-out risk, supplier performance |
| **Support** | Tickets, CSAT, SLA, KB | `ticket_id`, `severity`, `sla_met`, `csat_score`, `resolution_time`, `deflection` | Ticket volume, SLA %, CSAT, deflection |
| **Freelancers** | Projects, time, payments | `project_id`, `hours`, `payment_status`, `rate`, `milestone` | Utilisation, payment cycle |
| **Healthcare** | Vertical: EMR, claims, compliance | Vertical-specific (e.g. `patient_id`, `claim_status`, `compliance_flag`) | Clinical + revenue + compliance signals |
| **Education** | Vertical: LMS, enrolment, outcomes | Vertical-specific (e.g. `enrolment_id`, `completion_status`, `outcome_score`) | Enrolment, completion, outcomes |
| **Automotive** | Vertical: OEM, parts, service | Vertical-specific (e.g. `vehicle_id`, `parts_order`, `service_lifecycle`) | Service lifecycle, parts, warranty |

---

## Entity types per department (for Loader / Normalizer)

Use these when configuring **DOMAIN_SPINE_CONFIG** (BFF) or **spine_expected_fields** (037). Align with domain tables in migrations 033, 045, 046, 047, 050.

| Department | Primary entity types |
|------------|----------------------|
| **Sales/RevOps** | account, opportunity, contact, activity, campaign, pipeline_stage, forecast, quota, territory, revenue_metric, generated_insight |
| **Finance** | account, invoice, contract, payment, subscription, rev_rec_schedule |
| **CSM** | account, contact, success_plan, ticket, engagement, contract, risk_register, stakeholder_outcome, generated_insight |
| **Engineering** | sprint, incident, deployment, change, repository |
| **Marketing** | campaign, lead, attribution, mql |
| **Legal** | contract, clause, obligation |
| **HR/People** | person, comp_plan, performance_review, engagement_survey |
| **Supply Chain** | order, inventory, supplier, shipment |
| **Support** | ticket, kb_article, csat_survey |
| **Freelancers** | project, time_entry, payment |
| **Healthcare** | (vertical entities per schema) |
| **Education** | (vertical entities per schema) |
| **Automotive** | (vertical entities per schema) |

---

## How this is used

1. **Onboarding** — Tenant picks domain(s) → `tenant_spine_config.domains` and `depth_matrix_snapshot` reflect which slice of this matrix applies.
2. **Loader / Normalizer** — Map connector payloads only to **Spine column names** that appear in this matrix for the tenant's domain(s). No field is written that does not exist in the Spine.
3. **Workspace** — Which modules to show is driven by Spine domain tables + this matrix (depth level 1/2/3 per department).
4. **Intelligence (L2)** — Entity 360, THINK, and proposals read only from Spine; metrics and features unlocked per depth level.

---

## Maintenance

- When adding a **connector**: add it under the relevant department(s); extend canonical fields and entity types if needed.
- When adding a **canonical field**: add to the department row and ensure it exists in Spine migrations (033, 045, 046, 047, 050) or registry.
- When adding a **department**: add a row to the matrix and corresponding entity types; extend DOMAIN_SPINE_CONFIG and spine_expected_fields as needed.
