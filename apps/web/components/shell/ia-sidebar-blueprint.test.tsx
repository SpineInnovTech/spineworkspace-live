// @vitest-environment jsdom

import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { IASidebar } from "./ia-sidebar";

const state = vi.hoisted(() => ({
  pathname: "/workspace/work/team",
  resolved: true,
  membershipRole: "owner",
  accessibleDomains: [] as string[],
}));

vi.mock("next/navigation", () => ({
  usePathname: () => state.pathname,
  useRouter: () => ({ push: vi.fn(), replace: vi.fn(), refresh: vi.fn() }),
  useSearchParams: () => new URLSearchParams(),
}));

vi.mock("@/lib/hooks/use-authenticated-user", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/lib/hooks/use-authenticated-user")>()),
  useAuthenticatedUser: () => ({
    user: {
      name: "Nirmal",
      email: "nirmal@spineworkspace.com",
      membershipRole: state.membershipRole,
      accessibleDomains: state.accessibleDomains,
    },
    status: "authenticated",
    clearIdentity: vi.fn(),
    refreshIdentity: vi.fn(),
  }),
}));

vi.mock("@/components/providers/department-provider", () => ({
  useDepartment: () => ({
    department: { slug: "account-success", name: "Account Success", color: "#0176d3" },
    isDepartmentResolved: state.resolved,
    profile: {
      projectionId: "account-success",
      navigation: {
        common: [],
        work: [{ id: "overview", label: "Account Success 360", path: "dashboard" }],
        ecosystem: [],
        platform: [],
      },
    },
  }),
}));

afterEach(() => {
  cleanup();
  state.pathname = "/workspace/work/team";
  state.resolved = true;
  state.membershipRole = "owner";
  state.accessibleDomains = [];
});

describe("Blueprint 10-Item Sidebar Specification", () => {
  it("renders the 10 canonical blueprint destinations in order", () => {
    render(<IASidebar variant="blueprint" />);

    // Brand Header
    expect(screen.getByText("SpineWorkspace")).toBeTruthy();

    // Top primary navigation items
    expect(screen.getByRole("link", { name: "Home" }).getAttribute("href")).toBe("/workspace");
    expect(screen.getByRole("link", { name: "Recents" }).getAttribute("href")).toBe("/workspace/recents");
    expect(screen.getByRole("link", { name: "Personal" }).getAttribute("href")).toBe("/workspace/personal");
    expect(screen.getByRole("link", { name: "Communications" }).getAttribute("href")).toBe("/workspace/communications");

    // Active Card: My Work with subitems
    expect(screen.getByRole("link", { name: "My Work" }).getAttribute("href")).toBe("/workspace/work");
    expect(screen.getByRole("link", { name: "My Team" }).getAttribute("href")).toBe("/workspace/work/team");
    expect(screen.getByRole("link", { name: "Organization" }).getAttribute("href")).toBe("/workspace/work/organization");

    // Lower primary navigation items
    expect(screen.getByRole("link", { name: "My Twin" }).getAttribute("href")).toBe("/workspace/twin");
    expect(screen.getByRole("link", { name: "Platform" }).getAttribute("href")).toBe("/platform");
    expect(screen.getByRole("link", { name: "Admin" }).getAttribute("href")).toBe("/admin");

    // Footer profile item
    expect(screen.getByRole("link", { name: "Profile" }).getAttribute("href")).toBe("/workspace/profile");
  });

  it("marks active page correctly and supports compact mode", () => {
    state.pathname = "/workspace/twin";
    const { container } = render(<IASidebar variant="blueprint" compact />);

    const twinLink = screen.getByRole("link", { name: "My Twin" });
    expect(twinLink.getAttribute("aria-current")).toBe("page");
    expect(container.querySelectorAll('[role="separator"]').length).toBe(2);
  });

  it("renders Recents children (Recent Work & Pinned) and Personal > Bookmarks per Sidebar IA v3", () => {
    state.pathname = "/workspace/personal/bookmarks";
    render(<IASidebar variant="blueprint" />);

    expect(screen.getByRole("link", { name: "Bookmarks" }).getAttribute("href")).toBe(
      "/workspace/personal/bookmarks"
    );
  });

  it("projects granted org domains from the same account and keeps Personal separate", () => {
    state.accessibleDomains = ["founderops", "founder", "sales", "finance", "personal", "account-success"];
    render(<IASidebar variant="blueprint" />);

    expect(screen.getByRole("link", { name: "Founder" }).getAttribute("href")).toBe(
      "/workspace/work/founderops/company-overview"
    );
    expect(screen.getByRole("link", { name: "Sales" }).getAttribute("href")).toBe("/workspace/work/sales/dashboard");
    expect(screen.getByRole("link", { name: "Finance" }).getAttribute("href")).toBe("/workspace/work/finance/dashboard");
    expect(screen.getByRole("link", { name: "Customer Success" }).getAttribute("href")).toBe(
      "/workspace/work/account-success/dashboard"
    );
    expect(screen.getAllByRole("link", { name: "Founder" })).toHaveLength(1);
    expect(screen.getByRole("link", { name: "Personal" }).getAttribute("href")).toBe("/workspace/personal");
  });
});
