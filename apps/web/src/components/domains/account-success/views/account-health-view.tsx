/**
 * Account Health View — From Project Task Organizer
 * Knowledge-grade metrics: traceable, evidence-backed, actionable.
 * Expandable cards with confidence, sources, and insights.
 */
import { useState } from "react";
import { Info, TrendingUp, TrendingDown, Minus, HeartPulse, Lightbulb, Layers } from "lucide-react";

interface HealthMetric {
  metricId: string;
  metric: string;
  target: string;
  current: string;
  trend: "up" | "stable" | "down";
  status: "excellent" | "good" | "warning" | "critical";
  trendLabel: string;
  lastUpdated: string;
  confidence: number;
  sources: string[];
  insight: string;
  weight: string;
  score: number;
}

const healthMetrics: HealthMetric[] = [
  {
    metricId: "M-001",
    metric: "Product Usage",
    target: "≥80%",
    current: "82%",
    trend: "up",
    status: "excellent",
    trendLabel: "+5% vs last month",
    lastUpdated: "2 hours ago",
    confidence: 95,
    sources: ["Anypoint Platform", "Usage Analytics"],
    insight: "API calls increased 15% — mobile integration driving growth",
    weight: "30%",
    score: 9.1,
  },
  {
    metricId: "M-002",
    metric: "NPS Score",
    target: "≥50",
    current: "52",
    trend: "up",
    status: "good",
    trendLabel: "+3 points this quarter",
    lastUpdated: "1 day ago",
    confidence: 88,
    sources: ["Survey Platform", "Customer Feedback"],
    insight: "Recent training session improved satisfaction scores",
    weight: "25%",
    score: 8.0,
  },
  {
    metricId: "M-003",
    metric: "Feature Adoption",
    target: "6/8",
    current: "5/8",
    trend: "stable",
    status: "warning",
    trendLabel: "Unchanged for 30 days",
    lastUpdated: "3 hours ago",
    confidence: 92,
    sources: ["Platform Analytics", "User Activity Logs"],
    insight: "Analytics & Security modules not yet activated — opportunity",
    weight: "20%",
    score: 7.5,
  },
  {
    metricId: "M-004",
    metric: "Support Tickets",
    target: "≤3/mo",
    current: "2/mo",
    trend: "down",
    status: "excellent",
    trendLabel: "−2 from last month",
    lastUpdated: "5 hours ago",
    confidence: 98,
    sources: ["Zendesk", "Support Portal"],
    insight: "Proactive CSM engagement reducing reactive support needs",
    weight: "15%",
    score: 7.8,
  },
  {
    metricId: "M-005",
    metric: "Expansion Signals",
    target: "2+",
    current: "3",
    trend: "up",
    status: "excellent",
    trendLabel: "+1 new signal detected",
    lastUpdated: "30 minutes ago",
    confidence: 87,
    sources: ["Email Analysis", "Meeting Transcripts", "AI Detection"],
    insight: "Mobile API + Analytics + Security mentioned in recent conversations",
    weight: "10%",
    score: 8.5,
  },
];

