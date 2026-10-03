// @vitest-environment jsdom

import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { IASidebar } from "./ia-sidebar";

const state = vi.hoisted(() => ({
  pathname: "/workspace/work/founder/dashboard",
  resolved: true,
}));
vi.mock("next/navigation", () => ({ usePathname: () => state.pathname }));
vi.mock("@/components/providers/department-provider", () => ({
  useDepartment: () => ({
    department: { slug: "founder", name: "Founder", color: "#0176d3" },
    isDepartmentResolved: state.resolved,
    profile: state.resolved ? {
      projectionId: "founder",
      navigation: {
        common: [
          { id: "home", label: "Home", href: "/workspace/home", group: "home" },
          { id: "inbox", label: "Inbox", href: "/workspace/inbox", group: "my-work" },
          { id: "approvals", label: "Approvals", href: "/workspace/approvals", group: "my-work" },
        ],
        work: [{ id: "overview", label: "Founder overview", path: "dashboard" }],
        ecosystem: [],
        platform: [],
      },
    } : null,
  }),
}));

afterEach(() => { cleanup(); state.resolved = true; });

describe("option-1 navigation", () => {
  it("keeps authorized destinations named and the current page identifiable when compact", () => {
    render(<IASidebar compact />);
    expect(screen.getByRole("link", { name: "Home" }).getAttribute("href")).toBe("/workspace/home");
    expect(screen.getByRole("link", { name: "Inbox" })).toBeTruthy();
    expect(screen.getByRole("link", { name: "Founder overview" }).getAttribute("aria-current")).toBe("page");
    expect(screen.queryByRole("link", { name: "Administration" })).toBeNull();
  });

  it("lets users quiet a navigation group without losing its destinations", () => {
    render(<IASidebar />);
    expect(screen.getByText("SpineWorkspace")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Collapse Work" }));
    expect(screen.queryByRole("link", { name: "Inbox" })).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Expand Work" }));
    expect(screen.getByRole("link", { name: "Inbox" })).toBeTruthy();
    const icons = ["Home", "Inbox", "Approvals", "Founder overview"].map((name) =>
      screen.getByRole("link", { name }).querySelector("svg")?.getAttribute("class")
    );
    expect(new Set(icons).size).toBe(4);
  });

  it("shows the same common sidebar labels plus Connected Ecosystem, Admin, and Paywall", () => {
    render(<IASidebar />);
    fireEvent.click(screen.getByRole("button", { name: "Expand Communications" }));
    expect(screen.getByRole("link", { name: "Activity Feed" })).toBeTruthy();
    expect(screen.getByRole("link", { name: "Documents Shared" })).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Expand Personal" }));
    expect(screen.getByRole("link", { name: "Knowledge Base" })).toBeTruthy();
    expect(screen.getByRole("link", { name: "Brainstorming Sessions" })).toBeTruthy();
    expect(screen.getByRole("link", { name: "My Activity" })).toBeTruthy();
    expect(screen.getByRole("link", { name: "My Work" }).getAttribute("href")).toBe("/workspace/my-work");
    expect(screen.queryByRole("button", { name: "Expand Work" })).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Expand Platform" }));
    expect(screen.getByRole("link", { name: "Connected Ecosystem" }).getAttribute("href")).toBe(
      "/platform/connected-ecosystem"
    );
    expect(screen.queryByRole("link", { name: "Connector Marketplace" })).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Expand Administration" }));
    expect(screen.getByRole("link", { name: "Plan & Usage" }).getAttribute("href")).toBe(
      "/admin/plan-usage"
    );
    expect(screen.getByRole("link", { name: "Paywall" }).getAttribute("href")).toBe(
      "/admin/paywall"
    );
    expect(screen.getByRole("link", { name: "Admin" }).getAttribute("href")).toBe("/admin");
  });
});
