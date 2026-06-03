import { crmContacts, dealBoard } from "@/lib/mock-data";
import { ContextChip } from "@/components/ambient/context-chip";
import { Brain, Search, Filter } from "lucide-react";
import { cn } from "@/lib/utils";

export default function CRMPage() {
  return (
    <div className="p-5 space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-base font-semibold text-white">CRM</h2>
          <p className="text-xs text-[#555] mt-0.5">Contacts, pipeline, and interaction log</p>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-2 bg-[#111] border border-[#1e1e1e] rounded-md px-3 py-1.5">
            <Search className="h-3.5 w-3.5 text-[#444]" />
            <span className="text-xs text-[#444]">Search contacts...</span>
          </div>
          <button className="flex items-center gap-1.5 text-xs text-[#666] bg-[#111] border border-[#1e1e1e] rounded-md px-3 py-1.5">
            <Filter className="h-3.5 w-3.5" /> Filter
          </button>
        </div>
      </div>

      {/* Contacts table */}
      <div>
        <p className="text-[11px] font-semibold text-[#555] uppercase tracking-widest mb-2">
          Contacts
        </p>
        <div className="bg-[#0d0d0d] border border-[#1a1a1a] rounded-xl overflow-hidden">
          <table className="w-full">
            <thead>
              <tr className="border-b border-[#151515]">
                {["Name", "Company", "Role", "Stage", "Value", "Last Activity", "Health"].map(
                  (h) => (
                    <th
                      key={h}
                      className="text-left text-[10px] font-semibold text-[#444] uppercase tracking-wide px-4 py-3"
                    >
                      {h}
                    </th>
                  )
                )}
              </tr>
            </thead>
            <tbody>
              {crmContacts.map((c, i) => (
                <tr
                  key={c.id}
                  className={cn(
                    "border-b border-[#0f0f0f] hover:bg-[#111] transition-colors cursor-pointer",
                    i === crmContacts.length - 1 && "border-b-0"
                  )}
                >
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <div className="h-6 w-6 rounded-full bg-[#1e1e1e] flex items-center justify-center text-[10px] font-semibold text-[#888]">
                        {c.name[0]}
                      </div>
                      <span className="text-xs font-medium text-white">{c.name}</span>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-xs text-[#aaa]">{c.company}</td>
                  <td className="px-4 py-3 text-xs text-[#666]">{c.role}</td>
                  <td className="px-4 py-3">
                    <span
                      className={cn(
                        "text-[11px] px-2 py-0.5 rounded-full font-medium",
                        c.stage === "At Risk" && "bg-red-500/15 text-red-300",
                        c.stage === "Negotiation" && "bg-amber-500/15 text-amber-300",
                        c.stage === "Proposal" && "bg-blue-500/15 text-blue-300",
                        c.stage === "Demo" && "bg-indigo-500/15 text-indigo-300"
                      )}
                    >
                      {c.stage}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-xs text-[#ccc] font-mono">{c.value}</td>
                  <td className="px-4 py-3 text-xs text-[#555]">{c.lastActivity}</td>
                  <td className="px-4 py-3">
                    <div
                      className={cn(
                        "h-2 w-2 rounded-full",
                        c.health === "green" && "bg-emerald-400",
                        c.health === "amber" && "bg-amber-400",
                        c.health === "red" && "bg-red-400"
                      )}
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Twin callout */}
      <div className="flex items-start gap-3 bg-indigo-500/5 border border-indigo-500/15 rounded-xl p-4">
        <Brain className="h-4 w-4 text-indigo-400 shrink-0 mt-0.5" />
        <p className="text-xs text-indigo-200 leading-relaxed">
          <span className="font-semibold">Twin:</span> Meridian Ltd contact Michael Torres has had
          no direct outreach in 14 days. With renewal in 22 days, I recommend scheduling a
          touchpoint today.
        </p>
        <ContextChip chips={{ memories: 12, rulesApplied: 1 }} className="ml-auto shrink-0" />
      </div>
    </div>
  );
}
