/**
 * Workbench Component Generator
 * 
 * Generates workbench UI from L1 Projection
 * Maps projection metadata → React components
 */

"use client"

import React from "react"
import type { L1Projection, MetricProjection, WidgetProjection, QuickActionProjection } from "@integratewise/types"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"

/**
 * Render a metric projection as a card
 */
export function MetricCard({ metric }: { metric: MetricProjection }) {
  const getTrendColor = () => {
    if (metric.trend === "up") return "text-green-600"
    if (metric.trend === "down") return "text-red-600"
    return "text-gray-600"
  }

  const formatValue = (value: number | string) => {
    if (metric.format === "percent") return `${value}%`
    if (metric.format === "currency") return `$${value}`
    if (metric.format === "duration") return `${value}d`
    return value
  }

  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="text-sm font-medium text-muted-foreground">{metric.title}</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="flex items-end justify-between">
          <div>
            <p className="text-2xl font-bold">{formatValue(metric.value)}</p>
            {metric.target && (
              <p className="text-xs text-muted-foreground mt-1">
                Target: {formatValue(metric.target)}
              </p>
            )}
          </div>
          <div className={`text-sm font-medium ${getTrendColor()}`}>
            {metric.trend === "up" ? "↑" : metric.trend === "down" ? "↓" : "→"}{" "}
            {Math.abs(metric.trend_percent)}%
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

/**
 * Render a widget projection as a placeholder (actual chart would be here)
 */
export function WidgetCard({ widget }: { widget: WidgetProjection }) {
  const heightClass =
    widget.height === "small"
      ? "h-48"
      : widget.height === "medium"
        ? "h-64"
        : widget.height === "large"
          ? "h-96"
          : "h-64"

  return (
    <Card className={heightClass}>
      <CardHeader>
        <CardTitle className="text-sm font-medium">{widget.title}</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="flex items-center justify-center h-full text-muted-foreground">
          <p className="text-sm">[{widget.type} from {widget.data_source}]</p>
        </div>
      </CardContent>
    </Card>
  )
}

/**
 * Render quick actions as buttons
 */
export function QuickActionButton({ action }: { action: QuickActionProjection }) {
  return (
    <Button
      variant="outline"
      className="w-full justify-start"
      onClick={() => {
        console.log("[v0] Quick action:", action.id, action.action)
        // Actual action handler would go here
      }}
    >
      <span className="mr-2">{action.icon}</span>
      {action.label}
    </Button>
  )
}

/**
 * Generate complete workbench from L1 Projection
 */
export function WorkbenchRenderer({ projection }: { projection: L1Projection }) {
  return (
    <div className="space-y-6 p-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold">{projection.workbench} Workbench</h1>
        <p className="text-muted-foreground mt-1">
          Role: {projection.user_role} | Domain: {projection.domain} | Layout: {projection.layout}
        </p>
      </div>

      {/* Metrics Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {projection.metrics.map((metric) => (
          <MetricCard key={metric.id} metric={metric} />
        ))}
      </div>

      {/* Quick Actions */}
      <div className="bg-card border rounded-lg p-4">
        <h2 className="text-lg font-semibold mb-4">Quick Actions</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
          {projection.quick_actions.map((action) => (
            <QuickActionButton key={action.id} action={action} />
          ))}
        </div>
      </div>

      {/* Widgets */}
      <div>
        <h2 className="text-lg font-semibold mb-4">Analytics</h2>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {projection.widgets.map((widget) => (
            <WidgetCard key={widget.id} widget={widget} />
          ))}
        </div>
      </div>
    </div>
  )
}

/**
 * Build an L1 Projection from raw data
 * In real implementation, this would come from server based on user context
 */
export function buildSalesWorkbench(): L1Projection {
  return {
    workbench: "sales",
    user_role: "Sales Manager",
    domain: "sales",
    layout: "dashboard",
    metrics: [
      {
        id: "pipeline_total",
        title: "Total Pipeline",
        value: 1200000,
        trend: "up",
        trend_percent: 12,
        format: "currency",
        target: 1500000,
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
        value: 85000,
        trend: "stable",
        trend_percent: 0,
        format: "currency",
      },
      {
        id: "sales_cycle",
        title: "Sales Cycle",
        value: 47,
        trend: "down",
        trend_percent: 5,
        format: "duration",
        target: 45,
      },
    ],
    widgets: [
      {
        id: "pipeline_by_stage",
        type: "chart",
        title: "Pipeline by Stage",
        data_source: "freshsales_deals",
        height: "medium",
      },
      {
        id: "forecast_accuracy",
        type: "chart",
        title: "Forecast Accuracy",
        data_source: "sales_forecasts",
        height: "medium",
      },
      {
        id: "rep_rankings",
        type: "table",
        title: "Rep Productivity Rankings",
        data_source: "rep_metrics",
        height: "large",
      },
      {
        id: "deal_signals",
        type: "table",
        title: "Deal Intelligence Signals",
        data_source: "merge_fields_opportunity",
        height: "large",
      },
    ],
    quick_actions: [
      {
        id: "new_deal",
        label: "New Deal",
        icon: "➕",
        action: "create_deal",
      },
      {
        id: "update_stage",
        label: "Update Stage",
        icon: "📈",
        action: "update_deal_stage",
      },
      {
        id: "create_forecast",
        label: "Create Forecast",
        icon: "🎯",
        action: "create_forecast",
      },
      {
        id: "view_signals",
        label: "View Signals",
        icon: "⚡",
        action: "view_deal_signals",
      },
    ],
    filters: [
      {
        id: "stage_filter",
        type: "multi_select",
        label: "Deal Stage",
        values: [
          { label: "Discovery", value: "discovery" },
          { label: "Qualification", value: "qualification" },
          { label: "Negotiation", value: "negotiation" },
          { label: "Closed", value: "closed" },
        ],
      },
      {
        id: "date_filter",
        type: "date_range",
        label: "Date Range",
      },
    ],
    permissions: {
      view: ["sales_manager", "sales_rep", "sales_ops"],
      edit: ["sales_manager", "sales_ops"],
      delete: ["sales_manager"],
      approve: ["sales_manager"],
    },
  }
}
