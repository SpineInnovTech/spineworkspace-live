import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
import { connectionSummaryValue } from "./overview";
import type { BoardSurface } from "./types";

const surface = (
  state: BoardSurface["state"],
  rows: BoardSurface["rows"]
): BoardSurface => ({
  id: "connections",
  title: "Connections",
  description: "fixture",
  permission: "board.read",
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