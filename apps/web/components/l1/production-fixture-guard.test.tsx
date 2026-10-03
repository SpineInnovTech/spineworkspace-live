// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { TwinSignalFeed } from "@/components/workbench/twin-signal-feed";
import { SalesWorkbench } from "@/components/workbench/sales-workbench";
import { LeadsView } from "@/components/views/marketing/views/leads-view";
import { CanvasSurface } from "@/components/projections/canvas-surface";
import { CommandCenterView } from "@/components/views/command-center-view";
import { CSAccountsView } from "@/components/l1/account-success/views/cs-accounts-view";
import { CockpitView } from "@/components/l1/bizops/views/cockpit-view";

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

  it("CSAccountsView never renders TechCorp fixture copy when projection is empty", () => {
    render(<CSAccountsView />);
    expect(screen.getByText(/No data yet|empty|unavailable/i)).toBeTruthy();
    expect(screen.queryByText(/TechCorp/)).toBeNull();
    expect(screen.queryByText(/DataFlow Inc/)).toBeNull();
  });

  it("CockpitView never renders TechCorp or fake MRR fallbacks when projection is empty", () => {
    const view = render(<CockpitView />);
    expect(view.container.textContent ?? "").not.toMatch(/TechCorp|Nirmal's Cockpit|540000|12800000/);
    expect(screen.getByText(/No data yet/)).toBeTruthy();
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
