import { describe, expect, it } from "vitest";
import { mergePlatformHomeMetrics, trustedBoardSummariesForKpis } from "./platform-home-metrics";
import type { BoardSummary } from "@/lib/board-client";

const baseSummary = (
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
  source: "fixture",
});

describe("trustedBoardSummariesForKpis", () => {
  const rows = [baseSummary("pending-decisions", "3")];

  it("drops summaries when overview hook reports an error", () => {
    expect(trustedBoardSummariesForKpis(rows, new Error("refresh failed"))).toBeUndefined();
  });

  it("passes summaries through when there is no error", () => {
    expect(trustedBoardSummariesForKpis(rows, undefined)).toBe(rows);
  });
});

describe("mergePlatformHomeMetrics", () => {
  it("keeps fixtures when no overview is loaded", () => {
    const merged = mergePlatformHomeMetrics(undefined);
    expect(merged.find((m) => m.id === "approvals")?.value).toBe("12");
    expect(merged.find((m) => m.id === "approvals")?.live).toBeUndefined();
  });

  it("overrides approvals and connections when overview reports values", () => {
    const merged = mergePlatformHomeMetrics([
      baseSummary("pending-decisions", "3"),
      baseSummary("connections", "2 of 5"),
    ]);
    expect(merged.find((m) => m.id === "approvals")).toMatchObject({ value: "3", live: true });
    expect(merged.find((m) => m.id === "systems")).toMatchObject({ value: "2 of 5", live: true });
    expect(merged.find((m) => m.id === "mcp")?.live).toBeUndefined();
  });

  it("does not override when summary is unreadable", () => {
    const merged = mergePlatformHomeMetrics([baseSummary("pending-decisions", "—", "unavailable")]);
    expect(merged.find((m) => m.id === "approvals")?.value).toBe("12");
  });
});