import { tasks } from "@/lib/mock-data";
import { ContextChip } from "@/components/ambient/context-chip";
import { Brain, Clock, User } from "lucide-react";
import { cn } from "@/lib/utils";

const priorityColors: Record<string, string> = {
  critical: "bg-red-500/15 text-red-300",
  high: "bg-amber-500/15 text-amber-300",
  medium: "bg-blue-500/15 text-blue-300",
  low: "bg-[#1a1a1a] text-[#555]",
};

const statusColors: Record<string, string> = {
  todo: "bg-[#1a1a1a] text-[#555]",
  in_progress: "bg-indigo-500/15 text-indigo-300",
  done: "bg-emerald-500/15 text-emerald-300",
  blocked: "bg-red-500/15 text-red-300",
  overdue: "bg-red-500/20 text-red-300",
};

export default function TasksPage() {
  return (
    <div className="p-5 space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-base font-semibold text-white">Tasks</h2>
          <p className="text-xs text-[#555] mt-0.5">All tasks, assignees, priorities, and status</p>
        </div>
        <div className="flex items-center gap-2 text-xs text-[#444]">
          <span className="bg-red-500/15 text-red-300 px-2 py-1 rounded-full">
            {tasks.filter((t) => t.status === "overdue").length} overdue
          </span>
          <span className="bg-amber-500/15 text-amber-300 px-2 py-1 rounded-full">
            {tasks.filter((t) => t.status === "blocked").length} blocked
          </span>
        </div>
      </div>

      <div className="bg-[#0d0d0d] border border-[#1a1a1a] rounded-xl overflow-hidden">
        <table className="w-full">
          <thead>
            <tr className="border-b border-[#151515]">
              {["Task", "Project", "Assignee", "Due", "Priority", "Status", "Context"].map((h) => (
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
            {tasks.map((t, i) => (
              <tr
                key={t.id}
                className={cn(
                  "border-b border-[#0f0f0f] hover:bg-[#111] transition-colors",
                  i === tasks.length - 1 && "border-b-0",
                  (t.status === "overdue" || t.status === "blocked") && "bg-red-500/3"
                )}
              >
                <td className="px-4 py-3 text-xs font-medium text-[#ccc] max-w-[200px]">
                  {t.title}
                </td>
                <td className="px-4 py-3 text-xs text-[#555]">{t.project}</td>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-1.5">
                    <User className="h-3 w-3 text-[#444]" />
                    <span className="text-xs text-[#888]">{t.assignee}</span>
                  </div>
                </td>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-1">
                    <Clock className="h-3 w-3 text-[#444]" />
                    <span
                      className={cn(
                        "text-xs",
                        t.status === "overdue" ? "text-red-400" : "text-[#666]"
                      )}
                    >
                      {t.due}
                    </span>
                  </div>
                </td>
                <td className="px-4 py-3">
                  <span
                    className={cn(
                      "text-[10px] font-semibold px-2 py-0.5 rounded-full",
                      priorityColors[t.priority] || "bg-[#1a1a1a] text-[#555]"
                    )}
                  >
                    {t.priority}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <span
                    className={cn(
                      "text-[10px] font-medium px-2 py-0.5 rounded-full",
                      statusColors[t.status] || "bg-[#1a1a1a] text-[#555]"
                    )}
                  >
                    {t.status.replace("_", " ")}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <ContextChip chips={{ memories: 1 }} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="flex items-start gap-3 bg-indigo-500/5 border border-indigo-500/15 rounded-xl p-4">
        <Brain className="h-4 w-4 text-indigo-400 shrink-0 mt-0.5" />
        <p className="text-xs text-indigo-200 leading-relaxed">
          <span className="font-semibold">Twin:</span> 3 of your 6 overdue tasks are below your
          seniority threshold. I suggest delegating to Sarah or James. I can draft the handoff
          messages if you approve.
        </p>
      </div>
    </div>
  );
}
