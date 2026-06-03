import { Brain, AlertTriangle } from "lucide-react";
import { ContextChip } from "@/components/ambient/context-chip";
import { cn } from "@/lib/utils";

const clients = [
  {
    name: "Meridian Ltd",
    plan: "Professional",
    health: 58,
    nps: 6.2,
    usage: "-18%",
    renewal: "22 days",
    risk: "high",
  },
  {
    name: "Atlas Corp",
    plan: "Enterprise",
    health: 72,
    nps: 7.8,
    usage: "+2%",
    renewal: "4 months",
    risk: "medium",
  },
  {
    name: "Vertex Inc",
    plan: "Growth",
    health: 84,
    nps: 8.9,
    usage: "+14%",
    renewal: "7 months",
    risk: "low",
  },
  {
    name: "BrightPath",
    plan: "Starter",
    health: 91,
    nps: 9.1,
    usage: "+22%",
    renewal: "11 months",
    risk: "low",
  },
  {
    name: "Solaris Group",
    plan: "Enterprise",
    health: 67,
    nps: 7.1,
    usage: "+5%",
    renewal: "3 months",
    risk: "medium",
  },
];

export default function ClientsPage() {
  return (
    <div className="p-5 space-y-5">
      <div>
        <h2 className="text-base font-semibold text-white">Clients</h2>
        <p className="text-xs text-[#555] mt-0.5">Client profiles, health scores, and NPS</p>
      </div>

      <div className="space-y-2">
        {clients.map((c) => (
          <div
            key={c.name}
            className={cn(
              "bg-[#0d0d0d] border rounded-xl p-4",
              c.risk === "high"
                ? "border-red-500/25"
                : c.risk === "medium"
                  ? "border-amber-500/20"
                  : "border-[#1a1a1a]"
            )}
          >
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="h-9 w-9 rounded-lg bg-[#1a1a1a] flex items-center justify-center text-sm font-bold text-[#555]">
                  {c.name[0]}
                </div>
                <div>
                  <p className="text-sm font-semibold text-white">{c.name}</p>
                  <p className="text-xs text-[#555] mt-0.5">
                    {c.plan} plan · Renewal in {c.renewal}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-4 text-center">
                <div>
                  <p
                    className={cn(
                      "text-lg font-bold",
                      c.health > 80
                        ? "text-emerald-400"
                        : c.health > 65
                          ? "text-amber-400"
                          : "text-red-400"
                    )}
                  >
                    {c.health}
                  </p>
                  <p className="text-[10px] text-[#444]">health</p>
                </div>
                <div>
                  <p
                    className={cn(
                      "text-lg font-bold",
                      c.nps > 8
                        ? "text-emerald-400"
                        : c.nps > 6.5
                          ? "text-amber-400"
                          : "text-red-400"
                    )}
                  >
                    {c.nps}
                  </p>
                  <p className="text-[10px] text-[#444]">NPS</p>
                </div>
                <div>
                  <p
                    className={cn(
                      "text-lg font-bold",
                      c.usage.startsWith("+") ? "text-emerald-400" : "text-red-400"
                    )}
                  >
                    {c.usage}
                  </p>
                  <p className="text-[10px] text-[#444]">usage</p>
                </div>
                <span
                  className={cn(
                    "text-[10px] font-semibold px-2.5 py-1 rounded-full",
                    c.risk === "high"
                      ? "bg-red-500/15 text-red-300"
                      : c.risk === "medium"
                        ? "bg-amber-500/15 text-amber-300"
                        : "bg-emerald-500/15 text-emerald-300"
                  )}
                >
                  {c.risk} risk
                </span>
              </div>
            </div>
            <div className="mt-3 flex items-center gap-2">
              <ContextChip chips={{ memories: c.risk === "high" ? 12 : 5, rulesApplied: 1 }} />
            </div>
          </div>
        ))}
      </div>

      <div className="flex items-start gap-3 bg-red-500/5 border border-red-500/20 rounded-xl p-4">
        <AlertTriangle className="h-4 w-4 text-red-400 shrink-0 mt-0.5" />
        <p className="text-xs text-red-200 leading-relaxed">
          <span className="font-semibold">Twin:</span> Meridian Ltd is at high renewal risk. NPS
          dropped 1.4 points last month and usage is down 18%. The renewal call is at 2pm today. I
          have prepared the brief in Documents.
        </p>
        <ContextChip chips={{ memories: 12, governanceEvents: 3 }} className="ml-auto shrink-0" />
      </div>
    </div>
  );
}
