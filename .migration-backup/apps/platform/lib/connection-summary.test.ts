import { describe, expect, it } from "vitest";

import {
  connectionSummaryValue,
  countConnectionsNeedingAttention,
} from "./connection-summary";
import type { BoardSurface } from "./server/board/types";

const surface = (
  state: BoardSurface["state"],
  rows: BoardSurface["rows"]
): BoardSurface => ({
  surface: "connections",
  title: "Connections",
  description: "fixture",
  source: "fixture",
  state,
  asOf: "2026-11-25T00:00:00.000Z",
  columns: [],
  rows,
  traceId: "trace-fixture",
});

describe("connectionSummaryValue", () => {
  it("counts active authorization and connected=yes rows", () => {
    const value = connectionSummaryValue(
      surface("ready", [
        {
          id: "a",
          cells: { authorization: "active", connected: "yes", provider: "hubspot" },
        },
        {
          id: "b",
          cells: { authorization: "pending", connected: "no", provider: "slack" },
        },
      ])
    );
    expect(value).toBe("1 of 2");
  });

  it("returns empty for unavailable surfaces", () => {
    expect(connectionSummaryValue(surface("unavailable", []))).toBe("");
  });
});

describe("countConnectionsNeedingAttention", () => {
  it("counts pending authorization and connected=no", () => {
    const rows = surface("ready", [
      { id: "a", cells: { authorization: "active", connected: "yes" } },
      { id: "b", cells: { authorization: "pending", connected: "no" } },
    ]).rows;
    expect(countConnectionsNeedingAttention(rows)).toBe(1);
  });
});
