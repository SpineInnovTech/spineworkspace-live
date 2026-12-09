"use client";

import { KPI, KPIGrid } from "@spineworkspace/design-system/primitives";
import type { BoardRow } from "@/lib/board-client";
import {
  connectionSummaryValue,
  countConnectionsNeedingAttention,
} from "@/lib/connection-summary";
import type { BoardSurfaceState } from "@/lib/server/board/types";

/** KPI strip for Integration Manager → My connections (UX Pilot table + metrics). */
export function IntegrationConnectionsKpis({
  rows,
  state,
  source,
}: {
  rows: readonly BoardRow[];
  state: BoardSurfaceState;
  source?: string;
}) {
  const summarySurface = { state, rows };
  const connectedValue = connectionSummaryValue(summarySurface);
  const attention = countConnectionsNeedingAttention(rows);
  const unavailable = state !== "ready" && state !== "empty";
  const live = Boolean(source && !source.toLowerCase().includes("fixture"));

  return (
    <KPIGrid className="sm:grid-cols-3">
      <KPI
        label={live ? "Reported connections (live)" : "Reported connections"}
        value={unavailable ? "—" : String(rows.length)}
        tone={unavailable ? "neutral" : "info"}
        hint={
          unavailable
            ? "Connection registry could not be read."
            : "Governed references in this workspace."
        }
      />
      <KPI
        label={live ? "Authorized or connected (live)" : "Authorized or connected"}
        value={unavailable ? "—" : connectedValue || "0 of 0"}
        tone={unavailable ? "neutral" : attention > 0 ? "warning" : "success"}
        hint="Counts active authorization or connected=yes facts."
      />
      <KPI
        label={live ? "Need attention (live)" : "Need attention"}
        value={unavailable ? "—" : String(attention)}
        tone={unavailable ? "neutral" : attention > 0 ? "warning" : "success"}
        hint="Pending, degraded or not connected."
      />
    </KPIGrid>
  );
}