"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  TrendingUp,
  TrendingDown,
  AlertTriangle,
  Clock,
  Sparkles,
  ArrowRight,
  Bot,
  CheckCircle2,
  ChevronDown,
  Building2,
  Calendar,
  Layers,
  ArrowUpRight,
  Send,
} from "lucide-react";

import dynamic from "next/dynamic";

const SuccessPlansView = dynamic(
  () => import("@/components/l1/account-success/views/success-plans-view").then((m) => m.SuccessPlansView),
  { ssr: false, loading: () => <div className="p-8 text-center text-xs text-muted-foreground">Loading Renewals & Success Plans...</div> }
);
const AccountHealthView = dynamic(
  () => import("@/components/l1/account-success/views/account-health-view").then((m) => m.AccountHealthView),
  { ssr: false, loading: () => <div className="p-8 text-center text-xs text-muted-foreground">Loading Account Health...</div> }
);
const CSAtRiskView = dynamic(
  () => import("@/components/l1/account-success/views/at-risk-view").then((m) => m.CSAtRiskView),
  { ssr: false, loading: () => <div className="p-8 text-center text-xs text-muted-foreground">Loading At-Risk Accounts...</div> }
);
const CompanyGrowthView = dynamic(
  () => import("@/components/l1/account-success/views/company-growth-view").then((m) => m.CompanyGrowthView),
  { ssr: false, loading: () => <div className="p-8 text-center text-xs text-muted-foreground">Loading Company Growth & Commitments...</div> }
);
const InsightsView = dynamic(
  () => import("@/components/l1/account-success/views/insights-view").then((m) => m.InsightsView),
  { ssr: false, loading: () => <div className="p-8 text-center text-xs text-muted-foreground">Loading Trends & Insights...</div> }
);

export interface AccountSuccessShellProps {
  onOpenCanvasForAccount?: (accountName: string) => void;
  onOpenTwinAction?: (actionPrompt: string) => void;
  className?: string;
}

interface AccountRow {
  id: string;
  name: string;
  health: "Strong" | "Neutral" | "At Risk";
  renewalDate: string;
  arr: string;
  nextAction: string;
}

const ACCOUNTS: AccountRow[] = [
  {
    id: "acc-acme",
    name: "Acme Corp",
    health: "Strong",
    renewalDate: "Dec 15, 2025",
    arr: "$1.2M",
    nextAction: "Review plan",
  },
  {
    id: "acc-globex",
    name: "Globex Corp",
    health: "At Risk",
    renewalDate: "Dec 15, 2025",
    arr: "$950K",
    nextAction: "Schedule call",
  },
  {
    id: "acc-initech",
    name: "Initech",
    health: "Neutral",
    renewalDate: "Jan 10, 2026",
    arr: "$450K",
    nextAction: "Send proposal",
  },
  {
    id: "acc-umbrella",
    name: "Umbrella Corp",
    health: "Strong",
    renewalDate: "Jan 22, 2026",
    arr: "$620K",
    nextAction: "Review contract",
  },
];

const RENEWAL_RISKS = [
  { name: "Globex Corporation", level: "High", date: "Dec 15", color: "bg-red-500/10 text-red-600 border-red-500/20" },
  { name: "Initech", level: "Medium", date: "Jan 10", color: "bg-amber-500/10 text-amber-600 border-amber-500/20" },
  { name: "Umbrella Corp", level: "Medium", date: "Jan 22", color: "bg-amber-500/10 text-amber-600 border-amber-500/20" },
  { name: "Hooli", level: "Low", date: "Feb 5", color: "bg-emerald-500/10 text-emerald-600 border-emerald-500/20" },
];

const MONTHLY_PIPELINE = [
  { month: "Oct", won: 40, committed: 30, atRisk: 15, upside: 15 },
  { month: "Nov", won: 50, committed: 25, atRisk: 10, upside: 15 },
  { month: "Dec", won: 65, committed: 20, atRisk: 5, upside: 10 },
  { month: "Jan", won: 30, committed: 35, atRisk: 20, upside: 15 },
  { month: "Feb", won: 45, committed: 30, atRisk: 10, upside: 15 },
  { month: "Mar", won: 55, committed: 25, atRisk: 10, upside: 10 },
];

