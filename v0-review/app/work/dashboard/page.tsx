"use client";

import { kpis, orgHealth, daySignals, triageBotInsights } from "@/lib/mock-data";
import { ContextChip } from "@/components/ambient/context-chip";
import {
  TrendingUp,
  TrendingDown,
  Minus,
  Brain,
  ArrowRight,
  AlertTriangle,
  Lightbulb,
  Sparkles,
} from "lucide-react";
import { cn } from "@/lib/utils";
import Link from "next/link";
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";

const healthTrend = [
  { week: "W1", score: 58 },
  { week: "W2", score: 61 },
  { week: "W3", score: 55 },
  { week: "W4", score: 63 },
  { week: "W5", score: 60 },
  { week: "W6", score: 67 },
  { week: "W7", score: 65 },
  { week: "W8", score: 70 },
  { week: "W9", score: 68 },
  { week: "W10", score: 72 },
  { week: "W11", score: 71 },
  { week: "W12", score: 74 },
];

const CustomTooltip = ({
  active,
  payload,
  label,
}: {
  active?: boolean;
  payload?: Array<{ value: number }>;
  label?: string;
}) => {
  if (active && payload && payload.length) {
    return (
      <div
        className="rounded-lg px-3 py-2 text-xs"
        style={{ background: "#FFFFFF", border: "1px solid #DDD8CE" }}
      >
        <p style={{ color: "#8A9E94" }}>{label}</p>
        <p className="font-semibold" style={{ color: "#1A3A2A" }}>
          {payload[0].value}
        </p>
      </div>
    );
  }
  return null;
};

const insightStyle = {
  risk: {
    bg: "#FDECEA",
    border: "#FACAC4",
    icon: <AlertTriangle className="h-3.5 w-3.5 shrink-0 mt-0.5" style={{ color: "#C0392B" }} />,
  },
  opportunity: {
    bg: "#E8F3ED",
    border: "#C0D8CA",
    icon: <Lightbulb className="h-3.5 w-3.5 shrink-0 mt-0.5" style={{ color: "#2D6A4F" }} />,
  },
  pattern: {
    bg: "#FBF5E8",
    border: "#E8D5A0",
    icon: <TrendingUp className="h-3.5 w-3.5 shrink-0 mt-0.5" style={{ color: "#B8943F" }} />,
  },
  suggestion: {
    bg: "#EAF0EC",
    border: "#C0D4C8",
    icon: <Sparkles className="h-3.5 w-3.5 shrink-0 mt-0.5" style={{ color: "#1A3A2A" }} />,
  },
};

