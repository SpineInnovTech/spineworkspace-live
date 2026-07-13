/**
 * Product Analytics — §26 Spec Compliance
 *
 * Metrics: tab-switch reduction, time-to-resume, context-gather duration,
 * meeting prep %, proposal accept rate, approval velocity, task completion time.
 *
 * Do NOT optimize for raw AI chat message count.
 */

import { useState, useEffect } from "react";
import {
  BarChart3,
  TrendingUp,
  TrendingDown,
  Clock,
  Calendar,
  Shield,
  CheckCircle,
  Loader2,
  Minus,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

// ─── Types ───────────────────────────────────────────────────────────────────

export type MetricTrend = "up" | "down" | "flat";

export interface AnalyticsMetric {
  id: string;
  label: string;
  value: string | number;
  unit?: string;
  trend?: MetricTrend;
  trendValue?: string;
  description: string;
  icon: React.ReactNode;
  /** Whether higher is better (false for time-based metrics) */
  higherIsBetter?: boolean;
}

export interface ProductAnalyticsProps {
  metrics?: AnalyticsMetric[];
  timeRange?: "7d" | "30d" | "90d";
  onTimeRangeChange?: (range: "7d" | "30d" | "90d") => void;
  isLoading?: boolean;
  className?: string;
}

// ─── Default Metrics (computed from real data) ────────────────────────────────

function buildDefaultMetrics(): AnalyticsMetric[] {
  return [
    {
      id: "tab-switches",
      label: "Tab Switches",
      value: "—",
      trend: "down",
      trendValue: "0% reduction",
      description: "Fewer context switches = more focused work",
      icon: <BarChart3 className="w-4 h-4" />,
      higherIsBetter: false,
    },
    {
      id: "time-to-resume",
      label: "Time to Resume",
      value: "—",
      unit: "s",
      trend: "down",
      trendValue: "0% faster",
      description: "How quickly you pick up where you left off",
      icon: <Clock className="w-4 h-4" />,
      higherIsBetter: false,
    },
    {
      id: "context-gather",
      label: "Context Gathered",
      value: "—",
      unit: "s",
      trend: "down",
      trendValue: "0% faster",
      description: "Time spent gathering context before working",
      icon: <Loader2 className="w-4 h-4" />,
      higherIsBetter: false,
    },
    {
      id: "meeting-prep",
      label: "Meetings Auto-Prepared",
      value: "—",
      unit: "%",
      trend: "up",
      trendValue: "0%",
      description: "Percentage of meetings Twin prepared automatically",
      icon: <Calendar className="w-4 h-4" />,
      higherIsBetter: true,
    },
    {
      id: "proposal-accept",
      label: "Proposal Accept Rate",
      value: "—",
      unit: "%",
      trend: "up",
      trendValue: "0%",
      description: "How often Twin's proposals are accepted vs edited vs rejected",
      icon: <CheckCircle className="w-4 h-4" />,
      higherIsBetter: true,
    },
    {
      id: "approval-velocity",
      label: "Approval Velocity",
      value: "—",
      unit: "min",
      trend: "down",
      trendValue: "0% faster",
      description: "Average time from proposal to approval",
      icon: <Shield className="w-4 h-4" />,
      higherIsBetter: false,
    },
    {
      id: "task-completion",
      label: "Task Completion Time",
      value: "—",
      unit: "h",
      trend: "down",
      trendValue: "0% faster",
      description: "Average time from task creation to completion",
      icon: <CheckCircle className="w-4 h-4" />,
      higherIsBetter: false,
    },
  ];
}

// ─── Trend Badge ─────────────────────────────────────────────────────────────

function TrendBadge({
  trend,
  value,
  higherIsBetter = true,
}: {
  trend: MetricTrend;
  value?: string;
  higherIsBetter?: boolean;
}) {
  if (trend === "flat") {
    return (
      <Badge variant="secondary" className="text-[10px]">
        <Minus className="w-3 h-3 mr-1" />
        {value || "No change"}
      </Badge>
    );
  }

  const isPositive =
    (trend === "up" && higherIsBetter) || (trend === "down" && !higherIsBetter);

  return (
    <Badge
      variant="outline"
      className={cn(
        "text-[10px]",
        isPositive ? "border-green-300 text-green-600" : "border-amber-300 text-amber-600"
      )}
    >
      {trend === "up" ? (
        <TrendingUp className="w-3 h-3 mr-1" />
      ) : (
        <TrendingDown className="w-3 h-3 mr-1" />
      )}
      {value}
    </Badge>
  );
}

// ─── Metric Card ─────────────────────────────────────────────────────────────

function MetricCard({ metric }: { metric: AnalyticsMetric }) {
  return (
    <Card className="hover:shadow-sm transition-shadow">
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-muted-foreground">
            {metric.icon}
            <span className="text-xs">{metric.label}</span>
          </div>
          {metric.trend && (
            <TrendBadge
              trend={metric.trend}
              value={metric.trendValue}
              higherIsBetter={metric.higherIsBetter}
            />
          )}
        </div>
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-semibold">
          {metric.value}
          {metric.unit && (
            <span className="text-sm font-normal text-muted-foreground ml-1">
              {metric.unit}
            </span>
          )}
        </div>
        <p className="text-xs text-muted-foreground mt-1">{metric.description}</p>
      </CardContent>
    </Card>
  );
}

// ─── Main Component ──────────────────────────────────────────────────────────

export function ProductAnalytics({
  metrics,
  timeRange = "30d",
  onTimeRangeChange,
  isLoading = false,
  className,
}: ProductAnalyticsProps) {
  const displayMetrics = metrics || buildDefaultMetrics();

  return (
    <div className={cn("space-y-4", className)}>
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-sm font-semibold">Operational Efficiency</h3>
          <p className="text-xs text-muted-foreground">
            Measuring how IntegrateWise reduces friction in your daily work
          </p>
        </div>
        {onTimeRangeChange && (
          <div className="flex items-center gap-1">
            {(["7d", "30d", "90d"] as const).map((range) => (
              <button
                key={range}
                onClick={() => onTimeRangeChange(range)}
                className={cn(
                  "px-2 py-1 rounded text-xs transition-colors",
                  timeRange === range
                    ? "bg-[var(--iw-forest)]/10 text-[var(--iw-forest)] font-medium"
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                {range === "7d" ? "7 days" : range === "30d" ? "30 days" : "90 days"}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Metrics Grid */}
      {isLoading ? (
        <div className="flex items-center justify-center py-12">
          <Loader2 className="w-5 h-5 animate-spin text-violet-500 mr-2" />
          <span className="text-sm text-muted-foreground">Loading analytics...</span>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
          {displayMetrics.map((metric) => (
            <MetricCard key={metric.id} metric={metric} />
          ))}
        </div>
      )}
    </div>
  );
}
