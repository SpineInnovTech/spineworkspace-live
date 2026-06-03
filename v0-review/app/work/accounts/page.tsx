import { CreditCard, TrendingUp } from "lucide-react";
import { ContextChip } from "@/components/ambient/context-chip";
import { cn } from "@/lib/utils";

const accounts = [
  {
    name: "Atlas Corp",
    plan: "Enterprise",
    mrr: "$10,000",
    status: "active",
    billingDate: "Jun 15",
    arpu: "$10,000",
  },
  {
    name: "Meridian Ltd",
    plan: "Professional",
    mrr: "$7,000",
    status: "at_risk",
    billingDate: "Jun 24",
    arpu: "$7,000",
  },
  {
    name: "Vertex Inc",
    plan: "Growth",
    mrr: "$5,625",
    status: "active",
    billingDate: "Jul 2",
    arpu: "$5,625",
  },
  {
    name: "Solaris Group",
    plan: "Enterprise",
    mrr: "$17,500",
    status: "active",
    billingDate: "Jun 18",
    arpu: "$17,500",
  },
  {
    name: "BrightPath",
    plan: "Starter",
    mrr: "$2,667",
    status: "active",
    billingDate: "Jun 30",
    arpu: "$2,667",
  },
];

export default function AccountsPage() {
  const totalMRR = "$42,792";
  return (
    <div className="p-5 space-y-5">
      <div>
        <h2 className="text-base font-semibold text-white">Accounts</h2>
        <p className="text-xs text-[#555] mt-0.5">Billing, subscriptions, and revenue</p>
      </div>

      <div className="grid grid-cols-3 gap-3">
        {[
          ["Total MRR", totalMRR, "emerald"],
          ["ARR Run Rate", "$513,504", "indigo"],
          ["Avg ARPU", "$8,558", "blue"],
        ].map(([label, val, color]) => (
          <div key={label} className="bg-[#0d0d0d] border border-[#1a1a1a] rounded-xl p-4">
            <p className="text-[10px] text-[#555] uppercase tracking-wide">{label}</p>
            <p
              className={cn(
                "text-2xl font-bold mt-2",
                color === "emerald" && "text-emerald-400",
                color === "indigo" && "text-indigo-400",
                color === "blue" && "text-blue-400"
              )}
            >
              {val}
            </p>
          </div>
        ))}
      </div>

      <div className="bg-[#0d0d0d] border border-[#1a1a1a] rounded-xl overflow-hidden">
        <table className="w-full">
          <thead>
            <tr className="border-b border-[#151515]">
              {["Account", "Plan", "MRR", "ARPU", "Next Billing", "Status"].map((h) => (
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
            {accounts.map((a, i) => (
              <tr
                key={a.name}
                className={cn(
                  "border-b border-[#0f0f0f] hover:bg-[#111] transition-colors",
                  i === accounts.length - 1 && "border-b-0"
                )}
              >
                <td className="px-4 py-3 text-xs font-medium text-white">{a.name}</td>
                <td className="px-4 py-3 text-xs text-[#666]">{a.plan}</td>
                <td className="px-4 py-3 text-xs font-mono font-semibold text-emerald-400">
                  {a.mrr}
                </td>
                <td className="px-4 py-3 text-xs font-mono text-[#aaa]">{a.arpu}</td>
                <td className="px-4 py-3 text-xs text-[#555]">{a.billingDate}</td>
                <td className="px-4 py-3">
                  <span
                    className={cn(
                      "text-[10px] px-2 py-0.5 rounded-full font-medium",
                      a.status === "active"
                        ? "bg-emerald-500/15 text-emerald-300"
                        : "bg-amber-500/15 text-amber-300"
                    )}
                  >
                    {a.status === "at_risk" ? "at risk" : a.status}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
