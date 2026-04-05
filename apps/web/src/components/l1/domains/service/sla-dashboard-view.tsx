/**
 * Service — SLA Dashboard
 * First domain-specific Work module for SERVICE. L2-wired: insights (e.g. top SLA risks).
 */
import { useMemo } from "react";
import { useAuth } from "@/components/core/auth/auth-provider";
import { useL2Insights, useL2Recommendations } from "@/hooks/use-l2";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

const STUB_SLA = [
  { name: "First response", target: "2h", actual: "1.2h", status: "ok" },
  { name: "Resolution (P1)", target: "4h", actual: "3.8h", status: "ok" },
  { name: "Resolution (P2)", target: "24h", actual: "28h", status: "breach" },
];

export function ServiceSLADashboardView() {
  const auth = useAuth();
  const userId = auth?.user?.id ?? "";
  const ctx = useMemo(
    () => (userId ? { userId, domain: "SERVICE" as const, viewId: "sla-dashboard" } : null),
    [userId]
  );
  useL2Insights(ctx);
  useL2Recommendations(ctx);

  return (
    <div className="p-6 space-y-6 overflow-y-auto h-full">
      <div>
        <h1 className="text-xl font-semibold">SLA Dashboard</h1>
        <p className="text-sm text-muted-foreground mt-0.5">
          Track response and resolution SLAs. AI-identified backlog risks and recurring issues can
          be routed here for approval.
        </p>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {STUB_SLA.map((row) => (
          <Card key={row.name}>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium">{row.name}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-1">
              <p className="text-sm text-muted-foreground">
                Target: {row.target} · Actual: {row.actual}
              </p>
              <Badge variant={row.status === "breach" ? "destructive" : "secondary"}>
                {row.status === "breach" ? "Breach" : "Within SLA"}
              </Badge>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
