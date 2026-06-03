import { Target, TrendingUp, CheckCircle2, ArrowRight, Brain } from "lucide-react";
import { ContextChip } from "@/components/ambient/context-chip";
import { cn } from "@/lib/utils";

const goals = [
  { title: "Reach $3M ARR by Q4 2026", progress: 78, status: "on_track", owner: "Nirmal K." },
  { title: "Reduce churn below 5%", progress: 61, status: "at_risk", owner: "Sarah K." },
  { title: "Launch 3 new market segments", progress: 33, status: "behind", owner: "James T." },
  { title: "Hire 4 senior engineers by Q3", progress: 50, status: "on_track", owner: "Nirmal K." },
];

const values = [
  "Customer obsession",
  "Radical transparency",
  "Move with intent",
  "Build with care",
];

const strategies = [
  { title: "Land & expand in mid-market", status: "Active", initiatives: 4 },
  { title: "Partner-led growth program", status: "Active", initiatives: 2 },
  { title: "Product-led growth motion", status: "Planned", initiatives: 1 },
];

export default function StrategicHubPage() {
  return (
    <div className="p-5 space-y-5">
      <div>
        <h2 className="text-base font-semibold text-white">Strategic Hub</h2>
        <p className="text-xs text-[#555] mt-0.5">Goals, OKRs, strategy, and ROI map</p>
      </div>

      <div className="grid grid-cols-2 gap-4">
        {/* Goals */}
        <div className="space-y-3">
          <p className="text-[11px] font-semibold text-[#555] uppercase tracking-widest">
            Goals & OKRs
          </p>
          {goals.map((g, i) => (
            <div key={i} className="bg-[#0d0d0d] border border-[#1a1a1a] rounded-xl p-4">
              <div className="flex items-start justify-between gap-2 mb-3">
                <p className="text-sm font-medium text-white">{g.title}</p>
                <span
                  className={cn(
                    "text-[10px] font-semibold px-2 py-0.5 rounded-full shrink-0",
                    g.status === "on_track" && "bg-emerald-500/15 text-emerald-300",
                    g.status === "at_risk" && "bg-amber-500/15 text-amber-300",
                    g.status === "behind" && "bg-red-500/15 text-red-300"
                  )}
                >
                  {g.status.replace("_", " ")}
                </span>
              </div>
              <div className="space-y-1.5">
                <div className="flex justify-between text-[10px] text-[#555]">
                  <span>Progress</span>
                  <span>{g.progress}%</span>
                </div>
                <div className="h-1.5 bg-[#1a1a1a] rounded-full overflow-hidden">
                  <div
                    className={cn(
                      "h-full rounded-full transition-all",
                      g.status === "on_track" && "bg-emerald-500",
                      g.status === "at_risk" && "bg-amber-500",
                      g.status === "behind" && "bg-red-500"
                    )}
                    style={{ width: `${g.progress}%` }}
                  />
                </div>
              </div>
              <p className="text-[10px] text-[#444] mt-2">Owner: {g.owner}</p>
            </div>
          ))}
        </div>

        <div className="space-y-4">
          {/* Company values */}
          <div>
            <p className="text-[11px] font-semibold text-[#555] uppercase tracking-widest mb-2">
              Values
            </p>
            <div className="grid grid-cols-2 gap-2">
              {values.map((v, i) => (
                <div key={i} className="bg-[#0d0d0d] border border-[#1a1a1a] rounded-lg p-3">
                  <p className="text-xs text-[#aaa]">{v}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Strategy */}
          <div>
            <p className="text-[11px] font-semibold text-[#555] uppercase tracking-widest mb-2">
              Strategic Bets
            </p>
            <div className="space-y-2">
              {strategies.map((s, i) => (
                <div
                  key={i}
                  className="bg-[#0d0d0d] border border-[#1a1a1a] rounded-xl p-3 flex items-center justify-between"
                >
                  <div>
                    <p className="text-xs font-medium text-[#ccc]">{s.title}</p>
                    <p className="text-[10px] text-[#555] mt-0.5">
                      {s.initiatives} active initiatives
                    </p>
                  </div>
                  <span
                    className={cn(
                      "text-[10px] px-2 py-0.5 rounded-full",
                      s.status === "Active"
                        ? "bg-emerald-500/10 text-emerald-400"
                        : "bg-[#1e1e1e] text-[#555]"
                    )}
                  >
                    {s.status}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* ROI Map */}
          <div className="bg-[#0d0d0d] border border-indigo-500/15 rounded-xl p-4">
            <div className="flex items-center gap-2 mb-2">
              <Brain className="h-3.5 w-3.5 text-indigo-400" />
              <p className="text-xs font-medium text-indigo-300">ROI Map</p>
            </div>
            <div className="grid grid-cols-2 gap-2 text-center">
              {[
                ["Cost saved", "$140K/yr"],
                ["Revenue influenced", "$820K"],
                ["Hours automated", "312/mo"],
                ["AI actions/day", "47"],
              ].map(([label, val]) => (
                <div key={label} className="bg-indigo-500/5 rounded-lg p-2">
                  <p className="text-lg font-bold text-indigo-300">{val}</p>
                  <p className="text-[10px] text-[#555]">{label}</p>
                </div>
              ))}
            </div>
            <ContextChip chips={{ memories: 6, knowledgeArticles: 2 }} className="mt-3" />
          </div>
        </div>
      </div>
    </div>
  );
}
