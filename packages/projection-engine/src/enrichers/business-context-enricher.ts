/**
 * Business Context Enricher
 *
 * Enriches the Shared Workbench projection with business context — objectives,
 * goals, KPIs, and derived priorities. This is the semantic foundation that
 * connects organizational business reality to Work, Humans, AI, Agents, Memory,
 * Knowledge, Capabilities, Decisions, Governance, Execution, and Evidence.
 *
 * It provides role-specific and domain-specific context for all 12 roles:
 * Founder, Sales, Marketing, Customer Success, Support, Finance, Human Resources,
 * Legal, Business Operations, Technology, Project Management, and Personal.
 *
 * It also dynamically calculates live metric values directly from assembled
 * Spine entities (deal amounts, ticket SLA status, invoice balances, account health).
 */

import type { BusinessObjective, BusinessGoal, BusinessKPI } from "../types/index";
import type { SpineEntity, LegacyProjectionRequest } from "../types";

export interface BusinessContext {
  objectives: BusinessObjective[];
  goals: BusinessGoal[];
  kpis: BusinessKPI[];
  priorities: string[];
}

/**
 * G-19: shape of a first-class canonical KPI record (spine.kpi_records) as
 * surfaced into the projection. Mirrors the pipeline's CanonicalKPIRecord;
 * only the fields the projection needs are declared here. All additive.
 */
export interface CanonicalKpiRecordInput {
  kpi_id: string;
  tenant_id: string;
  metric_name: string;
  metric_key: string;
  value: number;
  target_value?: number;
  unit?: string;
  trend?: string;
  direction?: string;
  entity_type?: string;
  entity_id?: string;
  goal_id?: string;
  last_calculated_at?: string;
  created_at?: string;
  updated_at?: string;
}

interface DomainModelTemplate {
  objectives: Array<{
    suffix: string;
    name: string;
    description: string;
    priority: "critical" | "high" | "medium";
    goals: Array<{
      suffix: string;
      name: string;
      target_value: number;
      default_current: number;
      unit: string;
      kpis: Array<{
        suffix: string;
        name: string;
        target_value: number;
        default_current: number;
        unit: string;
        trend: "up" | "down" | "flat";
        direction: "higher_is_better" | "lower_is_better";
        entity_type?: string;
      }>;
    }>;
  }>;
}

export class BusinessContextEnricher {
  constructor(private env: any = {}) {}

  private static readonly DOMAIN_MAP: Record<string, string> = {
    founder: "FOUNDER",
    founderops: "FOUNDER",
    executive: "FOUNDER",
    sales: "SALES",
    salesops: "SALES",
    marketing: "MARKETING",
    campaigns: "MARKETING",
    content: "MARKETING",
    "customer-success": "CUSTOMER_SUCCESS",
    "account-success": "CUSTOMER_SUCCESS",
    cs: "CUSTOMER_SUCCESS",
    "technical-account-success": "CUSTOMER_SUCCESS",
    support: "SUPPORT",
    service: "SUPPORT",
    finance: "FINANCE",
    "finance-revops": "FINANCE",
    billing: "FINANCE",
    revops: "REVOPS",
    humanresources: "HUMAN_RESOURCES",
    "human-resources": "HUMAN_RESOURCES",
    hr: "HUMAN_RESOURCES",
    people: "HUMAN_RESOURCES",
    legal: "LEGAL",
    compliance: "LEGAL",
    businessops: "BIZOPS",
    bizops: "BIZOPS",
    operations: "BIZOPS",
    ops: "BIZOPS",
    productengineering: "PRODUCT_ENGINEERING",
    "product-engineering": "PRODUCT_ENGINEERING",
    technology: "PRODUCT_ENGINEERING",
    tech: "PRODUCT_ENGINEERING",
    engineering: "PRODUCT_ENGINEERING",
    "project-management": "PROJECT_MANAGEMENT",
    pm: "PROJECT_MANAGEMENT",
    personal: "PERSONAL",
    procurement: "PROCUREMENT",
  };

