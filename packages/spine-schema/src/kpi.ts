/**
 * First-Class KPI (Key Performance Indicator) Contract & Enterprise KPI Catalog
 *
 * Implements Canon 6.1 §6 (KPI Contract) and resolves Gap G-19:
 * "KPI and Signal are not first-class business objects".
 *
 * KPI is a first-class governed object with metric identity, target, actual,
 * thresholds, ownership, period, trend, formula, attribution, and alert policy.
 * Together with Signal and Work, it forms the traceable KPI → Signal → Work chain.
 */

import type { VisibilityScope, SourceRecordRef } from "./universal-envelope.js";

export type KPIDomain =
  | "Executive"
  | "Sales"
  | "RevOps"
  | "CustomerSuccess"
  | "Support"
  | "Marketing"
  | "Finance"
  | "Operations"
  | "Product"
  | "Engineering"
  | "People"
  | "Legal"
  | "Platform";

export type KPIAggregation = "sum" | "avg" | "count" | "min" | "max" | "ratio" | "rate" | "latest";

export type KPIPeriod = "realtime" | "hourly" | "daily" | "weekly" | "monthly" | "quarterly" | "annual";

export type TargetType = "min" | "max" | "exact" | "range";

export type KPITrend = "up" | "down" | "flat" | "improving" | "degrading";

export type KPIDirection = "higher_is_better" | "lower_is_better" | "target_range";

export type KPIStatus = "on_track" | "at_risk" | "breached" | "achieved" | "unknown";

export interface KPIAlertPolicy {
  alert_on_breach: boolean;
  alert_on_risk: boolean;
  warning_threshold_percent?: number;
  critical_threshold_percent?: number;
  notification_channels?: string[];
  auto_generate_signal?: boolean;
  recommended_work_template_id?: string;
}

/**
 * Canon 6.1 §6.1 First-Class KPI Contract (40 canonical fields)
 */
export interface KPI {
  /** Unique KPI instance ID */
  kpi_id: string;
  /** Tenant boundary */
  tenant_id: string;
  /** Business domain */
  domain: KPIDomain;
  /** Human-readable metric name (e.g. "Net Revenue Retention") */
  metric_name: string;
  /** Canonical metric key (e.g. "nrr", "arr", "win_rate") */
  metric_key: string;
  /** Detailed definition and business significance */
  description: string;
  /** Associated entity type if entity-specific (e.g. "Account", "Opportunity") */
  entity_type?: string;
  /** Specific entity instance ID if scoped */
  entity_id?: string;
  /** Multi-dimensional slice (e.g. { segment: "enterprise", region: "apac" }) */
  dimension_set?: Record<string, string>;
  /** Current raw metric value */
  value: number;
  /** Normalized value (e.g. 0-100 or 0-1 standard scale) */
  normalized_value?: number;
  /** Unit of measurement (e.g. "%", "USD", "days", "count", "score") */
  unit: string;
  /** Currency code if monetary (ISO 4217, e.g. "USD", "EUR", "INR") */
  currency?: string;
  /** Aggregation method applied */
  aggregation: KPIAggregation;
  /** Calculation formula in canonical syntax */
  formula?: string;
  /** Numerator value for ratio metrics */
  numerator?: number;
  /** Denominator value for ratio metrics */
  denominator?: number;
  /** Measurement period */
  period: KPIPeriod;
  /** Period start timestamp (ISO-8601) */
  period_start: string;
  /** Period end timestamp (ISO-8601) */
  period_end: string;
  /** Comparison reference period (e.g. "prior_month", "same_period_last_year") */
  comparison_period?: string;
  /** Governed target value */
  target: number;
  /** Target directionality */
  target_type: TargetType;
  /** Single operating threshold if applicable */
  threshold?: number;
  /** Lower boundary threshold */
  lower_threshold?: number;
  /** Upper boundary threshold */
  upper_threshold?: number;
  /** Delta from target (value - target) */
  variance: number;
  /** Percentage variance from target ((value - target) / target * 100) */
  variance_percent: number;
  /** Movement trend over comparison period */
  trend: KPITrend;
  /** Preference direction */
  direction: KPIDirection;
  /** Operational health status */
  status: KPIStatus;
  /** Measurement confidence (0.0 - 1.0) */
  confidence: number;
  /** Data freshness timestamp (ISO-8601) */
  freshness_at: string;
  /** Contributing source systems */
  source_systems: string[];
  /** Exact contributing source record references */
  source_record_refs: SourceRecordRef[];
  /** Attribution breakdown (e.g. { organic: 60, paid: 40 }) */
  attribution?: Record<string, number>;
  /** Accountable human or role owner ID */
  owner_id: string;
  /** Primary audience (e.g. "executive", "board", "team", "csm") */
  audience?: string;
  /** Visibility scope */
  visibility_scope: VisibilityScope;
  /** Governed alert policy */
  alert_policy: KPIAlertPolicy;
  /** Linked evidence references */
  evidence_refs: string[];
}

/**
 * Enterprise KPI Definition specification in the catalog.
 */
export interface EnterpriseKPIDefinition {
  metric_key: string;
  metric_name: string;
  domain: KPIDomain;
  description: string;
  unit: string;
  direction: KPIDirection;
  target_type: TargetType;
  aggregation: KPIAggregation;
  formula: string;
  contributing_fields: string[];
  default_target?: number;
  default_lower_threshold?: number;
  default_upper_threshold?: number;
}

/**
 * Canon 6.1 §6.2 Enterprise KPI Families across all 13 Domains
 */
