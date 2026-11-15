"use client";

import { useHydrateProjection } from "@/components/core/hydration/use-hydrate-projection";
import { shouldRenderView } from "@/lib/projection-state";
import { ProjectionStateView } from "@/components/projections/projection-state-view";

/**
 * Personal insights — empty until personal continuity / memory read is bound.
 * No fixture KPIs or mock insight rows in production paths.
 */
export function InsightsView() {
  const { status } = useHydrateProjection<Record<string, unknown>>("personal");

  if (!shouldRenderView(status)) {
    return (
      <div className="p-6 space-y-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Insights</h1>
          <p className="text-muted-foreground mt-1">
            AI-powered insights from your personal continuity boundary
          </p>
        </div>
        <ProjectionStateView
          state={status.state}
          message={
            status.message ??
            "Personal insights appear when authorized personal memory and signals are connected."
          }
        />
      </div>
    );
  }

  return (
    <div className="p-6 space-y-4">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Insights</h1>
        <p className="text-muted-foreground mt-1">Personal insights from authorized projections</p>
      </div>
      <ProjectionStateView state="empty" message="No personal insights in this projection yet." />
    </div>
  );
}
