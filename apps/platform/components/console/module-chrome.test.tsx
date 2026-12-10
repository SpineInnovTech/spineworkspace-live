// @vitest-environment jsdom
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import type { BoardSurface } from "@/lib/server/board/types";

vi.mock("server-only", () => ({}));

const surfaces: Record<string, BoardSurface | undefined> = {};
const reads: string[] = [];

vi.mock("@/lib/board-client", () => ({
  useBoardSurface: (id: string | null) => {
    if (id) reads.push(id);
    return { data: id ? surfaces[id] : undefined, error: undefined, isLoading: false, isValidating: false, mutate: vi.fn() };
  },
}));
vi.mock("@/lib/board-scope-context", () => ({ useBoardScope: () => "fixture-scope" }));

const { ConsoleNavigationProvider, ModuleSummary, ModuleTabs } = await import("./module-chrome");
const { CUSTOMER_NAV_GROUPS } = await import("@/lib/navigation-catalog");

function surface(id: string, rows: number, state: BoardSurface["state"] = "ready"): BoardSurface {
  return {
    surface: id,
    title: id,
    description: "",
    state,
    asOf: "2026-12-10T08:00:00Z",
    source: `${id} authority`,
    traceId: "fixture-trace",
    columns: [],
    rows: Array.from({ length: rows }, (_, index) => ({ id: `${id}-${index}`, cells: {} })),
  };
}

let container: HTMLDivElement;
let root: Root;

beforeEach(() => {
  (globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
  container = document.createElement("div");
  document.body.appendChild(container);
  root = createRoot(container);
  for (const key of Object.keys(surfaces)) delete surfaces[key];
  reads.length = 0;
});

afterEach(() => {
  act(() => root.unmount());
  container.remove();
});

function render(route: string) {
  act(() => {
    root.render(
      <ConsoleNavigationProvider groups={CUSTOMER_NAV_GROUPS}>
        <ModuleSummary route={route} />
        <ModuleTabs route={route} />
      </ConsoleNavigationProvider>,
    );
  });
}

function tiles() {
  return [...container.querySelectorAll("section[aria-label] > div > div")].map((tile) => tile.textContent);
}

it("shows the module read and the design's counted reads on the Administration index", () => {
  surfaces.members = surface("members", 3);
  surfaces.workspaces = surface("workspaces", 2);
  surfaces.roles = surface("roles", 0, "not_configured");
  render("/admin");
  expect(reads.sort()).toEqual(["members", "roles", "workspaces"]);
  expect(tiles()).toEqual(["Members3", "Workspaces2", "Roles—Not configured"]);
  expect(container.querySelector('nav[aria-label="Administration views"]')).not.toBeNull();
});

it("keeps the counted tiles when the module's own read is denied", () => {
  surfaces.governance = surface("governance", 0, "denied");
  surfaces.audit = surface("audit", 12);
  render("/govern/approvals");
  expect(tiles()).toEqual(["Decisions—Denied", "Audit events12"]);
  expect(container.querySelector('[role="status"]')?.textContent).toContain("Decisions:");
});

it("reads nothing on a module page that is not its landing", () => {
  render("/pipelines/scheduler");
  expect(reads).toEqual([]);
  expect(container.querySelector("section[aria-label]")).toBeNull();
});
