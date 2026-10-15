"use client";

import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { BarChart3, TrendingUp, DollarSign, Activity, PieChart } from "lucide-react";

export function AnalyticsMode({ className }: { className?: string }) {
  return (
    <div className={cn("space-y-6 p-6 max-w-7xl mx-auto w-full", className)} data-testid="analytics-mode">
      <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-border/80">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">
            Spine Fabric Analytics & Telemetry
          </h1>
          <p className="text-xs text-muted-foreground mt-0.5">
            Cohort retention trends, ARR projections, account health distributions, and pipeline velocity
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="p-4 bg-card/60 border-border/80 shadow-xs">
          <span className="text-xs font-medium text-muted-foreground">Portfolio Gross Margin</span>
          <p className="text-2xl font-bold text-foreground mt-2">78.4%</p>
          <span className="text-[11px] text-emerald-600 font-medium">+2.1% vs budget</span>
        </Card>
        <Card className="p-4 bg-card/60 border-border/80 shadow-xs">
          <span className="text-xs font-medium text-muted-foreground">Expansion Velocity</span>
          <p className="text-2xl font-bold text-foreground mt-2">48 Days</p>
          <span className="text-[11px] text-emerald-600 font-medium">12 days faster than benchmark</span>
        </Card>
        <Card className="p-4 bg-card/60 border-border/80 shadow-xs">
          <span className="text-xs font-medium text-muted-foreground">Net Churn Forecast</span>
          <p className="text-2xl font-bold text-foreground mt-2">1.8%</p>
          <span className="text-[11px] text-emerald-600 font-medium">-0.4% improvement</span>
        </Card>
      </div>

      <Card className="p-6 bg-card/60 border-border/80 shadow-xs space-y-4">
        <h3 className="text-sm font-semibold text-foreground">Cohort Retention by Customer Tier</h3>
        <div className="h-44 flex items-end justify-between gap-4 pt-4 border-t border-border/60">
          {[
            { cohort: "Enterprise ($1M+)", nrr: 118, color: "bg-blue-600" },
            { cohort: "Mid-Market ($250K-1M)", nrr: 104, color: "bg-indigo-600" },
            { cohort: "Growth ($50K-250K)", nrr: 96, color: "bg-purple-600" },
            { cohort: "Emerging (<$50K)", nrr: 88, color: "bg-amber-600" },
          ].map((c) => (
            <div key={c.cohort} className="flex-1 flex flex-col items-center gap-2">
              <div className="w-full flex items-end justify-center rounded bg-muted/20 p-2 h-32">
                <div
                  style={{ height: `${(c.nrr / 130) * 100}%` }}
                  className={cn("w-16 rounded-t-sm", c.color)}
                  title={`${c.cohort}: ${c.nrr}% NRR`}
                />
              </div>
              <span className="text-xs font-bold text-foreground">{c.nrr}% NRR</span>
              <span className="text-[10px] text-muted-foreground text-center truncate max-w-32">{c.cohort}</span>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
