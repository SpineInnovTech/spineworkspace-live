"use client";
import {
  sourceMeasurement,
  measurement,
  currencyMeasurement,
  sourceRows,
} from "../dashboard-measurements";

import { useRouter, useSearchParams } from "next/navigation";
import { domainViewPath } from "@spineworkspace/workbench-config";
import { useHydrateProjection } from "@/lib/hooks/use-hydrate-projection";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ComposedChart,
  Line,
} from "recharts";
import { DollarSign, TrendingUp, TrendingDown, FileText, Calendar, Layers } from "lucide-react";

export function FinanceDashboard() {
  const router = useRouter();
  const search = useSearchParams();
  const reviewInvoice = (id: string) => {
    const context = new URLSearchParams(search);
    context.delete("projection");
    context.set("entity", id);
    router.push(`${domainViewPath("finance", "invoice-approvals")}?${context}`);
  };
  const { data: projection, loading } = useHydrateProjection<any>("finance");

  const revenueData = sourceRows(projection, "revenueData", "revenueTrend");
  const pendingInvoices = sourceRows(projection, "invoices").filter(
    (invoice) => !["paid", "settled", "void"].includes(String(invoice.status ?? "").toLowerCase())
  );
  if (loading)
    return (
      <p role="status" className="p-6">
        Loading Finance…
      </p>
    );

  return (
    <div
      className="flex h-full flex-col overflow-hidden bg-background"
      data-testid="finance-dashboard"
      data-recovered-from="2d99d9858"
    >
      <div className="flex-shrink-0 border-b px-6 py-4 flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Finance Operations Control</h2>
          <p className="text-sm text-muted-foreground mt-1">
            Source-backed ARR, cash flow, burn rate, and accounts payable review.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Button
            variant="outline"
            disabled
            title="Period close is not available for this projection"
          >
            <Calendar className="mr-2 h-4 w-4" /> Reporting period unavailable
          </Button>
          <Button disabled title="Board pack generation is not available for this projection">
            <FileText className="mr-2 h-4 w-4" /> Generate Board Pack
          </Button>
        </div>
      </div>

      <div className="flex-1 overflow-auto p-6 space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card>
            <CardContent className="p-6">
              <div className="text-sm font-medium text-muted-foreground flex justify-between">
                Annual Recurring Rev <TrendingUp className="h-4 w-4 text-[var(--iw-success)]" />
              </div>
              <div className="text-3xl font-bold mt-2">
                {currencyMeasurement(
                  sourceMeasurement(projection, "annualRecurringRevenue", "arr")
                )}
              </div>
              <div className="text-xs font-medium text-[var(--iw-success)] mt-1">Source measurement</div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-6">
              <div className="text-sm font-medium text-muted-foreground flex justify-between">
                Operating Cash <DollarSign className="h-4 w-4" />
              </div>
              <div className="text-3xl font-bold mt-2">
                {currencyMeasurement(sourceMeasurement(projection, "operatingCash", "cash"))}
              </div>
              <div className="text-xs text-muted-foreground mt-1">
                {sourceMeasurement(projection, "runwayMonths") === null
                  ? "Runway unavailable"
                  : `${sourceMeasurement(projection, "runwayMonths")} months runway`}
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-6">
              <div className="text-sm font-medium text-muted-foreground flex justify-between">
                Monthly Burn Rate <TrendingDown className="h-4 w-4 text-warning" />
              </div>
              <div className="text-3xl font-bold mt-2">
                {currencyMeasurement(sourceMeasurement(projection, "monthlyBurnRate", "burnRate"))}
              </div>
              <div className="text-xs font-medium text-red-700 mt-1">
                Source comparison unavailable
              </div>
            </CardContent>
          </Card>
          <Card className="bg-primary border-primary text-primary-foreground">
            <CardContent className="p-6">
              <div className="text-sm font-medium text-primary-foreground/80 flex justify-between">
                Pending AP Approvals <Layers className="h-4 w-4" />
              </div>
              <div className="text-3xl font-bold mt-2">
                {measurement(
                  sourceMeasurement(projection, "pendingApprovalCount", "pendingAPApprovals")
                )}
              </div>
              <div className="text-xs font-medium text-primary-foreground/90 mt-1">
                {currencyMeasurement(
                  sourceMeasurement(projection, "accountsPayable", "pendingInvoiceTotal")
                )}{" "}
                total value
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
              <Badge variant="secondary">{pendingInvoices.length} open invoices</Badge>
            </CardHeader>
            <CardContent className="p-0">
              <div className="divide-y">
                {pendingInvoices.map((inv) => (
                  <div key={inv.id} className="p-4 hover:bg-muted/50 transition-colors">
                    <div className="flex justify-between items-start mb-1">
                      <div className="font-semibold text-sm">
                        {inv.vendor ?? inv.name ?? inv.title ?? inv.id}
                      </div>
                      <div className="font-bold text-sm">
                        {currencyMeasurement(typeof inv.amount === "number" ? inv.amount : null)}
                      </div>
                    </div>
                    <div className="flex justify-between items-center text-xs">
                      <div className="text-muted-foreground flex items-center gap-2">
                        <span className="font-mono">{inv.id}</span>
                        <span>•</span>
                        <span>{inv.category}</span>
                      </div>
                      <div
                        className={`font-medium ${inv.status === "Critical" ? "text-red-700" : inv.status === "High" ? "text-warning" : "text-muted-foreground"}`}
                      >
                        {inv.dueDate ?? inv.due_date ?? "Not provided"}
                      </div>
                    </div>
                    <Button
                      variant="outline"
                      size="sm"
                      className="w-full mt-3 h-8 text-xs"
                      onClick={() => reviewInvoice(String(inv.id))}
                    >
                      Review invoice
                    </Button>
                  </div>
                ))}
                {pendingInvoices.length === 0 ? (
                  <p className="p-4 text-sm text-muted-foreground">
                    No authorized open invoices in this view.
                  </p>
                ) : null}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
export default FinanceDashboard;
