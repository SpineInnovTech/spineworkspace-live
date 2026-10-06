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
    fireEvent.click(screen.getByRole("button", { name: "Collapse My Work" }));
    expect(screen.queryByRole("link", { name: "Inbox" })).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Expand My Work" }));
    expect(screen.getByRole("link", { name: "Inbox" })).toBeTruthy();
    const icons = ["Home", "Inbox", "Approvals", "Founder overview"].map((name) =>
      screen.getByRole("link", { name }).querySelector("svg")?.getAttribute("class")
    );
    expect(new Set(icons).size).toBe(4);
  });

  it("renders the canonical shell groups in product order", () => {
    render(<IASidebar />);
    const headings = screen
      .getAllByRole("button")
      .map((b) => b.getAttribute("aria-label") ?? "")
      .filter((label) => /^(Expand|Collapse) /.test(label))
      .map((label) => label.replace(/^(Expand|Collapse) /, ""));
    expect(headings).toEqual([
      "My Work",
      "Communications",
      "Personal",
      "Work",
      "Platform",
      "Administration",
    ]);
  });

  it("shows the product-topology labels on every host", () => {
    render(<IASidebar />);
    fireEvent.click(screen.getByRole("button", { name: "Expand Communications" }));
    expect(screen.getByRole("link", { name: "Activity Feed" })).toBeTruthy();
    expect(screen.getByRole("link", { name: "Shared Documents" })).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Expand Personal" }));
    expect(screen.getByRole("link", { name: "Knowledge Base" })).toBeTruthy();
    expect(screen.getByRole("link", { name: "Brainstorming Sessions" })).toBeTruthy();
    expect(screen.getByRole("link", { name: "Activity" }).getAttribute("href")).toBe(
      "/workspace/personal/activity"
    );
    fireEvent.click(screen.getByRole("button", { name: "Expand Platform" }));
    expect(screen.getByRole("link", { name: "Connector Marketplace" }).getAttribute("href")).toBe(
      "/platform/connector-marketplace"
    );
    expect(screen.queryByRole("link", { name: "Connected Ecosystem" })).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Expand Administration" }));
    expect(screen.getByRole("link", { name: "Paywall" }).getAttribute("href")).toBe(
      "/admin/paywall"
    );
    expect(screen.getByRole("link", { name: "Admin" }).getAttribute("href")).toBe("/admin");
    expect(screen.queryByRole("link", { name: "Plan & Usage" })).toBeNull();
  });

  it("Work shows Base Work first, then the projection's registered views", () => {
    render(<IASidebar />);
    expect(screen.getByRole("link", { name: "All Work" }).getAttribute("href")).toBe(
      "/workspace/my-work"
    );
    const work = screen.getByRole("region", { name: "Work" });
    const names = Array.from(work.querySelectorAll("a")).map((a) => a.textContent);
    expect(names[0]).toBe("All Work");
    expect(names).toContain("Founder overview");
  });

  it("a new user (no projection yet) still gets the full shell with Base Work", () => {
    state.resolved = false;
    render(<IASidebar />);
    expect(screen.getByRole("link", { name: "All Work" })).toBeTruthy();
    expect(screen.getByRole("link", { name: "Inbox" })).toBeTruthy();
    expect(screen.getByText("Resolving work views…")).toBeTruthy();
    expect(screen.getByRole("button", { name: "Expand Platform" })).toBeTruthy();
  });
});