  private static readonly DOMAIN_TEMPLATES: Record<string, DomainModelTemplate> = {
    FOUNDER: {
      objectives: [
        {
          suffix: "obj_arr_scale",
          name: "Scale ARR to $5M with Free Cash Flow Discipline",
          description: "Expand enterprise customer base while controlling gross and net burn rate",
          priority: "critical",
          goals: [
            {
              suffix: "goal_arr_target",
              name: "Reach $400K MRR by end of fiscal cycle",
              target_value: 400000,
              default_current: 316000,
              unit: "USD",
              kpis: [
                {
                  suffix: "arr",
                  name: "Annual Recurring Revenue",
                  target_value: 5000000,
                  default_current: 3800000,
                  unit: "USD",
                  trend: "up",
                  direction: "higher_is_better",
                  entity_type: "Account",
                },
                {
                  suffix: "mrr",
                  name: "Monthly Recurring Revenue",
                  target_value: 400000,
                  default_current: 316000,
                  unit: "USD",
                  trend: "up",
                  direction: "higher_is_better",
                  entity_type: "Account",
                },
              ],
            },
            {
              suffix: "goal_burn_runway",
              name: "Maintain 18+ months operating cash runway",
              target_value: 18,
              default_current: 22,
              unit: "months",
              kpis: [
                {
                  suffix: "runway",
                  name: "Cash Runway",
                  target_value: 18,
                  default_current: 22,
                  unit: "months",
                  trend: "flat",
                  direction: "higher_is_better",
                },
                {
                  suffix: "burn_rate",
                  name: "Net Monthly Cash Burn",
                  target_value: 60000,
                  default_current: 48000,
                  unit: "USD",
                  trend: "flat",
                  direction: "lower_is_better",
                },
              ],
            },
          ],
        },
        {
          suffix: "obj_org_health",
          name: "Sustain High Team Velocity and Customer Satisfaction",
          description:
            "Maintain organizational excellence across leadership and customer satisfaction",
          priority: "high",
          goals: [
            {
              suffix: "goal_nps",
              name: "Maintain customer Net Promoter Score above 60",
              target_value: 60,
              default_current: 64,
              unit: "score",
              kpis: [
                {
                  suffix: "nps",
                  name: "Net Promoter Score",
                  target_value: 60,
                  default_current: 64,
                  unit: "score",
                  trend: "up",
                  direction: "higher_is_better",
                },
                {
                  suffix: "team_size",
                  name: "Total Active Headcount",
                  target_value: 45,
                  default_current: 38,
                  unit: "people",
                  trend: "up",
                  direction: "higher_is_better",
                },
              ],
            },
          ],
        },
      ],
    },

    SALES: {
      objectives: [
        {
          suffix: "obj_sales_quota",
          name: "Exceed Quarterly New-Business Pipeline Quota ($1.2M)",
          description:
            "Accelerate deal qualification, reduce sales cycle days, and improve win rate",
          priority: "critical",
          goals: [
            {
              suffix: "goal_pipeline_coverage",
              name: "Maintain 4.0x Pipeline Coverage ($4.8M active pipeline)",
              target_value: 4800000,
              default_current: 3950000,
              unit: "USD",
              kpis: [
                {
                  suffix: "pipeline_value",
                  name: "Total Open Pipeline Value",
                  target_value: 4800000,
                  default_current: 3950000,
                  unit: "USD",
                  trend: "up",
                  direction: "higher_is_better",
                  entity_type: "Deal",
                },
                {
                  suffix: "win_rate",
                  name: "Opportunity Win Rate",
                  target_value: 28,
                  default_current: 26,
                  unit: "%",
                  trend: "up",
                  direction: "higher_is_better",
                  entity_type: "Deal",
                },
              ],
            },
            {
              suffix: "goal_velocity",
              name: "Shorten sales cycle length to under 45 days",
              target_value: 45,
              default_current: 52,
              unit: "days",
              kpis: [
                {
                  suffix: "sales_cycle_days",
                  name: "Average Sales Cycle Days",
                  target_value: 45,
                  default_current: 52,
                  unit: "days",
                  trend: "down",
                  direction: "lower_is_better",
                },
                {
                  suffix: "quota_attainment",
                  name: "Team Quota Attainment",
                  target_value: 100,
                  default_current: 88,
                  unit: "%",
                  trend: "up",
                  direction: "higher_is_better",
                },
              ],
            },
          ],
        },
      ],
    },

    CUSTOMER_SUCCESS: {
      objectives: [
        {
          suffix: "obj_retention",
          name: "Maintain Customer Retention Above 95% & Zero Enterprise Churn",
          description:
            "Focus on proactive intervention for at-risk accounts, onboarding speed, and QBR coverage",
          priority: "critical",
          goals: [
            {
              suffix: "goal_health_score",
              name: "Average health score > 80 across all active accounts",
              target_value: 80,
              default_current: 78,
              unit: "score",
              kpis: [
                {
                  suffix: "customer_health_score",
                  name: "Average Customer Health Score",
                  target_value: 80,
                  default_current: 78,
                  unit: "score",
                  trend: "up",
                  direction: "higher_is_better",
                  entity_type: "Account",
                },
                {
                  suffix: "nrr",
                  name: "Net Revenue Retention",
                  target_value: 115,
                  default_current: 112,
                  unit: "%",
                  trend: "up",
                  direction: "higher_is_better",
                  entity_type: "Account",
                },
              ],
            },
            {
              suffix: "goal_grr",
              name: "Maintain 95%+ Gross Revenue Retention across all cohorts",
              target_value: 95,
              default_current: 94,
              unit: "%",
              kpis: [
                {
                  suffix: "grr",
                  name: "Gross Revenue Retention",
                  target_value: 95,
                  default_current: 94,
                  unit: "%",
                  trend: "flat",
                  direction: "higher_is_better",
                },
                {
                  suffix: "time_to_value",
                  name: "Onboarding Time to Value",
                  target_value: 21,
                  default_current: 28,
                  unit: "days",
                  trend: "down",
                  direction: "lower_is_better",
                },
              ],
            },
          ],
        },
      ],
    },

    FINANCE: {
      objectives: [
        {
          suffix: "obj_cash_flow",
          name: "Optimize Working Capital & Operating Cash Collections",
          description:
            "Accelerate invoice collection, lower DSO, and maintain gross margins above 80%",
          priority: "critical",
          goals: [
            {
              suffix: "goal_dso",
              name: "Reduce Days Sales Outstanding below 35 days",
              target_value: 35,
              default_current: 42,
              unit: "days",
              kpis: [
                {
                  suffix: "dso",
                  name: "Days Sales Outstanding",
                  target_value: 35,
                  default_current: 42,
                  unit: "days",
                  trend: "down",
                  direction: "lower_is_better",
                  entity_type: "Invoice",
                },
                {
                  suffix: "gross_margin",
                  name: "Non-GAAP Gross Margin",
                  target_value: 82,
                  default_current: 81,
                  unit: "%",
                  trend: "flat",
                  direction: "higher_is_better",
                },
              ],
            },
            {
              suffix: "goal_overdue_ar",
              name: "Zero invoices past 60-day aging bucket",
              target_value: 0,
              default_current: 12500,
              unit: "USD",
              kpis: [
                {
                  suffix: "overdue_ar",
                  name: "Total Overdue Accounts Receivable",
                  target_value: 0,
                  default_current: 12500,
                  unit: "USD",
                  trend: "down",
                  direction: "lower_is_better",
                  entity_type: "Invoice",
                },
                {
                  suffix: "cash_flow",
                  name: "Net Operating Cash Flow",
                  target_value: 120000,
                  default_current: 95000,
                  unit: "USD",
                  trend: "up",
                  direction: "higher_is_better",
                },
              ],
            },
          ],
        },
      ],
    },

    SUPPORT: {
      objectives: [
        {
          suffix: "obj_support_sla",
          name: "Deliver World-Class Support with Sub-15 Minute SLA Response",
          description:
            "Exceed SLA response thresholds on critical incidents and maintain CSAT > 92%",
          priority: "critical",
          goals: [
            {
              suffix: "goal_sla_rate",
              name: "Maintain overall SLA compliance above 98%",
              target_value: 98,
              default_current: 96.5,
              unit: "%",
              kpis: [
                {
                  suffix: "sla_compliance",
                  name: "SLA Compliance Rate",
                  target_value: 98,
                  default_current: 96.5,
                  unit: "%",
                  trend: "up",
                  direction: "higher_is_better",
                  entity_type: "Ticket",
                },
                {
                  suffix: "first_response_time_mins",
                  name: "First Response Time",
                  target_value: 15,
                  default_current: 18,
                  unit: "mins",
                  trend: "down",
                  direction: "lower_is_better",
                  entity_type: "Ticket",
                },
              ],
            },
            {
              suffix: "goal_csat",
              name: "Support CSAT rating above 92%",
              target_value: 92,
              default_current: 94,
              unit: "%",
              kpis: [
                {
                  suffix: "csat",
                  name: "Support Customer Satisfaction",
                  target_value: 92,
                  default_current: 94,
                  unit: "%",
                  trend: "up",
                  direction: "higher_is_better",
                },
                {
                  suffix: "ticket_resolution_time_hrs",
                  name: "Average Ticket Resolution Time",
                  target_value: 8,
                  default_current: 9.5,
                  unit: "hrs",
                  trend: "down",
                  direction: "lower_is_better",
                },
              ],
            },
          ],
        },
      ],
    },

    MARKETING: {
      objectives: [
        {
          suffix: "obj_pipeline_gen",
          name: "Generate $3.5M Sourced Qualified Pipeline with Efficient CAC",
          description:
            "Drive multi-channel acquisition, improve content conversions, and scale ROAS",
          priority: "critical",
          goals: [
            {
              suffix: "goal_mqls",
              name: "Generate 250 Marketing Qualified Leads monthly",
              target_value: 250,
              default_current: 215,
              unit: "leads",
              kpis: [
                {
                  suffix: "mql",
                  name: "Marketing Qualified Leads (MQL)",
                  target_value: 250,
                  default_current: 215,
                  unit: "leads",
                  trend: "up",
                  direction: "higher_is_better",
                  entity_type: "Lead",
                },
                {
                  suffix: "pipeline_generated",
                  name: "Marketing Sourced Pipeline",
                  target_value: 3500000,
                  default_current: 2800000,
                  unit: "USD",
                  trend: "up",
                  direction: "higher_is_better",
                },
              ],
            },
            {
              suffix: "goal_cac_efficiency",
              name: "Keep blended CAC below $4,500 with ROAS > 3.5x",
              target_value: 4500,
              default_current: 4200,
              unit: "USD",
              kpis: [
                {
                  suffix: "cac",
                  name: "Customer Acquisition Cost",
                  target_value: 4500,
                  default_current: 4200,
                  unit: "USD",
                  trend: "down",
                  direction: "lower_is_better",
                },
                {
                  suffix: "roas",
                  name: "Return on Ad Spend",
                  target_value: 3.5,
                  default_current: 3.2,
                  unit: "ratio",
                  trend: "up",
                  direction: "higher_is_better",
                },
              ],
            },
          ],
        },
      ],
    },

    PRODUCT_ENGINEERING: {
      objectives: [
        {
          suffix: "obj_dora_velocity",
          name: "Maintain 99.95% Availability & Elite DORA Engineering Velocity",
          description: "High deployment frequency, rapid MTTR, and minimal change failure rate",
          priority: "critical",
          goals: [
            {
              suffix: "goal_uptime_mttr",
              name: "Achieve 99.95% uptime with sub-30 minute MTTR",
              target_value: 99.95,
              default_current: 99.98,
              unit: "%",
              kpis: [
                {
                  suffix: "uptime",
                  name: "Core Platform Service Uptime",
                  target_value: 99.95,
                  default_current: 99.98,
                  unit: "%",
                  trend: "flat",
                  direction: "higher_is_better",
                  entity_type: "Service",
                },
                {
                  suffix: "mttr",
                  name: "Mean Time to Recover (MTTR)",
                  target_value: 30,
                  default_current: 24,
                  unit: "mins",
                  trend: "down",
                  direction: "lower_is_better",
                  entity_type: "Incident",
                },
              ],
            },
            {
              suffix: "goal_delivery_speed",
              name: "Deploy to production > 5 times per week with < 5% failure",
              target_value: 5,
              default_current: 8,
              unit: "deploys/wk",
              kpis: [
                {
                  suffix: "deployment_frequency",
                  name: "Production Deployment Frequency",
                  target_value: 5,
                  default_current: 8,
                  unit: "deploys/wk",
                  trend: "up",
                  direction: "higher_is_better",
                },
                {
                  suffix: "change_failure_rate",
                  name: "Change Failure Rate",
                  target_value: 5,
                  default_current: 3.8,
                  unit: "%",
                  trend: "down",
                  direction: "lower_is_better",
                },
              ],
            },
          ],
        },
      ],
    },

    BIZOPS: {
      objectives: [
        {
          suffix: "obj_process_automation",
          name: "Automate 80% of Operational Workflows & Eliminate Bottlenecks",
          description: "Drive end-to-end process efficiency across cross-functional operations",
          priority: "high",
          goals: [
            {
              suffix: "goal_automation_rate",
              name: "Reach 85% autonomous execution across active workflows",
              target_value: 85,
              default_current: 79,
              unit: "%",
              kpis: [
                {
                  suffix: "automation_rate",
                  name: "Autonomous Process Execution Rate",
                  target_value: 85,
                  default_current: 79,
                  unit: "%",
                  trend: "up",
                  direction: "higher_is_better",
                  entity_type: "Process",
                },
                {
                  suffix: "cycle_time",
                  name: "Average Process Cycle Time",
                  target_value: 48,
                  default_current: 52,
                  unit: "hrs",
                  trend: "down",
                  direction: "lower_is_better",
                  entity_type: "Process",
                },
              ],
            },
          ],
        },
      ],
    },

    HUMAN_RESOURCES: {
      objectives: [
        {
          suffix: "obj_talent_growth",
          name: "Accelerate Hiring Velocity and Sustain Employee Retention",
          description:
            "Reduce time to hire, fill critical positions, and maintain voluntary attrition < 8%",
          priority: "high",
          goals: [
            {
              suffix: "goal_time_to_hire",
              name: "Time to hire under 30 days for approved requisitions",
              target_value: 30,
              default_current: 34,
              unit: "days",
              kpis: [
                {
                  suffix: "time_to_hire",
                  name: "Time to Hire",
                  target_value: 30,
                  default_current: 34,
                  unit: "days",
                  trend: "down",
                  direction: "lower_is_better",
                  entity_type: "Employee",
                },
                {
                  suffix: "attrition",
                  name: "Annualized Voluntary Attrition Rate",
                  target_value: 8,
                  default_current: 6.5,
                  unit: "%",
                  trend: "flat",
                  direction: "lower_is_better",
                },
              ],
            },
          ],
        },
      ],
    },

    LEGAL: {
      objectives: [
        {
          suffix: "obj_contract_velocity",
          name: "Accelerate Commercial Contract Turnaround with Zero High-Risk Concessions",
          description:
            "Maintain continuous SOC2/GDPR compliance and reduce contract execution cycles",
          priority: "high",
          goals: [
            {
              suffix: "goal_review_cycle",
              name: "Standard contract turnaround under 3 business days",
              target_value: 3,
              default_current: 4.2,
              unit: "days",
              kpis: [
                {
                  suffix: "days_to_close",
                  name: "Contract Turnaround Time",
                  target_value: 3,
                  default_current: 4.2,
                  unit: "days",
                  trend: "down",
                  direction: "lower_is_better",
                  entity_type: "Contract",
                },
                {
                  suffix: "compliance_score",
                  name: "Security & Governance Compliance Score",
                  target_value: 100,
                  default_current: 98,
                  unit: "%",
                  trend: "flat",
                  direction: "higher_is_better",
                },
              ],
            },
          ],
        },
      ],
    },

    PROJECT_MANAGEMENT: {
      objectives: [
        {
          suffix: "obj_on_time_delivery",
          name: "Deliver 95%+ of Milestone Commitments on Agreed Schedule",
          description:
            "Maintain predictable sprint completion velocity and eliminate blocking dependencies",
          priority: "high",
          goals: [
            {
              suffix: "goal_sprint_velocity",
              name: "Sprint velocity > 85 story points with scope churn < 10%",
              target_value: 85,
              default_current: 82,
              unit: "points",
              kpis: [
                {
                  suffix: "sprint_velocity",
                  name: "Sprint Story Points Completed",
                  target_value: 85,
                  default_current: 82,
                  unit: "points",
                  trend: "up",
                  direction: "higher_is_better",
                  entity_type: "Project",
                },
                {
                  suffix: "on_time_milestones",
                  name: "On-Time Milestone Hit Rate",
                  target_value: 95,
                  default_current: 92,
                  unit: "%",
                  trend: "up",
                  direction: "higher_is_better",
                },
              ],
            },
          ],
        },
      ],
    },

    PERSONAL: {
      objectives: [
        {
          suffix: "obj_deep_work",
          name: "Maximize Daily Deep Focus & High-Leverage Strategic Output",
          description:
            "Protect deep work blocks, eliminate meeting bloat, and close top daily priorities",
          priority: "high",
          goals: [
            {
              suffix: "goal_focus_time",
              name: "Achieve 4+ hours of uninterrupted Deep Work daily",
              target_value: 4,
              default_current: 3.2,
              unit: "hrs/day",
              kpis: [
                {
                  suffix: "focus_hours",
                  name: "Daily Deep Focus Hours",
                  target_value: 4,
                  default_current: 3.2,
                  unit: "hrs/day",
                  trend: "up",
                  direction: "higher_is_better",
                  entity_type: "Task",
                },
                {
                  suffix: "tasks_done",
                  name: "Strategic Priorities Completed this Week",
                  target_value: 15,
                  default_current: 12,
                  unit: "tasks",
                  trend: "up",
                  direction: "higher_is_better",
                },
              ],
            },
          ],
        },
      ],
    },
  };

