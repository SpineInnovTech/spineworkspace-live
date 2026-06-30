/**
 * Role-Aware Workbench Projections
 * 
 * Automatically generates L1 projections based on user role
 * Each role sees a tailored workbench with relevant metrics, widgets, and actions
 * Integrated with domain routing: each role maps to a specific domain workspace
 */

import type { L1Projection, MetricProjection, WidgetProjection, QuickActionProjection } from "@integratewise/types"
import type { DomainId } from "@/components/domains/domain-types"

export type UserRole = 
  | "sales_rep"
  | "sales_manager"
  | "cs_manager"
  | "cs_specialist"
  | "finance_manager"
  | "finance_analyst"
  | "support_lead"
  | "support_agent"
  | "marketing_manager"
  | "marketing_analyst"
  | "engineering_lead"
  | "engineering_manager"
  | "ops_manager"
  | "ops_analyst"
  | "hr_manager"
  | "ceo"

/**
 * Map role to domain and default view
 * Used for navigation routing after L1 projection
 */
export interface RoleDomainMapping {
  domain: DomainId
  defaultView: string
  connectors: string[]
}

export const roleDomainMappings: Record<UserRole, RoleDomainMapping> = {
  sales_rep: { domain: "salesops", defaultView: "pipeline", connectors: ["salesforce", "linkedin", "gmail"] },
  sales_manager: { domain: "salesops", defaultView: "team-pipeline", connectors: ["salesforce", "linkedin", "gmail"] },
  cs_specialist: { domain: "account-success", defaultView: "accounts", connectors: ["salesforce", "zendesk", "intercom"] },
  cs_manager: { domain: "account-success", defaultView: "health-dashboard", connectors: ["salesforce", "zendesk", "intercom"] },
  finance_manager: { domain: "revops", defaultView: "cash-flow", connectors: ["quickbooks", "stripe", "salesforce"] },
  finance_analyst: { domain: "revops", defaultView: "collections", connectors: ["quickbooks", "stripe", "salesforce"] },
  support_lead: { domain: "account-success", defaultView: "tickets", connectors: ["zendesk", "slack", "salesforce"] },
  support_agent: { domain: "account-success", defaultView: "my-queue", connectors: ["zendesk", "slack"] },
  marketing_manager: { domain: "personal", defaultView: "campaigns", connectors: ["hubspot", "linkedin", "google-ads"] },
  marketing_analyst: { domain: "personal", defaultView: "lead-sources", connectors: ["hubspot", "linkedin", "google-ads"] },
  engineering_lead: { domain: "personal", defaultView: "projects", connectors: ["github", "jira", "slack"] },
  engineering_manager: { domain: "personal", defaultView: "team-velocity", connectors: ["github", "jira", "slack"] },
  ops_manager: { domain: "integratewise-apac", defaultView: "operations", connectors: ["slack", "google-workspace", "jira"] },
  ops_analyst: { domain: "revops", defaultView: "process-health", connectors: ["slack", "google-workspace"] },
  hr_manager: { domain: "personal", defaultView: "team", connectors: ["google-workspace", "slack"] },
  ceo: { domain: "integratewise-apac", defaultView: "executive", connectors: ["salesforce", "stripe", "quickbooks"] },
}

export function getRoleDomainMapping(role: UserRole): RoleDomainMapping {
  return roleDomainMappings[role] || roleDomainMappings.sales_rep
}

/**
 * Generate L1 Projection based on user role
 * The same backend data transforms based on the user viewing it
 */
export function generateProjectionForRole(role: UserRole): L1Projection {
  switch (role) {
    case "sales_rep":
      return buildSalesRepWorkbench()
    case "sales_manager":
      return buildSalesManagerWorkbench()
    case "cs_manager":
      return buildCSManagerWorkbench()
    case "cs_specialist":
      return buildCSSpecialistWorkbench()
    case "finance_manager":
      return buildFinanceManagerWorkbench()
    case "finance_analyst":
      return buildFinanceAnalystWorkbench()
    case "support_lead":
      return buildSupportLeadWorkbench()
    case "support_agent":
      return buildSupportAgentWorkbench()
    case "marketing_manager":
      return buildMarketingManagerWorkbench()
    case "engineering_lead":
      return buildEngineeringLeadWorkbench()
    case "ops_manager":
      return buildOpsManagerWorkbench()
    case "ceo":
      return buildCEOWorkbench()
    default:
      return buildDefaultWorkbench()
  }
}

