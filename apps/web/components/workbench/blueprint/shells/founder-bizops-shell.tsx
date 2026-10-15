"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import {
  TrendingUp,
  AlertTriangle,
  Clock,
  Sparkles,
  ArrowRight,
  ChevronDown,
  Building2,
  Activity,
  Layers,
  ArrowUpRight,
  Target,
  Rocket,
  Users,
  CheckCircle2,
  DollarSign,
  Briefcase,
  FileText,
} from "lucide-react";

import dynamic from "next/dynamic";

const MetricsView = dynamic(
  () => import("@/components/l1/bizops/views/metrics-view").then((m) => m.MetricsView),
  { ssr: false, loading: () => <div className="p-8 text-center text-xs text-muted-foreground">Loading Financial Metrics...</div> }
);
const CSAccountsView = dynamic(
  () => import("@/components/l1/account-success/views/cs-accounts-view").then((m) => m.CSAccountsView),
  { ssr: false, loading: () => <div className="p-8 text-center text-xs text-muted-foreground">Loading Customers & Accounts...</div> }
);
const ArchitectureView = dynamic(
  () => import("@/components/l1/product-engineering/views/architecture-view").then((m) => m.ArchitectureView),
  { ssr: false, loading: () => <div className="p-8 text-center text-xs text-muted-foreground">Loading Product Architecture...</div> }
);
const ProjectsView = dynamic(
  () => import("@/components/l1/product-engineering/views/projects-view").then((m) => m.ProjectsView),
  { ssr: false, loading: () => <div className="p-8 text-center text-xs text-muted-foreground">Loading Engineering Projects...</div> }
);
const HumanResourcesView = dynamic(
  () => import("@/components/l1/bizops/views/human-resources-view").then((m) => m.HumanResourcesView),
  { ssr: false, loading: () => <div className="p-8 text-center text-xs text-muted-foreground">Loading People & HR...</div> }
);
const OperationsCenterView = dynamic(
  () => import("@/components/l1/bizops/views/operations-center-view").then((m) => m.OperationsCenterView),
  { ssr: false, loading: () => <div className="p-8 text-center text-xs text-muted-foreground">Loading Operations Center...</div> }
);

export interface FounderBizOpsShellProps {
  onOpenDomain?: (domain: string) => void;
  className?: string;
}

const PERFORMANCE_DATA = [
  { month: "Q1", arr: 38, pipeline: 24, customers: 18 },
  { month: "Q2", arr: 41, pipeline: 28, customers: 21 },
  { month: "Q3", arr: 44, pipeline: 32, customers: 24 },
  { month: "Q4", arr: 48.2, pipeline: 36, customers: 28 },
];

