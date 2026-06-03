"use client";

import { useState } from "react";

export default function CognitiveWorkbench() {
  const [activeSurface, setActiveSurface] = useState("signals");

  const surfaces = [
    { id: "signals", label: "Live Signals", icon: "📡" },
    { id: "insights", label: "AI Insights", icon: "💡" },
    { id: "predictions", label: "Predictions", icon: "🔮" },
    { id: "correlations", label: "Cross-Domain", icon: "🔗" },
  ];

  return (
    <div className="flex h-full" style={{ background: "var(--paper)" }}>
      {/* Left nav */}
      <div
        className="w-48 shrink-0 border-r overflow-y-auto h-full py-4"
        style={{ borderColor: "var(--border)", background: "var(--card)" }}
      >
        <p
          className="text-[10px] font-medium uppercase tracking-widest px-4 mb-2"
          style={{ color: "var(--ink-muted)" }}
        >
          Cognitive Surfaces
        </p>
        {surfaces.map((s) => (
          <button
            key={s.id}
            onClick={() => setActiveSurface(s.id)}
            className="w-full text-left px-4 py-2.5 flex items-center gap-2 transition-colors"
            style={{
              background: activeSurface === s.id ? "var(--paper-dark)" : "transparent",
              borderLeft:
                activeSurface === s.id ? "2px solid var(--gold)" : "2px solid transparent",
            }}
          >
            <span className="text-sm">{s.icon}</span>
            <span
              className="text-[11px]"
              style={{
                color: activeSurface === s.id ? "var(--forest)" : "var(--ink-muted)",
                fontWeight: activeSurface === s.id ? 600 : 400,
              }}
            >
              {s.label}
            </span>
          </button>
        ))}

        <div className="mt-6 px-4">
          <p
            className="text-[10px] font-medium uppercase tracking-widest mb-3"
            style={{ color: "var(--ink-muted)" }}
          >
            System Status
          </p>
          <div className="space-y-2">
            {[
              { label: "Spine Health", value: "98.4%", ok: true },
              { label: "Projection Lag", value: "< 4 min", ok: true },
              { label: "Model Drift", value: "None", ok: true },
              { label: "Active Signals", value: "24", ok: true },
            ].map((stat) => (
              <div key={stat.label} className="flex items-center justify-between text-[11px]">
                <span style={{ color: "var(--ink-muted)" }}>{stat.label}</span>
                <span
                  className="font-medium"
                  style={{ color: stat.ok ? "var(--health-green)" : "var(--health-red)" }}
                >
                  {stat.value}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-6">
        {activeSurface === "signals" && <SignalsPanel />}
        {activeSurface === "insights" && <InsightsPanel />}
        {activeSurface === "predictions" && <PredictionsPanel />}
        {activeSurface === "correlations" && <CorrelationsPanel />}
      </div>
    </div>
  );
}

function SignalBadge({ level }: { level: "high" | "medium" | "low" | "info" }) {
  const colors = {
    high: { bg: "#FDECEC", text: "var(--health-red)" },
    medium: { bg: "#FFF3E0", text: "var(--health-amber)" },
    low: { bg: "#E8F5EE", text: "var(--health-green)" },
    info: { bg: "#E8F0FF", text: "#3B5BDB" },
  };
  const c = colors[level];
  return (
    <span
      className="text-[10px] px-1.5 py-0.5 rounded font-medium shrink-0"
      style={{ background: c.bg, color: c.text }}
    >
      {level === "high"
        ? "🔴 High"
        : level === "medium"
          ? "🟡 Med"
          : level === "low"
            ? "🟢 Low"
            : "🔵 Info"}
    </span>
  );
}

function SignalsPanel() {
  const signals = [
    {
      level: "high" as const,
      title: "Acme Corp — API error rate spike (2.3%)",
      desc: "Payment API breaching SLA. Error rate exceeded threshold for 15 minutes.",
      time: "2m ago",
      source: "Platform Health",
    },
    {
      level: "medium" as const,
      title: "TechFlow — Search latency degradation",
      desc: "Latency >300ms for 15min. Auto-scaling triggered but not resolved.",
      time: "15m ago",
      source: "TAM",
    },
    {
      level: "low" as const,
      title: "GlobalRetail — Usage growth +300%",
      desc: "API calls surged. Potential expansion signal for Enterprise tier.",
      time: "1h ago",
      source: "Account Success",
    },
    {
      level: "info" as const,
      title: "Nexus Digital — New capability adopted",
      desc: "Customer enabled Analytics module. Success milestone achieved.",
      time: "3h ago",
      source: "Product",
    },
    {
      level: "high" as const,
      title: "Marketing ↔ Sales lead quality mismatch",
      desc: "MQL volume up 18% but SQL conversion dropped from 62% to 41%.",
      time: "4h ago",
      source: "BI & Analytics",
    },
    {
      level: "medium" as const,
      title: "Engineering sprint velocity decline",
      desc: "Velocity down 28% over 2 sprints. Correlates with CS escalations.",
      time: "6h ago",
      source: "Engineering",
    },
  ];

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2 mb-4">
        <span
          className="text-[10px] font-bold px-2 py-0.5 rounded"
          style={{ background: "var(--forest)", color: "var(--gold)" }}
        >
          Live
        </span>
        <h3 className="text-sm font-semibold" style={{ color: "var(--forest)" }}>
          Signal Stream
        </h3>
        <span className="text-xs" style={{ color: "var(--ink-muted)" }}>
          · {signals.length} active
        </span>
      </div>
      <div className="space-y-2">
        {signals.map((s, i) => (
          <div
            key={i}
            className="rounded-lg p-4"
            style={{ background: "var(--card)", border: "1px solid var(--border)" }}
          >
            <div className="flex items-start justify-between gap-3 mb-1">
              <div className="flex items-center gap-2">
                <SignalBadge level={s.level} />
                <p className="text-xs font-semibold" style={{ color: "var(--forest)" }}>
                  {s.title}
                </p>
              </div>
              <span className="text-[10px] shrink-0" style={{ color: "var(--ink-muted)" }}>
                {s.time}
              </span>
            </div>
            <p className="text-[11px] ml-14" style={{ color: "var(--ink-muted)" }}>
              {s.desc}
            </p>
            <p className="text-[10px] ml-14 mt-1" style={{ color: "var(--gold)" }}>
              Source: {s.source}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}

function InsightsPanel() {
  const insights = [
    {
      type: "Risk",
      title: "Renewal Risk Alert",
      text: "Vantage Telecom renewal in 11 days. NPS dropped from 42 to 14. Recommend health check immediately.",
      action: "Schedule QBR",
      color: "#C0392B",
      bg: "#FDECEC",
    },
    {
      type: "Opportunity",
      title: "Expansion Opportunity",
      text: "Axiom Financial expansion potential: $180K. New use case detected in API usage patterns.",
      action: "Send proposal",
      color: "#2D7A4F",
      bg: "#E8F5EE",
    },
    {
      type: "Trend",
      title: "Engagement Trend",
      text: "Portfolio engagement down 12% MoM. Customer Success team should prioritize outreach.",
      action: "View insights",
      color: "#3B5BDB",
      bg: "#E8F0FF",
    },
    {
      type: "Performance",
      title: "API Performance",
      text: "MedCore Health System API error rate elevated. Scheduled maintenance required.",
      action: "View logs",
      color: "#3B5BDB",
      bg: "#E8F0FF",
    },
    {
      type: "Team",
      title: "Team Insight",
      text: "Sarah Chen's ARR load concentration increasing. Consider account rebalancing.",
      action: "Review load",
      color: "#2D7A4F",
      bg: "#E8F5EE",
    },
  ];

  return (
    <div className="space-y-3">
      <h3 className="text-sm font-semibold mb-4" style={{ color: "var(--forest)" }}>
        AI Insights
      </h3>
      {insights.map((ins, i) => (
        <div
          key={i}
          className="rounded-xl p-4"
          style={{ background: ins.bg, border: `1px solid ${ins.bg}` }}
        >
          <div className="flex items-center gap-2 mb-2">
            <span className="w-2 h-2 rounded-full" style={{ background: ins.color }} />
            <p className="text-xs font-semibold" style={{ color: ins.color }}>
              {ins.title}
            </p>
          </div>
          <p className="text-[11px] leading-relaxed mb-3" style={{ color: "var(--forest)" }}>
            {ins.text}
          </p>
          <button
            className="text-[10px] font-medium flex items-center gap-1"
            style={{ color: ins.color }}
          >
            → {ins.action}
          </button>
        </div>
      ))}
    </div>
  );
}

function PredictionsPanel() {
  return (
    <div className="space-y-4">
      <h3 className="text-sm font-semibold mb-4" style={{ color: "var(--forest)" }}>
        Predictions · Next 30 Days
      </h3>
      <div className="grid grid-cols-2 gap-3">
        {[
          {
            label: "Acme Corp Renewal",
            probability: 89,
            outcome: "Renews with intervention",
            trend: "up",
          },
          {
            label: "GlobalRetail Expansion",
            probability: 72,
            outcome: "Upsell to Enterprise",
            trend: "up",
          },
          {
            label: "Vantage Telecom Churn",
            probability: 34,
            outcome: "Churn without action",
            trend: "down",
          },
          {
            label: "MedCore Health Recovery",
            probability: 65,
            outcome: "Health score improves",
            trend: "up",
          },
          { label: "Q2 ARR Target", probability: 87, outcome: "$2.0M achievable", trend: "up" },
          {
            label: "New Logo (Pipeline)",
            probability: 54,
            outcome: "2 of 4 deals close",
            trend: "neutral",
          },
        ].map((p) => (
          <div
            key={p.label}
            className="rounded-xl p-4"
            style={{ background: "var(--card)", border: "1px solid var(--border)" }}
          >
            <p className="text-xs font-medium mb-2" style={{ color: "var(--forest)" }}>
              {p.label}
            </p>
            <div className="flex items-center gap-3 mb-2">
              <div
                className="flex-1 h-2 rounded-full overflow-hidden"
                style={{ background: "var(--border)" }}
              >
                <div
                  className="h-full rounded-full"
                  style={{
                    width: `${p.probability}%`,
                    background:
                      p.trend === "up"
                        ? "var(--health-green)"
                        : p.trend === "down"
                          ? "var(--health-red)"
                          : "var(--health-amber)",
                  }}
                />
              </div>
              <span className="text-sm font-bold" style={{ color: "var(--forest)" }}>
                {p.probability}%
              </span>
            </div>
            <p className="text-[10px]" style={{ color: "var(--ink-muted)" }}>
              {p.outcome}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}

function CorrelationsPanel() {
  return (
    <div className="space-y-4">
      <h3 className="text-sm font-semibold mb-4" style={{ color: "var(--forest)" }}>
        Cross-Domain Correlations
      </h3>
      <div className="space-y-3">
        {[
          {
            domains: "Marketing ↔ Sales",
            finding:
              "MQL volume up but SQL qualified rate dropped from 62% to 41%. Lead quality mismatch.",
            severity: "High",
          },
          {
            domains: "CS ↔ Product",
            finding:
              "18 feature requests from at-risk accounts unaddressed for 60+ days. Correlated with churn signal.",
            severity: "High",
          },
          {
            domains: "Engineering ↔ Product",
            finding:
              "Sprint velocity decline correlates with 34% increase in unplanned engineering work from CS escalations.",
            severity: "Medium",
          },
          {
            domains: "Finance ↔ Sales",
            finding:
              "Average deal size trending up but time-to-close extended. Net revenue efficiency unchanged.",
            severity: "Low",
          },
          {
            domains: "HR ↔ Engineering",
            finding:
              "Open headcount in Engineering (2 roles) correlates with 28% velocity drop. Hiring bottleneck.",
            severity: "Medium",
          },
        ].map((c, i) => (
          <div
            key={i}
            className="rounded-lg p-4"
            style={{ background: "var(--card)", border: "1px solid var(--border)" }}
          >
            <div className="flex items-center gap-2 mb-2">
              <span className="text-[10px] font-bold" style={{ color: "var(--gold)" }}>
                {c.domains}
              </span>
              <span
                className="text-[10px] px-1.5 py-0.5 rounded"
                style={{
                  background:
                    c.severity === "High"
                      ? "#FDECEC"
                      : c.severity === "Medium"
                        ? "#FFF3E0"
                        : "var(--paper-dark)",
                  color:
                    c.severity === "High"
                      ? "var(--health-red)"
                      : c.severity === "Medium"
                        ? "var(--health-amber)"
                        : "var(--ink-muted)",
                }}
              >
                {c.severity}
              </span>
            </div>
            <p className="text-xs leading-relaxed" style={{ color: "var(--forest)" }}>
              {c.finding}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}
