// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { AccountSuccessDashboard } from "./dashboard";

const state = vi.hoisted(() => ({ data: {} as Record<string, unknown>, push: vi.fn() }));
vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: state.push }),
  useSearchParams: () => new URLSearchParams("scope=team&team=t1&workId=w1&entity=a1"),
}));
vi.mock("@/lib/hooks/use-hydrate-projection", () => ({
  useHydrateProjection: () => ({ data: state.data, loading: false }),
}));
vi.mock("recharts", () => {
  const Wrapper = ({ children }: { children?: React.ReactNode }) => <div>{children}</div>;
  return {
    BarChart: Wrapper,
    Bar: Wrapper,
    XAxis: Wrapper,
    YAxis: Wrapper,
    CartesianGrid: Wrapper,
    Tooltip: Wrapper,
    ResponsiveContainer: Wrapper,
    AreaChart: Wrapper,
    Area: Wrapper,
    PieChart: Wrapper,
    Pie: Wrapper,
    Cell: Wrapper,
  };
});
afterEach(() => {
  cleanup();
  state.push.mockClear();
});

describe("Recovered Customer Success dashboard", () => {
  it("keeps dashboard chart, portfolio, risks and renewal regions using authorized data", () => {
    state.data = {
      accounts: [
        { id: "a1", name: "Authorized account", healthScore: 82, arr: 120000, daysToRenewal: 12 },
      ],
      summary: { averageHealth: 82, totalARR: 120000 },
      tasks: [],
      risks: [],
      engagement_logs: [],
    };
    render(<AccountSuccessDashboard />);
    for (const title of [
      "Health Distribution",
      "Health Trend",
      "Portfolio Breakdown",
      "Top Accounts by ARR",
      "Active Risk Alerts",
      "Upcoming Renewals",
    ])
      expect(screen.getByText(title)).toBeTruthy();
    expect(screen.getAllByText("Authorized account").length).toBeGreaterThan(0);
    expect(screen.getAllByText("$120K").length).toBeGreaterThan(0);
    expect(document.body.textContent).not.toMatch(/undefined|NaN| pts/);
    expect(screen.queryByTestId("projection-record-list")).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: /View activities/ }));
    expect(state.push).toHaveBeenCalledWith(
      "/workspace/work/account-success/engagement-log?scope=team&team=t1&entity=a1&workId=w1"
    );
  });
  it("does not turn unrelated record counts into business KPI values or invent accounts", () => {
    state.data = { accounts: [], summary: { totalEntities: 24, readinessScore: 90 } };
    render(<AccountSuccessDashboard />);
    expect(screen.getByText("No customer context yet")).toBeTruthy();
    expect(screen.getByRole("link", { name: "Review host connections" }).getAttribute("href")).toBe("/workspace/work/account-success/dashboard?scope=team&team=t1&workId=w1&entity=a1&stage=host-discovery");
    expect(screen.queryByText("Health Distribution")).toBeNull();
    expect(screen.queryByText("Renewals (60d)")).toBeNull();
    expect(screen.queryByRole("button", { name: /Log Activity|Create Task|Add Account/ })).toBeNull();
    expect(screen.queryByText("$24")).toBeNull();
    expect(screen.queryByText(/Acme|Globex/)).toBeNull();
  });
  it("shows unavailable renewal and health data without zero-valued charts", () => {
    state.data = { accounts: [{ id: "a1", name: "Partial account" }] };
    render(<AccountSuccessDashboard />);
    const renewal = screen.getByText("Renewals (60d)").closest("div");
    expect(renewal?.parentElement?.textContent).toContain("—");
    expect(screen.getByText("Renewal data unavailable")).toBeTruthy();
    expect(screen.getAllByText("Account health scores are not available yet.")).toHaveLength(2);
    expect(screen.getByText("Risk information is not available yet.")).toBeTruthy();
  });

});
