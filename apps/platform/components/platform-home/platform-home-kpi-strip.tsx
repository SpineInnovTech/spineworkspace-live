"use client";

import { KPI, KPIGrid } from "@spineworkspace/design-system/primitives";
import { useBoardOverview } from "@/lib/board-client";
import { useBoardScope } from "@/lib/board-scope-context";
import { mergePlatformHomeMetrics, trustedBoardSummariesForKpis } from "./platform-home-metrics";

/** KPI row for S026 — fixture layout with live Board overview overrides when readable. */
export function PlatformHomeKpiStrip({ className }: { className?: string }) {
  const scope = useBoardScope();
  const { data: overview, error: overviewError } = useBoardOverview(scope);
  const metrics = mergePlatformHomeMetrics(
    trustedBoardSummariesForKpis(overview?.summaries, overviewError)
  );

  return (
    <KPIGrid className={className}>
      {metrics.map((metric) => (
        <KPI
          key={metric.id}
          label={metric.live ? `${metric.label} (live)` : metric.label}
          value={metric.value}
          delta={metric.delta}
          tone={metric.tone}
          hint={metric.hint}
        />
      ))}
    </KPIGrid>
  );
}