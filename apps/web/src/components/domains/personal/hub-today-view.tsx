/**
 * Hub Today — Execution layer for today
 * UI design from Modern SaaS Design (Copy) (Copy) workspace/today.tsx
 * Adapted to IntegrateWise design tokens (dark theme).
 * L2: useL2Insights for cross-domain AI signals (personal-today view).
 * "Suggested by IntegrateWise" card: What it found + Why it matters + Approve/Dismiss.
 */
import { useState } from "react";
import {
  Calendar,
  Clock,
  AlertCircle,
  CheckCircle,
  TrendingUp,
  Target,
  Zap,
  ThumbsUp,
  X,
} from "lucide-react";
import { useAuth } from "@/components/auth/auth-provider";
import { useL2Insights, useL2DismissInsight } from "@/hooks/use-l2";
import type { L2Insight } from "@/lib/l2-client";

function SuggestedByIntegrateWiseCard({
  insight,
  onApprove,
  onDismiss,
  isLoading,
}: {
  insight: L2Insight;
  onApprove: () => void;
  onDismiss: () => void;
  isLoading: boolean;
}) {
  return (
    <div
      className="rounded-xl p-6 mb-8 border"
      style={{
        background:
          "linear-gradient(135deg, rgba(63, 49, 130, 0.25) 0%, rgba(233, 75, 138, 0.2) 100%)",
        borderColor: "rgba(233, 75, 138, 0.3)",
      }}
    >
      <div className="flex items-start gap-4">
        <div className="w-10 h-10 bg-white/10 rounded-lg flex items-center justify-center flex-shrink-0">
          <Zap className="w-6 h-6 text-amber-400" />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-6">
            <span className="text-xs font-semibold text-amber-400/90 uppercase tracking-wide">
              Suggested by IntegrateWise
            </span>
          </div>
          <h2 className="text-lg font-bold text-white mb-2">
            What it found
          </h2>
          <p className="text-sm text-white/90 mb-3">{insight.title}</p>
          {insight.whyItMatters && (
            <>
              <h3 className="text-sm font-semibold text-white/80 mb-1">
                Why it matters
              </h3>
              <p className="text-sm text-white/80 mb-4">{insight.whyItMatters}</p>
            </>
          )}
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={onApprove}
              className="inline-flex items-center gap-2 px-4 py-2 bg-white text-[var(--iw-purple)] rounded-lg font-semibold hover:shadow-lg transition-shadow text-sm"
            >
              <ThumbsUp className="w-4 h-4" />
              Show me the path
            </button>
            <button
              type="button"
              onClick={onDismiss}
              disabled={isLoading}
              className="inline-flex items-center gap-2 px-4 py-2 bg-white/10 text-white/90 rounded-lg font-medium hover:bg-white/15 transition-colors text-sm border border-white/20"
            >
              <X className="w-4 h-4" />
              Dismiss
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export function HubTodayView() {
  const auth = useAuth();
  const l2Ctx =
    auth.user?.id
      ? { userId: auth.user.id, domain: "PERSONAL", viewId: "personal-today" }
      : null;
  const { data: insights = [] } = useL2Insights(l2Ctx);
  const dismissMutation = useL2DismissInsight(l2Ctx);
  const [dismissedIds, setDismissedIds] = useState<Set<string>>(new Set());

  const visibleInsights = insights.filter((i) => !dismissedIds.has(i.id));

  const today = new Date().toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
  });
  const hour = new Date().getHours();
  const greeting =
    hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";

  return (
    <div className="p-6 md:p-8 min-h-full overflow-y-auto">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center gap-2 text-[var(--iw-text-secondary)] mb-2">
            <Calendar className="w-4 h-4" />
            <span className="text-sm">{today}</span>
          </div>
          <h1 className="text-2xl md:text-3xl font-bold text-white mb-2">
            {greeting}
          </h1>
          <p className="text-sm text-[var(--iw-text-secondary)]">
            Here's your execution layer for today
          </p>
        </div>

        {/* Suggested by IntegrateWise — L2 insight card (Approval-First pattern) */}
        {visibleInsights.length > 0 ? (
          visibleInsights.map((insight: L2Insight) => (
            <SuggestedByIntegrateWiseCard
              key={insight.id}
              insight={insight}
              onApprove={() => {
                /* Navigate or act — could open "Show me the path" flow */
                window.dispatchEvent(
                  new CustomEvent("open-cognitive-layer", { detail: { insightId: insight.id } })
                );
              }}
              onDismiss={() => {
                setDismissedIds((prev) => new Set(prev).add(insight.id));
                dismissMutation.mutate(insight.id);
              }}
              isLoading={dismissMutation.isPending}
            />
          ))
        ) : (
          <div
            className="rounded-xl p-6 mb-8 border"
            style={{
              background:
                "linear-gradient(135deg, rgba(63, 49, 130, 0.25) 0%, rgba(233, 75, 138, 0.2) 100%)",
              borderColor: "rgba(233, 75, 138, 0.3)",
            }}
          >
            <div className="flex items-start gap-4">
              <div className="w-10 h-10 bg-white/10 rounded-lg flex items-center justify-center flex-shrink-0">
                <Zap className="w-6 h-6 text-amber-400" />
              </div>
              <div className="flex-1 min-w-0">
                <h2 className="text-lg font-bold text-white mb-2">
                  Today's AI Insight
                </h2>
                <p className="text-sm text-white/90 mb-4">
                  You have 3 high-priority items that can be completed in the next
                  2 hours. Completing these will unlock 5 downstream tasks for your
                  team.
                </p>
                <button
                  type="button"
                  className="px-4 py-2 bg-white text-[var(--iw-purple)] rounded-lg font-semibold hover:shadow-lg transition-shadow text-sm"
                >
                  Show me the path
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Priority Cards */}
        <div className="mb-8">
          <h2 className="text-xl font-bold text-white mb-4">Priority Cards</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div
              className="rounded-xl p-6 border-l-4 border-[var(--iw-signal-critical)] bg-[var(--iw-bg-secondary)] border border-white/5 hover:border-white/10 transition-colors"
              style={{ borderLeftColor: "var(--iw-signal-critical)" }}
            >
              <div className="flex items-center gap-2 mb-3">
                <AlertCircle className="w-5 h-5 text-[var(--iw-signal-critical)]" />
                <span className="text-xs font-semibold text-[var(--iw-signal-critical)] uppercase">
                  High Priority
                </span>
              </div>
              <h3 className="font-bold text-white mb-2">Review Q1 Pipeline</h3>
              <p className="text-sm text-[var(--iw-text-secondary)] mb-4">
                3 accounts need attention before EOD
              </p>
              <div className="flex items-center gap-2 text-xs text-[var(--iw-text-tertiary)]">
                <Clock className="w-4 h-4" />
                <span>Due in 4 hours</span>
              </div>
            </div>

            <div className="rounded-xl p-6 border-l-4 border-amber-500 bg-[var(--iw-bg-secondary)] border border-white/5 hover:border-white/10 transition-colors">
              <div className="flex items-center gap-2 mb-3">
                <Target className="w-5 h-5 text-amber-500" />
                <span className="text-xs font-semibold text-amber-500 uppercase">
                  Medium Priority
                </span>
              </div>
              <h3 className="font-bold text-white mb-2">Sync Marketing Data</h3>
              <p className="text-sm text-[var(--iw-text-secondary)] mb-4">
                Update campaign metrics in Spine
              </p>
              <div className="flex items-center gap-2 text-xs text-[var(--iw-text-tertiary)]">
                <Clock className="w-4 h-4" />
                <span>Due today</span>
              </div>
            </div>

            <div className="rounded-xl p-6 border-l-4 border-[var(--iw-signal-success)] bg-[var(--iw-bg-secondary)] border border-white/5 hover:border-white/10 transition-colors">
              <div className="flex items-center gap-2 mb-3">
                <CheckCircle className="w-5 h-5 text-[var(--iw-signal-success)]" />
                <span className="text-xs font-semibold text-[var(--iw-signal-success)] uppercase">
                  On Track
                </span>
              </div>
              <h3 className="font-bold text-white mb-2">Weekly Team Sync</h3>
              <p className="text-sm text-[var(--iw-text-secondary)] mb-4">
                Scheduled for 2:00 PM
              </p>
              <div className="flex items-center gap-2 text-xs text-[var(--iw-text-tertiary)]">
                <Clock className="w-4 h-4" />
                <span>In 3 hours</span>
              </div>
            </div>
          </div>
        </div>

        {/* Recommended Next Steps */}
        <div className="rounded-xl p-6 border border-white/10 bg-[var(--iw-bg-secondary)]">
          <div className="flex items-center gap-2 mb-6">
            <TrendingUp className="w-6 h-6 text-[var(--iw-purple)]" />
            <h2 className="text-xl font-bold text-white">
              Recommended Next Steps
            </h2>
          </div>
          <div className="space-y-4">
            {[
              {
                step: 1,
                title: "Complete pipeline review",
                desc: "This unblocks 3 team members waiting on your input",
                cta: "Start",
              },
              {
                step: 2,
                title: "Update CRM data from last week",
                desc: "Keeps your Spine synchronized and accurate",
                cta: "Start",
              },
              {
                step: 3,
                title: "Review Cognitive Twin suggestions",
                desc: "Your Twin has 4 new automation recommendations",
                cta: "Review",
              },
            ].map(({ step, title, desc, cta }) => (
              <div
                key={step}
                className="flex items-start gap-4 p-4 rounded-lg hover:bg-white/5 transition-colors cursor-pointer"
              >
                <div className="w-8 h-8 rounded-full bg-[var(--iw-purple)]/20 flex items-center justify-center flex-shrink-0">
                  <span className="text-[var(--iw-purple)] font-semibold text-sm">
                    {step}
                  </span>
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="font-semibold text-white mb-1">{title}</h3>
                  <p className="text-sm text-[var(--iw-text-secondary)]">
                    {desc}
                  </p>
                </div>
                <button
                  type="button"
                  className="text-sm font-semibold text-[var(--iw-purple)] hover:underline"
                >
                  {cta}
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
