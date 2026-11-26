import type { BoardSummary } from "@/lib/board-client";

export type PlatformHomeMetric = {
  id: BoardSummary["id"];
  label: string;
  /** Board overview value, or `—` when it cannot be read. Never a sample. */
  value: string;
  delta: string;
  tone: "neutral" | "info" | "success" | "warning";
  hint?: string;
};

/** The Board overview summaries Platform Home shows, in order. `usage` lives in the inspector rail. */
const KPI_ROWS: { id: BoardSummary["id"]; label: string }[] = [
  { id: "connections", label: "Connected systems" },
  { id: "capabilities", label: "Capabilities" },
  { id: "pending-decisions", label: "Pending approvals" },
  { id: "readiness", label: "Activation readiness" },
  { id: "context-freshness", label: "Context freshness" },
];

const UNREADABLE = "Not readable right now";

function shortDetail(detail: string): string {
  return detail.length > 48 ? `${detail.slice(0, 45)}…` : detail;
}

/**
 * Gate for KPI values. After a failed SWR revalidation, stale summaries must not be shown
 * as current.
 */
export function trustedBoardSummariesForKpis(
  summaries: BoardSummary[] | undefined,
  overviewError: unknown
): BoardSummary[] | undefined {
  if (overviewError) return undefined;
  return summaries;
}

/** KPIs from the Board overview only. A summary that is missing, denied or unreadable shows a dash. */
export function platformHomeMetrics(summaries: BoardSummary[] | undefined): PlatformHomeMetric[] {
  return KPI_ROWS.map(({ id, label }) => {
    const summary = summaries?.find((row) => row.id === id);
    if (!summary || summary.value === "—" || summary.state === "denied") {
      return { id, label, value: "—", delta: summary?.detail ? shortDetail(summary.detail) : UNREADABLE, tone: "neutral" };
    }
    return {
      id,
      label,
      value: summary.value,
      delta: shortDetail(summary.detail),
      tone: id === "pending-decisions" && summary.value !== "0" ? "warning" : "neutral",
      hint: `Board overview · ${summary.source}`,
    };
  });
}
