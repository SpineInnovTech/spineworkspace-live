"use client";

import { useEffect, useState } from "react";
import { Target, BarChart3, Loader2 } from "lucide-react";
import { workspace } from "@/lib/api-client";
import { Card } from "@/components/ui/card";

/** §17.5 Strategic Hub — minimal list view of goals and metrics (Rule 14 trackable). */
export function StrategicHubView() {
  const [goals, setGoals] = useState<unknown[]>([]);
  const [metrics, setMetrics] = useState<unknown[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    workspace
      .goals()
      .then((res) => {
        setGoals(res.goals ?? []);
        setMetrics(res.metrics ?? []);
      })
      .catch((err) => setError(err?.message ?? "Failed to load goals"))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center p-12">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      <h1 className="text-2xl font-bold flex items-center gap-2">
        <Target className="h-6 w-6" />
        Strategic Hub
      </h1>
      <p className="text-muted-foreground text-sm">
        Goals and metrics for tracking outcomes (Rule 14).
      </p>

      {error && <p className="text-destructive text-sm">{error}</p>}

      <div className="grid gap-4 md:grid-cols-2">
        <Card className="p-4">
          <h2 className="font-semibold flex items-center gap-2 mb-3">
            <Target className="h-4 w-4" />
            Goals
          </h2>
          {goals.length === 0 ? (
            <p className="text-sm text-muted-foreground">No goals yet</p>
          ) : (
            <ul className="space-y-2">
              {(
                goals as Array<{
                  goal_id?: string;
                  name?: string;
                  status?: string;
                  progress_pct?: number;
                }>
              ).map((g) => (
                <li key={g.goal_id ?? g.name} className="text-sm">
                  <span className="font-medium">{g.name ?? "Untitled"}</span>
                  {g.progress_pct != null && (
                    <span className="text-muted-foreground ml-2">({g.progress_pct}%)</span>
                  )}
                  {g.status && (
                    <span className="ml-2 text-xs px-1.5 py-0.5 rounded bg-muted">{g.status}</span>
                  )}
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card className="p-4">
          <h2 className="font-semibold flex items-center gap-2 mb-3">
            <BarChart3 className="h-4 w-4" />
            Metrics
          </h2>
          {metrics.length === 0 ? (
            <p className="text-sm text-muted-foreground">No metrics yet</p>
          ) : (
            <ul className="space-y-2">
              {(
                metrics as Array<{
                  metric_id?: string;
                  name?: string;
                  current_value?: number;
                  target_value?: number;
                  unit?: string;
                }>
              ).map((m) => (
                <li key={m.metric_id ?? m.name} className="text-sm">
                  <span className="font-medium">{m.name ?? "Untitled"}</span>
                  <span className="text-muted-foreground ml-2">
                    {m.current_value ?? "—"}
                    {m.target_value != null && ` / ${m.target_value}`}
                    {m.unit && ` ${m.unit}`}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
    </div>
  );
}