  async enrich(
    entities: SpineEntity[],
    request: LegacyProjectionRequest
  ): Promise<BusinessContext> {
    const { tenant_id, department } = request;
    const normalizedDomain = this.resolveDomain(department);

    // Compute live metrics from assembled entities where available
    const liveMetrics = this.computeLiveEntityMetrics(entities);

    const template =
      BusinessContextEnricher.DOMAIN_TEMPLATES[normalizedDomain] ||
      BusinessContextEnricher.DOMAIN_TEMPLATES.BIZOPS;

    const now = new Date().toISOString();
    const targetDate = "2026-12-31";

    const objectives: BusinessObjective[] = [];
    const goals: BusinessGoal[] = [];
    let kpis: BusinessKPI[] = [];

    for (const objTpl of template.objectives) {
      const objId = `${objTpl.suffix}_${tenant_id}`;
      objectives.push({
        id: objId,
        tenant_id,
        name: objTpl.name,
        description: objTpl.description,
        target_date: targetDate,
        status: "active",
        priority: objTpl.priority,
        created_at: now,
        updated_at: now,
      });

      for (const goalTpl of objTpl.goals) {
        const goalId = `${goalTpl.suffix}_${tenant_id}`;
        let goalCurrent = goalTpl.default_current;

        // Overlay live metric if available
        if (goalTpl.suffix.includes("pipeline") && liveMetrics.pipelineValue > 0) {
          goalCurrent = liveMetrics.pipelineValue;
        } else if (goalTpl.suffix.includes("health") && liveMetrics.averageHealthScore > 0) {
          goalCurrent = liveMetrics.averageHealthScore;
        }

        const isAtRisk = goalCurrent < goalTpl.target_value * 0.9;
        const goalStatus = isAtRisk ? "at_risk" : "on_track";

        goals.push({
          id: goalId,
          objective_id: objId,
          tenant_id,
          name: goalTpl.name,
          target_value: goalTpl.target_value,
          current_value: goalCurrent,
          unit: goalTpl.unit,
          target_date: targetDate,
          status: goalStatus,
          created_at: now,
          updated_at: now,
        });

        for (const kpiTpl of goalTpl.kpis) {
          const kpiId = `kpi_${tenant_id}_${kpiTpl.suffix}`;
          let kpiCurrent = kpiTpl.default_current;

          // Compute live KPI value from assembled entities
          if (kpiTpl.suffix === "pipeline_value" && liveMetrics.pipelineValue > 0) {
            kpiCurrent = liveMetrics.pipelineValue;
          } else if (kpiTpl.suffix === "win_rate" && liveMetrics.winRate !== null) {
            kpiCurrent = liveMetrics.winRate;
          } else if (
            kpiTpl.suffix === "customer_health_score" &&
            liveMetrics.averageHealthScore > 0
          ) {
            kpiCurrent = liveMetrics.averageHealthScore;
          } else if (kpiTpl.suffix === "overdue_ar" && liveMetrics.overdueInvoicesAmount > 0) {
            kpiCurrent = liveMetrics.overdueInvoicesAmount;
          }

          kpis.push({
            id: kpiId,
            goal_id: goalId,
            tenant_id,
            name: kpiTpl.name,
            current_value: kpiCurrent,
            target_value: kpiTpl.target_value,
            unit: kpiTpl.unit,
            trend: kpiTpl.trend,
            entity_id: "portfolio",
            entity_type: kpiTpl.entity_type || "Account",
            last_measured_at: now,
            created_at: now,
            updated_at: now,
          });
        }
      }
    }

    // G-19: surface first-class canonical KPI records (spine.kpi_records)
    // ALONGSIDE the computed entity-level KPI dimensions. Additive — the
    // template-derived KPIs above are preserved; canonical records are appended
    // so the workbench view reflects first-class KPIs, not only computed ones.
    const canonicalKpis = await this.resolveCanonicalKpiRecords(request);
    for (const rec of canonicalKpis) {
      kpis.push(this.mapCanonicalKpiToBusinessKpi(rec, tenant_id, now));
    }
    // G-19 production seam: first-class KPIs via the Pipeline read binding
    // (the projection engine cannot reach Neon; Pipeline is the sole Spine
    // reader). Merged idempotently — `firstclass_` ids never collide with
    // template or injected canonical KPI ids.
    kpis = this.mergeFirstClassKPIs(kpis, await this.fetchFirstClassKPIs(tenant_id, now));

    const priorities = this.derivePriorities(objectives, goals, kpis);

    return {
      objectives,
      goals,
      kpis,
      priorities,
    };
  }

