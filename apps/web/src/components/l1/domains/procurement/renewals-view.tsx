/**
 * Procurement — Renewals
 * First domain-specific Work module for PROCUREMENT. L2-wired: insights + recommendations.
 */
import { useMemo } from "react";
import { useAuth } from "@/components/core/auth/auth-provider";
import { useL2Insights, useL2Recommendations } from "@/hooks/use-l2";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Calendar } from "lucide-react";

const STUB_RENEWALS = [
  { vendor: "CloudServe", type: "SaaS", amount: 42000, due: "2026-04-15", status: "upcoming" },
  {
    vendor: "Office Supplies Co",
    type: "Contract",
    amount: 8400,
    due: "2026-03-28",
    status: "due-soon",
  },
  {
    vendor: "Security Labs",
    type: "License",
    amount: 15600,
    due: "2026-05-01",
    status: "upcoming",
  },
];

export function ProcurementRenewalsView() {
  const auth = useAuth();
  const userId = auth?.user?.id ?? "";
  const ctx = useMemo(
    () => (userId ? { userId, domain: "PROCUREMENT" as const, viewId: "renewals" } : null),
    [userId]
  );
  useL2Insights(ctx);
  useL2Recommendations(ctx);

  return (
    <div className="p-6 space-y-6 overflow-y-auto h-full">
      <div>
        <h1 className="text-xl font-semibold">Renewals</h1>
        <p className="text-sm text-muted-foreground mt-0.5">
          Upcoming contract and vendor renewals. AI can flag cost anomalies and suggest
          renegotiations; review in approval queue.
        </p>
      </div>
      <Card>
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <Calendar className="w-4 h-4" />
            Upcoming renewals
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {STUB_RENEWALS.map((row) => (
            <div
              key={row.vendor}
              className="flex items-center justify-between rounded-lg border p-4"
            >
              <div>
                <p className="text-sm font-medium">{row.vendor}</p>
                <p className="text-xs text-muted-foreground">
                  {row.type} · Due {row.due}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-sm font-medium">${(row.amount / 1000).toFixed(0)}K</span>
                <Badge variant={row.status === "due-soon" ? "destructive" : "secondary"}>
                  {row.status}
                </Badge>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
