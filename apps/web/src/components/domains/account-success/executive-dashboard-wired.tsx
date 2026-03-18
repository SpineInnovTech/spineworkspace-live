/**
 * Executive Dashboard (Wired) — Connected to backend via React Query
 * Uses useExecutiveDashboard hook for live data
 */
import {
  TrendingUp,
  TrendingDown,
  AlertTriangle,
  CheckSquare,
  Calendar,
  Users,
  Target,
  Clock,
  Sparkles,
  ArrowRight,
  Lightbulb,
  Loader2,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "../../ui/card";
import { Badge } from "../../ui/badge";
import { Button } from "../../ui/button";
import { Progress } from "../../ui/progress";
import { Skeleton } from "../../ui/skeleton";
import { cn } from "../../ui/utils";
import { HealthGauge, HealthBadge } from "./health-gauge";
import { useActOnInsight, useExecutiveDashboard } from "../../../hooks/use-cs-data";

interface MetricCardProps {
  value: string;
  label: string;
  sublabel?: string;
  trend?: "up" | "down" | "stable";
  trendLabel?: string;
  icon?: React.ReactNode;
  color?: string;
  isLoading?: boolean;
}

function MetricCard({
  value,
  label,
  sublabel,
  trend,
  trendLabel,
  icon,
  color = "#1E88E5",
  isLoading,
}: MetricCardProps) {
  if (isLoading) {
    return (
      <Card>
        <CardContent className="p-5">
          <Skeleton className="h-4 w-24 mb-2" />
          <Skeleton className="h-8 w-16 mb-2" />
          <Skeleton className="h-3 w-32" />
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="transition-all hover:shadow-md">
      <CardContent className="p-5">
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <p className="text-sm text-muted-foreground">{label}</p>
            <p className="text-2xl font-bold mt-1">{value}</p>
            {sublabel && <p className="text-xs text-muted-foreground mt-0.5">{sublabel}</p>}
            {trend && trendLabel && (
              <div className="flex items-center gap-1 mt-2">
                {trend === "up" ? (
                  <TrendingUp className="w-3 h-3 text-green-500" />
                ) : trend === "down" ? (
                  <TrendingDown className="w-3 h-3 text-red-500" />
                ) : null}
                <span
                  className={cn(
                    "text-xs",
                    trend === "up"
                      ? "text-green-500"
                      : trend === "down"
                        ? "text-red-500"
                        : "text-muted-foreground"
                  )}
                >
                  {trendLabel}
                </span>
              </div>
            )}
          </div>
          {icon && (
            <div
              className="w-10 h-10 rounded-lg flex items-center justify-center"
              style={{ backgroundColor: `${color}20`, color }}
            >
              {icon}
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

interface InsightCardProps {
  id: string;
  title: string;
  description: string;
  type: "success" | "warning" | "risk" | "opportunity";
  confidence?: number;
  sources?: string[];
  action?: string;
  onAct?: (id: string, action: string) => void;
}

function InsightCard({
  id,
  title,
  description,
  type,
  confidence,
  sources,
  action,
  onAct,
}: InsightCardProps) {
  const typeConfig = {
    success: { icon: CheckSquare, color: "text-green-500", bg: "bg-green-50 dark:bg-green-950/20" },
    warning: {
      icon: AlertTriangle,
      color: "text-amber-500",
      bg: "bg-amber-50 dark:bg-amber-950/20",
    },
    risk: { icon: AlertTriangle, color: "text-red-500", bg: "bg-red-50 dark:bg-red-950/20" },
    opportunity: {
      icon: Lightbulb,
      color: "text-purple-500",
      bg: "bg-purple-50 dark:bg-purple-950/20",
    },
  };

  const config = typeConfig[type];
  const Icon = config.icon;

  return (
    <Card className="overflow-hidden">
      <div
        className={cn("p-4 border-l-4", config.bg)}
        style={{ borderLeftColor: config.color.replace("text-", "").replace("-500", "") }}
      >
        <div className="flex items-start gap-3">
          <div className={cn("mt-0.5", config.color)}>
            <Icon className="w-5 h-5" />
          </div>
          <div className="flex-1 min-w-0">
            <h4 className="font-medium text-sm">{title}</h4>
            <p className="text-sm text-muted-foreground mt-1">{description}</p>

            {(confidence || sources) && (
              <div className="flex items-center gap-3 mt-2 text-xs text-muted-foreground">
                {confidence && (
                  <span className="flex items-center gap-1">
                    <Sparkles className="w-3 h-3" />
                    {confidence}% confidence
                  </span>
                )}
                {sources && sources.length > 0 && <span>Sources: {sources.join(", ")}</span>}
              </div>
            )}

            {action && (
              <Button
                variant="link"
                size="sm"
                className="h-auto p-0 mt-2"
                onClick={() => onAct?.(id, action)}
              >
                {action}
                <ArrowRight className="w-3 h-3 ml-1" />
              </Button>
            )}
          </div>
        </div>
      </div>
    </Card>
  );
}

interface TodayItemProps {
  type: "meeting" | "task" | "deadline" | "milestone";
  title: string;
  time: string;
  priority: "high" | "medium" | "low" | "critical";
  details?: string;
}

function TodayItem({ type, title, time, priority, details }: TodayItemProps) {
  const typeConfig = {
    meeting: { icon: Users, color: "text-blue-500", bg: "bg-blue-50 dark:bg-blue-950/20" },
    task: { icon: CheckSquare, color: "text-green-500", bg: "bg-green-50 dark:bg-green-950/20" },
    deadline: { icon: Clock, color: "text-red-500", bg: "bg-red-50 dark:bg-red-950/20" },
    milestone: { icon: Target, color: "text-purple-500", bg: "bg-purple-50 dark:bg-purple-950/20" },
  };

  const config = typeConfig[type];
  const Icon = config.icon;

  const priorityColors = {
    critical: "text-red-600 bg-red-50 dark:bg-red-950/20",
    high: "text-red-500 bg-red-50 dark:bg-red-950/20",
    medium: "text-amber-500 bg-amber-50 dark:bg-amber-950/20",
    low: "text-blue-500 bg-blue-50 dark:bg-blue-950/20",
  };

  return (
    <div className="flex items-start gap-3 p-3 rounded-lg hover:bg-muted/50 transition-colors">
      <div
        className={cn(
          "w-10 h-10 rounded-lg flex items-center justify-center shrink-0",
          config.bg,
          config.color
        )}
      >
        <Icon className="w-5 h-5" />
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <span className="text-sm font-medium">{title}</span>
          <Badge variant="outline" className={cn("text-[10px] px-1", priorityColors[priority])}>
            {priority}
          </Badge>
        </div>
        <div className="flex items-center gap-3 mt-1 text-xs text-muted-foreground">
          <span>{time}</span>
          {details && <span>{details}</span>}
        </div>
      </div>
    </div>
  );
}

export function ExecutiveDashboardWired() {
  const { data, isLoading, error } = useExecutiveDashboard();
  const actOnInsight = useActOnInsight();

  if (error) {
    return (
      <div className="flex items-center justify-center h-[60vh]">
        <div className="text-center space-y-4">
          <AlertTriangle className="w-12 h-12 text-red-500 mx-auto" />
          <div>
            <h3 className="font-semibold">Failed to load dashboard</h3>
            <p className="text-sm text-muted-foreground mt-1">
              {error instanceof Error ? error.message : "Unknown error"}
            </p>
          </div>
          <Button variant="outline">Retry</Button>
        </div>
      </div>
    );
  }

  const accounts = data?.accounts || [];
  const primaryAccount = accounts[0];
  const metrics = data?.metrics;

  const formatCurrency = (val?: number) => {
    if (!val) return "$0";
    if (val >= 1000000) return `$${(val / 1000000).toFixed(2)}M`;
    if (val >= 1000) return `$${(val / 1000).toFixed(0)}k`;
    return `$${val}`;
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          {isLoading ? (
            <>
              <Skeleton className="h-8 w-48 mb-2" />
              <Skeleton className="h-4 w-64" />
            </>
          ) : primaryAccount ? (
            <>
              <div className="flex items-center gap-3">
                <h2 className="text-2xl font-bold">{primaryAccount.name}</h2>
                <HealthBadge score={primaryAccount.healthScore} />
              </div>
              <div className="flex items-center gap-4 mt-1 text-sm text-muted-foreground">
                <span>{primaryAccount.industry}</span>
                <span>•</span>
                <span>{formatCurrency(primaryAccount.arr)} ARR</span>
                <span>•</span>
                <span className="text-green-500">{primaryAccount.growth}</span>
              </div>
            </>
          ) : (
            <h2 className="text-2xl font-bold">Executive Dashboard</h2>
          )}
        </div>
        <div className="flex items-center gap-4">
          {isLoading ? (
            <>
              <Skeleton className="h-12 w-24" />
              <Skeleton className="h-12 w-24" />
            </>
          ) : primaryAccount ? (
            <>
              <div className="text-right">
                <p className="text-sm text-muted-foreground">Renewal</p>
                <p className="font-semibold">
                  {new Date(primaryAccount.renewalDate).toLocaleDateString()}
                </p>
              </div>
              <div className="text-right">
                <p className="text-sm text-muted-foreground">Confidence</p>
                <p className="font-semibold text-green-500">{primaryAccount.renewalConfidence}%</p>
              </div>
            </>
          ) : null}
        </div>
      </div>

      {/* Health Gauge */}
      <Card>
        <CardContent className="p-6">
          <div className="flex flex-col md:flex-row items-center gap-8">
            {isLoading ? (
              <Skeleton className="h-[140px] w-[140px] rounded-full" />
            ) : primaryAccount ? (
              <HealthGauge score={primaryAccount.healthScore} size="md" />
            ) : (
              <div className="h-[140px] w-[140px] rounded-full bg-muted flex items-center justify-center">
                <span className="text-muted-foreground">No data</span>
              </div>
            )}
            <div className="flex-1 w-full">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium">Renewal Confidence</span>
                <span className="text-sm text-muted-foreground">
                  {isLoading ? (
                    <Skeleton className="h-4 w-8 inline-block" />
                  ) : (
                    `${primaryAccount?.renewalConfidence || 0}%`
                  )}
                </span>
              </div>
              {isLoading ? (
                <Skeleton className="h-2 w-full" />
              ) : (
                <Progress value={primaryAccount?.renewalConfidence || 0} className="h-2" />
              )}
              <div className="flex items-center justify-between mt-4 text-sm text-muted-foreground">
                <span>
                  Days to renewal:{" "}
                  <strong className="text-foreground">
                    {isLoading ? (
                      <Skeleton className="h-4 w-8 inline-block" />
                    ) : (
                      Math.ceil(
                        (new Date(primaryAccount?.renewalDate || 0).getTime() - Date.now()) /
                          (1000 * 60 * 60 * 24)
                      )
                    )}
                  </strong>
                </span>
                <span>
                  ARR:{" "}
                  <strong className="text-foreground">
                    {isLoading ? (
                      <Skeleton className="h-4 w-16 inline-block" />
                    ) : (
                      formatCurrency(primaryAccount?.arr)
                    )}
                  </strong>
                </span>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Metrics Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard
          value={formatCurrency(metrics?.totalARR)}
          label="Total ARR"
          trend="up"
          trendLabel="Across all accounts"
          icon={<Target className="w-5 h-5" />}
          color="#22c55e"
          isLoading={isLoading}
        />
        <MetricCard
          value={formatCurrency(metrics?.atRiskARR)}
          label="At Risk ARR"
          trend="down"
          trendLabel="Needs attention"
          icon={<AlertTriangle className="w-5 h-5" />}
          color="#ef4444"
          isLoading={isLoading}
        />
        <MetricCard
          value={formatCurrency(metrics?.expansionPotential)}
          label="Expansion Potential"
          trend="up"
          trendLabel="Identified opportunities"
          icon={<TrendingUp className="w-5 h-5" />}
          color="#8b5cf6"
          isLoading={isLoading}
        />
        <MetricCard
          value={`${Math.round(metrics?.avgHealth || 0)}/10`}
          label="Avg Health Score"
          trend={metrics && metrics.avgHealth >= 7 ? "up" : "down"}
          trendLabel={metrics && metrics.avgHealth >= 7 ? "Healthy" : "Needs improvement"}
          icon={<CheckSquare className="w-5 h-5" />}
          color="#3b82f6"
          isLoading={isLoading}
        />
      </div>

      {/* Source -> Spine -> Signal proof */}
      <Card>
        <CardHeader>
          <CardTitle>Source to Spine to Signal Proof</CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <Skeleton className="h-20 w-full" />
          ) : data?.proof?.length ? (
            <div className="space-y-2">
              {data.proof.map((entry) => (
                <div
                  key={`${entry.source}-${entry.role}`}
                  className="flex items-center justify-between rounded-lg border border-border px-3 py-2"
                >
                  <div className="flex items-center gap-2">
                    <Badge variant="outline">{entry.role}</Badge>
                    <span className="text-sm font-medium">{entry.source}</span>
                  </div>
                  <div className="text-xs text-muted-foreground">
                    {entry.spine_entities} spine entities · {entry.recommendations} recommendations
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-sm text-muted-foreground">No lineage proof available yet.</div>
          )}
        </CardContent>
      </Card>

      {/* Two Column Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* AI Insights */}
        <div className="space-y-4">
          <div className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-purple-500" />
            <h3 className="font-semibold">AI Insights</h3>
          </div>
          {isLoading ? (
            <>
              <Skeleton className="h-24 w-full" />
              <Skeleton className="h-24 w-full" />
              <Skeleton className="h-24 w-full" />
            </>
          ) : data?.recentInsights?.length ? (
            data.recentInsights.map((insight) => (
              <InsightCard
                key={insight.id}
                id={insight.id}
                title={insight.title}
                description={insight.description}
                type={insight.type as "success" | "warning" | "risk" | "opportunity"}
                confidence={insight.confidence}
                sources={insight.sources}
                action={insight.suggestedAction}
                onAct={(id, action) => actOnInsight.mutate({ id, action })}
              />
            ))
          ) : (
            <Card>
              <CardContent className="p-6 text-center text-muted-foreground">
                No insights available
              </CardContent>
            </Card>
          )}
        </div>

        {/* Today's Agenda */}
        <div className="space-y-4">
          <div className="flex items-center gap-2">
            <Calendar className="w-5 h-5 text-blue-500" />
            <h3 className="font-semibold">Upcoming Tasks</h3>
          </div>
          <Card>
            <CardContent className="p-2">
              {isLoading ? (
                <>
                  <Skeleton className="h-16 w-full mb-2" />
                  <Skeleton className="h-16 w-full mb-2" />
                  <Skeleton className="h-16 w-full" />
                </>
              ) : data?.tasksDue?.length ? (
                data.tasksDue
                  .slice(0, 5)
                  .map((task) => (
                    <TodayItem
                      key={task.id}
                      type={task.category === "engagement" ? "meeting" : "task"}
                      title={task.title}
                      time={
                        task.dueDays === undefined
                          ? "Scheduled"
                          : task.dueDays < 0
                            ? `${Math.abs(task.dueDays)}d overdue`
                            : task.dueDays === 0
                              ? "Today"
                              : `${task.dueDays}d left`
                      }
                      priority={task.priority}
                      details={task.accountName}
                    />
                  ))
              ) : (
                <div className="text-center py-8 text-muted-foreground">No tasks due</div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
