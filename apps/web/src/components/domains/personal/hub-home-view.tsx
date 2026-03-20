/**
 * Hub Home — Personal unified workspace home
 * UI design from Modern SaaS Design (Copy) hub-views/hub-home.tsx
 * Adapted to IntegrateWise design tokens (dark theme).
 */
import { Target, TrendingUp, CheckCircle2, Activity, ArrowRight, Sparkles } from "lucide-react";

export function HubHomeView() {
  return (
    <div className="p-6 md:p-8 min-h-full overflow-y-auto">
      <div className="max-w-7xl mx-auto">
        {/* Welcome */}
        <div className="mb-8">
          <h1 className="text-2xl md:text-3xl font-bold text-white mb-2">Welcome back</h1>
          <p className="text-sm text-[var(--iw-text-secondary)]">
            Here's what's happening in your unified workspace
          </p>
        </div>

        {/* Metrics Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <MetricCard
            label="Tasks Completed"
            value="12"
            sub="+3 from yesterday"
            icon={<CheckCircle2 className="w-5 h-5" />}
            colorClass="text-[var(--iw-signal-success)] bg-[var(--iw-signal-success)]/10"
          />
          <MetricCard
            label="Active Goals"
            value="5"
            sub="On track"
            icon={<Target className="w-5 h-5" />}
            colorClass="text-[var(--brand-primary)] bg-[var(--brand-primary)]/10"
          />
          <MetricCard
            label="Productivity Score"
            value="87%"
            sub="+5% this week"
            icon={<TrendingUp className="w-5 h-5" />}
            colorClass="text-[var(--iw-purple)] bg-[var(--iw-purple)]/10"
          />
          <MetricCard
            label="Active Sessions"
            value="3"
            sub="2 in IQ Hub"
            icon={<Activity className="w-5 h-5" />}
            colorClass="text-amber-400 bg-amber-400/10"
          />
        </div>

        {/* AI Insight Banner */}
        <div
          className="rounded-xl p-6 mb-8 border"
          style={{
            background:
              "linear-gradient(135deg, rgba(65, 84, 163, 0.12) 0%, rgba(235, 67, 121, 0.08) 100%)",
            borderColor: "rgba(65, 84, 163, 0.22)",
          }}
        >
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0 bg-[var(--brand-primary)]/20">
              <Sparkles className="w-6 h-6 text-[var(--brand-primary-light)]" />
            </div>
            <div className="flex-1 min-w-0">
              <h3 className="text-lg font-semibold text-white mb-2">AI Insight</h3>
              <p className="text-sm text-[var(--iw-text-secondary)] mb-3">
                Your productivity peaks between 9–11 AM. Consider scheduling your most important
                work during this time. You've completed 40% more tasks during morning focus blocks.
              </p>
              <button
                type="button"
                className="text-sm font-medium text-[var(--brand-primary-light)] hover:text-white transition-colors flex items-center gap-1"
              >
                View all insights
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Two Column Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Recent Goals */}
          <div
            className="rounded-xl p-6 border"
            style={{
              backgroundColor: "var(--iw-bg-secondary)",
              borderColor: "var(--iw-border)",
            }}
          >
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-semibold text-white">Recent Goals</h3>
              <button
                type="button"
                className="text-sm font-medium text-[#0EA5E9] hover:text-[#38bdf8]"
              >
                View all
              </button>
            </div>
            <div className="space-y-4">
              {[
                { name: "Complete Q1 Strategy Review", progress: 75, color: "var(--brand-primary)" },
                { name: "Launch New Feature Set", progress: 60, color: "var(--iw-signal-success)" },
                { name: "Improve Customer Response Time", progress: 90, color: "#f59e0b" },
              ].map((goal, idx) => (
                <div key={idx}>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium text-white truncate pr-2">
                      {goal.name}
                    </span>
                    <span className="text-sm font-semibold text-white shrink-0">
                      {goal.progress}%
                    </span>
                  </div>
                  <div
                    className="h-2 rounded-full overflow-hidden"
                    style={{ backgroundColor: "var(--iw-bg-tertiary)" }}
                  >
                    <div
                      className="h-full transition-all rounded-full"
                      style={{ width: `${goal.progress}%`, backgroundColor: goal.color }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Recent Activity */}
          <div
            className="rounded-xl p-6 border"
            style={{
              backgroundColor: "var(--iw-bg-secondary)",
              borderColor: "var(--iw-border)",
            }}
          >
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-semibold text-white">Recent Activity</h3>
              <button
                type="button"
                className="text-sm font-medium text-[var(--brand-primary-light)] hover:text-white"
              >
                View all
              </button>
            </div>
            <div className="space-y-4">
              {[
                {
                  action: "Completed task",
                  item: "Review marketing deck",
                  time: "2h ago",
                  color: "var(--iw-signal-success)",
                },
                {
                  action: "Updated goal",
                  item: "Q1 Strategy Review",
                  time: "4h ago",
                  color: "var(--brand-primary)",
                },
                {
                  action: "Added note",
                  item: "Customer feedback synthesis",
                  time: "1d ago",
                  color: "var(--iw-purple)",
                },
              ].map((activity, idx) => (
                <div key={idx} className="flex items-start gap-3">
                  <div
                    className="w-2 h-2 rounded-full mt-2 shrink-0"
                    style={{ backgroundColor: activity.color }}
                  />
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-medium text-white truncate">{activity.item}</div>
                    <div className="text-xs text-[var(--iw-text-tertiary)]">
                      {activity.action} • {activity.time}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function MetricCard({
  label,
  value,
  sub,
  icon,
  colorClass,
}: {
  label: string;
  value: string;
  sub: string;
  icon: React.ReactNode;
  colorClass: string;
}) {
  return (
    <div
      className="rounded-xl p-5 border border-white/10 hover:border-white/15 transition-colors"
      style={{ backgroundColor: "var(--iw-bg-secondary)" }}
    >
      <div className="flex items-center justify-between mb-3">
        <span className="text-xs font-medium text-[var(--iw-text-tertiary)]">{label}</span>
        <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${colorClass}`}>
          {icon}
        </div>
      </div>
      <div className="text-2xl font-bold text-white mb-1">{value}</div>
      <div className="text-xs text-[var(--iw-text-tertiary)]">{sub}</div>
    </div>
  );
}
