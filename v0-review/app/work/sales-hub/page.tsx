import { dealBoard } from "@/lib/mock-data";
import { ContextChip } from "@/components/ambient/context-chip";
import { Brain, AlertTriangle } from "lucide-react";
import { cn } from "@/lib/utils";

const stages = ["Prospecting", "Demo", "Proposal", "Negotiation", "Closed Won"];

export default function SalesHubPage() {
  return (
    <div className="p-5 space-y-5">
      <div>
        <h2 className="text-base font-semibold text-white">Sales Hub</h2>
        <p className="text-xs text-[#555] mt-0.5">Deal pipeline board, quotes, and proposals</p>
      </div>

      {/* Deal board */}
      <div>
        <p className="text-[11px] font-semibold text-[#555] uppercase tracking-widest mb-3">
          Pipeline Board
        </p>
        <div className="grid grid-cols-5 gap-3 overflow-x-auto">
          {stages.map((stage) => {
            const deals = (dealBoard as any)[stage] || [];
            return (
              <div key={stage} className="space-y-2 min-w-[160px]">
                <div className="flex items-center justify-between">
                  <p className="text-[11px] font-medium text-[#666]">{stage}</p>
                  <span className="text-[10px] bg-[#1a1a1a] text-[#555] px-1.5 py-0.5 rounded-full">
                    {deals.length}
                  </span>
                </div>
                <div className="space-y-2">
                  {deals.map((deal: any) => (
                    <div
                      key={deal.id}
                      className={cn(
                        "bg-[#0d0d0d] border rounded-xl p-3 cursor-pointer hover:border-indigo-500/30 transition-colors",
                        deal.flagged ? "border-amber-500/30" : "border-[#1a1a1a]"
                      )}
                    >
                      {deal.flagged && (
                        <div className="flex items-center gap-1 mb-2">
                          <AlertTriangle className="h-3 w-3 text-amber-400" />
                          <span className="text-[10px] text-amber-300">Stale</span>
                        </div>
                      )}
                      <p className="text-xs font-semibold text-white">{deal.company}</p>
                      <p className="text-[11px] text-[#555] mt-0.5">{deal.contact}</p>
                      <p className="text-sm font-bold text-indigo-300 mt-2">{deal.value}</p>
                      <p className="text-[10px] text-[#444] mt-1">
                        {deal.days > 0 ? `${deal.days}d active` : "Just closed"}
                      </p>
                      <ContextChip chips={{ memories: 3, governanceEvents: 1 }} className="mt-2" />
                    </div>
                  ))}
                  {deals.length === 0 && (
                    <div className="border border-dashed border-[#1a1a1a] rounded-xl p-4 text-center">
                      <p className="text-[10px] text-[#333]">Empty</p>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="flex items-start gap-3 bg-amber-500/5 border border-amber-500/15 rounded-xl p-4">
        <Brain className="h-4 w-4 text-amber-400 shrink-0 mt-0.5" />
        <p className="text-xs text-amber-200 leading-relaxed">
          <span className="font-semibold">Twin:</span> Atlas Corp deal has been stale for 3 days in
          Negotiation. Their last 2 responses were short — I recommend a more direct pricing
          message. I have a draft waiting for your approval.
        </p>
      </div>
    </div>
  );
}