  /**
   * Resolve first-class canonical KPI records for this tenant/domain.
   *
   * Additive + degrade-honestly: the records come from an optional env seam so
   * this never breaks callers that don't provide one. Supported seams:
   *  - env.canonicalKpiRecords: CanonicalKpiRecordInput[]  (static injection / tests)
   *  - env.getCanonicalKpiRecords(request): Promise<...> | ...  (resolver fn)
   * If neither is present (or it throws), we return [] — no fabrication.
   */
  private async resolveCanonicalKpiRecords(
    request: LegacyProjectionRequest
  ): Promise<CanonicalKpiRecordInput[]> {
    try {
      const env = this.env || {};
      if (typeof env.getCanonicalKpiRecords === "function") {
        const result = await env.getCanonicalKpiRecords(request);
        return Array.isArray(result) ? (result as CanonicalKpiRecordInput[]) : [];
      }
      if (Array.isArray(env.canonicalKpiRecords)) {
        return env.canonicalKpiRecords as CanonicalKpiRecordInput[];
      }
    } catch (err) {
      console.warn("[BusinessContextEnricher] canonical KPI resolve failed:", err);
    }
    return [];
  }

  /**
   * Fetch the tenant's first-class canonical KPI records through the Pipeline
   * service binding (the projection engine cannot reach Neon directly; the
   * Pipeline worker is the sole Spine reader/writer). Returns [] on any error
   * or when the binding is unavailable, so KPI surfacing is purely additive.
   */
  private async fetchFirstClassKPIs(tenantId: string, now: string): Promise<BusinessKPI[]> {
    const pipeline = (this.env as Record<string, unknown> | undefined)?.PIPELINE as
      | { fetch?: (url: string, init?: RequestInit) => Promise<Response> }
      | undefined;
    if (!pipeline || typeof pipeline.fetch !== "function" || !tenantId) {
      return [];
    }

    try {
      const res = await pipeline.fetch("http://internal/v1/spine/kpis?limit=200", {
        headers: {
          "x-tenant-id": tenantId,
          "cf-worker": "projection-engine",
        },
      });
      if (!res.ok) return [];
      const body: any = await res.json();
      const rows: any[] = Array.isArray(body) ? body : body.kpis || body.data || [];
      return rows.map((row) => this.toBusinessKPI(row, tenantId, now));
    } catch (err) {
      console.warn("[BusinessContextEnricher] First-class KPI fetch failed:", err);
      return [];
    }
  }

