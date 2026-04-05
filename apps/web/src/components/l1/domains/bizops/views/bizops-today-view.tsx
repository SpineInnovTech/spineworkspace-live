/**
 * BizOps — Today view with L2 insights
 * Cross-functional daily overview for BizOps operators.
 */
import { useState } from "react";
import {
  Briefcase,
  GitBranch,
  BarChart3,
  CheckCircle,
  Calendar,
  AlertTriangle,
  Zap,
  X,
  TrendingUp,
  Activity,
} from "lucide-react";
import { useAuth } from "@/components/core/auth/auth-provider";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useL2Insights, useL2DismissInsight } from "@/hooks/use-l2";
import type { L2Insight } from "@/lib/l2-client";

function BizOpsInsightCard({
  insight,
  onDismiss,
  isLoading,
}: {
  insight: L2Insight;
  onDismiss: () => void;
  isLoading: boolean;
}) {
  return (
    <Card className="border-l-4 border-l-blue-500 bg-gradient-to-r from-blue-50/10 to-transparent">
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">
              <Zap className="w-4 h-4 text-blue-600" />
            </div>
            <div>
              <Badge variant="secondary" className="mb-1 text-xs">
                Suggested by IntegrateWise
              </Badge>
              <CardTitle className="text-sm font-semibold">{insight.title}</CardTitle>
            </div>
          </div>
          <button
            type="button"
            onClick={onDismiss}
            disabled={isLoading}
            className="text-gray-400 hover:text-gray-600 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        {insight.whyItMatters && (
          <div>
            <h4 className="text-xs font-semibold text-gray-600 uppercase tracking-wide mb-1">
              Why it matters
            </h4>
            <p className="text-sm text-gray-700">{insight.whyItMatters}</p>
          </div>
        )}
        <div className="flex items-center gap-2 text-xs text-gray-500">
          <Calendar className="w-3 h-3" />
          {new Date(insight.createdAt).toLocaleDateString()}
          {insight.severity && (
            <Badge
              variant={
                insight.severity === "high"
                  ? "destructive"
                  : insight.severity === "medium"
                    ? "default"
                    : "secondary"
              }
              className="ml-auto"
            >
              {insight.severity} priority
            </Badge>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

export function BizOpsTodayView() {
  const auth = useAuth();
  const l2Ctx = auth.user?.id
    ? { userId: auth.user.id, domain: "BIZOPS", viewId: "bizops-today" }
    : null;
  const { data: insights = [], isLoading } = useL2Insights(l2Ctx);
  const dismissMutation = useL2DismissInsight(l2Ctx);

  const today = new Date().toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
  });

  const metrics = {
    activeProjects: 24,
    openIncidents: 3,
    workflowsRunning: 18,
    tasksDueToday: 11,
    teamUtilization: 82,
    costVsPlan: "+2%",
  };

  return (
    <div className="p-6 min-h-full overflow-y-auto">
      <div className="mb-8">
        <div className="flex items-center gap-2 text-gray-600 mb-2">
          <Calendar className="w-4 h-4" />
          <span className="text-sm">{today}</span>
        </div>
        <h1 className="text-2xl font-bold text-gray-900 mb-2">Business Operations Today</h1>
        <p className="text-sm text-gray-600">
          Cross-functional overview of projects, workflows, incidents, and team performance.
        </p>
      </div>

      {insights.length > 0 && (
        <div className="mb-8">
          <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
            <Zap className="w-5 h-5 text-blue-500" />
            AI Insights for Today
          </h2>
          <div className="space-y-4">
            {insights.map((insight: L2Insight) => (
              <BizOpsInsightCard
                key={insight.id}
                insight={insight}
                onDismiss={() => dismissMutation.mutate(insight.id)}
                isLoading={dismissMutation.isPending}
              />
            ))}
          </div>
        </div>
      )}

      <div className="mb-8">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Operations Overview</h2>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          {[
            {
              icon: Briefcase,
              value: metrics.activeProjects,
              label: "Active Projects",
              color: "text-blue-500",
            },
            {
              icon: AlertTriangle,
              value: metrics.openIncidents,
              label: "Open Incidents",
              color: "text-red-500",
            },
            {
              icon: GitBranch,
              value: metrics.workflowsRunning,
              label: "Workflows Running",
              color: "text-purple-500",
            },
            {
              icon: CheckCircle,
              value: metrics.tasksDueToday,
              label: "Tasks Due Today",
              color: "text-amber-500",
            },
            {
              icon: Activity,
              value: `${metrics.teamUtilization}%`,
              label: "Team Utilization",
              color: "text-green-500",
            },
            {
              icon: TrendingUp,
              value: metrics.costVsPlan,
              label: "Cost vs Plan",
              color: "text-cyan-500",
            },
          ].map(({ icon: Icon, value, label, color }) => (
            <Card key={label}>
              <CardContent className="p-4 text-center">
                <Icon className={`w-8 h-8 ${color} mx-auto mb-2`} />
                <div className="text-2xl font-bold text-gray-900">{value}</div>
                <div className="text-sm text-gray-600">{label}</div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>

      <div>
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Priority Actions</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Card className="border-l-4 border-l-red-500">
            <CardContent className="p-4">
              <div className="flex items-center gap-2 mb-2">
                <AlertTriangle className="w-5 h-5 text-red-500" />
                <span className="text-sm font-semibold text-red-700">
                  3 incidents need immediate triage
                </span>
              </div>
              <p className="text-sm text-gray-600 mb-3">
                Open incidents across product and infrastructure with no assigned owner.
              </p>
              <button className="text-sm font-medium text-red-600 hover:text-red-700">
                Review Incidents →
              </button>
            </CardContent>
          </Card>
          <Card className="border-l-4 border-l-amber-500">
            <CardContent className="p-4">
              <div className="flex items-center gap-2 mb-2">
                <Briefcase className="w-5 h-5 text-amber-500" />
                <span className="text-sm font-semibold text-amber-700">
                  5 projects at risk of missing deadline
                </span>
              </div>
              <p className="text-sm text-gray-600 mb-3">
                Projects with completion below 40% and deadlines within 7 days.
              </p>
              <button className="text-sm font-medium text-amber-600 hover:text-amber-700">
                View Projects →
              </button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