export default function DashboardPage() {
  return (
    <div className="p-5 space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2
            className="text-base font-bold"
            style={{ fontFamily: "Georgia, serif", color: "#1A3A2A" }}
          >
            Dashboard
          </h2>
          <p className="text-xs mt-0.5" style={{ color: "#8A9E94" }}>
            Live KPIs, health score, and activity feed
          </p>
        </div>
        <div className="flex items-center gap-2">
          <div
            className="h-1.5 w-1.5 rounded-full animate-pulse"
            style={{ background: "#2D6A4F" }}
          />
          <span className="text-xs" style={{ color: "#8A9E94" }}>
            Live
          </span>
        </div>
      </div>

      {/* KPI Grid */}
      <div className="grid grid-cols-3 gap-3">
        {kpis.map((kpi, i) => (
          <div
            key={i}
            className="rounded-xl p-4"
            style={{ background: "#FFFFFF", border: "1px solid #DDD8CE" }}
          >
            <p className="text-[10px] uppercase tracking-wide" style={{ color: "#8A9E94" }}>
              {kpi.label}
            </p>
            <p
              className="text-2xl font-bold mt-2"
              style={{ fontFamily: "Georgia, serif", color: "#1A3A2A" }}
            >
              {kpi.value}
            </p>
            <div className="flex items-center gap-1.5 mt-1">
              {kpi.trend === "up" ? (
                <TrendingUp
                  className="h-3.5 w-3.5"
                  style={{ color: kpi.color === "red" ? "#C0392B" : "#2D6A4F" }}
                />
              ) : kpi.trend === "down" ? (
                <TrendingDown
                  className="h-3.5 w-3.5"
                  style={{ color: kpi.color === "green" ? "#2D6A4F" : "#C0392B" }}
                />
              ) : (
                <Minus className="h-3.5 w-3.5" style={{ color: "#8A9E94" }} />
              )}
              <span
                className="text-xs font-medium"
                style={{
                  color:
                    kpi.color === "green"
                      ? "#2D6A4F"
                      : kpi.color === "amber"
                        ? "#B8943F"
                        : kpi.color === "red"
                          ? "#C0392B"
                          : "#8A9E94",
                }}
              >
                {kpi.delta}
              </span>
              <span className="text-[10px]" style={{ color: "#B8C8C0" }}>
                vs yesterday
              </span>
            </div>
          </div>
        ))}
      </div>

      {/* Health score + trend chart */}
      <div className="grid grid-cols-3 gap-4">
        {/* Org health */}
        <div
          className="rounded-xl p-4 flex flex-col items-center justify-center text-center gap-3"
          style={{ background: "#EAF0EC", border: "1px solid #C0D4C8" }}
        >
          <p className="text-[10px] uppercase tracking-widest" style={{ color: "#4A6458" }}>
            Org Health Score
          </p>
          <div
            className="h-20 w-20 rounded-full border-4 flex items-center justify-center"
            style={{ borderColor: "#1A3A2A" }}
          >
            <span
              className="text-2xl font-bold"
              style={{ fontFamily: "Georgia, serif", color: "#1A3A2A" }}
            >
              {orgHealth.score}
            </span>
          </div>
          <div>
            <p
              className="text-sm font-semibold"
              style={{ fontFamily: "Georgia, serif", color: "#1A3A2A" }}
            >
              {orgHealth.label}
            </p>
            <p className="text-[10px] mt-0.5" style={{ color: "#2D6A4F" }}>
              +2 from yesterday
            </p>
          </div>
          <ContextChip chips={{ memories: 5, governanceEvents: 2 }} />
        </div>

        {/* Health trend */}
        <div
          className="col-span-2 rounded-xl p-4"
          style={{ background: "#FFFFFF", border: "1px solid #DDD8CE" }}
        >
          <div className="flex items-center justify-between mb-3">
            <p className="text-xs font-semibold" style={{ color: "#4A6458" }}>
              Org Health Trend — Last 12 Weeks
            </p>
            <ContextChip chips={{ memories: 5, governanceEvents: 1 }} />
          </div>
          <ResponsiveContainer width="100%" height={80}>
            <AreaChart data={healthTrend} margin={{ top: 2, right: 4, left: -32, bottom: 0 }}>
              <defs>
                <linearGradient id="healthGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#1A3A2A" stopOpacity={0.15} />
                  <stop offset="95%" stopColor="#1A3A2A" stopOpacity={0} />
                </linearGradient>
              </defs>
              <XAxis
                dataKey="week"
                tick={{ fontSize: 9, fill: "#B8C8C0" }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                tick={{ fontSize: 9, fill: "#B8C8C0" }}
                axisLine={false}
                tickLine={false}
                domain={[40, 100]}
              />
              <Tooltip content={<CustomTooltip />} />
              <Area
                type="monotone"
                dataKey="score"
                stroke="#1A3A2A"
                strokeWidth={2}
                fill="url(#healthGrad)"
                dot={false}
                activeDot={{ r: 3, fill: "#1A3A2A" }}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Activity + Triage signals */}
      <div className="grid grid-cols-2 gap-4">
        {/* Recent Activity */}
        <div
          className="rounded-xl p-4"
          style={{ background: "#FFFFFF", border: "1px solid #DDD8CE" }}
        >
          <p className="text-xs font-semibold mb-3" style={{ color: "#4A6458" }}>
            Recent Activity
          </p>
          <div className="space-y-3">
            {daySignals.slice(0, 4).map((s) => (
              <div key={s.id} className="flex items-start gap-2.5">
                <div
                  className="mt-1.5 h-2 w-2 rounded-full shrink-0"
                  style={{
                    background:
                      s.urgency === "critical"
                        ? "#C0392B"
                        : s.urgency === "high"
                          ? "#B8943F"
                          : s.urgency === "medium"
                            ? "#4A7C59"
                            : "#DDD8CE",
                  }}
                />
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-medium" style={{ color: "#1A3A2A" }}>
                    {s.title}
                  </p>
                  <p className="text-[10px]" style={{ color: "#B8C8C0" }}>
                    {s.time}
                  </p>
                </div>
                <ContextChip chips={s.contextChips} className="shrink-0" />
              </div>
            ))}
          </div>
        </div>

        {/* Triage Bot top signals */}
        <div className="space-y-2">
          <p
            className="text-[11px] font-semibold uppercase tracking-widest"
            style={{ color: "#8A9E94" }}
          >
            Top Triage Signals
          </p>
          {triageBotInsights.slice(0, 2).map((insight) => (
            <div
              key={insight.id}
              className="rounded-xl p-3 space-y-2"
              style={{
                background: insightStyle[insight.type].bg,
                border: `1px solid ${insightStyle[insight.type].border}`,
              }}
            >
              <div className="flex items-start gap-2">
                {insightStyle[insight.type].icon}
                <p className="text-xs font-semibold leading-snug" style={{ color: "#1A3A2A" }}>
                  {insight.title}
                </p>
              </div>
              <p className="text-[11px] leading-relaxed line-clamp-2" style={{ color: "#4A6458" }}>
                {insight.body}
              </p>
              <div className="flex items-center gap-2">
                <div
                  className="h-1 w-16 rounded-full overflow-hidden"
                  style={{ background: "#DDD8CE" }}
                >
                  <div
                    className="h-full rounded-full"
                    style={{ width: `${insight.confidence}%`, background: "#1A3A2A" }}
                  />
                </div>
                <span className="text-[10px]" style={{ color: "#8A9E94" }}>
                  {insight.confidence}% confidence
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Twin callout */}
      <div
        className="flex items-start gap-3 rounded-xl p-4"
        style={{ background: "#EAF0EC", border: "1px solid #C0D4C8" }}
      >
        <Brain className="h-4 w-4 shrink-0 mt-0.5" style={{ color: "#1A3A2A" }} />
        <p className="text-xs leading-relaxed" style={{ color: "#1A3A2A" }}>
          <span className="font-semibold" style={{ fontFamily: "Georgia, serif" }}>
            Twin:
          </span>{" "}
          Deal stale rate is at 58% — the highest in 6 months. I recommend reviewing the pipeline
          before your 4pm team call. I have pre-generated 3 forecast scenarios in Analytics.
        </p>
        <Link
          href="/work/analytics"
          className="flex items-center gap-1 text-[11px] font-medium shrink-0 mt-0.5 transition-colors"
          style={{ color: "#B8943F" }}
        >
          View <ArrowRight className="h-3 w-3" />
        </Link>
      </div>
    </div>
  );
}
