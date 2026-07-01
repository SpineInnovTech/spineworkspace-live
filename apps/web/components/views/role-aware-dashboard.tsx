"use client"

import React from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { useL1Projection } from "@/lib/l1-l2-context"
import { useL1ActionRouting } from "@/lib/use-l1-action-routing"
import { useWorkspaceLoader, useWorkspaceMetric, useWorkspaceWidget } from "@/lib/use-workspace-loader"
import { cn } from "@/lib/utils"
import { AlertTriangle, TrendingUp, TrendingDown, RotateCw } from "lucide-react"

/**
 * Role-Aware Dashboard
 * Renders workbench tailored to user's role via L1 Projection
 * Hydrated with real Spine data through MCP connector
 * Automatically updates when role changes
 */
export function RoleAwareDashboard() {
  const { projection, spineData, isLoading, error, refresh } = useWorkspaceLoader()
  const { handleActionClick } = useL1ActionRouting()

  if (error) {
    return (
      <div className="p-6 flex items-center gap-3 bg-destructive/10 border border-destructive/30 rounded-lg">
        <AlertTriangle className="h-5 w-5 text-destructive" />
        <div>
          <p className="font-medium text-destructive">Error loading workbench</p>
          <p className="text-sm text-destructive/80">{error}</p>
        </div>
      </div>
    )
  }

  if (loading || !projection) {
    return (
      <div className="p-6 space-y-6">
        <Skeleton className="h-10 w-48" />
        <div className="grid grid-cols-4 gap-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-32" />
          ))}
        </div>
        <div className="grid grid-cols-2 gap-4">
          {Array.from({ length: 2 }).map((_, i) => (
            <Skeleton key={i} className="h-96" />
          ))}
        </div>
      </div>
    )
  }

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground capitalize">
            {projection.workbench} Workbench
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Role: {projection.user_role.replace(/_/g, " ")} | Domain: {projection.domain}
          </p>
        </div>
        <Button 
          variant="outline" 
          size="icon"
          onClick={refresh}
          disabled={isLoading}
          title="Refresh workspace data"
        >
          <RotateCw className={cn("h-4 w-4", isLoading && "animate-spin")} />
        </Button>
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
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {projection.quick_actions.map((action) => (
            <Button
              key={action.id}
              variant="outline"
              className="w-full justify-start"
              onClick={() => handleActionClick(action)}
            >
              <span className="mr-2">{action.icon}</span>
              <span className="text-sm truncate">{action.label}</span>
            </Button>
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
 * Metric Card Component
 * Displays KPI with trend, target, and formatting
 * Hydrated with real Spine data from MCP connector
 */
function MetricCard({ metric }: any) {
  const { value, trend, formatted } = useWorkspaceMetric(metric.key)

  const getTrendIcon = () => {
    if (trend > 0) return <TrendingUp className="h-4 w-4 text-green-600" />
    if (trend < 0) return <TrendingDown className="h-4 w-4 text-red-600" />
    return <div className="h-4 w-4 text-gray-400">→</div>
  }

  const getTrendColor = () => {
    if (trend > 0) return "text-green-600"
    if (trend < 0) return "text-red-600"
    return "text-gray-600"
  }

  return (
    <Card className="bg-card border-2 border-primary/20 hover:border-primary/40 transition-colors">
      <CardHeader className="pb-2">
        <CardTitle className="text-sm font-medium text-muted-foreground">
          {metric.title}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="flex items-end justify-between">
          <div>
            <p className="text-2xl font-bold">{formatted}</p>
            {metric.target && (
              <p className="text-xs text-muted-foreground mt-1">
                Target: {metric.target}
              </p>
            )}
          </div>
          <div className={cn("text-sm font-medium flex items-center gap-1", getTrendColor())}>
            {getTrendIcon()}
            <span>{Math.abs(trend)}%</span>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

/**
 * Widget Card Component
 * Placeholder for charts, tables, and analytics
 */
function WidgetCard({ widget }: any) {
  const heightClass =
    widget.height === "small"
      ? "h-48"
      : widget.height === "medium"
        ? "h-64"
        : widget.height === "large"
          ? "h-96"
          : "h-64"

  return (
    <Card className={`${heightClass} bg-card border-2 border-primary/20`}>
      <CardHeader>
        <CardTitle className="text-sm font-medium">{widget.title}</CardTitle>
      </CardHeader>
      <CardContent className="h-full flex items-center justify-center text-muted-foreground">
        <p className="text-sm text-center">
          [{widget.type.toUpperCase()} from {widget.data_source}]
        </p>
      </CardContent>
    </Card>
  )
}
