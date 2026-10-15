"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  TrendingUp,
  Clock,
  Sparkles,
  ArrowRight,
  ChevronDown,
  Building2,
  Calendar,
  CheckCircle2,
  Bot,
  Send,
  DollarSign,
  Briefcase,
  FileText,
} from "lucide-react";

import dynamic from "next/dynamic";

const PipelineView = dynamic(
  () => import("@/components/l1/salesops/views/pipeline-view").then((m) => m.PipelineView),
  { ssr: false, loading: () => <div className="p-8 text-center text-xs text-muted-foreground">Loading Sales Pipeline...</div> }
);
const DealsView = dynamic(
  () => import("@/components/l1/salesops/views/deals-view").then((m) => m.DealsView),
  { ssr: false, loading: () => <div className="p-8 text-center text-xs text-muted-foreground">Loading Opportunities & Deals...</div> }
);
const SalesopsPerformanceView = dynamic(
  () => import("@/components/l1/salesops/views/performance-view").then((m) => m.SalesopsPerformanceView),
  { ssr: false, loading: () => <div className="p-8 text-center text-xs text-muted-foreground">Loading Forecast & Performance...</div> }
);
const SalesopsActivitiesView = dynamic(
  () => import("@/components/l1/salesops/views/activities-view").then((m) => m.SalesopsActivitiesView),
  { ssr: false, loading: () => <div className="p-8 text-center text-xs text-muted-foreground">Loading Sales Activities...</div> }
);
const ClientsView = dynamic(
  () => import("@/components/l1/salesops/views/clients-view").then((m) => m.ClientsView),
  { ssr: false, loading: () => <div className="p-8 text-center text-xs text-muted-foreground">Loading Accounts & Clients...</div> }
);

export interface SalesShellProps {
  onOpenCanvasForOpportunity?: (oppName: string) => void;
  onOpenTwinAction?: (prompt: string) => void;
  className?: string;
}

const STAGES = [
  { name: "Prospecting", amount: "$3.1M", height: "80%" },
  { name: "Discovery", amount: "$2.4M", height: "65%" },
  { name: "Proposal", amount: "$1.5M", height: "45%" },
  { name: "Negotiation", amount: "$1.2M", height: "35%" },
  { name: "Closed", amount: "$0.8M", height: "25%" },
];

const TOP_OPPS = [
  { name: "Acme Corp", amount: "$1.2M", stage: "Negotiation", color: "bg-purple-500/10 text-purple-600 border-purple-500/20" },
  { name: "Globex Corp", amount: "$950K", stage: "Discovery", color: "bg-blue-500/10 text-blue-600 border-blue-500/20" },
  { name: "Initech", amount: "$620K", stage: "Proposal", color: "bg-amber-500/10 text-amber-600 border-amber-500/20" },
  { name: "Hooli", amount: "$450K", stage: "Discovery", color: "bg-blue-500/10 text-blue-600 border-blue-500/20" },
];

const RECENT_OPPS = [
  { title: "Enterprise Renewal", account: "Acme Corp", value: "$1.2M", stage: "Negotiation", closeDate: "Dec 15, 2025" },
  { title: "Platform Expansion", account: "Globex Corp", value: "$950K", stage: "Discovery", closeDate: "Jan 10, 2026" },
  { title: "Additional Licenses", account: "Initech", value: "$620K", stage: "Discovery", closeDate: "Jan 22, 2026" },
  { title: "Services Upsell", account: "Umbrella Corp", value: "$450K", stage: "Proposal", closeDate: "Feb 5, 2026" },
];

