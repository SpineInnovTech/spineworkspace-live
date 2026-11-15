// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("@/components/providers/department-provider", () => ({
  useDepartment: () => ({
    department: { slug: "sales", name: "Sales" },
    profile: null,
    profileState: "ready",
  }),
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
          degraded: false,
          data: {
            source: "spine",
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

  it("hydrates from server initial without a client Business Context fetch", async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);
    render(
      <HomeIAView
        initial={{
          slug: "sales",
          payload: {
            source: "spine",
            degraded: false,
            domain: "Sales",
            note: "",
            counts: { goals: 1, kpis: 0, signals: 0, work: 0, evidence: 0 },
            read_planes: {
              goals: "edge",
              kpis: "canonical",
              signals: "canonical",
              work: "canonical",
              evidence: "edge",
            },
            businessContext: {
              goals: [
                {
                  id: "goal-server",
                  name: "Server goal",
                  data: { kpi: "ARR", current_value: 1, target_value: 2, trend: "up" },
                },
              ],
              kpis: [],
              signals: [],
              work: [],
              evidence: [],
            },
          },
        }}
      />
    );
    expect(await screen.findByText("Server goal")).toBeTruthy();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("keeps Twin bounded and renders citations without canonical authority", async () => {
    const fetchMock = vi.fn(async () => new Response(JSON.stringify({ response: "Review renewal risk.", citations: ["signal:sig-1", "work:work-1"], canonicalAuthority: false }), { status: 200, headers: { "Content-Type": "application/json" } }));
    vi.stubGlobal("fetch", fetchMock);
    render(<HomeIAView initial={{ slug: "sales", payload: { source: "spine", degraded: false, domain: "Sales", note: "", counts: { goals: 0, kpis: 0, signals: 0, work: 0, evidence: 0 }, read_planes: { goals: "edge", kpis: "canonical", signals: "canonical", work: "canonical", evidence: "edge" }, businessContext: { goals: [], kpis: [], signals: [], work: [], evidence: [] } } }} />);
    expect(screen.queryByLabelText("Question for your Twin")).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Ask your Twin about Sales Business Context" }));
    fireEvent.change(screen.getByLabelText("Question for your Twin"), { target: { value: "What needs attention?" } });
    fireEvent.click(screen.getByRole("button", { name: "Send question" }));
    expect(await screen.findByText("Review renewal risk.")).toBeTruthy();
    expect(screen.getByText("Cites 2 sources")).toBeTruthy();
    expect(screen.getByText(/Proposal, not Business Context/)).toBeTruthy();
  });

  it("does not invent priority, trend, severity, or work status", async () => {
    vi.stubGlobal("fetch", vi.fn());
    render(<HomeIAView initial={{ slug: "sales", payload: { source: "spine", degraded: false, domain: "Sales", note: "", counts: { goals: 1, kpis: 0, signals: 1, work: 1, evidence: 0 }, read_planes: { goals: "edge", kpis: "canonical", signals: "canonical", work: "canonical", evidence: "edge" }, businessContext: { goals: [{ id: "g", name: "Bare goal", data: {} }], kpis: [], signals: [{ id: "s", name: "Bare signal", data: {} }], work: [{ id: "w", name: "Bare work", data: {} }], evidence: [] } } }} />);
    for (const label of ["Priority not reported", "Trend not reported", "Severity not reported", "Status not reported"]) expect(await screen.findByText(label)).toBeTruthy();
    expect(screen.queryByText("High priority")).toBeNull();
  });

  it("renders honest empty states when no Business Context is reported", async () => {
    mockFetch(
      new Response(
        JSON.stringify({ degraded: false, data: { source: "empty", businessContext: {} } }),
        { status: 200, headers: { "Content-Type": "application/json" } }
      )
    );
    render(<HomeIAView />);
    expect(await screen.findByText("No Business Context reported yet")).toBeTruthy();
    expect(screen.getByText(/No goals have been reported to the Spine for this workspace/)).toBeTruthy();
  });
});
