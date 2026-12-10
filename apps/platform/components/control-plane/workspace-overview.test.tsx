// @vitest-environment jsdom
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import type { BoardSummary, BoardSurface } from "@/lib/server/board/types";

const read = { data: undefined as BoardSurface | undefined, error: undefined as unknown, isLoading: false };

vi.mock("@/lib/board-client", () => ({
  useBoardSurface: () => ({ ...read, isValidating: false, mutate: vi.fn() }),
}));
vi.mock("@/lib/board-scope-context", () => ({ useBoardScope: () => "fixture-scope" }));

const { overviewKpis } = await import("./workspace-overview");
const { SurfaceModulePanel, panelRows } = await import("./module-panel");

const asOf = "2026-12-10T08:00:00Z";

function summary(id: BoardSummary["id"], value: string, state: BoardSummary["state"] = "ready"): BoardSummary {
  return { id, label: id, value, state, asOf, detail: `${id} detail`, drilldown: { href: "/", label: "" }, source: "fixture" };
}

function surface(state: BoardSurface["state"], rows: number, extra: Partial<BoardSurface> = {}): BoardSurface {
  return {
    surface: "connections",
    title: "Connections",
    description: "",
    state,
    asOf,
    source: "Integration Manager",
    traceId: "fixture-trace",
    columns: [
      { key: "connection", label: "Connection" },
      { key: "provider", label: "Provider" },
    ],
    rows: Array.from({ length: rows }, (_, index) => ({ id: `row-${index}`, cells: { connection: `Connection ${index}`, provider: "fixture" } })),
    ...extra,
  };
}

let container: HTMLDivElement;
let root: Root;

beforeEach(() => {
  (globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
  container = document.createElement("div");
  document.body.appendChild(container);
  root = createRoot(container);
  Object.assign(read, { data: undefined, error: undefined, isLoading: false });
});

afterEach(() => {
  act(() => root.unmount());
  container.remove();
});

it("builds the six design KPIs from the overview read without inventing values", () => {
  const kpis = overviewKpis(
    [summary("connections", "3"), summary("pending-decisions", "2"), summary("usage", "—"), summary("capabilities", "5 of 6", "denied")],
    surface("ready", 4, { surface: "pipelines" }),
    false,
  );
  expect(kpis.map((kpi) => kpi.label)).toEqual([
    "Connected accounts",
    "Integration flows",
    "Runtime layers healthy",
    "Business context",
    "Usage & plan",
    "Pending approvals",
  ]);
  const byId = Object.fromEntries(kpis.map((kpi) => [kpi.id, kpi]));
  expect(byId.connections.value).toBe("3");
  expect(byId.pipelines.value).toBe("4");
  // Pending plans are a call to review, so the tile is a warning while any are waiting.
  expect(byId["pending-decisions"]).toMatchObject({ value: "2", tone: "warning", href: "/govern/approvals" });
  // A value the Gateway could not evidence, a denied read and a missing summary all show "—".
  expect(byId.usage.value).toBe("—");
  expect(byId.capabilities.value).toBe("—");
  expect(byId["context-freshness"]).toMatchObject({ value: "—", detail: "Not readable right now" });
});

it("shows no flow count when the pipeline read failed or is not configured", () => {
  expect(overviewKpis([], undefined, true)[1].value).toBe("—");
  const notConfigured = overviewKpis([], surface("not_configured", 0, { reason: "Pipelines are not configured." }), false)[1];
  expect(notConfigured).toMatchObject({ value: "—", detail: "Pipelines are not configured." });
});

it("limits panel rows", () => {
  expect(panelRows(surface("ready", 9), 6)).toHaveLength(6);
  expect(panelRows(surface("ready", 2), 6)).toHaveLength(2);
});

function renderPanel() {
  act(() => {
    root.render(
      <SurfaceModulePanel surfaceId="connections" title="Connections health" module="Integration Manager" href="/integrate" linkLabel="View all connections" limit={2} />,
    );
  });
}

it("renders a ready read as a compact table with its as-of and source", () => {
  read.data = surface("ready", 3);
  renderPanel();
  expect(container.querySelectorAll("tbody tr")).toHaveLength(2);
  expect(container.textContent).toContain("Connection 0");
  expect(container.textContent).toContain("Showing 2 of 3");
  expect(container.textContent).toContain("Integration Manager");
  expect(container.querySelector('a[href="/integrate"]')?.textContent).toContain("View all connections");
});

it("renders the server's reason for a read that is not configured", () => {
  read.data = surface("not_configured", 0, { reason: "Connect a provider in Integration Manager." });
  renderPanel();
  expect(container.querySelector("table")).toBeNull();
  expect(container.textContent).toContain("Connect a provider in Integration Manager.");
});

it("says the read failed instead of showing an empty table", () => {
  read.error = new Error("Gateway ingress is required");
  renderPanel();
  expect(container.querySelector("table")).toBeNull();
  expect(container.textContent).toContain("Connections health could not be read");
  expect(container.textContent).toContain("Gateway ingress is required");
});
