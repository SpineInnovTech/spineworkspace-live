import type { BoardSummary } from "@/lib/board-client";
import { summaryMetrics } from "./platform-home-fixture";

export type PlatformHomeMetric = {
  id: string;
  label: string;
  value: string;
  delta: string;
  tone: "neutral" | "info" | "success" | "warning";
  hint?: string;
  /** When true, value was overridden from the Gateway-backed Board overview. */
  live?: boolean;
};

const SUMMARY_BY_METRIC: Record<string, string> = {
  approvals: "pending-decisions",
  systems: "connections",
};

function readableDelta(summary: BoardSummary): string {
  if (summary.value === "—") return summary.detail;
  const short = summary.detail.length > 48 ? `${summary.detail.slice(0, 45)}…` : summary.detail;
  return short;
}

/**
 * Gate for live KPI overrides. After a failed SWR revalidation, stale summaries must not
 * be merged or labeled "(live)".
 */
export function trustedBoardSummariesForKpis(
  summaries: BoardSummary[] | undefined,
  overviewError: unknown
): BoardSummary[] | undefined {
  if (overviewError) return undefined;
  return summaries;
}

/** Fixture KPIs with selective live overrides from Board overview (dash means keep fixture). */
export function mergePlatformHomeMetrics(
  summaries: BoardSummary[] | undefined
): PlatformHomeMetric[] {
  if (!summaries?.length) return summaryMetrics.map((m) => ({ ...m }));

  return summaryMetrics.map((metric) => {
    const summaryId = SUMMARY_BY_METRIC[metric.id];
    if (!summaryId) return metric;
    const summary = summaries.find((row) => row.id === summaryId);
    if (!summary || summary.value === "—" || summary.state === "denied") return metric;

    return {
      ...metric,
      value: summary.value,
      delta: readableDelta(summary),
      tone: metric.id === "approvals" ? ("warning" as const) : metric.tone,
      hint: metric.hint ? `${metric.hint} · live overview` : "Live · Board overview",
      live: true,
    };
  });
}