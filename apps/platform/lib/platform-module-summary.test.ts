import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
import type { BoardSurface } from "@/lib/server/board/types";
import { CUSTOMER_NAV_GROUPS, visibleGroupsForRole } from "./navigation-catalog";
import { MODULE_SUMMARY_READS, countTile, moduleLanding, moduleSummaryTiles, moduleTabs, primaryTileLimit } from "./platform-module-summary";
import { SURFACE_IDS } from "./server/board/surfaces";

const surface = (rows: BoardSurface["rows"], facts?: BoardSurface["facts"]): BoardSurface => ({
  surface: "connections", title: "Connections", description: "", state: "ready", asOf: "2026-12-10T08:00:00Z",
  source: "Connector marketplace contract", columns: [], rows, facts, traceId: "trace",
});

describe("one Gateway read per Platform module", () => {
  it("names a registered Board surface for every module except Overview", () => {
    const modules = CUSTOMER_NAV_GROUPS.map((group) => group.id).filter((id) => id !== "home");
    expect(Object.keys(MODULE_SUMMARY_READS).sort()).toEqual([...modules].sort());
    for (const read of Object.values(MODULE_SUMMARY_READS)) expect(SURFACE_IDS).toContain(read.surface);
  });

  it("counts only what the read returned", () => {
    const tiles = moduleSummaryTiles(surface([
      { id: "a", cells: {}, tone: "success" },
      { id: "b", cells: {}, tone: "danger" },
      { id: "c", cells: {}, tone: "warning" },
    ], [{ label: "Plan", value: "Team" }]), "Connections");
    expect(tiles).toEqual([
      { label: "Connections", value: "3", detail: undefined, tone: "neutral" },
      { label: "Healthy", value: "1", tone: "success" },
      { label: "Needs attention", value: "2", tone: "warning" },
      { label: "Plan", value: "Team", tone: "neutral" },
    ]);
  });

  it("adds the design's other KPI tiles only from registered surfaces, within one row of six", () => {
    for (const read of Object.values(MODULE_SUMMARY_READS)) {
      for (const count of read.counts ?? []) {
        expect(SURFACE_IDS).toContain(count.surface);
        expect(count.surface).not.toBe(read.surface);
      }
      expect(primaryTileLimit(read) + (read.counts?.length ?? 0)).toBeLessThanOrEqual(6);
    }
    const many = surface(Array.from({ length: 4 }, (_, index) => ({ id: `r${index}`, cells: {}, tone: "success" as const })),
      [{ label: "A", value: "1" }, { label: "B", value: "2" }, { label: "C", value: "3" }]);
    expect(moduleSummaryTiles(many, "Connections", primaryTileLimit(MODULE_SUMMARY_READS.integrate))).toHaveLength(3);
  });

  it("counts a counted read as returned and shows the reason when it cannot", () => {
    expect(countTile(surface([{ id: "a", cells: {} }, { id: "b", cells: {} }]), "Workspaces", false))
      .toEqual({ label: "Workspaces", value: "2", detail: undefined, tone: "neutral" });
    expect(countTile({ ...surface([]), state: "not_configured" }, "Sources", false))
      .toMatchObject({ value: "—", detail: "Not configured" });
    expect(countTile(undefined, "Roles", true)).toMatchObject({ value: "—", detail: "Not readable right now" });
  });

  it("does not invent health for rows the authority did not classify", () => {
    const tiles = moduleSummaryTiles(surface([{ id: "a", cells: {} }]), "Members");
    expect(tiles.map((tile) => tile.label)).toEqual(["Members"]);
  });
});

describe("module tabs", () => {
  it("opens each module on its own route, or its first view when the route only redirects", () => {
    const byId = Object.fromEntries(CUSTOMER_NAV_GROUPS.map((group) => [group.id, group]));
    expect(moduleLanding(byId.integrate)?.route).toBe("/integrate");
    expect(moduleLanding(byId.capabilities)?.route).toBe("/capabilities/mcp-pool");
    expect(moduleLanding(byId.intelligence)?.route).toBe("/intelligence/models");
    expect(moduleLanding(byId.govern)?.route).toBe("/govern/approvals");
  });

  it("shows the module's main views and keeps the current page selectable", () => {
    const pipelines = CUSTOMER_NAV_GROUPS.find((group) => group.id === "pipelines")!;
    expect(moduleTabs(pipelines, "/pipelines").map((tab) => tab.label)).toEqual([
      "Integration flows", "Pipeline configuration", "Schema mapping", "Routes", "Transformations", "Triggers",
    ]);
    expect(moduleTabs(pipelines, "/pipelines/scheduler").at(-1)?.label).toBe("Scheduler");
  });

  it("only offers views the role was already permitted", () => {
    const member = visibleGroupsForRole(CUSTOMER_NAV_GROUPS, "member").find((group) => group.id === "pipelines");
    const routes = (member ? moduleTabs(member, "/pipelines") : []).map((tab) => tab.route);
    for (const route of routes) expect(member?.destinations.some((destination) => destination.route === route)).toBe(true);
    expect(routes).not.toContain("/pipelines/scheduler");
  });
});
