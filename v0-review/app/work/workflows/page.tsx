import { GitBranch, Zap, ArrowRight, CheckCircle2 } from "lucide-react";
import { cn } from "@/lib/utils";

const workflows = [
  {
    name: "Deal Stale Alert → Twin Outreach",
    trigger: "Deal inactive > 3 days",
    action: "Draft follow-up, queue for HITL",
    status: "active",
    runs: 14,
  },
  {
    name: "Client Health Drop → Risk Flag",
    trigger: "Health score drops >10 pts",
    action: "Flag in Ops Command, notify owner",
    status: "active",
    runs: 6,
  },
  {
    name: "New Contact → CRM Enrichment",
    trigger: "Contact created in CRM",
    action: "Triage Bot enriches from web + memory",
    status: "active",
    runs: 31,
  },
  {
    name: "Renewal 30-Day → Brief Generation",
    trigger: "Renewal date within 30 days",
    action: "Generate renewal brief in Documents",
    status: "active",
    runs: 3,
  },
  {
    name: "Task Overdue → Reassignment Suggestion",
    trigger: "Task overdue > 2 days",
    action: "Twin suggests delegation, queue HITL",
    status: "paused",
    runs: 0,
  },
];

export default function WorkflowsPage() {
  return (
    <div className="p-5 space-y-5">
      <div>
        <h2 className="text-base font-semibold text-white">Workflows</h2>
        <p className="text-xs text-[#555] mt-0.5">Automation flows, triggers, and actions</p>
      </div>

      <div className="space-y-3">
        {workflows.map((w) => (
          <div
            key={w.name}
            className="bg-[#0d0d0d] border border-[#1a1a1a] rounded-xl p-4 space-y-3"
          >
            <div className="flex items-start justify-between">
              <p className="text-sm font-semibold text-white">{w.name}</p>
              <span
                className={cn(
                  "text-[10px] px-2 py-0.5 rounded-full font-medium shrink-0",
                  w.status === "active"
                    ? "bg-emerald-500/15 text-emerald-300"
                    : "bg-[#1e1e1e] text-[#555]"
                )}
              >
                {w.status}
              </span>
            </div>
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-2 flex-1 bg-[#111] border border-[#1e1e1e] rounded-lg px-3 py-2">
                <Zap className="h-3.5 w-3.5 text-amber-400 shrink-0" />
                <p className="text-xs text-[#888]">{w.trigger}</p>
              </div>
              <ArrowRight className="h-4 w-4 text-[#333] shrink-0" />
              <div className="flex items-center gap-2 flex-1 bg-[#111] border border-[#1e1e1e] rounded-lg px-3 py-2">
                <CheckCircle2 className="h-3.5 w-3.5 text-indigo-400 shrink-0" />
                <p className="text-xs text-[#888]">{w.action}</p>
              </div>
            </div>
            <p className="text-[10px] text-[#444]">{w.runs} runs total</p>
          </div>
        ))}
      </div>
    </div>
  );
}
