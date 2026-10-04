// @vitest-environment jsdom
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("@/components/providers/department-provider", () => ({
  useDepartment: () => ({ department: { slug: "sales", name: "Sales" }, profile: null }),
}));

vi.mock("@/components/workbench/dashboards", () => ({
  DashboardSnapshotProvider: ({ children }: { children: React.ReactNode }) => <>{children}</>,
  projectionScopeForSlug: () => ({ kind: "domain", domain: "Sales" }),
  DomainDashboard: () => <div data-testid="domain-dashboard">Domain</div>,
  FounderDashboard: () => <div>Founder</div>,
  SalesDashboard: () => <div>Sales</div>,
  CSDashboard: () => <div>CS</div>,
  MarketingDashboard: () => <div>Marketing</div>,
  FinanceDashboard: () => <div>Finance</div>,
  OperationsDashboard: () => <div>Operations</div>,
  ProductDashboard: () => <div>Product</div>,
  EngineeringDashboard: () => <div>Engineering</div>,
  AdminDashboard: () => <div>Admin</div>,
}));

import { HomeIAView } from "./home-ia-view";

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

function mockFetch(response: Response) {
  vi.stubGlobal("fetch", vi.fn(async () => response));
}

describe("HomeIAView", () => {
  it("renders live Business Context goals, signals, and work without fixture data", async () => {
    mockFetch(
      new Response(
        JSON.stringify({
          source: "spine",
          degraded: false,
          businessContext: {
            goals: [
              { id: "goal-1", name: "Grow ARR", data: { kpi: "ARR", current_value: 1200000, target_value: 1500000, trend: "up" } },
            ],
            signals: [
              { id: "sig-1", name: "Renewal risk", data: { severity: "high", description: "At risk", last_seen_at: "2026-10-03T10:00:00Z" } },
            ],
            work: [
              { id: "work-1", name: "Follow up renewal", data: { status: "in_progress", entity_id: "acct-1", due_at: "2026-10-04T00:00:00Z" } },
            ],
          },
        }),
        { status: 200, headers: { "Content-Type": "application/json" } }
      )
    );

    render(<HomeIAView />);
    expect(await screen.findByText("Grow ARR")).toBeTruthy();
    expect(screen.getByText("Renewal risk")).toBeTruthy();
    expect(screen.getByText("Follow up renewal")).toBeTruthy();
    // Fixture customer names from old hardcoded arrays must not appear.
    expect(screen.queryByText(/Acme/)).toBeNull();
    expect(screen.queryByText(/CloudMatrix/)).toBeNull();
    await waitFor(() => expect(screen.queryByText("Loading Business Context…")).toBeNull());
  });

  it("surfaces a tenant/role denial when the Business Context read returns 403", async () => {
    mockFetch(new Response(JSON.stringify({ error: "forbidden" }), { status: 403 }));
    render(<HomeIAView />);
    const denials = await screen.findAllByText(
      "Access denied — you are not permitted to read this Business Context."
    );
    expect(denials.length).toBeGreaterThanOrEqual(1);
    expect(screen.getByText("Access denied")).toBeTruthy();
  });

  it("renders unavailable when the canonical read fails", async () => {
    mockFetch(new Response(JSON.stringify({ error: "down" }), { status: 503 }));
    render(<HomeIAView />);
    const unavail = await screen.findAllByText(
      "Temporarily unavailable — the canonical read did not complete."
    );
    expect(unavail.length).toBeGreaterThanOrEqual(1);
  });

  it("renders honest empty states when no Business Context is reported", async () => {
    mockFetch(
      new Response(
        JSON.stringify({ source: "empty", degraded: false, businessContext: {} }),
        { status: 200, headers: { "Content-Type": "application/json" } }
      )
    );
    render(<HomeIAView />);
    expect(await screen.findByText("No Business Context reported yet")).toBeTruthy();
    expect(screen.getByText("No goals have been reported to the Spine for this workspace.")).toBeTruthy();
  });
});