export function AccountSuccessShell({
  onOpenCanvasForAccount,
  onOpenTwinAction,
  className,
}: AccountSuccessShellProps) {
  const [activeTab, setActiveTab] = useState<"Overview" | "Renewals" | "Health" | "Risks" | "Commitments" | "Trends">("Overview");
  const [twinTab, setTwinTab] = useState<"Context" | "Insights" | "Actions">("Insights");
  const [twinInput, setTwinInput] = useState("");

  const handleActionClick = (account: AccountRow) => {
    if (onOpenCanvasForAccount) {
      onOpenCanvasForAccount(account.name);
    }
  };

  const handlePillClick = (prompt: string) => {
    if (onOpenTwinAction) {
      onOpenTwinAction(prompt);
    }
  };

  return (
    <div className={cn("space-y-6 p-6 max-w-7xl mx-auto w-full", className)} data-testid="account-success-shell">
      {/* ── Header Bar ── */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-bold tracking-tight text-foreground">
              Account Success Workbench
            </h1>
            <div className="flex items-center gap-1 text-xs text-muted-foreground bg-muted/60 px-2 py-0.5 rounded border border-border">
              <span>My View</span>
              <ChevronDown className="size-3" />
            </div>
          </div>
          <p className="text-xs text-muted-foreground mt-0.5">
            One role → One domain view → Personalized workbench
          </p>
        </div>
      </div>

      {/* ── 4 Top KPI Cards ── */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4" data-testid="cs-kpis">
        <Card className="p-4 bg-card/60 backdrop-blur border-border/80 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-muted-foreground">Renewal Pipeline</span>
            <Badge variant="outline" className="text-[10px] bg-emerald-500/10 text-emerald-600 border-emerald-500/20">
              +14% vs last Q
            </Badge>
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-bold text-foreground">$12.4M</span>
          </div>
        </Card>

        <Card className="p-4 bg-card/60 backdrop-blur border-border/80 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-muted-foreground">Customer Health</span>
            <Badge variant="outline" className="text-[10px] bg-blue-500/10 text-blue-600 border-blue-500/20">
              +5 pts
            </Badge>
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-bold text-foreground">82</span>
            <span className="text-xs text-muted-foreground font-medium">/ 100</span>
          </div>
        </Card>

        <Card className="p-4 bg-card/60 backdrop-blur border-border/80 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-muted-foreground">At Risk Accounts</span>
            <Badge variant="outline" className="text-[10px] bg-amber-500/10 text-amber-600 border-amber-500/20">
              -18%
            </Badge>
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-bold text-foreground">12</span>
            <span className="text-xs text-muted-foreground font-medium">accounts</span>
          </div>
        </Card>

        <Card className="p-4 bg-card/60 backdrop-blur border-border/80 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-muted-foreground">Avg. Days to Renewal</span>
            <Badge variant="outline" className="text-[10px] bg-purple-500/10 text-purple-600 border-purple-500/20">
              -12% vs avg
            </Badge>
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-bold text-foreground">45</span>
            <span className="text-xs text-muted-foreground font-medium">days</span>
          </div>
        </Card>
      </div>

      {/* ── Subtabs ── */}
      <div className="flex items-center gap-1 border-b border-border/80 pb-2">
        {(["Overview", "Renewals", "Health", "Risks", "Commitments", "Trends"] as const).map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={cn(
              "px-3 py-1.5 text-xs font-medium rounded-md transition-colors",
              activeTab === tab
                ? "bg-primary/10 text-primary font-semibold"
                : "text-muted-foreground hover:text-foreground hover:bg-muted/50"
            )}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* ── Tab Content: L1 Views or Overview ── */}
      {activeTab === "Renewals" && (
        <div className="w-full bg-card/60 p-4 rounded-xl border border-border/80 shadow-xs" data-testid="l1-renewals-view">
          <SuccessPlansView />
        </div>
      )}

      {activeTab === "Health" && (
        <div className="w-full bg-card/60 p-4 rounded-xl border border-border/80 shadow-xs" data-testid="l1-health-view">
          <AccountHealthView />
        </div>
      )}

      {activeTab === "Risks" && (
        <div className="w-full bg-card/60 p-4 rounded-xl border border-border/80 shadow-xs" data-testid="l1-risks-view">
          <CSAtRiskView />
        </div>
      )}

      {activeTab === "Commitments" && (
        <div className="w-full bg-card/60 p-4 rounded-xl border border-border/80 shadow-xs" data-testid="l1-commitments-view">
          <CompanyGrowthView />
        </div>
      )}

      {activeTab === "Trends" && (
        <div className="w-full bg-card/60 p-4 rounded-xl border border-border/80 shadow-xs" data-testid="l1-trends-view">
          <InsightsView />
        </div>
      )}

      {/* ── Main Two-Column Layout (Overview Mode) ── */}
      {activeTab === "Overview" && (
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Columns: Charts & My Accounts Table */}
        <div className="lg:col-span-2 space-y-6">
          {/* Renewal Pipeline Chart */}
          <Card className="p-5 bg-card/60 border-border/80 shadow-xs">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
              <div>
                <h3 className="text-sm font-semibold text-foreground">Renewal Pipeline</h3>
                <p className="text-xs text-muted-foreground">
                  <span className="font-bold text-foreground">$12.4M Total</span>{" "}
                  <span className="text-emerald-600 font-medium">+8%</span>
                </p>
              </div>
              <div className="flex items-center gap-3 text-[11px] text-muted-foreground">
                <span className="flex items-center gap-1">
                  <span className="size-2 rounded-full bg-blue-500" /> Won
                </span>
                <span className="flex items-center gap-1">
                  <span className="size-2 rounded-full bg-indigo-500" /> Committed
                </span>
                <span className="flex items-center gap-1">
                  <span className="size-2 rounded-full bg-amber-500" /> At Risk
                </span>
                <span className="flex items-center gap-1">
                  <span className="size-2 rounded-full bg-purple-500" /> Upside
                </span>
              </div>
            </div>

            {/* Stacked Bars Visual */}
            <div className="grid grid-cols-6 gap-3 pt-4 border-t border-border/60">
              {MONTHLY_PIPELINE.map((col) => (
                <div key={col.month} className="flex flex-col items-center gap-2">
                  <div className="w-full h-32 flex flex-col justify-end gap-1 rounded bg-muted/30 p-1">
                    <div
                      style={{ height: `${col.upside}%` }}
                      className="w-full bg-purple-500/80 rounded-xs transition-all hover:opacity-90"
                      title={`Upside: ${col.upside}%`}
                    />
                    <div
                      style={{ height: `${col.atRisk}%` }}
                      className="w-full bg-amber-500/80 rounded-xs transition-all hover:opacity-90"
                      title={`At Risk: ${col.atRisk}%`}
                    />
                    <div
                      style={{ height: `${col.committed}%` }}
                      className="w-full bg-indigo-500/80 rounded-xs transition-all hover:opacity-90"
                      title={`Committed: ${col.committed}%`}
                    />
                    <div
                      style={{ height: `${col.won}%` }}
                      className="w-full bg-blue-500 rounded-xs transition-all hover:opacity-90"
                      title={`Won: ${col.won}%`}
                    />
                  </div>
                  <span className="text-[11px] font-medium text-muted-foreground">{col.month}</span>
                </div>
              ))}
            </div>
          </Card>

          {/* My Accounts Table */}
          <Card className="p-5 bg-card/60 border-border/80 shadow-xs">
            <div className="flex items-center justify-between mb-3">
              <div>
                <h3 className="text-sm font-semibold text-foreground">My Accounts</h3>
                <p className="text-xs text-muted-foreground">Authorized operational accounts and recommended next actions</p>
              </div>
              <Button variant="ghost" size="sm" className="h-7 text-xs text-primary gap-1">
                <span>View all</span>
                <ArrowRight className="size-3" />
              </Button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs" data-testid="my-accounts-table">
                <thead>
                  <tr className="border-b border-border/60 text-muted-foreground">
                    <th className="pb-2 font-medium">Account</th>
                    <th className="pb-2 font-medium">Health</th>
                    <th className="pb-2 font-medium">Renewal Date</th>
                    <th className="pb-2 font-medium">ARR</th>
                    <th className="pb-2 font-medium text-right">Next Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/40">
                  {ACCOUNTS.map((acc) => (
                    <tr key={acc.id} className="hover:bg-muted/40 transition-colors">
                      <td className="py-3 font-semibold text-foreground flex items-center gap-1.5">
                        <Building2 className="size-3.5 text-muted-foreground" />
                        <span>{acc.name}</span>
                      </td>
                      <td className="py-3">
                        <span
                          className={cn(
                            "px-2 py-0.5 rounded-full text-[10px] font-medium border",
                            acc.health === "Strong" && "bg-emerald-500/10 text-emerald-600 border-emerald-500/20",
                            acc.health === "Neutral" && "bg-amber-500/10 text-amber-600 border-amber-500/20",
                            acc.health === "At Risk" && "bg-red-500/10 text-red-600 border-red-500/20"
                          )}
                        >
                          {acc.health}
                        </span>
                      </td>
                      <td className="py-3 text-muted-foreground">{acc.renewalDate}</td>
                      <td className="py-3 font-medium text-foreground">{acc.arr}</td>
                      <td className="py-3 text-right">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleActionClick(acc)}
                          className="h-6 px-2 text-[11px] font-medium gap-1 text-primary border-primary/20 hover:bg-primary/10"
                          data-testid={`action-${acc.id}`}
                        >
                          <span>{acc.nextAction}</span>
                          <ArrowUpRight className="size-2.5" />
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        </div>

        {/* Right 1 Column: Top Renewal Risks + Spine Twin + Active Work */}
        <div className="space-y-6">
          {/* Top Renewal Risks */}
          <Card className="p-4 bg-card/60 border-border/80 shadow-xs">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
                <AlertTriangle className="size-3 text-amber-500" />
                <span>Top Renewal Risks</span>
              </h3>
            </div>
            <div className="space-y-2">
              {RENEWAL_RISKS.map((risk) => (
                <div
                  key={risk.name}
                  className="flex items-center justify-between p-2 rounded-lg bg-muted/40 hover:bg-muted/70 transition-colors text-xs"
                >
                  <span className="font-medium text-foreground">{risk.name}</span>
                  <div className="flex items-center gap-2">
                    <span className={cn("px-1.5 py-0.5 rounded text-[10px] font-semibold border", risk.color)}>
                      {risk.level}
                    </span>
                    <span className="text-[11px] text-muted-foreground">{risk.date}</span>
                  </div>
                </div>
              ))}
            </div>
          </Card>

          {/* Spine Twin Side Panel */}
          <Card className="p-4 bg-card/60 border-indigo-500/30 shadow-xs">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-1.5">
                <Bot className="size-4 text-indigo-500" />
                <h3 className="text-xs font-bold text-foreground">Spine Twin</h3>
              </div>
              <div className="flex items-center gap-1 text-[11px] text-emerald-600 font-medium">
                <span className="size-1.5 rounded-full bg-emerald-500 animate-pulse" />
                <span>Online</span>
              </div>
            </div>

            {/* Subtabs: Context | Insights | Actions */}
            <div className="flex items-center gap-1 border-b border-border/60 pb-1.5 mb-2.5 text-[11px]">
              {(["Context", "Insights", "Actions"] as const).map((tab) => (
                <button
                  key={tab}
                  onClick={() => setTwinTab(tab)}
                  className={cn(
                    "px-2 py-0.5 rounded font-medium transition-colors",
                    twinTab === tab
                      ? "bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 font-semibold"
                      : "text-muted-foreground hover:text-foreground"
                  )}
                >
                  {tab}
                </button>
              ))}
            </div>

            <p className="text-xs text-foreground/90 leading-relaxed mb-3">
              Here are the top renewal risks for your accounts. I recommend prevention plans for 3 accounts.
            </p>

            {/* Action Pills */}
            <div className="space-y-1.5">
              {[
                "Analyze renewal risks",
                "Review customer health",
                "Prepare intervention plans",
                "Generate renewal playbook",
              ].map((pill) => (
                <button
                  key={pill}
                  type="button"
                  onClick={() => handlePillClick(pill)}
                  className="w-full flex items-center justify-between px-2.5 py-1.5 rounded-md border border-border/80 bg-background/80 hover:bg-indigo-50/50 dark:hover:bg-indigo-950/30 hover:border-indigo-400/50 transition-all text-left text-xs font-medium text-foreground group"
                >
                  <span className="flex items-center gap-1.5">
                    <span className="text-indigo-500 font-mono text-[10px]">›</span>
                    <span>{pill}</span>
                  </span>
                  <ArrowRight className="size-3 text-muted-foreground group-hover:text-indigo-500 transition-colors" />
                </button>
              ))}
            </div>

            <div className="mt-3 pt-3 border-t border-border/60">
              <div className="flex items-center gap-1.5 bg-background border border-border rounded-md px-2.5 py-1.5">
                <input
                  type="text"
                  placeholder="Ask Twin about your accounts..."
                  value={twinInput}
                  onChange={(e) => setTwinInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && twinInput.trim()) {
                      handlePillClick(twinInput.trim());
                      setTwinInput("");
                    }
                  }}
                  className="w-full bg-transparent text-xs text-foreground placeholder:text-muted-foreground focus:outline-none"
                />
                <Button
                  size="icon"
                  variant="ghost"
                  className="size-5 text-indigo-500"
                  onClick={() => {
                    if (twinInput.trim()) {
                      handlePillClick(twinInput.trim());
                      setTwinInput("");
                    }
                  }}
                >
                  <Send className="size-3" />
                </Button>
              </div>
            </div>
          </Card>

          {/* Active Work Card */}
          <Card className="p-4 bg-card/60 border-border/80 shadow-xs">
            <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5 mb-2.5">
              <Layers className="size-3 text-primary" />
              <span>Active Work</span>
            </h3>
            <div className="space-y-2 text-xs">
              <div className="flex items-center justify-between p-2 rounded bg-muted/40">
                <div>
                  <p className="font-semibold text-foreground">Context Assembly Agent</p>
                  <p className="text-[11px] text-muted-foreground">Analyzing 12 accounts</p>
                </div>
                <Badge variant="outline" className="text-[10px] bg-blue-500/10 text-blue-600 border-blue-500/20">
                  Running
                </Badge>
              </div>
              <div className="flex items-center justify-between p-2 rounded bg-muted/40">
                <div>
                  <p className="font-semibold text-foreground">Finance Agent</p>
                  <p className="text-[11px] text-muted-foreground">Quota analysis</p>
                </div>
                <Badge variant="outline" className="text-[10px] text-muted-foreground">
                  Draft
                </Badge>
              </div>
              <div className="flex items-center justify-between p-2 rounded bg-muted/40">
                <div>
                  <p className="font-semibold text-foreground">Analytics Agent</p>
                  <p className="text-[11px] text-muted-foreground">Acme Corp</p>
                </div>
                <Badge variant="outline" className="text-[10px] bg-amber-500/10 text-amber-600 border-amber-500/20">
                  Pending
                </Badge>
              </div>
            </div>
          </Card>
        </div>
      </div>
      )}
    </div>
  );
}