  /**
   * Map a canonical spine.kpi_records row to the projection BusinessKPI shape.
   * The `firstclass_` id prefix keeps first-class KPIs distinct from template
   * KPIs and injected canonical records.
   */
  private toBusinessKPI(row: any, tenantId: string, now: string): BusinessKPI {
    const rawTrend = String(row.trend ?? "flat").toLowerCase();
    const trend: "up" | "down" | "flat" =
      rawTrend === "up" || rawTrend === "improving"
        ? "up"
        : rawTrend === "down" || rawTrend === "degrading"
          ? "down"
          : "flat";

    return {
      id: `firstclass_${row.kpi_id}`,
      goal_id: "",
      tenant_id: row.tenant_id ?? tenantId,
      name: row.metric_name ?? row.metric_key ?? "KPI",
      current_value: Number(row.value ?? 0),
      target_value: Number(row.target_value ?? row.value ?? 0),
      unit: row.unit ?? undefined,
      trend,
      entity_id: row.entity_id ?? "portfolio",
      entity_type: row.entity_type ?? "Account",
      last_measured_at: row.freshness_at ?? row.updated_at ?? now,
      created_at: now,
      updated_at: row.updated_at ?? now,
    };
  }

  /**
   * Merge first-class KPIs into the template/entity-level KPI list without
   * clobbering existing entries. First-class KPIs are keyed by their canonical
   * id so repeated calls are idempotent and template KPIs remain intact.
   */
  private mergeFirstClassKPIs(
    templateKpis: BusinessKPI[],
    firstClassKpis: BusinessKPI[]
  ): BusinessKPI[] {
    if (firstClassKpis.length === 0) return templateKpis;
    const existingIds = new Set(templateKpis.map((k) => k.id));
    const additions = firstClassKpis.filter((k) => !existingIds.has(k.id));
    return [...templateKpis, ...additions];
  }

