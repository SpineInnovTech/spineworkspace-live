/**
 * BizOps — Ops Command Center
 * First domain-specific Work module for BIZOPS. L2-wired: insights + recommendations (thin adapter).
 */
import { useMemo } from "react";
import { useAuth } from "@/components/auth/auth-provider";
import { useL2Insights, useL2Recommendations } from "@/hooks/use-l2";
import { Card, CardContent, CardHeader, CardTitle } from "../../ui/card";
import { Badge } from "../../ui/badge";
import { Activity, TrendingUp, AlertTriangle, CheckCircle } from "lucide-react";

const STUB_METRICS = [
  { label: "Pipeline → Churn", value: "94%", status: "on-track", icon: Activity },
  { label: "Open Incidents", value: "3", status: "attention", icon: AlertTriangle },
  { label: "Workflows Running", value: "12", status: "ok", icon: CheckCircle },
  { label: "Cost vs Plan", value: "98%", status: "on-track", icon: TrendingUp },
];

export function OpsCommandCenterView() {
  const auth = useAuth();
  const userId = auth?.user?.id ?? "";
  const ctx = useMemo(
    () => (userId ? { userId, domain: "BIZOPS" as const, viewId: "ops-command-center" } : null),
    [userId]
  );
  useL2Insights(ctx);
  useL2Recommendations(ctx);

  return (
    <div className="p-6 space-y-6 overflow-y-auto h-full">
      <div>
        <h1 className="text-xl font-semibold">Ops Command Center</h1>
        <p className="text-sm text-muted-foreground mt-0.5">
          Cross-functional view across pipeline, churn, incidents, and workflows. One spine, one
          place.
        </p>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {STUB_METRICS.map((m) => {
          const Icon = m.icon;
          return (
            <Card key={m.label}>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium flex items-center gap-2">
                  <Icon className="w-4 h-4 text-muted-foreground" />
                  {m.label}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-2xl font-semibold">{m.value}</p>
                <Badge
                  variant={m.status === "attention" ? "destructive" : "secondary"}
                  className="mt-1 text-xs"
                >
                  {m.status}
                </Badge>
              </CardContent>
            </Card>
          );
        })}
      </div>
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Cross-domain signals</CardTitle>
        </CardHeader>
        <CardContent className="text-sm text-muted-foreground">
          AI-generated cross-functional insights (e.g. churn in segment X ↔ feature gap Y) will
          appear here once Flow A/B/C data is wired. Approve multi-team initiatives from this view.
        </CardContent>
      </Card>
    </div>
  );
}
