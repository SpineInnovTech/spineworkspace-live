"use client";

import { useState } from "react";
import { useHydrateProjection } from "@/components/core/hydration/use-hydrate-projection";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  LineChart,
  Line,
  AreaChart,
  Area,
} from "recharts";
import {
  Search,
  Filter,
  Plus,
  Target,
  TrendingUp,
  AlertTriangle,
  ArrowRight,
  DollarSign,
  Calendar,
  Activity,
  Zap,
} from "lucide-react";

export function PipelineView() {
  const { data: proj, loading } = useHydrateProjection<any>("revops");

  const pipelineMetrics = [
    { label: "Total Pipeline", value: "$18.4M", target: "$20M", health: "warning" },
    { label: "Weighted Forecast", value: "$6.2M", target: "$5.5M", health: "success" },
    { label: "Pipeline Coverage", value: "3.4x", target: "3.0x", health: "success" },
    { label: "Slipped Deals", value: "$1.2M", target: "<$500k", health: "critical" },
  ];

  const stageData = [
    { stage: "Discovery", amount: 5200000, count: 45 },
    { stage: "Qualified", amount: 4800000, count: 32 },
    { stage: "Proposal", amount: 3100000, count: 18 },
    { stage: "Negotiation", amount: 2800000, count: 12 },
    { stage: "Commit", amount: 2500000, count: 8 },
  ];

  const atRiskDeals = [
    {
      id: "OPP-902",
      name: "GlobalRetail Expansion",
      amount: "$850,000",
      risk: "Stalled > 14 days",
      owner: "Sarah J.",
    },
    {
      id: "OPP-915",
      name: "TechFlow MSA",
      amount: "$420,000",
      risk: "Competitor presence",
      owner: "Alex K.",
    },
    {
      id: "OPP-944",
      name: "Acme Corp Renew",
      amount: "$125,000",
      risk: "Loss of Champion",
      owner: "Mike T.",
    },
  ];

  return (
    <div className="flex h-full flex-col overflow-hidden bg-background">
      <div className="flex-shrink-0 border-b px-6 py-4 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Revenue Pipeline Engine</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Analyze stage velocity, coverage ratios, and forecast predictability.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Button variant="outline">
            <Calendar className="mr-2 h-4 w-4" /> Q4 FY24
          </Button>
          <Button>
            <Zap className="mr-2 h-4 w-4" /> Run Forecast Model
          </Button>
        </div>
      </div>

      <div className="flex-1 overflow-auto p-6 space-y-6">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
          {pipelineMetrics.map((metric, i) => (
            <Card key={i} className="relative overflow-hidden">
              <div
                className={`absolute top-0 left-0 w-1 h-full ${
                  metric.health === "success"
                    ? "bg-emerald-500"
                    : metric.health === "warning"
                      ? "bg-amber-500"
                      : "bg-red-500"
                }`}
              />
              <CardContent className="p-6">
                <div className="text-sm font-medium text-muted-foreground">{metric.label}</div>
                <div className="text-3xl font-bold mt-2">{metric.value}</div>
                <div className="text-xs text-muted-foreground mt-1 flex items-center justify-between">
                  <span>Target: {metric.target}</span>
                  {metric.health === "critical" && (
                    <AlertTriangle className="h-3 w-3 text-red-500" />
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <Card className="lg:col-span-2">
            <CardHeader>
              <CardTitle className="text-lg">Pipeline by Stage</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-[300px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={stageData}
                    layout="vertical"
                    margin={{ top: 5, right: 30, left: 40, bottom: 5 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" horizontal={true} vertical={false} />
                    <XAxis type="number" tickFormatter={(value) => `$${value / 1000000}M`} />
                    <YAxis dataKey="stage" type="category" axisLine={false} tickLine={false} />
                    <Tooltip
                      cursor={{ fill: "transparent" }}
                      formatter={(value: number) => `$${(value / 1000).toFixed(0)}k`}
                    />
                    <Bar
                      dataKey="amount"
                      fill="var(--primary)"
                      radius={[0, 4, 4, 0]}
                      barSize={24}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>

          <Card className="border-amber-200 bg-amber-50/10">
            <CardHeader className="border-b border-amber-100 pb-4">
              <CardTitle className="text-sm font-semibold flex items-center gap-2 text-amber-800">
                <AlertTriangle className="h-4 w-4" />
                Pipeline Risks Detected
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-4 p-0">
              <div className="divide-y divide-amber-100">
                {atRiskDeals.map((deal, i) => (
                  <div key={i} className="p-4 hover:bg-amber-100/50 transition-colors">
                    <div className="flex justify-between items-start">
                      <div className="font-semibold text-sm">{deal.name}</div>
                      <div className="font-bold text-sm">{deal.amount}</div>
                    </div>
                    <div className="flex items-center justify-between mt-2">
                      <Badge
                        variant="outline"
                        className="text-red-600 bg-red-50 border-red-200 text-[10px]"
                      >
                        {deal.risk}
                      </Badge>
                      <span className="text-xs text-muted-foreground">{deal.owner}</span>
                    </div>
                  </div>
                ))}
              </div>
              <div className="p-4 border-t border-amber-100">
                <Button
                  variant="outline"
                  className="w-full text-xs h-8 text-amber-800 border-amber-300 hover:bg-amber-100"
                >
                  Review All Risk Factors
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
