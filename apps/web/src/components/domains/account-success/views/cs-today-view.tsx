/**
 * Customer Success — Today view with L2 insights
 * CS happy path: Today's overview with AI insights for CS managers.
 * L2: useL2Insights(CUSTOMER_SUCCESS, cs-today) + dismiss functionality.
 */
import { useState } from "react";
import {
  Users,
  TrendingUp,
  AlertTriangle,
  CheckCircle,
  Calendar,
  Activity,
  Heart,
  Zap,
  X,
  ThumbsUp,
} from "lucide-react";
import { useAuth } from "@/components/auth/auth-provider";
import { useL2Insights, useL2DismissInsight } from "@/hooks/use-l2";
import type { L2Insight } from "@/lib/l2-client";

function CSInsightCard({
  insight,
  onDismiss,
  isLoading,
}: {
  insight: L2Insight;
  onDismiss: () => void;
  isLoading: boolean;
}) {
  return (
    <Card className="border-l-4 border-l-amber-500 bg-gradient-to-r from-amber-50/10 to-transparent">
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-amber-100 rounded-lg flex items-center justify-center">
              <Zap className="w-4 h-4 text-amber-600" />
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

export function CSTodayView() {
  const auth = useAuth();
  const l2Ctx = auth.user?.id
    ? { userId: auth.user.id, domain: "CUSTOMER_SUCCESS", viewId: "cs-today" }
    : null;
  const { data: insights = [], isLoading } = useL2Insights(l2Ctx);
  const dismissMutation = useL2DismissInsight(l2Ctx);

  const today = new Date().toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
  });

  // Mock CS metrics for today
  const csMetrics = {
    activeAccounts: 248,
    atRiskAccounts: 12,
    healthScore: 87,
    openTickets: 34,
    renewalsThisMonth: 8,
  };

  return (
    <div className="p-6 min-h-full overflow-y-auto">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center gap-2 text-gray-600 mb-2">
          <Calendar className="w-4 h-4" />
          <span className="text-sm">{today}</span>
        </div>
        <h1 className="text-2xl font-bold text-gray-900 mb-2">
          Customer Success Today
        </h1>
        <p className="text-sm text-gray-600">
          Account health overview, risk signals, and AI-powered insights for your customer portfolio.
        </p>
      </div>

      {/* AI Insights Section */}
      {insights.length > 0 && (
        <div className="mb-8">
          <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
            <Zap className="w-5 h-5 text-amber-500" />
            AI Insights for Today
          </h2>
          <div className="space-y-4">
            {insights.map((insight: L2Insight) => (
              <CSInsightCard
                key={insight.id}
                insight={insight}
                onDismiss={() => dismissMutation.mutate(insight.id)}
                isLoading={dismissMutation.isPending}
              />
            ))}
          </div>
        </div>
      )}

      {/* CS Metrics Dashboard */}
      <div className="mb-8">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">
          Account Health Overview
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-6 gap-4">
          <Card>
            <CardContent className="p-4 text-center">
              <Users className="w-8 h-8 text-blue-500 mx-auto mb-2" />
              <div className="text-2xl font-bold text-gray-900">
                {csMetrics.activeAccounts}
              </div>
              <div className="text-sm text-gray-600">Active Accounts</div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4 text-center">
              <AlertTriangle className="w-8 h-8 text-red-500 mx-auto mb-2" />
              <div className="text-2xl font-bold text-gray-900">
                {csMetrics.atRiskAccounts}
              </div>
              <div className="text-sm text-gray-600">At Risk</div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4 text-center">
              <Heart className="w-8 h-8 text-green-500 mx-auto mb-2" />
              <div className="text-2xl font-bold text-gray-900">
                {csMetrics.healthScore}%
              </div>
              <div className="text-sm text-gray-600">Avg Health Score</div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4 text-center">
              <Activity className="w-8 h-8 text-orange-500 mx-auto mb-2" />
              <div className="text-2xl font-bold text-gray-900">
                {csMetrics.openTickets}
              </div>
              <div className="text-sm text-gray-600">Open Tickets</div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4 text-center">
              <TrendingUp className="w-8 h-8 text-purple-500 mx-auto mb-2" />
              <div className="text-2xl font-bold text-gray-900">
                {csMetrics.renewalsThisMonth}
              </div>
              <div className="text-sm text-gray-600">Renewals This Month</div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4 text-center">
              <CheckCircle className="w-8 h-8 text-teal-500 mx-auto mb-2" />
              <div className="text-2xl font-bold text-gray-900">96%</div>
              <div className="text-sm text-gray-600">CSAT Score</div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Priority Actions */}
      <div>
        <h2 className="text-lg font-semibold text-gray-900 mb-4">
          Priority Actions
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Card className="border-l-4 border-l-red-500">
            <CardContent className="p-4">
              <div className="flex items-center gap-2 mb-2">
                <AlertTriangle className="w-5 h-5 text-red-500" />
                <span className="text-sm font-semibold text-red-700">
                  Critical: 3 accounts need immediate attention
                </span>
              </div>
              <p className="text-sm text-gray-600 mb-3">
                High-value accounts with declining health scores and no recent CSM engagement.
              </p>
              <button className="text-sm font-medium text-red-600 hover:text-red-700">
                Review Now →
              </button>
            </CardContent>
          </Card>

          <Card className="border-l-4 border-l-amber-500">
            <CardContent className="p-4">
              <div className="flex items-center gap-2 mb-2">
                <TrendingUp className="w-5 h-5 text-amber-500" />
                <span className="text-sm font-semibold text-amber-700">
                  8 renewals due in next 14 days
                </span>
              </div>
              <p className="text-sm text-gray-600 mb-3">
                  Proactive outreach needed to prevent churn and secure revenue.
              </p>
              <button className="text-sm font-medium text-amber-600 hover:text-amber-700">
                View Renewals →
              </button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
