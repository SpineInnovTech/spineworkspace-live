// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { TwinSignalFeed } from "@/components/workbench/twin-signal-feed";
import { SalesWorkbench } from "@/components/workbench/sales-workbench";
import { LeadsView } from "@/components/views/marketing/views/leads-view";
import { CanvasSurface } from "@/components/projections/canvas-surface";
import { CommandCenterView } from "@/components/views/command-center-view";

vi.mock("@/components/core/hydration/use-hydrate-projection", () => ({
  useHydrateProjection: () => ({
    data: undefined,
    status: {
      state: "empty",
      message: "No data",
      isPreview: false,
    },
  }),
}));

afterEach(() => cleanup());

describe("production fixture guard", () => {
  it("TwinSignalFeed never renders Acme fixture copy", () => {
    render(<TwinSignalFeed maxSignals={5} />);
    expect(screen.getByText(/No signals at this time|Sign in to see live signals/)).toBeTruthy();
    expect(screen.queryByText(/Acme Corp/)).toBeNull();
  });

  it("SalesWorkbench never renders Acme fixture copy", () => {
    const view = render(<SalesWorkbench />);
    expect(view.container.textContent ?? "").not.toMatch(/Acme|TechCorp|StartUp Labs/);
  });

  it("LeadsView never renders hardcoded Acme lead rows when projection is empty", () => {
    render(<LeadsView />);
    expect(screen.getByText(/No data yet/)).toBeTruthy();
    expect(screen.queryByText(/Acme Corp/)).toBeNull();
  });

  it("CommandCenterView never renders Acme fixture copy", () => {
    const view = render(<CommandCenterView />);
    expect(view.container.textContent ?? "").not.toMatch(/Acme|TechCorp|StartUp Labs/);
  });

  it("CanvasSurface never renders demo account card grid when records are empty", () => {
    render(
      <CanvasSurface
        pageTitle="Company Wiki"
        breadcrumbs={["Company", "Wiki"]}
        intro="Intro"
        subpages={[]}
        onSelect={() => {}}
        records={[]}
      />
    );
    expect(screen.getByText(/No entities in this canvas projection yet/)).toBeTruthy();
    expect(screen.queryByText(/Acme Corp/)).toBeNull();
  });
});
