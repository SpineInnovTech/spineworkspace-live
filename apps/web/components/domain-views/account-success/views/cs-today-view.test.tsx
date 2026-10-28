// @vitest-environment jsdom
import { beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import type { ReactNode } from "react";

const view = vi.hoisted(() => ({ data: null as Record<string, unknown> | null }));
vi.mock("@/lib/hooks/use-hydrate-projection", () => ({
  useHydrateProjection: () => ({ data: view.data, loading: false }),
}));
vi.mock("next/navigation", () => ({
  usePathname: () => "/workspace/work/account-success/cs-today",
  useSearchParams: () =>
    new URLSearchParams("scope=team&team=allowed-team&entity=account-1&workId=work-1"),
}));
vi.mock("next/link", () => ({
  default: ({ children, ...props }: { children: ReactNode; href: string }) => (
    <a {...props}>{children}</a>
  ),
}));
import { CSTodayView } from "./cs-today-view";

beforeEach(() => {
  cleanup();
  view.data = null;
});

describe("Recovered Customer Success Today", () => {
  it("retains the operational regions without claiming an empty portfolio is healthy", () => {
    render(<CSTodayView />);
    for (const name of [
      "Customer Success Today",
      "Insights for Today",
      "Action Queue",
      "Account Health Overview",
      "Priority Actions",
    ])
      expect(screen.getByRole("heading", { name })).toBeTruthy();
    expect(screen.getByText("No accounts in this projection")).toBeTruthy();
    expect(screen.getByText("Account health coverage incomplete")).toBeTruthy();
    expect(screen.getByText("Renewal timing unavailable")).toBeTruthy();
    expect(
      screen.queryByText(/All accounts are above|No critical accounts in this projection/)
    ).toBeNull();
    expect(screen.getByText(/A proposal does not confirm execution/)).toBeTruthy();
  });

  it("renders supplied facts and zero-valued metrics, and preserves work context for governed review", () => {
    view.data = {
      accounts: [
        {
          id: "account-1",
          name: "Northstar",
          metadata: { healthScore: 42, accountStatus: "Active", daysToRenewal: 10 },
        },
      ],
      tasks: [{ id: "task-1", status: "Open" }],
      metricValues: { averageHealth: 0, positiveSentimentRate: 0 },
      signals: [{ id: "signal-1", title: "Renewal evidence needed", severity: "high" }],
      twinContext: {
        recent_proposals: [
          { id: "proposal-1", title: "Prepare the renewal plan", status: "pending" },
        ],
      },
      execution_receipts: [
        { id: "execution-1", title: "Previous delivery", status: "provider_acknowledged" },
      ],
    };
    render(<CSTodayView />);
    expect(screen.getAllByText("0%")).toHaveLength(2);
    expect(screen.getByText("Prepare the renewal plan")).toBeTruthy();
    expect(screen.getByText("Provider acknowledged")).toBeTruthy();
    expect(screen.queryByText(/reconciled|successfully executed/i)).toBeNull();
    const links = screen.getAllByRole("link", { name: "Review in Twin" });
    for (const link of links) {
      const target = new URL(link.getAttribute("href")!, "https://app.invalid");
      expect(target.pathname).toBe("/workspace/work/account-success/cs-today");
      expect(target.searchParams.get("mode")).toBe("twin");
      expect(target.searchParams.get("scope")).toBe("team");
      expect(target.searchParams.get("team")).toBe("allowed-team");
      expect(target.searchParams.get("entity")).toBe("account-1");
      expect(target.searchParams.get("workId")).toBe("work-1");
    }
    expect(screen.queryByRole("button", { name: /approve|execute/i })).toBeNull();
  });
});
