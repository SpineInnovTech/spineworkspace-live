"use client";

import { Brain, AlertCircle } from "lucide-react";
import { ContextChip } from "@/components/ambient/context-chip";
import { cn } from "@/lib/utils";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from "recharts";

const metrics = [
  { label: "Monthly Recurring Revenue", value: "$198,400", delta: "+4.2%", good: true },
  { label: "Customer Acquisition Cost", value: "$2,140", delta: "-8%", good: true },
  { label: "Net Revenue Retention", value: "108%", delta: "+2%", good: true },
  { label: "Churn Rate", value: "6.1%", delta: "+0.8%", good: false },
  { label: "Avg Deal Size", value: "$71,250", delta: "+12%", good: true },
  { label: "Win Rate", value: "34%", delta: "-3%", good: false },
];

const weeklyData = [
  { week: "W1", health: 58, deals: 28 },
  { week: "W2", health: 61, deals: 30 },
  { week: "W3", health: 55, deals: 27 },
  { week: "W4", health: 63, deals: 31 },
  { week: "W5", health: 60, deals: 29 },
  { week: "W6", health: 67, deals: 32 },
  { week: "W7", health: 65, deals: 33 },
  { week: "W8", health: 70, deals: 34 },
  { week: "W9", health: 68, deals: 32 },
  { week: "W10", health: 72, deals: 35 },
  { week: "W11", health: 71, deals: 33 },
  { week: "W12", health: 74, deals: 34 },
];

const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-[#111] border border-[#2a2a2a] rounded-lg px-3 py-2 text-xs space-y-1">
        <p className="text-[#555]">{label}</p>
        {payload.map((p: any) => (
          <p key={p.dataKey} style={{ color: p.color }} className="font-medium">
            {p.name}: {p.value}
          </p>
        ))}
      </div>
    );
  }
  return null;
};

export default function MetricsPage() {
  return (
    <div className="p-5 space-y-5">
      <div>
        <h2 className="text-base font-semibold text-white">Metrics</h2>
        <p className="text-xs text-[#555] mt-0.5">Live charts, thresholds, and trend views</p>
      </div>

      <div className="grid grid-cols-3 gap-3">
        {metrics.map((m, i) => (
          <div key={i} className="bg-[#0d0d0d] border border-[#1a1a1a] rounded-xl p-4">
            <p className="text-[10px] text-[#555] uppercase tracking-wide">{m.label}</p>
            <p className="text-2xl font-bold text-white mt-2">{m.value}</p>
            <div className="flex items-center gap-1.5 mt-1">
              <span
                className={cn("text-xs font-medium", m.good ? "text-emerald-400" : "text-red-400")}
              >
                {m.delta}
              </span>
              <span className="text-[10px] text-[#444]">vs last month</span>
            </div>
            <ContextChip chips={{ memories: 2 }} className="mt-2" />
          </div>
        ))}
      </div>

      {/* Bar chart */}
      <div className="bg-[#0d0d0d] border border-[#1a1a1a] rounded-xl p-4">
        <div className="flex items-center justify-between mb-4">
          <p className="text-sm font-medium text-white">Org Health & Deal Count — Last 12 Weeks</p>
          <ContextChip chips={{ memories: 5, governanceEvents: 1 }} />
        </div>
        <ResponsiveContainer width="100%" height={140}>
          <BarChart
            data={weeklyData}
            margin={{ top: 2, right: 4, left: -28, bottom: 0 }}
            barGap={4}
          >
            <XAxis
              dataKey="week"
              tick={{ fontSize: 9, fill: "#444" }}
              axisLine={false}
              tickLine={false}
            />
            <YAxis
              yAxisId="left"
              tick={{ fontSize: 9, fill: "#444" }}
              axisLine={false}
              tickLine={false}
              domain={[0, 100]}
            />
            <YAxis
              yAxisId="right"
              orientation="right"
              tick={{ fontSize: 9, fill: "#444" }}
              axisLine={false}
              tickLine={false}
              domain={[0, 50]}
            />
            <Tooltip content={<CustomTooltip />} />
            <Bar
              yAxisId="left"
              dataKey="health"
              name="Health"
              radius={[2, 2, 0, 0]}
              maxBarSize={14}
            >
              {weeklyData.map((entry, index) => (
                <Cell
                  key={`cell-${index}`}
                  fill={index === weeklyData.length - 1 ? "#6366f1" : "#6366f120"}
                />
              ))}
            </Bar>
            <Bar
              yAxisId="right"
              dataKey="deals"
              name="Deals"
              fill="#1e3a4a"
              radius={[2, 2, 0, 0]}
              maxBarSize={10}
            />
          </BarChart>
        </ResponsiveContainer>
        <div className="flex items-center gap-4 mt-2">
          <span className="flex items-center gap-1.5 text-[10px] text-[#444]">
            <div className="h-2 w-2 rounded-sm bg-indigo-500" /> Health score
          </span>
          <span className="flex items-center gap-1.5 text-[10px] text-[#444]">
            <div className="h-2 w-2 rounded-sm bg-[#1e3a4a]" /> Active deals
          </span>
        </div>
      </div>

      {/* Threshold alerts */}
      <div>
        <p className="text-[11px] font-semibold text-[#555] uppercase tracking-widest mb-2">
          Threshold Alerts
        </p>
        <div className="space-y-2">
          {[
            { metric: "Churn Rate", threshold: "5%", current: "6.1%", severity: "high" },
            { metric: "Win Rate", threshold: "40%", current: "34%", severity: "medium" },
          ].map((a, i) => (
            <div
              key={i}
              className={cn(
                "flex items-center gap-3 rounded-xl border px-4 py-3",
                a.severity === "high"
                  ? "bg-red-500/5 border-red-500/20"
                  : "bg-amber-500/5 border-amber-500/20"
              )}
            >
              <AlertCircle
                className={cn(
                  "h-4 w-4 shrink-0",
                  a.severity === "high" ? "text-red-400" : "text-amber-400"
                )}
              />
              <p className="text-xs text-[#ccc] flex-1">
                <span className="font-medium">{a.metric}</span> is at{" "}
                <span className={a.severity === "high" ? "text-red-300" : "text-amber-300"}>
                  {a.current}
                </span>{" "}
                — threshold is {a.threshold}
              </p>
              <ContextChip chips={{ memories: 2, rulesApplied: 1 }} />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