// ============================================================================
// SALES DOMAIN
// ============================================================================

function buildSalesRepWorkbench(): L1Projection {
  return {
    workbench: "sales",
    user_role: "sales_rep",
    domain: "sales",
    layout: "dashboard",
    metrics: [
      {
        id: "my_pipeline",
        title: "My Pipeline",
        value: 350000,
        trend: "up",
        trend_percent: 8,
        format: "currency",
        target: 400000,
      },
      {
        id: "qualified_leads",
        title: "Qualified Leads",
        value: 12,
        trend: "up",
        trend_percent: 25,
        format: "number",
        target: 15,
      },
      {
        id: "activities_today",
        title: "Activities Today",
        value: 8,
        trend: "stable",
        trend_percent: 0,
        format: "number",
      },
      {
        id: "next_close",
        title: "Next Close",
        value: "3 days",
        trend: "down",
        trend_percent: 2,
        format: "duration",
      },
    ],
    widgets: [
      {
        id: "my_deals",
        type: "table",
        title: "My Active Deals",
        data_source: "deals_by_owner",
        height: "large",
      },
      {
        id: "qualified_leads_table",
        type: "table",
        title: "Hot Leads (Qualified)",
        data_source: "qualified_leads",
        height: "large",
      },
      {
        id: "upcoming_activities",
        type: "table",
        title: "Today's Activities",
        data_source: "activities",
        height: "medium",
      },
    ],
    quick_actions: [
      { id: "new_deal", label: "New Deal", icon: "➕", action: "create_deal" },
      { id: "log_activity", label: "Log Activity", icon: "📝", action: "log_activity" },
      { id: "call_lead", label: "Call Lead", icon: "☎️", action: "initiate_call" },
      { id: "send_proposal", label: "Send Proposal", icon: "📧", action: "send_proposal" },
    ],
    filters: [
      { id: "stage", type: "multi_select", label: "Deal Stage" },
      { id: "date_range", type: "date_range", label: "Date Range" },
    ],
    permissions: {
      view: ["sales_rep"],
      edit: ["sales_rep"],
      delete: [],
      approve: [],
    },
  }
}

function buildSalesManagerWorkbench(): L1Projection {
  return {
    workbench: "sales",
    user_role: "sales_manager",
    domain: "sales",
    layout: "dashboard",
    metrics: [
      {
        id: "team_pipeline",
        title: "Team Pipeline",
        value: 2800000,
        trend: "up",
        trend_percent: 12,
        format: "currency",
        target: 3000000,
      },
      {
        id: "win_rate",
        title: "Win Rate",
        value: 32,
        trend: "up",
        trend_percent: 3,
        format: "percent",
        target: 35,
      },
      {
        id: "avg_deal_size",
        title: "Avg Deal Size",
        value: 87500,
        trend: "stable",
        trend_percent: 0,
        format: "currency",
      },
      {
        id: "sales_forecast",
        title: "This Month Forecast",
        value: 1200000,
        trend: "up",
        trend_percent: 5,
        format: "currency",
      },
    ],
    widgets: [
      {
        id: "team_pipeline_chart",
        type: "chart",
        title: "Pipeline by Stage",
        data_source: "pipeline_by_stage",
        height: "medium",
      },
      {
        id: "rep_rankings",
        type: "table",
        title: "Rep Performance",
        data_source: "rep_metrics",
        height: "large",
      },
      {
        id: "forecast_accuracy",
        type: "chart",
        title: "Forecast vs Actual",
        data_source: "forecast_accuracy",
        height: "medium",
      },
      {
        id: "stalled_deals",
        type: "table",
        title: "At-Risk Deals",
        data_source: "at_risk_deals",
        height: "medium",
      },
    ],
    quick_actions: [
      { id: "create_forecast", label: "Create Forecast", icon: "🎯", action: "create_forecast" },
      { id: "team_coaching", label: "Coach Rep", icon: "👥", action: "view_rep_details" },
      { id: "view_signals", label: "Deal Signals", icon: "⚡", action: "view_deal_signals" },
      { id: "export_report", label: "Export Report", icon: "📊", action: "export_report" },
    ],
    filters: [
      { id: "rep", type: "multi_select", label: "Sales Rep" },
      { id: "stage", type: "multi_select", label: "Deal Stage" },
      { id: "date_range", type: "date_range", label: "Date Range" },
    ],
    permissions: {
      view: ["sales_manager"],
      edit: ["sales_manager"],
      delete: ["sales_manager"],
      approve: ["sales_manager"],
    },
  }
}