export function FounderBizOpsShell({ onOpenDomain, className }: FounderBizOpsShellProps) {
  const [activeTab, setActiveTab] = useState<
    "Overview" | "Financials" | "Customers" | "Product" | "Engineering" | "People" | "Operations"
  >("Overview");

  return (
    <div className={cn("space-y-6 p-6 max-w-7xl mx-auto w-full", className)} data-testid="founder-bizops-shell">
      {/* ── Header ── */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-bold tracking-tight text-foreground">
              Organization Workbench
            </h1>
            <div className="flex items-center gap-1 text-xs text-muted-foreground bg-muted/60 px-2 py-0.5 rounded border border-border">
              <span>Executive View</span>
              <ChevronDown className="size-3" />
            </div>
          </div>
          <p className="text-xs text-muted-foreground mt-0.5">
            All domains accessible → Cross-domain view → Organization workbench
          </p>
        </div>
      </div>

      {/* ── 4 Top KPI Cards ── */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4" data-testid="founder-kpis">
        <Card className="p-4 bg-card/60 backdrop-blur border-border/80 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-muted-foreground">ARR</span>
            <Badge variant="outline" className="text-[10px] bg-emerald-500/10 text-emerald-600 border-emerald-500/20">
              +18% YoY
            </Badge>
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-bold text-foreground">$48.2M</span>
          </div>
        </Card>

        <Card className="p-4 bg-card/60 backdrop-blur border-border/80 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-muted-foreground">NRR</span>
            <Badge variant="outline" className="text-[10px] bg-emerald-500/10 text-emerald-600 border-emerald-500/20">
              +4%
            </Badge>
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-bold text-foreground">92%</span>
          </div>
        </Card>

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
            <span className="text-xs font-medium text-muted-foreground">Active Projects</span>
            <Badge variant="outline" className="text-[10px] bg-blue-500/10 text-blue-600 border-blue-500/20">
              +3
            </Badge>
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-bold text-foreground">24</span>
          </div>
        </Card>
      </div>

      {/* ── Subtabs ── */}
      <div className="flex items-center gap-1 border-b border-border/80 pb-2">
        {(["Overview", "Financials", "Customers", "Product", "Engineering", "People", "Operations"] as const).map((tab) => (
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
      {activeTab === "Financials" && (
        <div className="w-full bg-card/60 p-4 rounded-xl border border-border/80 shadow-xs" data-testid="l1-financials-view">
          <MetricsView />
        </div>
      )}

      {activeTab === "Customers" && (
        <div className="w-full bg-card/60 p-4 rounded-xl border border-border/80 shadow-xs" data-testid="l1-customers-view">
          <CSAccountsView />
        </div>
      )}

      {activeTab === "Product" && (
        <div className="w-full bg-card/60 p-4 rounded-xl border border-border/80 shadow-xs" data-testid="l1-product-view">
          <ArchitectureView />
        </div>
      )}

      {activeTab === "Engineering" && (
        <div className="w-full bg-card/60 p-4 rounded-xl border border-border/80 shadow-xs" data-testid="l1-engineering-view">
          <ProjectsView />
        </div>
      )}

      {activeTab === "People" && (
        <div className="w-full bg-card/60 p-4 rounded-xl border border-border/80 shadow-xs" data-testid="l1-people-view">
          <HumanResourcesView />
        </div>
      )}

      {activeTab === "Operations" && (
        <div className="w-full bg-card/60 p-4 rounded-xl border border-border/80 shadow-xs" data-testid="l1-operations-view">
          <OperationsCenterView />
        </div>
      )}

      {/* ── Two-Column Layout (Overview Mode) ── */}
      {activeTab === "Overview" && (
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column (2/3): Company Performance & Cross-Domain Insights */}
        <div className="lg:col-span-2 space-y-6">
          {/* Company Performance Chart */}
          <Card className="p-5 bg-card/60 border-border/80 shadow-xs">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-sm font-semibold text-foreground">Company Performance</h3>
                <p className="text-xs text-muted-foreground">Last 12 months trend</p>
              </div>
              <div className="flex items-center gap-3 text-[11px] text-muted-foreground">
                <span className="flex items-center gap-1">
                  <span className="size-2 rounded-full bg-blue-500" /> ARR
                </span>
                <span className="flex items-center gap-1">
                  <span className="size-2 rounded-full bg-emerald-500" /> Pipeline
                </span>
                <span className="flex items-center gap-1">
                  <span className="size-2 rounded-full bg-amber-500" /> Customers
                </span>
              </div>
            </div>

            {/* Visual Multi-Trend Bars */}
            <div className="grid grid-cols-4 gap-4 pt-4 border-t border-border/60">
              {PERFORMANCE_DATA.map((d) => (
                <div key={d.month} className="flex flex-col items-center gap-2">
                  <div className="w-full h-36 flex items-end justify-center gap-1.5 rounded bg-muted/20 p-2">
                    <div
                      style={{ height: `${(d.arr / 50) * 100}%` }}
                      className="w-1/3 bg-blue-500 rounded-t-xs"
                      title={`ARR: $${d.arr}M`}
                    />
                    <div
                      style={{ height: `${(d.pipeline / 50) * 100}%` }}
                      className="w-1/3 bg-emerald-500 rounded-t-xs"
                      title={`Pipeline: $${d.pipeline}M`}
                    />
                    <div
                      style={{ height: `${(d.customers / 50) * 100}%` }}
                      className="w-1/3 bg-amber-500 rounded-t-xs"
                      title={`Customers: ${d.customers}0`}
                    />
                  </div>
                  <span className="text-[11px] font-medium text-muted-foreground">{d.month}</span>
                </div>
              ))}
            </div>
          </Card>

          {/* Cross-Domain Insights */}
          <Card className="p-5 bg-card/60 border-border/80 shadow-xs">
            <h3 className="text-sm font-semibold text-foreground mb-3">Cross-Domain Insights</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div className="p-3 rounded-lg border border-border/80 bg-muted/30 flex items-start justify-between">
                <div>
                  <span className="font-semibold text-foreground">Customer Success</span>
                  <p className="text-muted-foreground mt-0.5">3 accounts at risk</p>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-6 text-[11px] text-primary"
                  onClick={() => onOpenDomain?.("account-success")}
                >
                  View details
                </Button>
              </div>

              <div className="p-3 rounded-lg border border-border/80 bg-muted/30 flex items-start justify-between">
                <div>
                  <span className="font-semibold text-foreground">Sales</span>
                  <p className="text-muted-foreground mt-0.5">$8.4M pipeline</p>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-6 text-[11px] text-primary"
                  onClick={() => onOpenDomain?.("sales")}
                >
                  View details
                </Button>
              </div>

              <div className="p-3 rounded-lg border border-border/80 bg-muted/30 flex items-start justify-between">
                <div>
                  <span className="font-semibold text-foreground">Product</span>
                  <p className="text-muted-foreground mt-0.5">2 major releases</p>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-6 text-[11px] text-primary"
                  onClick={() => onOpenDomain?.("product")}
                >
                  View docs
                </Button>
              </div>

              <div className="p-3 rounded-lg border border-border/80 bg-muted/30 flex items-start justify-between">
                <div>
                  <span className="font-semibold text-foreground">Finance</span>
                  <p className="text-muted-foreground mt-0.5">92% NRR</p>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-6 text-[11px] text-primary"
                  onClick={() => onOpenDomain?.("finance")}
                >
                  View report
                </Button>
              </div>
            </div>
          </Card>
        </div>

        {/* Right Column (1/3): Key Priorities & Recent Activity */}
        <div className="space-y-6">
          {/* Key Priorities */}
          <Card className="p-4 bg-card/60 border-border/80 shadow-xs">
            <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5 mb-3">
              <Target className="size-3 text-primary" />
              <span>Key Priorities</span>
            </h3>
            <div className="space-y-3 text-xs">
              <div className="p-2.5 rounded-lg bg-muted/40 space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="font-medium text-foreground">1. Q4 Revenue Target</span>
                  <span className="font-bold text-foreground">$12.4M</span>
                </div>
                <div className="flex items-center gap-2">
                  <Progress value={87} className="h-1.5 flex-1" />
                  <span className="text-[11px] font-semibold text-primary">87%</span>
                </div>
              </div>

              <div className="flex items-center justify-between p-2.5 rounded-lg bg-muted/40">
                <span className="font-medium text-foreground">2. Product Launch</span>
                <Badge variant="outline" className="text-[10px] bg-emerald-500/10 text-emerald-600 border-emerald-500/20">
                  On track
                </Badge>
              </div>

              <div className="flex items-center justify-between p-2.5 rounded-lg bg-muted/40">
                <span className="font-medium text-foreground">3. Customer Health</span>
                <Badge variant="outline" className="text-[10px] bg-red-500/10 text-red-600 border-red-500/20">
                  3 at risk
                </Badge>
              </div>

              <div className="flex items-center justify-between p-2.5 rounded-lg bg-muted/40">
                <span className="font-medium text-foreground">4. Hiring Plan</span>
                <Badge variant="outline" className="text-[10px] bg-blue-500/10 text-blue-600 border-blue-500/20">
                  12 open
                </Badge>
              </div>
            </div>
          </Card>

          {/* Recent Cross-Domain Activity */}
          <Card className="p-4 bg-card/60 border-border/80 shadow-xs">
            <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5 mb-3">
              <Clock className="size-3 text-muted-foreground" />
              <span>Recent Cross-Domain Activity</span>
            </h3>
            <div className="space-y-2 text-xs">
              <div className="p-2 rounded bg-muted/30 space-y-0.5">
                <div className="flex items-center justify-between text-[11px]">
                  <span className="font-semibold text-blue-600">Finance</span>
                  <span className="text-muted-foreground">10:24 AM</span>
                </div>
                <p className="text-foreground">Q3 financials updated</p>
                <span className="text-[10px] text-emerald-600 font-medium">+5% ARR</span>
              </div>

              <div className="p-2 rounded bg-muted/30 space-y-0.5">
                <div className="flex items-center justify-between text-[11px]">
                  <span className="font-semibold text-purple-600">Product</span>
                  <span className="text-muted-foreground">09:15 AM</span>
                </div>
                <p className="text-foreground">Release v2.4 deployed</p>
                <span className="text-[10px] text-emerald-600 font-medium">Users +12%</span>
              </div>

              <div className="p-2 rounded bg-muted/30 space-y-0.5">
                <div className="flex items-center justify-between text-[11px]">
                  <span className="font-semibold text-amber-600">Account Success</span>
                  <span className="text-muted-foreground">Yesterday</span>
                </div>
                <p className="text-foreground">Renewal risk detected</p>
                <span className="text-[10px] text-red-500 font-medium">3 accounts</span>
              </div>

              <div className="p-2 rounded bg-muted/30 space-y-0.5">
                <div className="flex items-center justify-between text-[11px]">
                  <span className="font-semibold text-emerald-600">Engineering</span>
                  <span className="text-muted-foreground">Yesterday</span>
                </div>
                <p className="text-foreground">Build pipeline improved</p>
                <span className="text-[10px] text-emerald-600 font-medium">40% faster</span>
              </div>
            </div>
          </Card>
        </div>
      </div>
      )}
    </div>
  );
}
