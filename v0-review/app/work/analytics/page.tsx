import { Brain, Download } from "lucide-react";
import { ContextChip } from "@/components/ambient/context-chip";
import { cn } from "@/lib/utils";

const segments = [
  { label: "Enterprise", deals: 8, value: "$1.2M", winRate: "41%", color: "indigo" },
  { label: "Mid-Market", deals: 14, value: "$840K", winRate: "36%", color: "blue" },
  { label: "SMB", deals: 12, value: "$360K", winRate: "28%", color: "slate" },
];

const forecasts = [
  {
    scenario: "Pessimistic",
    q2: "$540K",
    q3: "$620K",
    q4: "$710K",
    note: "No new enterprise deals close",
  },
  { scenario: "Base", q2: "$680K", q3: "$820K", q4: "$1.1M", note: "3 enterprise + 5 mid-market" },
  {
    scenario: "Optimistic",
    q2: "$780K",
    q3: "$1.0M",
    q4: "$1.4M",
    note: "All pipeline converts at 50%",
  },
];

export default function AnalyticsPage() {
  return (
    <div className="p-5 space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-base font-semibold text-white">Analytics</h2>
          <p className="text-xs text-[#555] mt-0.5">Reports, segments, and pipeline forecasts</p>
        </div>
        <button className="flex items-center gap-1.5 text-xs text-[#666] bg-[#111] border border-[#1e1e1e] rounded-md px-3 py-1.5 hover:text-[#aaa] transition-colors">
          <Download className="h-3.5 w-3.5" /> Export
        </button>
      </div>

      {/* Segments */}
      <div>
        <p className="text-[11px] font-semibold text-[#555] uppercase tracking-widest mb-3">
          Pipeline by Segment
        </p>
        <div className="grid grid-cols-3 gap-3">
          {segments.map((s) => (
            <div key={s.label} className="bg-[#0d0d0d] border border-[#1a1a1a] rounded-xl p-4">
              <p className="text-xs font-semibold text-[#888] uppercase tracking-wide">{s.label}</p>
              <p className="text-2xl font-bold text-white mt-2">{s.value}</p>
              <div className="grid grid-cols-2 gap-2 mt-3 text-center">
                <div className="bg-[#111] rounded-lg p-2">
                  <p className="text-base font-bold text-indigo-300">{s.deals}</p>
                  <p className="text-[10px] text-[#444]">deals</p>
                </div>
                <div className="bg-[#111] rounded-lg p-2">
                  <p className="text-base font-bold text-indigo-300">{s.winRate}</p>
                  <p className="text-[10px] text-[#444]">win rate</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Forecast scenarios */}
      <div>
        <div className="flex items-center gap-2 mb-3">
          <p className="text-[11px] font-semibold text-[#555] uppercase tracking-widest">
            Q2–Q4 Forecast Scenarios
          </p>
          <span className="text-[10px] bg-indigo-500/10 border border-indigo-500/20 text-indigo-300 px-2 py-0.5 rounded-full">
            Twin-generated
          </span>
        </div>
        <div className="bg-[#0d0d0d] border border-[#1a1a1a] rounded-xl overflow-hidden">
          <table className="w-full">
            <thead>
              <tr className="border-b border-[#151515]">
                {["Scenario", "Q2 2026", "Q3 2026", "Q4 2026", "Assumption"].map((h) => (
                  <th
                    key={h}
                    className="text-left text-[10px] font-semibold text-[#444] uppercase tracking-wide px-4 py-3"
                  >
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {forecasts.map((f, i) => (
                <tr
                  key={i}
                  className={cn(
                    "border-b border-[#0f0f0f]",
                    i === forecasts.length - 1 && "border-b-0",
                    f.scenario === "Base" && "bg-indigo-500/3"
                  )}
                >
                  <td className="px-4 py-3">
                    <span
                      className={cn(
                        "text-xs font-semibold",
                        f.scenario === "Pessimistic" && "text-red-300",
                        f.scenario === "Base" && "text-indigo-300",
                        f.scenario === "Optimistic" && "text-emerald-300"
                      )}
                    >
                      {f.scenario}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-xs font-mono text-[#ccc]">{f.q2}</td>
                  <td className="px-4 py-3 text-xs font-mono text-[#ccc]">{f.q3}</td>
                  <td className="px-4 py-3 text-xs font-mono text-[#ccc]">{f.q4}</td>
                  <td className="px-4 py-3 text-xs text-[#555]">{f.note}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <ContextChip chips={{ memories: 5, knowledgeArticles: 3 }} className="mt-2" />
      </div>

      <div className="flex items-start gap-3 bg-indigo-500/5 border border-indigo-500/15 rounded-xl p-4">
        <Brain className="h-4 w-4 text-indigo-400 shrink-0 mt-0.5" />
        <p className="text-xs text-indigo-200 leading-relaxed">
          <span className="font-semibold">Twin:</span> Review the pessimistic scenario first before
          your 4pm call — it sets realistic expectations. The upside case depends on Atlas Corp and
          Vertex Inc both closing before Q2 end.
        </p>
      </div>
    </div>
  );
}