// ============================================================================
// CUSTOMER SUCCESS DOMAIN
// ============================================================================

function buildCSManagerWorkbench(): L1Projection {
  return {
    workbench: "cs",
    user_role: "cs_manager",
    domain: "customer_success",
    layout: "dashboard",
    metrics: [
      {
        id: "nrr",
        title: "NRR",
        value: 108,
        trend: "up",
        trend_percent: 2,
        format: "percent",
        target: 110,
      },
      {
        id: "churn_rate",
        title: "Churn Rate",
        value: 3,
        trend: "down",
        trend_percent: 1,
        format: "percent",
        target: 2,
      },
      {
        id: "health_score_avg",
        title: "Avg Health Score",
        value: 87,
        trend: "up",
        trend_percent: 3,
        format: "percent",
      },
      {
        id: "renewals_at_risk",
        title: "At-Risk Renewals",
        value: 3,
        trend: "down",
        trend_percent: 2,
        format: "number",
      },
    ],
    widgets: [
      {
        id: "health_by_segment",
        type: "chart",
        title: "Health Score by Segment",
        data_source: "health_by_segment",
        height: "medium",
      },
      {
        id: "renewal_calendar",
        type: "table",
        title: "Upcoming Renewals",
        data_source: "renewal_calendar",
        height: "large",
      },
      {
        id: "at_risk_accounts",
        type: "table",
        title: "At-Risk Accounts",
        data_source: "at_risk_accounts",
        height: "large",
      },
      {
        id: "usage_trends",
        type: "chart",
        title: "Feature Adoption",
        data_source: "usage_trends",
        height: "medium",
      },
    ],
    quick_actions: [
      { id: "schedule_ebr", label: "Schedule EBR", icon: "📅", action: "schedule_ebr" },
      { id: "expansion_opp", label: "Expansion Opp", icon: "📈", action: "create_expansion" },
      { id: "send_playbook", label: "Send Playbook", icon: "📖", action: "send_playbook" },
      { id: "review_health", label: "Review Health", icon: "❤️", action: "review_health" },
    ],
    filters: [
      { id: "segment", type: "multi_select", label: "Segment" },
      { id: "health", type: "multi_select", label: "Health Score" },
    ],
    permissions: {
      view: ["cs_manager"],
      edit: ["cs_manager"],
      delete: ["cs_manager"],
      approve: ["cs_manager"],
    },
  }
}

function buildCSSpecialistWorkbench(): L1Projection {
  return {
    workbench: "cs",
    user_role: "cs_specialist",
    domain: "customer_success",
    layout: "dashboard",
    metrics: [
      {
        id: "my_accounts",
        title: "My Accounts",
        value: 18,
        trend: "stable",
        trend_percent: 0,
        format: "number",
      },
      {
        id: "health_avg",
        title: "Avg Health",
        value: 85,
        trend: "up",
        trend_percent: 2,
        format: "percent",
      },
      {
        id: "tasks_pending",
        title: "Pending Tasks",
        value: 7,
        trend: "up",
        trend_percent: 15,
        format: "number",
      },
      {
        id: "next_renewal",
        title: "Next Renewal",
        value: "5 days",
        trend: "stable",
        trend_percent: 0,
        format: "duration",
      },
    ],
    widgets: [
      {
        id: "my_accounts_list",
        type: "table",
        title: "My Accounts",
        data_source: "accounts_by_specialist",
        height: "large",
      },
      {
        id: "pending_actions",
        type: "table",
        title: "Pending Actions",
        data_source: "pending_actions",
        height: "large",
      },
    ],
    quick_actions: [
      { id: "log_call", label: "Log Call", icon: "☎️", action: "log_call" },
      { id: "log_email", label: "Log Email", icon: "📧", action: "log_email" },
      { id: "update_health", label: "Update Health", icon: "❤️", action: "update_health" },
    ],
    filters: [
      { id: "account_type", type: "multi_select", label: "Account Type" },
    ],
    permissions: {
      view: ["cs_specialist"],
      edit: ["cs_specialist"],
      delete: [],
      approve: [],
    },
  }
}

// ============================================================================
// FINANCE DOMAIN
// ============================================================================

