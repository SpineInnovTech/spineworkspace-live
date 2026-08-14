"use client";

import { useState } from "react";
import { useHydrateProjection } from "@/components/core/hydration/use-hydrate-projection";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  AreaChart,
  Area,
  ComposedChart,
  Line,
} from "recharts";
import {
  DollarSign,
  TrendingUp,
  TrendingDown,
  FileText,
  CheckCircle2,
  AlertCircle,
  Calendar,
  Download,
  RefreshCw,
  Layers,
} from "lucide-react";

export function FinanceDashboard() {
  const { data: proj, loading } = useHydrateProjection<any>("finance");

  const revenueData = [
    { month: "Jan", arr: 3.2, mr: 0.28, target: 3.0 },
    { month: "Feb", arr: 3.4, mr: 0.3, target: 3.2 },
    { month: "Mar", arr: 3.8, mr: 0.35, target: 3.5 },
    { month: "Apr", arr: 4.1, mr: 0.38, target: 3.9 },
    { month: "May", arr: 4.4, mr: 0.42, target: 4.2 },
    { month: "Jun", arr: 4.8, mr: 0.45, target: 4.5 },
  ];

  const pendingInvoices = [
    {
      id: "INV-24-089",
      vendor: "AWS Web Services",
      category: "Infrastructure",
      amount: "$45,210.00",
      due: "Today",
      status: "Critical",
    },
    {
      id: "INV-24-091",
      vendor: "Salesforce",
      category: "Software",
      amount: "$12,400.00",
      due: "In 3 days",
      status: "High",
    },
    {
      id: "INV-24-095",
      vendor: "WeWork",
      category: "Facilities",
      amount: "$28,500.00",
      due: "In 5 days",
      status: "Medium",
    },
    {
      id: "INV-24-102",
      vendor: "Stripe",
      category: "Payments",
      amount: "$8,240.00",
      due: "In 12 days",
      status: "Low",
    },
  ];

  return (
    <div className="flex h-full flex-col overflow-hidden bg-background">
      <div className="flex-shrink-0 border-b px-6 py-4 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Finance Operations Control</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Real-time ARR, cash flow, burn rate, and accounts payable approvals.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Button variant="outline">
            <Calendar className="mr-2 h-4 w-4" /> Close Period: Oct 2025
          </Button>
          <Button>
            <FileText className="mr-2 h-4 w-4" /> Generate Board Pack
          </Button>
        </div>
      </div>

      <div className="flex-1 overflow-auto p-6 space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card>
            <CardContent className="p-6">
              <div className="text-sm font-medium text-muted-foreground flex justify-between">
                Annual Recurring Rev <TrendingUp className="h-4 w-4 text-emerald-500" />
              </div>
              <div className="text-3xl font-bold mt-2">$4.8M</div>
              <div className="text-xs font-medium text-emerald-500 mt-1">+14.2% vs target</div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-6">
              <div className="text-sm font-medium text-muted-foreground flex justify-between">
                Operating Cash <DollarSign className="h-4 w-4" />
              </div>
              <div className="text-3xl font-bold mt-2">$12.5M</div>
              <div className="text-xs text-muted-foreground mt-1">18.5 months runway</div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-6">
              <div className="text-sm font-medium text-muted-foreground flex justify-between">
                Monthly Burn Rate <TrendingDown className="h-4 w-4 text-amber-500" />
              </div>
              <div className="text-3xl font-bold mt-2">$675k</div>
              <div className="text-xs font-medium text-red-500 mt-1">+5.4% vs budget</div>
            </CardContent>
          </Card>
          <Card className="bg-primary border-primary text-primary-foreground">
            <CardContent className="p-6">
              <div className="text-sm font-medium text-primary-foreground/80 flex justify-between">
                Pending AP Approvals <Layers className="h-4 w-4" />
              </div>
              <div className="text-3xl font-bold mt-2">14</div>
              <div className="text-xs font-medium text-primary-foreground/90 mt-1">
                $142,500 total value
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <Card className="lg:col-span-2">
            <CardHeader className="border-b pb-4">
              <CardTitle className="text-base font-semibold">
                ARR Growth vs Target (Millions)
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-6">
              <div className="h-[300px]">
                <ResponsiveContainer width="100%" height="100%">
                  <ComposedChart
                    data={revenueData}
                    margin={{ top: 5, right: 20, bottom: 5, left: 0 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" vertical={false} />
                    <XAxis
                      dataKey="month"
                      axisLine={false}
                      tickLine={false}
                      tick={{ fontSize: 12 }}
                    />
                    <YAxis
                      axisLine={false}
                      tickLine={false}
                      tick={{ fontSize: 12 }}
                      tickFormatter={(v) => `$${v}M`}
                    />
                    <Tooltip cursor={{ fill: "var(--muted)" }} />
                    <Bar
                      dataKey="arr"
                      fill="var(--primary)"
                      name="Actual ARR"
                      radius={[4, 4, 0, 0]}
                      barSize={32}
                    />
                    <Line
                      type="monotone"
                      dataKey="target"
                      stroke="var(--destructive)"
                      strokeWidth={2}
                      name="Target ARR"
                      dot={false}
                      strokeDasharray="5 5"
                    />
                  </ComposedChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="border-b pb-4 flex flex-row items-center justify-between">
              <CardTitle className="text-base font-semibold">Accounts Payable</CardTitle>
              <Badge variant="secondary">Requires Action</Badge>
            </CardHeader>
            <CardContent className="p-0">
              <div className="divide-y">
                {pendingInvoices.map((inv) => (
                  <div key={inv.id} className="p-4 hover:bg-muted/50 transition-colors">
                    <div className="flex justify-between items-start mb-1">
                      <div className="font-semibold text-sm">{inv.vendor}</div>
                      <div className="font-bold text-sm">{inv.amount}</div>
                    </div>
                    <div className="flex justify-between items-center text-xs">
                      <div className="text-muted-foreground flex items-center gap-2">
                        <span className="font-mono">{inv.id}</span>
                        <span>•</span>
                        <span>{inv.category}</span>
                      </div>
                      <div
                        className={`font-medium ${inv.status === "Critical" ? "text-red-600" : inv.status === "High" ? "text-amber-600" : "text-muted-foreground"}`}
                      >
                        {inv.due}
                      </div>
                    </div>
                    <Button variant="outline" size="sm" className="w-full mt-3 h-8 text-xs">
                      Review & Approve
                    </Button>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