export function AccountHealthView() {
  const [expandedMetric, setExpandedMetric] = useState<string | null>(null);

  const statusColors = {
    excellent: {
      dot: "var(--iw-signal-success)",
      bg: "rgba(16, 185, 129, 0.15)",
      text: "var(--iw-signal-success)",
    },
    good: {
      dot: "var(--iw-signal-info)",
      bg: "rgba(59, 130, 246, 0.15)",
      text: "var(--iw-signal-info)",
    },
    warning: {
      dot: "var(--iw-signal-warning)",
      bg: "rgba(245, 158, 11, 0.15)",
      text: "var(--iw-signal-warning)",
    },
    critical: {
      dot: "var(--iw-signal-critical)",
      bg: "rgba(239, 68, 68, 0.15)",
      text: "var(--iw-signal-critical)",
    },
  };

  const trendIcons = {
    up: <TrendingUp size={13} className="text-[var(--iw-signal-success)]" />,
    stable: <Minus size={13} className="text-[var(--iw-signal-warning)]" />,
    down: <TrendingDown size={13} className="text-[var(--iw-signal-critical)]" />,
  };

  const overallHealth = 8.2;

  return (
    <div className="h-full overflow-auto p-4 space-y-6">
      {/* Hero Health Summary */}
      <div
        className="rounded-2xl overflow-hidden"
        style={{
          background: "linear-gradient(135deg, var(--iw-domain-cs) 0%, #059669 50%, #047857 100%)",
          boxShadow: "0 4px 20px rgba(16, 185, 129, 0.2)",
        }}
      >
        <div className="p-6 text-white">
          <div className="flex items-start justify-between mb-6">
            <div>
              <div className="flex items-center gap-3 mb-2">
                <HeartPulse size={28} className="text-white/90" />
                <h1 className="text-2xl font-bold">Account Health</h1>
              </div>
              <p className="text-sm text-white/70">
                Every metric is knowledge-grade: traceable, evidence-backed, and actionable
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-white/10 backdrop-blur-sm rounded-xl p-5 border border-white/15">
              <div className="text-[10px] text-white/60 uppercase tracking-wider mb-1">
                Overall Health
              </div>
              <div className="flex items-end gap-2">
                <span className="text-4xl font-bold">{overallHealth}</span>
                <span className="text-sm text-white/60 pb-1">/10.0</span>
              </div>
              <div className="mt-2 h-1.5 bg-white/20 rounded-full overflow-hidden">
                <div
                  className="h-full rounded-full bg-white"
                  style={{ width: `${overallHealth * 10}%` }}
                />
              </div>
              <div className="text-xs text-white/60 mt-1">
                Based on {healthMetrics.length} key metrics • 92% confidence
              </div>
            </div>
            <div className="bg-white/10 backdrop-blur-sm rounded-xl p-5 border border-white/15">
              <div className="text-[10px] text-white/60 uppercase tracking-wider mb-1">
                User Engagement
              </div>
              <div className="flex items-end gap-2">
                <span className="text-4xl font-bold">78%</span>
              </div>
              <div className="flex items-center gap-1 mt-2 text-xs text-emerald-200">
                <TrendingUp size={12} />
                <span>+8% vs last quarter</span>
              </div>
              <div className="text-xs text-white/60 mt-0.5">Source: Platform Analytics</div>
            </div>
            <div className="bg-white/10 backdrop-blur-sm rounded-xl p-5 border border-white/15">
              <div className="text-[10px] text-white/60 uppercase tracking-wider mb-1">
                Renewal Confidence
              </div>
              <div className="flex items-end gap-2">
                <span className="text-4xl font-bold">85%</span>
              </div>
              <div className="text-xs text-white/60 mt-2">AI prediction</div>
              <div className="text-xs text-white/60 mt-0.5">Budget confirmed • Feb 15, 2026</div>
            </div>
          </div>
        </div>
      </div>

      {/* Info Banner */}
      <div
        className="rounded-xl p-4 flex items-center gap-3"
        style={{
          backgroundColor: "rgba(59, 130, 246, 0.1)",
          border: "1px solid rgba(59, 130, 246, 0.2)",
        }}
      >
        <Info size={16} className="shrink-0" style={{ color: "var(--iw-signal-info)" }} />
        <p className="text-xs text-muted-foreground">
          Click any metric card to explore full knowledge details including confidence, evidence
          sources, and suggested actions.
        </p>
      </div>

      {/* Metrics Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {healthMetrics.map((metric) => {
          const colors = statusColors[metric.status];
          const isExpanded = expandedMetric === metric.metricId;

          return (
            <div
              key={metric.metricId}
              className="rounded-xl border bg-card overflow-hidden cursor-pointer transition-all hover:shadow-md hover:border-[var(--iw-domain-cs)]/30"
              style={{ borderColor: "var(--border)" }}
              onClick={() => setExpandedMetric(isExpanded ? null : metric.metricId)}
            >
              <div className="p-5">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full" style={{ backgroundColor: colors.dot }} />
                    <span className="text-xs text-muted-foreground uppercase tracking-wider">
                      {metric.metric}
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    {trendIcons[metric.trend]}
                    <span className="text-[10px] text-muted-foreground">{metric.trendLabel}</span>
                  </div>
                </div>

                <div className="flex items-end gap-3 mb-3">
                  <div className="text-3xl font-bold" style={{ color: colors.text }}>
                    {metric.current}
                  </div>
                  <div className="pb-0.5">
                    <span className="text-xs text-muted-foreground">target: {metric.target}</span>
                  </div>
                  <div className="ml-auto">
                    <span
                      className="px-2 py-0.5 rounded-full text-[10px] uppercase font-semibold"
                      style={{ backgroundColor: colors.bg, color: colors.text }}
                    >
                      {metric.status}
                    </span>
                  </div>
                </div>

                <div className="flex items-start gap-2 rounded-lg p-3 bg-muted/50">
                  <Lightbulb
                    size={13}
                    className="shrink-0 mt-0.5"
                    style={{ color: "var(--iw-signal-warning)" }}
                  />
                  <span className="text-xs text-muted-foreground leading-relaxed">
                    {metric.insight}
                  </span>
                </div>
              </div>

              {isExpanded && (
                <div className="px-5 pb-5 pt-0 space-y-3 border-t bg-muted/30">
                  <div className="pt-4 grid grid-cols-3 gap-3">
                    <div>
                      <div className="text-[10px] text-muted-foreground uppercase tracking-wider mb-1">
                        Confidence
                      </div>
                      <div className="flex items-center gap-2">
                        <div className="flex-1 h-1.5 bg-muted rounded-full overflow-hidden">
                          <div
                            className="h-full rounded-full"
                            style={{
                              width: `${metric.confidence}%`,
                              backgroundColor: "var(--iw-signal-info)",
                            }}
                          />
                        </div>
                        <span
                          className="text-xs font-semibold"
                          style={{ color: "var(--iw-signal-info)" }}
                        >
                          {metric.confidence}%
                        </span>
                      </div>
                    </div>
                    <div>
                      <div className="text-[10px] text-muted-foreground uppercase tracking-wider mb-1">
                        Weight
                      </div>
                      <div className="text-xs font-semibold text-foreground">{metric.weight}</div>
                    </div>
                    <div>
                      <div className="text-[10px] text-muted-foreground uppercase tracking-wider mb-1">
                        Freshness
                      </div>
                      <div
                        className="text-xs font-semibold"
                        style={{ color: "var(--iw-signal-success)" }}
                      >
                        {metric.lastUpdated}
                      </div>
                    </div>
                  </div>
                  <div>
                    <div className="text-[10px] text-muted-foreground uppercase tracking-wider mb-1">
                      Sources
                    </div>
                    <div className="flex flex-wrap gap-1">
                      {metric.sources.map((source, idx) => (
                        <span
                          key={idx}
                          className="px-2 py-0.5 rounded text-[10px] font-semibold"
                          style={{
                            backgroundColor: "rgba(59, 130, 246, 0.15)",
                            color: "var(--iw-signal-info)",
                          }}
                        >
                          {source}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Health Score Methodology */}
      <div
        className="rounded-xl border bg-card overflow-hidden"
        style={{ borderColor: "var(--border)" }}
      >
        <div
          className="px-6 py-4 border-b flex items-center gap-2"
          style={{ borderColor: "var(--border)" }}
        >
          <Layers size={16} style={{ color: "var(--iw-signal-info)" }} />
          <h2 className="text-sm font-semibold text-foreground">Health Score Breakdown</h2>
        </div>
        <div className="p-5">
          <div className="space-y-2">
            {healthMetrics.map((m) => (
              <div key={m.metricId} className="flex items-center gap-3">
                <span className="text-xs text-muted-foreground w-32 shrink-0">
                  {m.metric} ({m.weight})
                </span>
                <div className="flex-1 h-2 bg-muted rounded-full overflow-hidden">
                  <div
                    className="h-full rounded-full"
                    style={{
                      width: `${(m.score / 10) * 100}%`,
                      backgroundColor: "var(--iw-signal-info)",
                    }}
                  />
                </div>
                <span
                  className="text-xs font-semibold w-8 text-right"
                  style={{ color: "var(--iw-signal-info)" }}
                >
                  {m.score}
                </span>
              </div>
            ))}
          </div>
          <div className="mt-4 pt-4 border-t" style={{ borderColor: "var(--border)" }}>
            <div className="text-xs text-muted-foreground font-mono">
              Weighted Score ={" "}
              {healthMetrics.map((m) => `(${m.score} × ${m.weight.replace("%", "")}%)`).join(" + ")}{" "}
              ={" "}
              <span className="font-bold" style={{ color: "var(--iw-signal-info)" }}>
                {overallHealth}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