function buildFinanceManagerWorkbench(): L1Projection {
  return {
    workbench: "finance",
    user_role: "finance_manager",
    domain: "finance",
    layout: "dashboard",
    metrics: [
      {
        id: "cash_position",
        title: "Cash Position",
        value: 2500000,
        trend: "up",
        trend_percent: 8,
        format: "currency",
      },
      {
        id: "mrr",
        title: "MRR",
        value: 450000,
        trend: "up",
        trend_percent: 5,
        format: "currency",
      },
      {
        id: "runway",
        title: "Runway",
        value: 18,
        trend: "up",
        trend_percent: 2,
        format: "duration",
        target: 24,
      },
      {
        id: "payables_overdue",
        title: "Payables Overdue",
        value: 15000,
        trend: "down",
        trend_percent: 3,
        format: "currency",
      },
    ],
    widgets: [
      {
        id: "cash_flow_projection",
        type: "chart",
        title: "Cash Flow Projection",
        data_source: "cash_flow",
        height: "large",
      },
      {
        id: "revenue_breakdown",
        type: "chart",
        title: "Revenue Breakdown",
        data_source: "revenue_breakdown",
        height: "medium",
      },
      {
        id: "collections_priority",
        type: "table",
        title: "Collections Priority",
        data_source: "overdue_invoices",
        height: "large",
      },
      {
        id: "expense_trends",
        type: "chart",
        title: "Expense Trends",
        data_source: "expense_trends",
        height: "medium",
      },
    ],
    quick_actions: [
      { id: "create_budget", label: "Create Budget", icon: "📊", action: "create_budget" },
      { id: "send_invoice", label: "Send Invoice", icon: "📄", action: "send_invoice" },
      { id: "export_financials", label: "Export Financials", icon: "💾", action: "export_financials" },
    ],
    filters: [
      { id: "date_range", type: "date_range", label: "Date Range" },
      { id: "category", type: "multi_select", label: "Category" },
    ],
    permissions: {
      view: ["finance_manager"],
      edit: ["finance_manager"],
      delete: ["finance_manager"],
      approve: ["finance_manager"],
    },
  }
}

function buildFinanceAnalystWorkbench(): L1Projection {
  return {
    workbench: "finance",
    user_role: "finance_analyst",
    domain: "finance",
    layout: "dashboard",
    metrics: [
      {
        id: "invoices_pending",
        title: "Invoices Pending",
        value: 23,
        trend: "up",
        trend_percent: 5,
        format: "number",
      },
      {
        id: "collections_this_week",
        title: "Collections This Week",
        value: 125000,
        trend: "up",
        trend_percent: 12,
        format: "currency",
      },
      {
        id: "avg_payment_time",
        title: "Avg Payment Time",
        value: 8,
        trend: "down",
        trend_percent: 3,
        format: "duration",
        target: 7,
      },
    ],
    widgets: [
      {
        id: "payment_status_breakdown",
        type: "chart",
        title: "Payment Status",
        data_source: "payment_status",
        height: "medium",
      },
      {
        id: "invoice_aging",
        type: "table",
        title: "Invoice Aging",
        data_source: "invoice_aging",
        height: "large",
      },
    ],
    quick_actions: [
      { id: "send_reminder", label: "Send Reminder", icon: "🔔", action: "send_reminder" },
      { id: "mark_paid", label: "Mark Paid", icon: "✅", action: "mark_paid" },
    ],
    filters: [
      { id: "status", type: "multi_select", label: "Status" },
    ],
    permissions: {
      view: ["finance_analyst"],
      edit: [],
      delete: [],
      approve: [],
    },
  }
}

// ============================================================================
// SUPPORT DOMAIN
// ============================================================================

