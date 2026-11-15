// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { MyWorkCanvas } from "./my-work-canvas";
import type { ProjectionRouteResult } from "@/lib/projection-route-loader";

vi.mock("@/components/projections/host-estate-panel", () => ({
  HostEstatePanel: () => null,
}));

afterEach(() => cleanup());

const empty = {
  status: "ready",
  activeScope: "personal",
  scopeAvailable: { teamIds: [], organization: false },
  activeContext: null,
  payload: {
    workbench: {
      entities: {},
      timeline: [],
      signals: [],
      governance: [],
      twinContext: { recent_proposals: [] },
    },
  },
} as unknown as Extract<ProjectionRouteResult, { status: "ready" }>;

describe("MyWorkCanvas", () => {
  it("shows unresolved signals ahead of acknowledged critical signals", () => {
    const result = structuredClone(empty);
    result.payload.workbench.signals = [
      ...Array.from({ length: 4 }, (_, i) => ({ id: `done-${i}`, title: `Acknowledged ${i}`, severity: "critical", acknowledged: true })),
      { id: "open", title: "Renewal needs review", severity: "medium", acknowledged: false },
    ] as typeof result.payload.workbench.signals;
    render(<MyWorkCanvas result={result} />);
    expect(screen.getByText("Renewal needs review")).toBeTruthy();
    expect(screen.queryByText(/Acknowledged/)).toBeNull();
  });

  it("renders zeros and empty copy when the projection has no rows", () => {
    render(<MyWorkCanvas result={empty} />);
    expect(screen.getByTestId("my-work-canvas").textContent ?? "").not.toMatch(
      /Review Q4 budget|Revenue Growth|Product Launch|Q4 2026|Enterprise Customers/
    );
    expect(screen.getAllByText(/Nothing to show yet/).length).toBeGreaterThan(0);
    expect(screen.getAllByText("0").length).toBe(4);
  });
});
