import { describe, expect, it } from "vitest";
import {
  platformHomeMetrics,
  s026ExtendedPlatformHomeMetrics,
  trustedBoardSummariesForKpis,
} from "./platform-home-metrics";
import { PLATFORM_HOME_IDS } from "./platform-home-content";
import type { BoardSummary } from "@/lib/board-client";

const summary = (
  id: BoardSummary["id"],
  value: string,
  state: BoardSummary["state"] = "ready"
): BoardSummary => ({
  id,
  label: String(id),
  value,
  state,
  asOf: "2026-11-25T00:00:00.000Z",
  detail: "detail text",
  drilldown: { href: "/", label: "Open" },
  source: "gateway",
});

describe("trustedBoardSummariesForKpis", () => {
  const rows = [summary("pending-decisions", "3")];

  it("drops summaries when the overview hook reports an error", () => {
    expect(trustedBoardSummariesForKpis(rows, new Error("refresh failed"))).toBeUndefined();
  });

  it("passes summaries through when there is no error", () => {
    expect(trustedBoardSummariesForKpis(rows, undefined)).toBe(rows);
  });
});

describe("platformHomeMetrics", () => {
  it("shows a dash for every KPI when no overview is loaded, never a sample value", () => {
    const metrics = platformHomeMetrics(undefined);
    expect(metrics.map((m) => m.id)).toEqual([
      "connections",
      "capabilities",
      "pending-decisions",
      "readiness",
      "context-freshness",
    ]);
    expect(metrics.every((m) => m.value === "—")).toBe(true);
  });

  it("shows Board overview values as reported", () => {
    const metrics = platformHomeMetrics([summary("pending-decisions", "3"), summary("connections", "2 of 5")]);
    expect(metrics.find((m) => m.id === "pending-decisions")).toMatchObject({ value: "3", tone: "warning" });
    expect(metrics.find((m) => m.id === "connections")).toMatchObject({ value: "2 of 5", tone: "neutral" });
    expect(metrics.find((m) => m.id === "capabilities")?.value).toBe("—");
  });

  it("shows a dash when a summary is unreadable or denied", () => {
    const metrics = platformHomeMetrics([
      summary("pending-decisions", "—", "unavailable"),
      summary("connections", "4", "denied"),
    ]);
    expect(metrics.find((m) => m.id === "pending-decisions")?.value).toBe("—");
    expect(metrics.find((m) => m.id === "connections")?.value).toBe("—");
  });

  it("includes context-coverage and active-twin-sessions in S026 extended metrics and tracks S233 review id", () => {
    expect(PLATFORM_HOME_IDS.approvalReviewScreen).toBe("S233");
    const metrics = s026ExtendedPlatformHomeMetrics(
      [summary("connections", "2 of 5")],
      [
        {
          id: "context-coverage",
          label: "Context coverage",
          value: "84%",
          state: "ready",
          asOf: "2026-11-28T00:00:00.000Z",
          detail: "Across 4 active domains",
          drilldown: { href: "/context", label: "Open context" },
          source: "gateway",
        },
        {
          id: "active-twin-sessions",
          label: "Active Twin sessions",
          value: "3",
          state: "ready",
          asOf: "2026-11-28T00:00:00.000Z",
          detail: "Role-aware Twin runs",
          drilldown: { href: "/intelligence/twin", label: "Open Twin" },
          source: "gateway",
        },
      ]
    );
    expect(metrics.find((m) => m.id === "context-coverage")?.value).toBe("84%");
    expect(metrics.find((m) => m.id === "active-twin-sessions")?.value).toBe("3");
  });
});