function buildSupportLeadWorkbench(): L1Projection {
  return {
    workbench: "support",
    user_role: "support_lead",
    domain: "support",
    layout: "dashboard",
    metrics: [
      {
        id: "open_tickets",
        title: "Open Tickets",
        value: 23,
        trend: "down",
        trend_percent: 8,
        format: "number",
      },
      {
        id: "avg_resolution_time",
        title: "Avg Resolution",
        value: 4,
        trend: "down",
        trend_percent: 5,
        format: "duration",
        target: 3,
      },
      {
        id: "csat_score",
        title: "CSAT Score",
        value: 92,
        trend: "up",
        trend_percent: 3,
        format: "percent",
        target: 95,
      },
      {
        id: "team_utilization",
        title: "Team Utilization",
        value: 87,
        trend: "up",
        trend_percent: 2,
        format: "percent",
      },
    ],
    widgets: [
      {
        id: "ticket_queue",
        type: "table",
        title: "Ticket Queue",
        data_source: "ticket_queue",
        height: "large",
      },
      {
        id: "team_performance",
        type: "table",
        title: "Team Performance",
        data_source: "team_performance",
        height: "large",
      },
      {
        id: "resolution_by_category",
        type: "chart",
        title: "Tickets by Category",
        data_source: "tickets_by_category",
        height: "medium",
      },
    ],
    quick_actions: [
      { id: "assign_ticket", label: "Assign Ticket", icon: "👤", action: "assign_ticket" },
      { id: "escalate", label: "Escalate", icon: "🚀", action: "escalate_ticket" },
    ],
    filters: [
      { id: "status", type: "multi_select", label: "Status" },
      { id: "priority", type: "multi_select", label: "Priority" },
    ],
    permissions: {
      view: ["support_lead"],
      edit: ["support_lead"],
      delete: [],
      approve: ["support_lead"],
    },
  }
}

function buildSupportAgentWorkbench(): L1Projection {
  return {
    workbench: "support",
    user_role: "support_agent",
    domain: "support",
    layout: "dashboard",
    metrics: [
      {
        id: "my_tickets",
        title: "My Open Tickets",
        value: 5,
        trend: "down",
        trend_percent: 2,
        format: "number",
      },
      {
        id: "resolved_today",
        title: "Resolved Today",
        value: 8,
        trend: "up",
        trend_percent: 15,
        format: "number",
      },
      {
        id: "avg_response_time",
        title: "Avg Response Time",
        value: 12,
        trend: "down",
        trend_percent: 3,
        format: "duration",
      },
    ],
    widgets: [
      {
        id: "my_queue",
        type: "table",
        title: "My Queue",
        data_source: "my_tickets",
        height: "large",
      },
    ],
    quick_actions: [
      { id: "take_ticket", label: "Take Ticket", icon: "📥", action: "take_ticket" },
      { id: "send_response", label: "Send Response", icon: "💬", action: "send_response" },
    ],
    filters: [],
    permissions: {
      view: ["support_agent"],
      edit: [],
      delete: [],
      approve: [],
    },
  }
}

// ============================================================================
// REMAINING DOMAINS
// ============================================================================

function buildMarketingManagerWorkbench(): L1Projection {
  return {
    workbench: "marketing",
    user_role: "marketing_manager",
    domain: "marketing",
    layout: "dashboard",
    metrics: [
      { id: "leads_generated", title: "Leads Generated", value: 124, trend: "up", trend_percent: 18, format: "number" },
      { id: "cost_per_lead", title: "Cost Per Lead", value: 45, trend: "down", trend_percent: 8, format: "currency" },
      { id: "conversion_rate", title: "Conversion Rate", value: 8.5, trend: "up", trend_percent: 2, format: "percent" },
      { id: "campaign_roi", title: "Campaign ROI", value: 320, trend: "up", trend_percent: 15, format: "percent" },
    ],
    widgets: [
      { id: "campaign_performance", type: "chart", title: "Campaign Performance", data_source: "campaigns", height: "medium" },
      { id: "lead_sources", type: "chart", title: "Lead Sources", data_source: "lead_sources", height: "medium" },
      { id: "active_campaigns", type: "table", title: "Active Campaigns", data_source: "active_campaigns", height: "large" },
    ],
    quick_actions: [
      { id: "create_campaign", label: "Create Campaign", icon: "📣", action: "create_campaign" },
      { id: "analyze_performance", label: "Analyze", icon: "📊", action: "analyze_performance" },
    ],
    filters: [
      { id: "campaign_type", type: "multi_select", label: "Campaign Type" },
    ],
    permissions: {
      view: ["marketing_manager"],
      edit: ["marketing_manager"],
      delete: ["marketing_manager"],
      approve: ["marketing_manager"],
    },
  }
}

