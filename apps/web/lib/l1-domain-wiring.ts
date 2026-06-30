/**
 * L1 to Domain Wiring Layer
 * 
 * Maps L1 projection actions and widgets to domain-specific views and handlers
 * Enables seamless navigation from L1 quick actions to domain workspaces
 */

import type { QuickActionProjection, WidgetProjection } from "@integratewise/types"
import type { DomainId } from "@/components/domains/domain-types"

/**
 * Map quick action to domain navigation route
 */
export interface ActionRoute {
  domain: DomainId
  view: string
  params?: Record<string, string>
}

export const actionRouteMap: Record<string, ActionRoute> = {
  // Sales actions
  create_deal: { domain: "salesops", view: "pipeline" },
  log_activity: { domain: "salesops", view: "activities" },
  initiate_call: { domain: "salesops", view: "dialer" },
  send_proposal: { domain: "salesops", view: "documents" },
  update_deal_stage: { domain: "salesops", view: "pipeline" },
  create_forecast: { domain: "salesops", view: "forecasting" },
  view_deal_signals: { domain: "salesops", view: "intelligence" },

  // CS actions
  schedule_ebr: { domain: "account-success", view: "meetings-view" },
  create_expansion: { domain: "account-success", view: "opportunities" },
  send_playbook: { domain: "account-success", view: "documents-view" },
  review_health: { domain: "account-success", view: "health-dashboard" },
  update_health: { domain: "account-success", view: "accounts-view" },
  log_call: { domain: "account-success", view: "activities" },
  log_email: { domain: "account-success", view: "activities" },

  // Finance actions
  create_budget: { domain: "revops", view: "budgeting" },
  send_invoice: { domain: "revops", view: "invoicing" },
  export_financials: { domain: "revops", view: "reporting" },
  send_reminder: { domain: "revops", view: "collections" },
  mark_paid: { domain: "revops", view: "collections" },

  // Support actions
  assign_ticket: { domain: "account-success", view: "tickets" },
  escalate_ticket: { domain: "account-success", view: "tickets" },
  take_ticket: { domain: "account-success", view: "my-queue" },
  send_response: { domain: "account-success", view: "tickets" },

  // Marketing actions
  create_campaign: { domain: "personal", view: "campaigns" },
  analyze_performance: { domain: "personal", view: "analytics" },

  // Engineering actions
  start_sprint: { domain: "personal", view: "sprints" },
  review_pr: { domain: "personal", view: "code-review" },

  // Generic actions
  create_task: { domain: "personal", view: "tasks" },
  view_logs: { domain: "integratewise-apac", view: "system-logs" },
  incident_response: { domain: "integratewise-apac", view: "incidents" },
  view_board_deck: { domain: "integratewise-apac", view: "board-meeting" },
  view_all_departments: { domain: "integratewise-apac", view: "departments" },
  view_rep_details: { domain: "salesops", view: "team-performance" },
}

/**
 * Map widget data source to domain view
 */
export interface WidgetSource {
  domain: DomainId
  view: string
  dataFetch?: string
}

export const dataSourceMap: Record<string, WidgetSource> = {
  // Sales data sources
  deals_by_owner: { domain: "salesops", view: "pipeline" },
  qualified_leads: { domain: "salesops", view: "pipeline" },
  activities: { domain: "salesops", view: "activities" },
  pipeline_by_stage: { domain: "salesops", view: "pipeline" },
  rep_metrics: { domain: "salesops", view: "team-performance" },
  forecast_accuracy: { domain: "salesops", view: "forecasting" },
  at_risk_deals: { domain: "salesops", view: "pipeline" },
  deal_signals: { domain: "salesops", view: "intelligence" },

  // CS data sources
  health_by_segment: { domain: "account-success", view: "health-dashboard" },
  renewal_calendar: { domain: "account-success", view: "accounts-view" },
  at_risk_accounts: { domain: "account-success", view: "accounts-view" },
  usage_trends: { domain: "account-success", view: "account-master-view" },
  accounts_by_specialist: { domain: "account-success", view: "accounts-view" },
  pending_actions: { domain: "account-success", view: "tasks-view" },

  // Finance data sources
  cash_flow: { domain: "revops", view: "cash-flow" },
  revenue_breakdown: { domain: "revops", view: "reporting" },
  overdue_invoices: { domain: "revops", view: "collections" },
  expense_trends: { domain: "revops", view: "reporting" },
  payment_status: { domain: "revops", view: "collections" },
  invoice_aging: { domain: "revops", view: "collections" },

  // Support data sources
  ticket_queue: { domain: "account-success", view: "tickets" },
  team_performance: { domain: "account-success", view: "team-performance" },
  tickets_by_category: { domain: "account-success", view: "tickets" },
  my_tickets: { domain: "account-success", view: "my-queue" },
}

/**
 * Get navigation route for a quick action
 */
export function getActionRoute(actionId: string): ActionRoute | null {
  return actionRouteMap[actionId] || null
}

/**
 * Get data source location for a widget
 */
export function getDataSourceLocation(sourceId: string): WidgetSource | null {
  return dataSourceMap[sourceId] || null
}

/**
 * Build navigation URL from action
 */
export function getActionNavigationUrl(action: QuickActionProjection): string | null {
  const route = getActionRoute(action.action)
  if (!route) return null
  return `/workspace/${route.domain}/${route.view}`
}

/**
 * Build navigation URL from widget
 */
export function getWidgetNavigationUrl(widget: WidgetProjection): string | null {
  const source = getDataSourceLocation(widget.data_source)
  if (!source) return null
  return `/workspace/${source.domain}/${source.view}`
}
