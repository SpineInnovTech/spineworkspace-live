// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { AccountSuccessDashboard } from "./account-success/dashboard";
import { FinanceDashboard } from "./finance/dashboard";
import { MarketingDashboard } from "./marketing/dashboard";
import { RevOpsDashboard } from "./revops/dashboard";
import { ProductDashboard } from "./product-engineering/dashboard";
import { ServiceDashboard } from "./service/dashboard";
import { SalesOpsDashboard } from "./salesops/dashboard";
import { CockpitView } from "./bizops/views/cockpit-view";

const state = vi.hoisted(() => ({ data: {} as Record<string, unknown>, push: vi.fn() }));
vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: state.push }),
  usePathname: () => "/workspace/work/operations/cockpit",
  useSearchParams: () => new URLSearchParams("scope=team&team=t1&workId=w1"),
}));
vi.mock("@/lib/hooks/use-hydrate-projection", () => ({
  useHydrateProjection: () => ({ data: state.data, loading: false }),
}));
vi.mock("@/components/core/hydration/use-hydrate-projection", () => ({
  useHydrateProjection: () => ({ data: state.data, status: { state: "live", isPreview: false } }),
}));
vi.mock("recharts", () => {
  const Wrapper = ({ children }: { children?: React.ReactNode }) => <div>{children}</div>;
  return Object.fromEntries(
    [
      "BarChart",
      "Bar",
      "XAxis",
      "YAxis",
      "CartesianGrid",
      "Tooltip",
      "ResponsiveContainer",
      "AreaChart",
      "Area",
      "PieChart",
      "Pie",
      "Cell",
      "ComposedChart",
      "Line",
      "LineChart",
    ].map((key) => [key, Wrapper])
  );
});
afterEach(() => {
  cleanup();
  state.push.mockClear();
});

describe("Existing rich dashboards use supplied facts", () => {
  it("does not turn absent collections or missing renewal fields into zero work", () => {
    state.data = { accounts: [{ id: "account-only", name: "Authorized account" }] };
    render(<AccountSuccessDashboard />);
    for (const label of ["Engagement data unavailable", "Task data unavailable", "Risk data unavailable"]) expect(screen.getByText(label, { exact: false })).toBeTruthy();
    const renewalMessages = screen.getAllByText("Renewal data unavailable", { exact: false });
    expect(renewalMessages).toHaveLength(2); // Both 30-day summary and 60-day KPI remain unknown.
    for (const message of renewalMessages) expect(within(message.parentElement!).getByText("—")).toBeTruthy();
    expect(screen.queryByText(/No engagements/)).toBeNull();
    expect(screen.queryByText(/0 overdue/)).toBeNull();
  });
  it("guides setup when every supplied collection is empty instead of showing measured zero work", () => {
    state.data = { accounts: [], engagements: [], tasks: [], risks: [] };
    render(<AccountSuccessDashboard />);
    expect(screen.getByRole("heading", { name: "No customer context yet" })).toBeTruthy();
    expect(screen.getByRole("link", { name: "Review host connections" }).getAttribute("href")).toBe("/workspace/work/account-success/dashboard?scope=team&team=t1&workId=w1&stage=host-discovery");
    expect(screen.queryByText(/No engagements/)).toBeNull();
    expect(screen.queryByText(/0 overdue/)).toBeNull();
    expect(screen.queryByText("Renewals (60d)")).toBeNull();
  });
  it("preserves source-backed zero work when accounts are present and activity collections are empty", () => {
    state.data = { accounts: [{ id: "account-only", name: "Authorized account", daysToRenewal: 90 }], engagements: [], tasks: [], risks: [] };
    render(<AccountSuccessDashboard />);
    expect(screen.getByText(/No engagements/)).toBeTruthy();
    expect(screen.getByText(/0 overdue/)).toBeTruthy();
    expect(screen.queryByText(/Renewal data unavailable/)).toBeNull();
    const renewalMessages = screen.getAllByText("Renewals in the current scope", { exact: false });
    expect(renewalMessages).toHaveLength(2);
    for (const message of renewalMessages) expect(within(message.parentElement!).getByText("0")).toBeTruthy();
  });
  it.each([
    [FinanceDashboard, "ARR Growth vs Target (Millions)"],
    [MarketingDashboard, "Lead Generation Trend"],
    [RevOpsDashboard, "Pipeline by Stage"],
    [ProductDashboard, "Sprint Velocity Trend"],
    [ServiceDashboard, "Daily Ticket Volume"],
    [SalesOpsDashboard, "Key Contacts"],
  ] as const)(
    "retains the recovered operational regions and leaves absent measurements unknown",
    (Dashboard, title) => {
      state.data = { summary: { totalEntities: 99, readinessScore: 90 } };
      render(<Dashboard />);
      expect(screen.getByText(title)).toBeTruthy();
      expect(screen.getAllByText("—").length).toBeGreaterThan(0);
      expect(document.body.textContent).not.toMatch(
        /Acme|Globex|675k|142,500|\+5% vs last Q|\+5.4% vs budget|\+2% improvement/
      );
      expect(screen.queryByTestId("projection-record-list")).toBeNull();
    }
  );
  it.each([SalesOpsDashboard, RevOpsDashboard])(
    "does not format missing source amounts as money or NaN",
    (Dashboard) => {
      state.data = {
        deals: [{ id: "d1", name: "Unmeasured deal", stage: "prospect" }],
        leaderboard: [{ name: "Unmeasured rep" }],
        pipelineByStage: [{ stage: "prospect" }],
      };
      render(<Dashboard />);
      expect(document.body.textContent).not.toMatch(/NaN|undefined|Q1/);
      expect(screen.getAllByText("—").length).toBeGreaterThan(0);
    }
  );
  it("distinguishes absent Sales data from a supplied empty collection", () => {
    state.data = {};
    const absent = render(<SalesOpsDashboard />);
    expect(screen.getAllByText("Deal data unavailable").length).toBeGreaterThan(0);
    absent.unmount();
    state.data = { deals: [], contacts: [], closingThisWeek: [] };
    render(<SalesOpsDashboard />);
    expect(screen.getByText("0 open deals")).toBeTruthy();
    expect(screen.getByText("No contacts in this scope")).toBeTruthy();
  });
  it("scales campaign ROI to supplied values rather than an invented target", () => {
    state.data = { campaignPerformance: [{ name: "Source campaign", roi: 25 }] };
    const { container } = render(<MarketingDashboard />);
    expect(container.querySelector('[style*="width: 100%"]')).toBeTruthy();
  });
  it("preserves authorized work context on Cockpit links", () => {
    state.data = {};
    render(<CockpitView />);
    expect(screen.getByRole("link", { name: /Open Deals/ }).getAttribute("href")).toBe(
      "/workspace/work/sales/deals?scope=team&team=t1&workId=w1"
    );
  });
  it("preserves an explicit source zero and opens the existing scoped invoice review", () => {
    state.data = {
      metricValues: { annualRecurringRevenue: 0 },
      invoices: [{ id: "i1", name: "Source invoice", amount: 50, status: "pending" }],
    };
    render(<FinanceDashboard />);
    expect(screen.getByText("$0")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Review invoice" }));
    expect(state.push).toHaveBeenCalledWith(
      "/workspace/work/finance/invoice-approvals?scope=team&team=t1&workId=w1&entity=i1"
    );
  });
});