function buildEngineeringLeadWorkbench(): L1Projection {
  return {
    workbench: "engineering",
    user_role: "engineering_lead",
    domain: "engineering",
    layout: "dashboard",
    metrics: [
      { id: "bugs_open", title: "Open Bugs", value: 12, trend: "down", trend_percent: 3, format: "number" },
      { id: "deployment_frequency", title: "Deployments/Week", value: 5, trend: "up", trend_percent: 1, format: "number" },
      { id: "build_success_rate", title: "Build Success", value: 99.2, trend: "stable", trend_percent: 0, format: "percent" },
      { id: "avg_pr_review_time", title: "PR Review Time", value: 8, trend: "down", trend_percent: 5, format: "duration" },
    ],
    widgets: [
      { id: "deployment_timeline", type: "chart", title: "Deployment Timeline", data_source: "deployments", height: "medium" },
      { id: "bug_priority", type: "chart", title: "Bugs by Priority", data_source: "bugs_by_priority", height: "medium" },
      { id: "team_velocity", type: "table", title: "Team Velocity", data_source: "team_velocity", height: "large" },
    ],
    quick_actions: [
      { id: "start_sprint", label: "Start Sprint", icon: "▶️", action: "start_sprint" },
      { id: "review_pr", label: "Review PR", icon: "👁️", action: "review_pr" },
    ],
    filters: [],
    permissions: {
      view: ["engineering_lead"],
      edit: ["engineering_lead"],
      delete: [],
      approve: ["engineering_lead"],
    },
  }
}

function buildOpsManagerWorkbench(): L1Projection {
  return {
    workbench: "operations",
    user_role: "ops_manager",
    domain: "operations",
    layout: "dashboard",
    metrics: [
      { id: "system_uptime", title: "System Uptime", value: 99.9, trend: "stable", trend_percent: 0, format: "percent" },
      { id: "incident_count", title: "Incidents This Week", value: 2, trend: "down", trend_percent: 50, format: "number" },
      { id: "process_efficiency", title: "Process Efficiency", value: 94, trend: "up", trend_percent: 3, format: "percent" },
    ],
    widgets: [
      { id: "system_status", type: "table", title: "System Status", data_source: "system_status", height: "large" },
      { id: "incident_log", type: "table", title: "Incident Log", data_source: "incident_log", height: "large" },
    ],
    quick_actions: [
      { id: "view_logs", label: "View Logs", icon: "📋", action: "view_logs" },
      { id: "incident_response", label: "Incident Response", icon: "🚨", action: "incident_response" },
    ],
    filters: [],
    permissions: {
      view: ["ops_manager"],
      edit: ["ops_manager"],
      delete: [],
      approve: ["ops_manager"],
    },
  }
}

function buildCEOWorkbench(): L1Projection {
  return {
    workbench: "executive",
    user_role: "ceo",
    domain: "company",
    layout: "dashboard",
    metrics: [
      { id: "arr", title: "ARR", value: 5400000, trend: "up", trend_percent: 12, format: "currency" },
      { id: "nrr", title: "NRR", value: 108, trend: "up", trend_percent: 2, format: "percent" },
      { id: "cash_runway", title: "Cash Runway", value: 32, trend: "up", trend_percent: 5, format: "duration" },
      { id: "employee_count", title: "Headcount", value: 87, trend: "up", trend_percent: 3, format: "number" },
    ],
    widgets: [
      { id: "revenue_trend", type: "chart", title: "Revenue Trend", data_source: "revenue_trend", height: "medium" },
      { id: "company_health", type: "chart", title: "Company Health", data_source: "company_health", height: "medium" },
      { id: "department_kpis", type: "table", title: "Department KPIs", data_source: "department_kpis", height: "large" },
      { id: "board_metrics", type: "table", title: "Board Metrics", data_source: "board_metrics", height: "large" },
    ],
    quick_actions: [
      { id: "board_deck", label: "Board Deck", icon: "📊", action: "view_board_deck" },
      { id: "all_departments", label: "All Departments", icon: "🏢", action: "view_all_departments" },
    ],
    filters: [],
    permissions: {
      view: ["ceo"],
      edit: [],
      delete: [],
      approve: [],
    },
  }
}

function buildDefaultWorkbench(): L1Projection {
  return {
    workbench: "operations",
    user_role: "user",
    domain: "general",
    layout: "dashboard",
    metrics: [
      { id: "total_tasks", title: "Total Tasks", value: 42, trend: "stable", trend_percent: 0, format: "number" },
      { id: "completed_today", title: "Completed Today", value: 8, trend: "up", trend_percent: 15, format: "number" },
    ],
    widgets: [
      { id: "my_tasks", type: "table", title: "My Tasks", data_source: "my_tasks", height: "large" },
    ],
    quick_actions: [
      { id: "new_task", label: "New Task", icon: "➕", action: "create_task" },
    ],
    filters: [],
    permissions: {
      view: ["user"],
      edit: [],
      delete: [],
      approve: [],
    },
  }
}