export const ENTERPRISE_KPI_CATALOG: Record<string, EnterpriseKPIDefinition> = {
  // ── 1. Executive ──
  arr: {
    metric_key: "arr",
    metric_name: "Annual Recurring Revenue",
    domain: "Executive",
    description: "Annualized value of active recurring subscription agreements.",
    unit: "USD",
    direction: "higher_is_better",
    target_type: "min",
    aggregation: "sum",
    formula: "sum(subscription.arr)",
    contributing_fields: ["subscription.arr", "contract.arr"],
  },
  mrr: {
    metric_key: "mrr",
    metric_name: "Monthly Recurring Revenue",
    domain: "Executive",
    description: "Total predictable monthly revenue from active subscriptions.",
    unit: "USD",
    direction: "higher_is_better",
    target_type: "min",
    aggregation: "sum",
    formula: "sum(subscription.mrr)",
    contributing_fields: ["subscription.mrr"],
  },
  nrr: {
    metric_key: "nrr",
    metric_name: "Net Revenue Retention",
    domain: "Executive",
    description: "Percentage of recurring revenue retained from existing customers over period.",
    unit: "%",
    direction: "higher_is_better",
    target_type: "min",
    aggregation: "ratio",
    formula: "((starting_arr + expansions - contractions - churn) / starting_arr) * 100",
    contributing_fields: ["account.arr", "subscription.mrr"],
    default_target: 110,
    default_lower_threshold: 100,
  },
  grr: {
    metric_key: "grr",
    metric_name: "Gross Revenue Retention",
    domain: "Executive",
    description: "Percentage of recurring revenue retained excluding expansion.",
    unit: "%",
    direction: "higher_is_better",
    target_type: "min",
    aggregation: "ratio",
    formula: "((starting_arr - contractions - churn) / starting_arr) * 100",
    contributing_fields: ["account.arr", "subscription.mrr"],
    default_target: 95,
    default_lower_threshold: 90,
  },
  burn_rate: {
    metric_key: "burn_rate",
    metric_name: "Net Monthly Burn",
    domain: "Executive",
    description: "Net cash spent per month to fund operations.",
    unit: "USD",
    direction: "lower_is_better",
    target_type: "max",
    aggregation: "sum",
    formula: "monthly_expenses - monthly_revenue",
    contributing_fields: ["finance.burn", "finance.revenue"],
  },
  runway: {
    metric_key: "runway",
    metric_name: "Cash Runway",
    domain: "Executive",
    description: "Number of operational months remaining at current burn rate.",
    unit: "months",
    direction: "higher_is_better",
    target_type: "min",
    aggregation: "ratio",
    formula: "cash_balance / net_monthly_burn",
    contributing_fields: ["finance.cash", "finance.burn"],
    default_target: 18,
    default_lower_threshold: 6,
  },

  // ── 2. Sales ──
  pipeline_value: {
    metric_key: "pipeline_value",
    metric_name: "Pipeline Value",
    domain: "Sales",
    description: "Total open deal value in active sales pipeline stages.",
    unit: "USD",
    direction: "higher_is_better",
    target_type: "min",
    aggregation: "sum",
    formula: "sum(opportunity.amount WHERE stage NOT IN ('closed_won', 'closed_lost'))",
    contributing_fields: ["opportunity.amount", "opportunity.stage"],
  },
  win_rate: {
    metric_key: "win_rate",
    metric_name: "Opportunity Win Rate",
    domain: "Sales",
    description: "Percentage of closed opportunities won.",
    unit: "%",
    direction: "higher_is_better",
    target_type: "min",
    aggregation: "ratio",
    formula: "(count(closed_won) / count(closed_won + closed_lost)) * 100",
    contributing_fields: ["opportunity.stage"],
    default_target: 25,
    default_lower_threshold: 20,
  },
  sales_cycle_days: {
    metric_key: "sales_cycle_days",
    metric_name: "Average Sales Cycle",
    domain: "Sales",
    description: "Average days elapsed from opportunity creation to closed-won.",
    unit: "days",
    direction: "lower_is_better",
    target_type: "max",
    aggregation: "avg",
    formula: "avg(opportunity.sales_cycle_days WHERE stage = 'closed_won')",
    contributing_fields: ["opportunity.sales_cycle_days", "opportunity.stage"],
  },
  quota_attainment: {
    metric_key: "quota_attainment",
    metric_name: "Quota Attainment",
    domain: "Sales",
    description: "Percentage of quota achieved by sales team/rep in period.",
    unit: "%",
    direction: "higher_is_better",
    target_type: "min",
    aggregation: "ratio",
    formula: "(closed_won_revenue / quota_target) * 100",
    contributing_fields: ["opportunity.amount", "revops.quota"],
    default_target: 100,
    default_lower_threshold: 80,
  },

  // ── 3. RevOps ──
  pipeline_coverage: {
    metric_key: "pipeline_coverage",
    metric_name: "Pipeline Coverage Ratio",
    domain: "RevOps",
    description: "Ratio of qualified pipeline value to remaining sales quota.",
    unit: "ratio",
    direction: "higher_is_better",
    target_type: "min",
    aggregation: "ratio",
    formula: "pipeline_value / remaining_quota",
    contributing_fields: ["opportunity.amount", "revops.quota"],
    default_target: 3.5,
    default_lower_threshold: 3.0,
  },
  cac: {
    metric_key: "cac",
    metric_name: "Customer Acquisition Cost",
    domain: "RevOps",
    description: "Total sales and marketing cost incurred to acquire a customer.",
    unit: "USD",
    direction: "lower_is_better",
    target_type: "max",
    aggregation: "ratio",
    formula: "(sales_spend + marketing_spend) / new_customers_acquired",
    contributing_fields: ["campaign.spend", "account.customer_since"],
  },
  ltv_to_cac: {
    metric_key: "ltv_to_cac",
    metric_name: "LTV to CAC Ratio",
    domain: "RevOps",
    description: "Ratio of customer lifetime value to acquisition cost.",
    unit: "ratio",
    direction: "higher_is_better",
    target_type: "min",
    aggregation: "ratio",
    formula: "customer_ltv / cac",
    contributing_fields: ["revops.ltv", "revops.cac"],
    default_target: 3.0,
    default_lower_threshold: 2.5,
  },

  // ── 4. Customer Success ──
  customer_health_score: {
    metric_key: "customer_health_score",
    metric_name: "Customer Health Score",
    domain: "CustomerSuccess",
    description: "Composite account operational health index (0-100).",
    unit: "score",
    direction: "higher_is_better",
    target_type: "min",
    aggregation: "avg",
    formula: "weighted_avg(product_adoption, payment_status, ticket_sentiment, usage_trend)",
    contributing_fields: ["account.health_score", "account.product_adoption", "account.usage_level"],
    default_target: 80,
    default_lower_threshold: 60,
  },
  renewal_rate: {
    metric_key: "renewal_rate",
    metric_name: "Account Renewal Rate",
    domain: "CustomerSuccess",
    description: "Percentage of eligible contracts successfully renewed.",
    unit: "%",
    direction: "higher_is_better",
    target_type: "min",
    aggregation: "ratio",
    formula: "(renewed_contracts / eligible_contracts) * 100",
    contributing_fields: ["contract.status", "contract.renewal_date"],
    default_target: 90,
    default_lower_threshold: 85,
  },
  time_to_value: {
    metric_key: "time_to_value",
    metric_name: "Time to Value",
    domain: "CustomerSuccess",
    description: "Days from contract start to successful onboarding completion.",
    unit: "days",
    direction: "lower_is_better",
    target_type: "max",
    aggregation: "avg",
    formula: "avg(onboarding_completed_date - contract_start_date)",
    contributing_fields: ["contract.start_date", "project.completed_date"],
    default_target: 30,
    default_upper_threshold: 45,
  },

  // ── 5. Support ──
  sla_compliance: {
    metric_key: "sla_compliance",
    metric_name: "SLA Compliance Rate",
    domain: "Support",
    description: "Percentage of support tickets resolved within committed SLA window.",
    unit: "%",
    direction: "higher_is_better",
    target_type: "min",
    aggregation: "ratio",
    formula: "(tickets_within_sla / total_resolved_tickets) * 100",
    contributing_fields: ["ticket.sla_status"],
    default_target: 95,
    default_lower_threshold: 90,
  },
  first_response_time_mins: {
    metric_key: "first_response_time_mins",
    metric_name: "First Response Time",
    domain: "Support",
    description: "Average minutes from ticket creation to first agent response.",
    unit: "minutes",
    direction: "lower_is_better",
    target_type: "max",
    aggregation: "avg",
    formula: "avg(ticket.first_response_at - ticket.created_at)",
    contributing_fields: ["ticket.first_response_at", "ticket.created_at"],
    default_target: 30,
    default_upper_threshold: 60,
  },
  ticket_resolution_time_hrs: {
    metric_key: "ticket_resolution_time_hrs",
    metric_name: "Ticket Resolution Time",
    domain: "Support",
    description: "Average hours from ticket creation to issue resolution.",
    unit: "hours",
    direction: "lower_is_better",
    target_type: "max",
    aggregation: "avg",
    formula: "avg(ticket.resolution_at - ticket.created_at)",
    contributing_fields: ["ticket.resolution_at", "ticket.created_at"],
    default_target: 24,
    default_upper_threshold: 48,
  },

  // ── 6. Marketing ──
  mql: {
    metric_key: "mql",
    metric_name: "Marketing Qualified Leads",
    domain: "Marketing",
    description: "Volume of leads reaching MQL scoring threshold in period.",
    unit: "count",
    direction: "higher_is_better",
    target_type: "min",
    aggregation: "count",
    formula: "count(lead WHERE lifecycle_stage = 'mql')",
    contributing_fields: ["lead.lifecycle_stage", "campaign.mql"],
  },
  pipeline_generated: {
    metric_key: "pipeline_generated",
    metric_name: "Marketing Sourced Pipeline",
    domain: "Marketing",
    description: "Total dollar pipeline generated from marketing campaigns.",
    unit: "USD",
    direction: "higher_is_better",
    target_type: "min",
    aggregation: "sum",
    formula: "sum(campaign.pipeline_generated)",
    contributing_fields: ["campaign.pipeline_generated", "opportunity.amount"],
  },
  roas: {
    metric_key: "roas",
    metric_name: "Return on Ad Spend",
    domain: "Marketing",
    description: "Revenue attributed to paid advertising divided by ad spend.",
    unit: "ratio",
    direction: "higher_is_better",
    target_type: "min",
    aggregation: "ratio",
    formula: "campaign.revenue_attributed / campaign.spend",
    contributing_fields: ["campaign.revenue_attributed", "campaign.spend"],
    default_target: 3.0,
    default_lower_threshold: 2.0,
  },

  // ── 7. Finance ──
  dso: {
    metric_key: "dso",
    metric_name: "Days Sales Outstanding",
    domain: "Finance",
    description: "Average days taken to collect payment following invoice issuance.",
    unit: "days",
    direction: "lower_is_better",
    target_type: "max",
    aggregation: "avg",
    formula: "(accounts_receivable / total_credit_sales) * number_of_days",
    contributing_fields: ["invoice.aging_days", "invoice.balance_due"],
    default_target: 35,
    default_upper_threshold: 45,
  },
  gross_margin: {
    metric_key: "gross_margin",
    metric_name: "Gross Margin",
    domain: "Finance",
    description: "Percentage of total revenue retained after subtracting COGS.",
    unit: "%",
    direction: "higher_is_better",
    target_type: "min",
    aggregation: "ratio",
    formula: "((revenue - cogs) / revenue) * 100",
    contributing_fields: ["finance.gross_margin", "finance.revenue"],
    default_target: 75,
    default_lower_threshold: 70,
  },

  // ── 8. Operations ──
  cycle_time: {
    metric_key: "cycle_time",
    metric_name: "Process Cycle Time",
    domain: "Operations",
    description: "Average duration required to complete an operational process run.",
    unit: "hours",
    direction: "lower_is_better",
    target_type: "max",
    aggregation: "avg",
    formula: "avg(task.completed_at - task.due_at)",
    contributing_fields: ["task.completed_at", "operations.cycle_time"],
  },
  automation_rate: {
    metric_key: "automation_rate",
    metric_name: "Workflow Automation Rate",
    domain: "Operations",
    description: "Percentage of operational tasks executed without manual human intervention.",
    unit: "%",
    direction: "higher_is_better",
    target_type: "min",
    aggregation: "ratio",
    formula: "(automated_tasks / total_tasks) * 100",
    contributing_fields: ["operations.automation_rate"],
    default_target: 80,
    default_lower_threshold: 60,
  },

  // ── 9. Product ──
  feature_adoption: {
    metric_key: "feature_adoption",
    metric_name: "Feature Adoption Rate",
    domain: "Product",
    description: "Percentage of active accounts actively using a released product feature.",
    unit: "%",
    direction: "higher_is_better",
    target_type: "min",
    aggregation: "ratio",
    formula: "(accounts_using_feature / total_active_accounts) * 100",
    contributing_fields: ["feature.adoption_target", "product.adoption_rate"],
    default_target: 40,
    default_lower_threshold: 25,
  },
  roadmap_attainment: {
    metric_key: "roadmap_attainment",
    metric_name: "Roadmap Delivery Attainment",
    domain: "Product",
    description: "Percentage of planned product features shipped on target release date.",
    unit: "%",
    direction: "higher_is_better",
    target_type: "min",
    aggregation: "ratio",
    formula: "(shipped_features_on_time / planned_features) * 100",
    contributing_fields: ["feature.status", "feature.target_date"],
    default_target: 85,
    default_lower_threshold: 70,
  },

  // ── 10. Engineering ──
  deployment_frequency: {
    metric_key: "deployment_frequency",
    metric_name: "Deployment Frequency",
    domain: "Engineering",
    description: "Frequency of successful code deployments to production.",
    unit: "per_week",
    direction: "higher_is_better",
    target_type: "min",
    aggregation: "count",
    formula: "count(release WHERE status = 'deployed' AND environment = 'production')",
    contributing_fields: ["release.status", "release.environment"],
    default_target: 10,
    default_lower_threshold: 5,
  },
  change_failure_rate: {
    metric_key: "change_failure_rate",
    metric_name: "Change Failure Rate",
    domain: "Engineering",
    description: "Percentage of production releases resulting in degraded service or rollback.",
    unit: "%",
    direction: "lower_is_better",
    target_type: "max",
    aggregation: "ratio",
    formula: "(failed_or_rolled_back_deployments / total_deployments) * 100",
    contributing_fields: ["release.deployment_health", "release.status"],
    default_target: 5,
    default_upper_threshold: 10,
  },
  mttr_hours: {
    metric_key: "mttr_hours",
    metric_name: "Mean Time to Recovery",
    domain: "Engineering",
    description: "Average hours to recover from a production incident or failed release.",
    unit: "hours",
    direction: "lower_is_better",
    target_type: "max",
    aggregation: "avg",
    formula: "avg(resolved_at - created_at WHERE severity IN ('blocker', 'critical'))",
    contributing_fields: ["engineering_issue.resolved_at", "engineering_issue.created_at"],
    default_target: 2,
    default_upper_threshold: 4,
  },

  // ── 11. People ──
  headcount: {
    metric_key: "headcount",
    metric_name: "Active Headcount",
    domain: "People",
    description: "Total active full-time and part-time employees.",
    unit: "people",
    direction: "target_range",
    target_type: "range",
    aggregation: "count",
    formula: "count(employee WHERE employment_status = 'active')",
    contributing_fields: ["employee.employment_status"],
  },
  time_to_hire_days: {
    metric_key: "time_to_hire_days",
    metric_name: "Time to Hire",
    domain: "People",
    description: "Average days elapsed from job posting open to candidate offer acceptance.",
    unit: "days",
    direction: "lower_is_better",
    target_type: "max",
    aggregation: "avg",
    formula: "avg(offer_accepted_date - job_opened_date)",
    contributing_fields: ["people.time_to_hire"],
    default_target: 30,
    default_upper_threshold: 45,
  },

  // ── 12. Legal ──
  contract_cycle_time_days: {
    metric_key: "contract_cycle_time_days",
    metric_name: "Contract Review Cycle Time",
    domain: "Legal",
    description: "Average business days required to review and sign customer or vendor contracts.",
    unit: "days",
    direction: "lower_is_better",
    target_type: "max",
    aggregation: "avg",
    formula: "avg(contract.effective_date - contract.start_date)",
    contributing_fields: ["contract.effective_date", "contract.start_date"],
    default_target: 7,
    default_upper_threshold: 14,
  },

  // ── 13. Platform / Administration ──
  sync_success_rate: {
    metric_key: "sync_success_rate",
    metric_name: "Connector Sync Success Rate",
    domain: "Platform",
    description: "Percentage of connector sync runs completed without error.",
    unit: "%",
    direction: "higher_is_better",
    target_type: "min",
    aggregation: "ratio",
    formula: "(successful_syncs / total_sync_runs) * 100",
    contributing_fields: ["platform.sync_state"],
    default_target: 99.5,
    default_lower_threshold: 98.0,
  },
  capability_availability: {
    metric_key: "capability_availability",
    metric_name: "Capability Availability",
    domain: "Platform",
    description: "Percentage of active capabilities healthy and executable on the fabric.",
    unit: "%",
    direction: "higher_is_better",
    target_type: "min",
    aggregation: "ratio",
    formula: "(healthy_capabilities / registered_capabilities) * 100",
    contributing_fields: ["platform.capability_grants", "platform.health"],
    default_target: 99.9,
    default_lower_threshold: 99.0,
  },

  // ── Executive Additions ──
  ebitda_margin: {
    metric_key: "ebitda_margin",
    metric_name: "EBITDA Margin",
    domain: "Executive",
    description: "Earnings before interest, taxes, depreciation, and amortization as percentage of revenue.",
    unit: "%",
    direction: "higher_is_better",
    target_type: "min",
    aggregation: "ratio",
    formula: "(ebitda / total_revenue) * 100",
    contributing_fields: ["finance.ebitda", "finance.revenue"],
    default_target: 20.0,
    default_lower_threshold: 10.0,
  },
  magic_number: {
    metric_key: "magic_number",
    metric_name: "SaaS Magic Number",
    domain: "Executive",
    description: "Sales efficiency measuring net new ARR generated per dollar of sales and marketing spend.",
    unit: "ratio",
    direction: "higher_is_better",
    target_type: "min",
    aggregation: "ratio",
    formula: "(net_new_arr_quarter * 4) / prior_quarter_sm_spend",
    contributing_fields: ["revenue.net_new_arr", "finance.sm_spend"],
    default_target: 1.0,
    default_lower_threshold: 0.75,
  },
  rule_of_40: {
    metric_key: "rule_of_40",
    metric_name: "Rule of 40",
    domain: "Executive",
    description: "Combined metric summing year-over-year revenue growth rate percentage and EBITDA margin percentage.",
    unit: "%",
    direction: "higher_is_better",
    target_type: "min",
    aggregation: "sum",
    formula: "revenue_growth_rate_percent + ebitda_margin_percent",
    contributing_fields: ["executive.growth_rate", "finance.ebitda_margin"],
    default_target: 40.0,
    default_lower_threshold: 30.0,
  },

  // ── Sales Additions ──
  average_deal_size: {
    metric_key: "average_deal_size",
    metric_name: "Average Deal Size (ACV)",
    domain: "Sales",
    description: "Average annualized contract value for closed-won opportunities.",
    unit: "USD",
    direction: "higher_is_better",
    target_type: "min",
    aggregation: "avg",
    formula: "sum(won_deals.acv) / count(won_deals)",
    contributing_fields: ["opportunity.amount", "opportunity.stage"],
  },
  deal_slippage_rate: {
    metric_key: "deal_slippage_rate",
    metric_name: "Deal Slippage Rate",
    domain: "Sales",
    description: "Percentage of forecasted opportunities pushed to future fiscal periods.",
    unit: "%",
    direction: "lower_is_better",
    target_type: "max",
    aggregation: "ratio",
    formula: "(slipped_opportunities_count / committed_opportunities_count) * 100",
    contributing_fields: ["opportunity.close_date", "opportunity.stage"],
    default_target: 10.0,
    default_upper_threshold: 20.0,
  },
  expansion_pipeline: {
    metric_key: "expansion_pipeline",
    metric_name: "Expansion Pipeline Value",
    domain: "Sales",
    description: "Total pipeline value of upsell and cross-sell opportunities for existing customer accounts.",
    unit: "USD",
    direction: "higher_is_better",
    target_type: "min",
    aggregation: "sum",
    formula: "sum(expansion_opportunity.amount)",
    contributing_fields: ["opportunity.type", "opportunity.amount"],
  },
  pipeline_velocity: {
    metric_key: "pipeline_velocity",
    metric_name: "Pipeline Velocity",
    domain: "Sales",
    description: "Daily revenue speed: (Qualified Opportunities * Win Rate * Average Deal Size) / Sales Cycle Days.",
    unit: "USD/day",
    direction: "higher_is_better",
    target_type: "min",
    aggregation: "ratio",
    formula: "(qualified_opportunities * win_rate * avg_deal_size) / sales_cycle_days",
    contributing_fields: ["opportunity.amount", "opportunity.stage", "sales.cycle_days"],
  },

  // ── RevOps Additions ──
  forecast_accuracy: {
    metric_key: "forecast_accuracy",
    metric_name: "Sales Forecast Accuracy",
    domain: "RevOps",
    description: "Accuracy of day-1 quarterly revenue forecast versus final closed-won revenue.",
    unit: "%",
    direction: "higher_is_better",
    target_type: "min",
    aggregation: "ratio",
    formula: "(1 - abs(forecasted_revenue - actual_closed_revenue) / actual_closed_revenue) * 100",
    contributing_fields: ["revops.forecast", "opportunity.amount"],
    default_target: 90.0,
    default_lower_threshold: 80.0,
  },
  sales_capacity_utilization: {
    metric_key: "sales_capacity_utilization",
    metric_name: "Sales Capacity Utilization",
    domain: "RevOps",
    description: "Percentage of active account executive capacity actively carrying opportunities above threshold.",
    unit: "%",
    direction: "higher_is_better",
    target_type: "min",
    aggregation: "ratio",
    formula: "(utilized_reps / total_ramped_reps) * 100",
    contributing_fields: ["employee.quota", "opportunity.owner_id"],
    default_target: 85.0,
  },
  lead_to_opportunity_conversion_rate: {
    metric_key: "lead_to_opportunity_conversion_rate",
    metric_name: "Lead-to-Opportunity Conversion Rate",
    domain: "RevOps",
    description: "Percentage of qualified inbound and outbound leads converted into pipeline opportunities.",
    unit: "%",
    direction: "higher_is_better",
    target_type: "min",
    aggregation: "ratio",
    formula: "(converted_opportunities_count / total_qualified_leads_count) * 100",
    contributing_fields: ["lead.status", "opportunity.id"],
    default_target: 25.0,
    default_lower_threshold: 15.0,
  },

  // ── Customer Success Additions ──
  gross_churn_rate: {
    metric_key: "gross_churn_rate",
    metric_name: "Gross Churn Rate",
    domain: "CustomerSuccess",
    description: "Percentage of recurring revenue lost to cancellations and non-renewals over period.",
    unit: "%",
    direction: "lower_is_better",
    target_type: "max",
    aggregation: "ratio",
    formula: "(churned_arr / starting_arr) * 100",
    contributing_fields: ["account.arr", "subscription.status"],
    default_target: 5.0,
    default_upper_threshold: 8.0,
  },
  net_churn_rate: {
    metric_key: "net_churn_rate",
    metric_name: "Net Churn Rate",
    domain: "CustomerSuccess",
    description: "Net revenue churn after accounting for expansion ARR from existing accounts.",
    unit: "%",
    direction: "lower_is_better",
    target_type: "max",
    aggregation: "ratio",
    formula: "((churned_arr + contracted_arr - expansion_arr) / starting_arr) * 100",
    contributing_fields: ["account.arr", "opportunity.amount"],
    default_target: -5.0, // Negative net churn = net expansion
    default_upper_threshold: 0.0,
  },
  logo_retention_rate: {
    metric_key: "logo_retention_rate",
    metric_name: "Logo Retention Rate",
    domain: "CustomerSuccess",
    description: "Percentage of customer accounts retained over period, irrespective of revenue tier.",
    unit: "%",
    direction: "higher_is_better",
    target_type: "min",
    aggregation: "ratio",
    formula: "(retained_accounts_count / starting_accounts_count) * 100",
    contributing_fields: ["account.customer_status"],
    default_target: 95.0,
    default_lower_threshold: 90.0,
  },
  csat_score: {
    metric_key: "csat_score",
    metric_name: "Customer Satisfaction Score (CSAT)",
    domain: "CustomerSuccess",
    description: "Percentage of customer survey respondents reporting satisfied or very satisfied.",
    unit: "%",
    direction: "higher_is_better",
    target_type: "min",
    aggregation: "avg",
    formula: "(satisfied_responses_count / total_survey_responses_count) * 100",
    contributing_fields: ["interaction.csat_score"],
    default_target: 90.0,
    default_lower_threshold: 80.0,
  },
  time_to_first_onboarding_milestone: {
    metric_key: "time_to_first_onboarding_milestone",
    metric_name: "Time to First Onboarding Milestone",
    domain: "CustomerSuccess",
    description: "Average days elapsed from contract signature to completion of initial value milestone.",
    unit: "days",
    direction: "lower_is_better",
    target_type: "max",
    aggregation: "avg",
    formula: "avg(milestone_completed_date - contract_signed_date)",
    contributing_fields: ["contract.start_date", "work.milestone_completed_at"],
    default_target: 14.0,
    default_upper_threshold: 30.0,
  },

  // ── Support Additions ──
  customer_effort_score: {
    metric_key: "customer_effort_score",
    metric_name: "Customer Effort Score (CES)",
    domain: "Support",
    description: "Average rating (1-5) evaluating how easy it was to resolve customer inquiries.",
    unit: "score",
    direction: "lower_is_better",
    target_type: "max",
    aggregation: "avg",
    formula: "avg(survey.effort_score)",
    contributing_fields: ["interaction.ces_score"],
    default_target: 2.0,
    default_upper_threshold: 3.0,
  },
  first_contact_resolution_rate: {
    metric_key: "first_contact_resolution_rate",
    metric_name: "First Contact Resolution Rate (FCR)",
    domain: "Support",
    description: "Percentage of incoming support tickets resolved during the very first interaction.",
    unit: "%",
    direction: "higher_is_better",
    target_type: "min",
    aggregation: "ratio",
    formula: "(single_touch_resolved_tickets / total_resolved_tickets) * 100",
    contributing_fields: ["ticket.touches_count", "ticket.status"],
    default_target: 75.0,
    default_lower_threshold: 65.0,
  },
  backlog_growth_rate: {
    metric_key: "backlog_growth_rate",
    metric_name: "Support Backlog Growth Rate",
    domain: "Support",
    description: "Net growth rate of open unresolved support tickets period-over-period.",
    unit: "%",
    direction: "lower_is_better",
    target_type: "max",
    aggregation: "ratio",
    formula: "((ending_open_backlog - starting_open_backlog) / starting_open_backlog) * 100",
    contributing_fields: ["ticket.status", "ticket.created_at"],
    default_target: 0.0,
    default_upper_threshold: 10.0,
  },
  ticket_reopen_rate: {
    metric_key: "ticket_reopen_rate",
    metric_name: "Ticket Re-open Rate",
    domain: "Support",
    description: "Percentage of resolved support tickets subsequently re-opened by customer.",
    unit: "%",
    direction: "lower_is_better",
    target_type: "max",
    aggregation: "ratio",
    formula: "(reopened_tickets_count / total_resolved_tickets_count) * 100",
    contributing_fields: ["ticket.reopened_count", "ticket.status"],
    default_target: 5.0,
    default_upper_threshold: 10.0,
  },

  // ── Marketing Additions ──
  cac_payback_months: {
    metric_key: "cac_payback_months",
    metric_name: "CAC Payback Period",
    domain: "Marketing",
    description: "Number of months required for an average customer gross margin to recover customer acquisition cost.",
    unit: "months",
    direction: "lower_is_better",
    target_type: "max",
    aggregation: "ratio",
    formula: "cac / (arpu * gross_margin_percent)",
    contributing_fields: ["revops.cac", "account.arr", "finance.gross_margin"],
    default_target: 12.0,
    default_upper_threshold: 18.0,
  },
  sql_to_opportunity_rate: {
    metric_key: "sql_to_opportunity_rate",
    metric_name: "SQL-to-Opportunity Conversion Rate",
    domain: "Marketing",
    description: "Percentage of Sales Qualified Leads (SQL) that turn into active pipeline opportunities.",
    unit: "%",
    direction: "higher_is_better",
    target_type: "min",
    aggregation: "ratio",
    formula: "(created_opportunities_from_sql / total_sql_count) * 100",
    contributing_fields: ["lead.qualification_tier", "opportunity.id"],
    default_target: 60.0,
    default_lower_threshold: 45.0,
  },
  cost_per_mql: {
    metric_key: "cost_per_mql",
    metric_name: "Cost per MQL",
    domain: "Marketing",
    description: "Average marketing program spend incurred per Marketing Qualified Lead acquired.",
    unit: "USD",
    direction: "lower_is_better",
    target_type: "max",
    aggregation: "ratio",
    formula: "total_marketing_spend / total_mql_count",
    contributing_fields: ["marketing.spend", "lead.mql_flag"],
  },

  // ── Finance Additions ──
  quick_ratio: {
    metric_key: "quick_ratio",
    metric_name: "SaaS Quick Ratio",
    domain: "Finance",
    description: "Growth efficiency: (New ARR + Expansion ARR) / (Contraction ARR + Churn ARR).",
    unit: "ratio",
    direction: "higher_is_better",
    target_type: "min",
    aggregation: "ratio",
    formula: "(new_arr + expansion_arr) / (contraction_arr + churn_arr)",
    contributing_fields: ["revenue.arr_components"],
    default_target: 4.0,
    default_lower_threshold: 2.5,
  },
  deferred_revenue: {
    metric_key: "deferred_revenue",
    metric_name: "Deferred Revenue",
    domain: "Finance",
    description: "Invoiced or collected revenue for services to be rendered in future periods.",
    unit: "USD",
    direction: "higher_is_better",
    target_type: "min",
    aggregation: "sum",
    formula: "sum(invoice.unearned_portion)",
    contributing_fields: ["invoice.amount", "subscription.term"],
  },
  bad_debt_expense_rate: {
    metric_key: "bad_debt_expense_rate",
    metric_name: "Bad Debt Expense Rate",
    domain: "Finance",
    description: "Percentage of uncollectible billed invoice amounts written off.",
    unit: "%",
    direction: "lower_is_better",
    target_type: "max",
    aggregation: "ratio",
    formula: "(written_off_invoice_amount / total_billed_amount) * 100",
    contributing_fields: ["invoice.status", "invoice.amount"],
    default_target: 1.0,
    default_upper_threshold: 3.0,
  },

  // ── Operations Additions ──
  context_freshness_seconds: {
    metric_key: "context_freshness_seconds",
    metric_name: "Context Freshness Latency",
    domain: "Operations",
    description: "Average latency in seconds between source tool event occurrence and Spine context hydration.",
    unit: "seconds",
    direction: "lower_is_better",
    target_type: "max",
    aggregation: "avg",
    formula: "avg(spine_ingested_at - source_event_at)",
    contributing_fields: ["platform.event_timestamp", "spine.ingested_at"],
    default_target: 30.0,
    default_upper_threshold: 120.0,
  },
  unresolved_signal_backlog: {
    metric_key: "unresolved_signal_backlog",
    metric_name: "Unresolved Signal Backlog",
    domain: "Operations",
    description: "Count of generated contextual signals awaiting human review or automated triage.",
    unit: "count",
    direction: "lower_is_better",
    target_type: "max",
    aggregation: "count",
    formula: "count(signals.status == 'open')",
    contributing_fields: ["signal.status"],
    default_target: 20.0,
    default_upper_threshold: 100.0,
  },

  // ── Product Additions ──
  dau_to_mau_stickiness: {
    metric_key: "dau_to_mau_stickiness",
    metric_name: "DAU/MAU Product Stickiness",
    domain: "Product",
    description: "Ratio of Daily Active Users to Monthly Active Users indicating product usage frequency.",
    unit: "%",
    direction: "higher_is_better",
    target_type: "min",
    aggregation: "ratio",
    formula: "(dau_count / mau_count) * 100",
    contributing_fields: ["product.active_users"],
    default_target: 40.0,
    default_lower_threshold: 25.0,
  },
  license_seat_utilization: {
    metric_key: "license_seat_utilization",
    metric_name: "License Seat Utilization Rate",
    domain: "Product",
    description: "Percentage of provisioned / contracted user seats actively engaging in the product monthly.",
    unit: "%",
    direction: "higher_is_better",
    target_type: "min",
    aggregation: "ratio",
    formula: "(active_seats_30d / contracted_seats) * 100",
    contributing_fields: ["subscription.seats", "product.active_users"],
    default_target: 80.0,
    default_lower_threshold: 60.0,
  },
  time_to_adopt_new_feature_days: {
    metric_key: "time_to_adopt_new_feature_days",
    metric_name: "Time to Feature Adoption",
    domain: "Product",
    description: "Average days for an active account cohort to trigger a newly shipped feature.",
    unit: "days",
    direction: "lower_is_better",
    target_type: "max",
    aggregation: "avg",
    formula: "avg(first_feature_use_date - release_date)",
    contributing_fields: ["release.published_at", "product.feature_events"],
    default_target: 14.0,
    default_upper_threshold: 45.0,
  },

  // ── Engineering Additions ──
  incident_resolution_time_hrs: {
    metric_key: "incident_resolution_time_hrs",
    metric_name: "Critical Incident MTTR",
    domain: "Engineering",
    description: "Mean time in hours to resolve Sev-1 / Sev-0 production incidents.",
    unit: "hours",
    direction: "lower_is_better",
    target_type: "max",
    aggregation: "avg",
    formula: "avg(incident_resolved_at - incident_detected_at)",
    contributing_fields: ["incident.severity", "incident.duration"],
    default_target: 1.0,
    default_upper_threshold: 4.0,
  },

  // ── People Additions ──
  employee_turnover_rate: {
    metric_key: "employee_turnover_rate",
    metric_name: "Employee Annualized Turnover Rate",
    domain: "People",
    description: "Percentage of workforce departing voluntarily or involuntarily over period.",
    unit: "%",
    direction: "lower_is_better",
    target_type: "max",
    aggregation: "ratio",
    formula: "(departures_count / avg_employee_headcount) * 100",
    contributing_fields: ["employee.status", "employee.separation_date"],
    default_target: 10.0,
    default_upper_threshold: 15.0,
  },

  // ── Legal Additions ──
  redline_turnaround_days: {
    metric_key: "redline_turnaround_days",
    metric_name: "Contract Redline Turnaround Time",
    domain: "Legal",
    description: "Average working days required by legal counsel to return negotiated contract redlines.",
    unit: "days",
    direction: "lower_is_better",
    target_type: "max",
    aggregation: "avg",
    formula: "avg(redline_returned_date - redline_received_date)",
    contributing_fields: ["contract.redline_events"],
    default_target: 3.0,
    default_upper_threshold: 7.0,
  },

  // ── Platform & AI Execution Additions ──
  ai_proposal_acceptance_rate: {
    metric_key: "ai_proposal_acceptance_rate",
    metric_name: "AI Proposal Acceptance Rate",
    domain: "Platform",
    description: "Percentage of Twin / Co-worker proposals reviewed and accepted by human operators.",
    unit: "%",
    direction: "higher_is_better",
    target_type: "min",
    aggregation: "ratio",
    formula: "(accepted_proposals_count / total_reviewed_proposals_count) * 100",
    contributing_fields: ["approval.status", "approval.proposal_type"],
    default_target: 85.0,
    default_lower_threshold: 70.0,
  },
  reconciliation_match_rate: {
    metric_key: "reconciliation_match_rate",
    metric_name: "Hermes Reconciliation Match Rate",
    domain: "Platform",
    description: "Percentage of executed actions whose provider re-ingestion matches expected state exactly.",
    unit: "%",
    direction: "higher_is_better",
    target_type: "min",
    aggregation: "ratio",
    formula: "(reconciled_clean_executions / total_executed_actions) * 100",
    contributing_fields: ["execution_plan.reconciliation_status"],
    default_target: 99.0,
    default_lower_threshold: 95.0,
  },

};