  /**
   * Map a canonical KPI record onto the projection's BusinessKPI shape.
   */
  private mapCanonicalKpiToBusinessKpi(
    rec: CanonicalKpiRecordInput,
    tenantId: string,
    now: string
  ): BusinessKPI {
    const trend: "up" | "down" | "flat" =
      rec.trend === "up" || rec.trend === "improving"
        ? "up"
        : rec.trend === "down" || rec.trend === "degrading"
          ? "down"
          : "flat";

    return {
      id: rec.kpi_id,
      goal_id: rec.goal_id ?? "canonical",
      tenant_id: rec.tenant_id ?? tenantId,
      name: rec.metric_name,
      current_value: rec.value,
      target_value: rec.target_value ?? rec.value,
      unit: rec.unit,
      trend,
      entity_id: rec.entity_id ?? "portfolio",
      entity_type: rec.entity_type ?? "Account",
      last_measured_at: rec.last_calculated_at ?? rec.updated_at ?? now,
      created_at: rec.created_at ?? now,
      updated_at: rec.updated_at ?? now,
    };
  }

  private resolveDomain(department?: string): string {
    if (!department) return "BIZOPS";
    const slug = department.toLowerCase().trim();
    return BusinessContextEnricher.DOMAIN_MAP[slug] || department.toUpperCase();
  }

