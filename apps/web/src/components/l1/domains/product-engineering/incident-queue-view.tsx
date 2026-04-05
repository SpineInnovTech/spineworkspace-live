/**
 * Product & Engineering — Incident Queue
 * First domain-specific Work module for PRODUCT_ENGINEERING.
 * L2: getInsights(incident-queue) — AI clusters, prioritization; base loader from Flow A when ready.
 */
import { useState, useMemo } from "react";
import { useAuth } from "@/components/core/auth/auth-provider";
import { useL2Insights } from "@/hooks/use-l2";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { AlertTriangle, Sparkles } from "lucide-react";

const STUB_ITEMS: Array<{
  id: string;
  title: string;
  severity: "critical" | "high" | "medium" | "low";
  status: "open" | "investigating" | "resolved";
  reportedAt: string;
  owner?: string;
}> = [
  {
    id: "1",
    title: "API latency spike in /v1/connector",
    severity: "critical",
    status: "investigating",
    reportedAt: "2026-03-08T10:00:00Z",
    owner: "Platform",
  },
  {
    id: "2",
    title: "Dashboard hydration race on slow networks",
    severity: "high",
    status: "open",
    reportedAt: "2026-03-08T09:30:00Z",
  },
  {
    id: "3",
    title: "Token refresh edge case",
    severity: "high",
    status: "open",
    reportedAt: "2026-03-07T16:00:00Z",
    owner: "Auth",
  },
  {
    id: "4",
    title: "SSE reconnect flicker",
    severity: "medium",
    status: "resolved",
    reportedAt: "2026-03-06T14:00:00Z",
    owner: "Stream",
  },
];

const severityColors: Record<string, string> = {
  critical: "destructive",
  high: "destructive",
  medium: "secondary",
  low: "outline",
};

export function IncidentQueueView() {
  const [items] = useState(STUB_ITEMS);
  const openCount = items.filter((i) => i.status !== "resolved").length;

  const auth = useAuth();
  const userId = auth?.user?.id ?? "";
  const ctx = useMemo(
    () =>
      userId
        ? {
            userId,
            domain: "PRODUCT_ENGINEERING" as const,
            viewId: "incident-queue",
          }
        : null,
    [userId]
  );
  const { data: insights = [] } = useL2Insights(ctx);

  return (
    <div className="p-6 space-y-6 overflow-y-auto h-full flex gap-6">
      <div className="flex-1 min-w-0 space-y-6">
        <div>
          <h1 className="text-xl font-semibold">Incident Queue</h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            Track and triage incidents. Wire to Jira/Linear/GitHub when connector is ready.
          </p>
        </div>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-base flex items-center gap-2">
              <AlertTriangle className="w-4 h-4" />
              Open incidents ({openCount})
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {items.map((row) => (
              <div
                key={row.id}
                className="flex items-center justify-between rounded-lg border p-4 bg-card hover:bg-muted/30 transition-colors"
              >
                <div className="min-w-0">
                  <p className="text-sm font-medium truncate">{row.title}</p>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    {row.reportedAt.slice(0, 10)} · {row.owner || "Unassigned"}
                  </p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <Badge
                    variant={
                      severityColors[row.severity] as "destructive" | "secondary" | "outline"
                    }
                  >
                    {row.severity}
                  </Badge>
                  <Badge variant="outline">{row.status}</Badge>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
      {insights.length > 0 && (
        <aside className="w-72 shrink-0">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium flex items-center gap-2">
                <Sparkles className="w-4 h-4" />
                AI Insights
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {insights.map((ins) => (
                <div
                  key={ins.id}
                  className="rounded-lg border border-border bg-muted/20 p-3 text-sm"
                >
                  <p className="font-medium">{ins.title}</p>
                  <p className="text-muted-foreground mt-0.5 text-xs">{ins.body}</p>
                  {ins.severity && (
                    <Badge variant="outline" className="mt-2 text-xs">
                      {ins.severity}
                    </Badge>
                  )}
                </div>
              ))}
            </CardContent>
          </Card>
        </aside>
      )}
    </div>
  );
}