/**
 * Calculates variance and variance percentage for a KPI.
 */
export function computeKPIVariance(value: number, target: number): { variance: number; variance_percent: number } {
  const variance = value - target;
  const variance_percent = target === 0 ? 0 : Number(((variance / Math.abs(target)) * 100).toFixed(2));
  return { variance, variance_percent };
}

/**
 * Evaluates KPI operational health status based on value, target, direction, and thresholds.
 */
export function evaluateKPIStatus(params: {
  value: number;
  target: number;
  direction: KPIDirection;
  lower_threshold?: number;
  upper_threshold?: number;
}): KPIStatus {
  const { value, target, direction, lower_threshold, upper_threshold } = params;

  if (direction === "higher_is_better") {
    if (value >= target) return "achieved";
    if (lower_threshold !== undefined && value < lower_threshold) return "breached";
    // At risk if below target by more than 10% or below lower threshold
    if (value < target * 0.9) return "at_risk";
    return "on_track";
  }

  if (direction === "lower_is_better") {
    if (value <= target) return "achieved";
    if (upper_threshold !== undefined && value > upper_threshold) return "breached";
    if (value > target * 1.1) return "at_risk";
    return "on_track";
  }

  if (direction === "target_range") {
    const min = lower_threshold ?? target * 0.9;
    const max = upper_threshold ?? target * 1.1;
    if (value >= min && value <= max) return "achieved";
    if (value < min * 0.8 || value > max * 1.2) return "breached";
    return "at_risk";
  }

  return "unknown";
}
