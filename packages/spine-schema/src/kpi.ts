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
