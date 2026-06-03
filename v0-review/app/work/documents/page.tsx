import { FileText, Clock, User, Brain } from "lucide-react";
import { ContextChip } from "@/components/ambient/context-chip";
import { cn } from "@/lib/utils";

const documents = [
  {
    name: "Meridian Ltd — Renewal Brief",
    type: "Brief",
    owner: "Triage Bot",
    updated: "Today 7:18am",
    entity: "Meridian Ltd",
    status: "ready",
  },
  {
    name: "Vertex Inc — Solution Proposal v2",
    type: "Proposal",
    owner: "James T.",
    updated: "Yesterday",
    entity: "Vertex Inc",
    status: "in_review",
  },
  {
    name: "Atlas Corp — Follow-up Email Draft",
    type: "Draft",
    owner: "Twin",
    updated: "Today 7:14am",
    entity: "Atlas Corp",
    status: "pending_approval",
  },
  {
    name: "Q2 Pipeline Forecast — 3 Scenarios",
    type: "Report",
    owner: "Twin",
    updated: "Today 6:55am",
    entity: "Pipeline",
    status: "ready",
  },
  {
    name: "BrightPath Case Study",
    type: "Case Study",
    owner: "Sarah K.",
    updated: "Yesterday",
    entity: "BrightPath",
    status: "in_progress",
  },
  {
    name: "SLA Template v3",
    type: "Template",
    owner: "Legal",
    updated: "3 days ago",
    entity: "Legal",
    status: "ready",
  },
];

const statusConfig: Record<string, string> = {
  ready: "bg-emerald-500/15 text-emerald-300",
  in_review: "bg-blue-500/15 text-blue-300",
  pending_approval: "bg-amber-500/15 text-amber-300",
  in_progress: "bg-indigo-500/15 text-indigo-300",
};

export default function DocumentsPage() {
  return (
    <div className="p-5 space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-base font-semibold text-white">Documents</h2>
          <p className="text-xs text-[#555] mt-0.5">Files, version history, and templates</p>
        </div>
        <span className="text-[10px] bg-amber-500/10 border border-amber-500/20 text-amber-300 px-2 py-1 rounded-full">
          1 pending approval
        </span>
      </div>

      <div className="space-y-2">
        {documents.map((doc) => (
          <div
            key={doc.name}
            className={cn(
              "flex items-center gap-4 bg-[#0d0d0d] border rounded-xl px-4 py-3 hover:border-indigo-500/25 transition-colors cursor-pointer",
              doc.status === "pending_approval" ? "border-amber-500/20" : "border-[#1a1a1a]"
            )}
          >
            <FileText className="h-4 w-4 text-[#444] shrink-0" />
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-white">{doc.name}</p>
              <p className="text-[11px] text-[#555] mt-0.5">
                {doc.type} · {doc.entity}
              </p>
            </div>
            <div className="flex items-center gap-4 text-[11px] text-[#444] shrink-0">
              <span className="flex items-center gap-1">
                <User className="h-3 w-3" /> {doc.owner}
              </span>
              <span className="flex items-center gap-1">
                <Clock className="h-3 w-3" /> {doc.updated}
              </span>
              <span
                className={cn(
                  "px-2 py-0.5 rounded-full font-medium text-[10px]",
                  statusConfig[doc.status]
                )}
              >
                {doc.status.replace(/_/g, " ")}
              </span>
              <ContextChip chips={{ memories: 2 }} />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