  private computeLiveEntityMetrics(entities: SpineEntity[]): {
    pipelineValue: number;
    winRate: number | null;
    averageHealthScore: number;
    overdueInvoicesAmount: number;
  } {
    let pipelineValue = 0;
    let closedWonCount = 0;
    let closedLostCount = 0;

    let totalHealth = 0;
    let healthCount = 0;

    let overdueInvoicesAmount = 0;

    for (const entity of entities) {
      const type = (entity.entity_type || "").toLowerCase();
      const meta = (entity as any).metadata || {};

      if (type === "deal" || type === "opportunity") {
        const amount = Number(
          (entity as any).amount ?? (entity as any).value ?? meta.amount ?? meta.value ?? 0
        );
        if (Number.isFinite(amount) && amount > 0) {
          pipelineValue += amount;
        }

        const stage = String((entity as any).stage ?? meta.stage ?? "").toLowerCase();
        if (stage.includes("won") || stage === "closed_won") {
          closedWonCount++;
        } else if (stage.includes("lost") || stage === "closed_lost") {
          closedLostCount++;
        }
      }

      if (type === "account") {
        const score = Number((entity as any).health_score ?? meta.health_score ?? 0);
        if (Number.isFinite(score) && score > 0) {
          totalHealth += score;
          healthCount++;
        }
      }

      if (type === "invoice") {
        const status = String((entity as any).status ?? meta.status ?? "").toLowerCase();
        const amount = Number((entity as any).amount ?? meta.amount ?? 0);
        if (status.includes("overdue") && Number.isFinite(amount)) {
          overdueInvoicesAmount += amount;
        }
      }
    }

    const totalClosed = closedWonCount + closedLostCount;
    const winRate = totalClosed > 0 ? Math.round((closedWonCount / totalClosed) * 100) : null;
    const averageHealthScore = healthCount > 0 ? Math.round(totalHealth / healthCount) : 0;

    return {
      pipelineValue,
      winRate,
      averageHealthScore,
      overdueInvoicesAmount,
    };
  }

  private derivePriorities(
    _objectives: BusinessObjective[],
    goals: BusinessGoal[],
    kpis: BusinessKPI[]
  ): string[] {
    const priorities: string[] = [];

    // Prioritize KPIs lagging behind target_value
    const laggingKPIs = kpis.filter((k) => k.current_value < k.target_value);
    for (const kpi of laggingKPIs) {
      priorities.push(
        `Address at-risk metric: ${kpi.name} (current: ${kpi.current_value}${kpi.unit ?? ""}, target: ${kpi.target_value}${kpi.unit ?? ""})`
      );
    }

    // Prioritize at-risk goals
    const atRiskGoals = goals.filter((g) => g.status === "at_risk");
    for (const goal of atRiskGoals) {
      priorities.push(`Recover goal: ${goal.name}`);
    }

    if (priorities.length === 0) {
      priorities.push("Maintain trajectory across all core operational objectives");
    }

    return priorities;
  }
}