export function SalesShell({
  onOpenCanvasForOpportunity,
  onOpenTwinAction,
  className,
}: SalesShellProps) {
  const [activeTab, setActiveTab] = useState<
    "Pipeline" | "Opportunities" | "Forecast" | "Activity" | "Accounts"
  >("Pipeline");
  const [twinInput, setTwinInput] = useState("");

  return (
    <div className={cn("space-y-6 p-6 max-w-7xl mx-auto w-full", className)} data-testid="sales-shell">
      {/* ── Header ── */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-bold tracking-tight text-foreground">
              Sales Workbench
            </h1>
            <div className="flex items-center gap-1 text-xs text-muted-foreground bg-muted/60 px-2 py-0.5 rounded border border-border">
              <span>My View</span>
              <ChevronDown className="size-3" />
            </div>
          </div>
          <p className="text-xs text-muted-foreground mt-0.5">
            One role → One domain view (Sales) → Personalized workbench
          </p>
        </div>
      </div>

      {/* ── 4 Top KPI Cards ── */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4" data-testid="sales-kpis">
        <Card className="p-4 bg-card/60 backdrop-blur border-border/80 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-muted-foreground">Pipeline</span>
            <Badge variant="outline" className="text-[10px] bg-emerald-500/10 text-emerald-600 border-emerald-500/20">
              +12%
            </Badge>
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-bold text-foreground">$8.4M</span>
          </div>
        </Card>

        <Card className="p-4 bg-card/60 backdrop-blur border-border/80 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-muted-foreground">Open Opportunities</span>
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-bold text-foreground">42</span>
          </div>
        </Card>

        <Card className="p-4 bg-card/60 backdrop-blur border-border/80 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-muted-foreground">Commitments</span>
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-bold text-foreground">$2.1M</span>
          </div>
        </Card>

        <Card className="p-4 bg-card/60 backdrop-blur border-border/80 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-muted-foreground">Win Rate</span>
            <Badge variant="outline" className="text-[10px] bg-emerald-500/10 text-emerald-600 border-emerald-500/20">
              +5%
            </Badge>
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-bold text-foreground">76%</span>
          </div>
        </Card>
      </div>

      {/* ── Subtabs ── */}
      <div className="flex items-center gap-1 border-b border-border/80 pb-2">
        {(["Pipeline", "Opportunities", "Forecast", "Activity", "Accounts"] as const).map((tab) => (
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

      {/* ── Subtab Content: L1 Views or Overview ── */}
      {activeTab === "Opportunities" && (
        <div className="w-full bg-card/60 p-4 rounded-xl border border-border/80 shadow-xs" data-testid="l1-opportunities-view">
          <DealsView />
        </div>
      )}

      {activeTab === "Forecast" && (
        <div className="w-full bg-card/60 p-4 rounded-xl border border-border/80 shadow-xs" data-testid="l1-forecast-view">
          <SalesopsPerformanceView />
        </div>
      )}

      {activeTab === "Activity" && (
        <div className="w-full bg-card/60 p-4 rounded-xl border border-border/80 shadow-xs" data-testid="l1-activity-view">
          <SalesopsActivitiesView />
        </div>
      )}

      {activeTab === "Accounts" && (
        <div className="w-full bg-card/60 p-4 rounded-xl border border-border/80 shadow-xs" data-testid="l1-accounts-view">
          <ClientsView />
        </div>
      )}

      {/* ── Two-Column Layout (Pipeline / Overview Mode) ── */}
      {activeTab === "Pipeline" && (
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column (2/3): Pipeline by Stage & Recent Opportunities */}
        <div className="lg:col-span-2 space-y-6">
          {/* Pipeline by Stage Chart */}
          <Card className="p-5 bg-card/60 border-border/80 shadow-xs">
            <h3 className="text-sm font-semibold text-foreground mb-4">Pipeline by Stage</h3>
            <div className="grid grid-cols-5 gap-3 pt-4 border-t border-border/60">
              {STAGES.map((s) => (
                <div key={s.name} className="flex flex-col items-center gap-2">
                  <div className="w-full h-32 flex items-end justify-center rounded bg-muted/20 p-2">
                    <div
                      style={{ height: s.height }}
                      className="w-full bg-blue-500/80 rounded-t-xs hover:bg-blue-600 transition-colors"
                      title={`${s.name}: ${s.amount}`}
                    />
                  </div>
                  <span className="text-[11px] font-bold text-foreground">{s.amount}</span>
                  <span className="text-[10px] text-muted-foreground text-center">{s.name}</span>
                </div>
              ))}
            </div>
          </Card>

          {/* Top Opportunities List */}
          <Card className="p-5 bg-card/60 border-border/80 shadow-xs">
            <h3 className="text-sm font-semibold text-foreground mb-3">Top Opportunities</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              {TOP_OPPS.map((opp) => (
                <div
                  key={opp.name}
                  onClick={() => onOpenCanvasForOpportunity?.(opp.name)}
                  className="p-3 rounded-lg border border-border/80 bg-muted/30 hover:border-primary/40 cursor-pointer transition-all flex items-center justify-between"
                >
                  <div>
                    <p className="font-semibold text-foreground">{opp.name}</p>
                    <p className="text-muted-foreground text-[11px] mt-0.5">{opp.amount}</p>
                  </div>
                  <Badge variant="outline" className={cn("text-[10px] font-semibold", opp.color)}>
                    {opp.stage}
                  </Badge>
                </div>
              ))}
            </div>
          </Card>

          {/* Recent Opportunities Table */}
          <Card className="p-5 bg-card/60 border-border/80 shadow-xs">
            <h3 className="text-sm font-semibold text-foreground mb-3">Recent Opportunities</h3>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-border/60 text-muted-foreground">
                    <th className="pb-2 font-medium">Opportunity</th>
                    <th className="pb-2 font-medium">Account</th>
                    <th className="pb-2 font-medium">Value</th>
                    <th className="pb-2 font-medium">Stage</th>
                    <th className="pb-2 font-medium text-right">Close Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/40">
                  {RECENT_OPPS.map((r) => (
                    <tr key={r.title} className="hover:bg-muted/40 transition-colors">
                      <td className="py-2.5 font-medium text-foreground">{r.title}</td>
                      <td className="py-2.5 text-muted-foreground">{r.account}</td>
                      <td className="py-2.5 font-semibold text-foreground">{r.value}</td>
                      <td className="py-2.5">
                        <span className="px-2 py-0.5 rounded text-[10px] bg-muted font-medium border border-border">
                          {r.stage}
                        </span>
                      </td>
                      <td className="py-2.5 text-right text-muted-foreground">{r.closeDate}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        </div>

        {/* Right Column (1/3): Spine Twin + Today's Activities */}
        <div className="space-y-6">
          {/* Spine Twin */}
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

            <p className="text-xs text-foreground/90 leading-relaxed mb-3">
              Here are 5 opportunities that need your attention. 2 are in negotiation and require follow-up.
            </p>

            {/* Pills */}
            <div className="space-y-1.5">
              {[
                "Review at-risk opportunities",
                "Prepare proposals",
                "Update forecast",
                "Draft follow-up emails",
              ].map((pill) => (
                <button
                  key={pill}
                  type="button"
                  onClick={() => onOpenTwinAction?.(pill)}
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
                  placeholder="Ask Twin about your pipeline..."
                  value={twinInput}
                  onChange={(e) => setTwinInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && twinInput.trim()) {
                      onOpenTwinAction?.(twinInput.trim());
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
                      onOpenTwinAction?.(twinInput.trim());
                      setTwinInput("");
                    }
                  }}
                >
                  <Send className="size-3" />
                </Button>
              </div>
            </div>
          </Card>

          {/* Today's Activities */}
          <Card className="p-4 bg-card/60 border-border/80 shadow-xs">
            <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5 mb-3">
              <Calendar className="size-3 text-primary" />
              <span>Today&apos;s Activities</span>
            </h3>
            <div className="space-y-2 text-xs">
              <div className="p-2 rounded bg-muted/30 flex items-center justify-between">
                <div>
                  <p className="font-semibold text-foreground">Acme Corp follow-up</p>
                  <p className="text-[11px] text-muted-foreground">Contract negotiation call</p>
                </div>
                <span className="text-[11px] font-medium text-primary">10:00 AM</span>
              </div>

              <div className="p-2 rounded bg-muted/30 flex items-center justify-between">
                <div>
                  <p className="font-semibold text-foreground">Proposal review</p>
                  <p className="text-[11px] text-muted-foreground">With Sales VP</p>
                </div>
                <span className="text-[11px] font-medium text-primary">11:30 AM</span>
              </div>

              <div className="p-2 rounded bg-muted/30 flex items-center justify-between">
                <div>
                  <p className="font-semibold text-foreground">Discovery call - Initech</p>
                  <p className="text-[11px] text-muted-foreground">Technical qualification</p>
                </div>
                <span className="text-[11px] font-medium text-primary">2:00 PM</span>
              </div>

              <div className="p-2 rounded bg-muted/30 flex items-center justify-between">
                <div>
                  <p className="font-semibold text-foreground">Team pipeline review</p>
                  <p className="text-[11px] text-muted-foreground">Weekly commit meeting</p>
                </div>
                <span className="text-[11px] font-medium text-primary">4:00 PM</span>
              </div>
            </div>
          </Card>
        </div>
      </div>
      )}
    </div>
  );
}
