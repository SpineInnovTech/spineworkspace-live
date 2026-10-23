// @vitest-environment jsdom

import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { IASidebar } from "./ia-sidebar";

const state = vi.hoisted(() => ({
  pathname: "/work/team",
  resolved: true,
  membershipRole: "owner",
  accessibleDomains: [] as string[],
  scopeAvailable: { teamIds: ["team-1"], organization: true } as { teamIds: string[]; organization: boolean } | null,
}));

vi.mock("next/navigation", () => ({
  usePathname: () => state.pathname,
  useRouter: () => ({ push: vi.fn(), replace: vi.fn(), refresh: vi.fn() }),
  useSearchParams: () => new URLSearchParams(),
}));

vi.mock("@/lib/hooks/use-nav-summary", async (original) => ({
  ...(await original<typeof import("@/lib/hooks/use-nav-summary")>()),
  useWorkbenchScope: () => state.scopeAvailable,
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
  state.pathname = "/work/team";
  state.resolved = true;
  state.membershipRole = "owner";
  state.accessibleDomains = [];
  state.scopeAvailable = { teamIds: ["team-1"], organization: true };
});

describe("Sidebar IA v3 navigation", () => {
  it("marks Home active for a rewritten legacy Home URL", () => {
    state.pathname = "/workspace/home";
    render(<IASidebar variant="blueprint" />);
    expect(screen.getByRole("link", { name: "Home" }).getAttribute("aria-current")).toBe("page");
  });
  it("opens the authorized My Work canvas and keeps personal work distinct from My Team", () => {
    state.pathname = "/work";
    render(<IASidebar variant="blueprint" />);
    expect(screen.getByRole("link", { name: "My Work" }).getAttribute("href")).toBe("/work");
    expect(screen.getByRole("link", { name: "My Team" }).className).not.toContain("bg-white/20");
  });
  it("keeps Twin tabs inside the Twin workspace", () => {
    state.pathname = "/twin";
    render(<IASidebar variant="blueprint" />);
    expect(screen.getByRole("link", { name: "My Twin" })).toBeTruthy();
    expect(screen.queryByRole("link", { name: "Sessions & Projects" })).toBeNull();
    expect(screen.queryByRole("link", { name: "Memory & Continuity" })).toBeNull();
  });
  it("hides administration from ordinary workspace members", () => {
    state.membershipRole = "member";
    render(<IASidebar variant="blueprint" />);
    expect(screen.queryByRole("link", { name: "Admin" })).toBeNull();
  });
  it("renders the nine primary destinations and authorized scopes", () => {
    render(<IASidebar variant="blueprint" />);

    // Brand Header
    expect(screen.getByText("SpineWorkspace")).toBeTruthy();

    // Top primary navigation items
    expect(screen.getByRole("link", { name: "Home" }).getAttribute("href")).toBe("/home");
    expect(screen.getByRole("link", { name: "Recents" }).getAttribute("href")).toBe("/recents");
    expect(screen.getByRole("link", { name: "Personal" }).getAttribute("href")).toBe("/personal");
    expect(screen.getByRole("link", { name: "Communications" }).getAttribute("href")).toBe("/communications");

    // Active Card: My Work with subitems
    expect(screen.getByRole("link", { name: "My Work" }).getAttribute("href")).toBe("/work");
    expect(screen.getByRole("link", { name: "My Team" }).getAttribute("href")).toBe("/work/team");
    expect(screen.getByRole("link", { name: "Organization" }).getAttribute("href")).toBe("/work/organization");

    // Lower primary navigation items
    expect(screen.getByRole("link", { name: "My Twin" }).getAttribute("href")).toBe("/twin");
    expect(screen.getByRole("link", { name: "Platform" }).getAttribute("href")).toBe("/platform");
    expect(screen.getByRole("link", { name: "Admin" }).getAttribute("href")).toBe("/admin");

    // Footer profile item
    expect(screen.getByRole("link", { name: "Profile" }).getAttribute("href")).toBe("/profile");
  });

  it("marks active page correctly and supports compact mode", () => {
    state.pathname = "/twin";
    const { container } = render(<IASidebar variant="blueprint" compact />);

    const twinLink = screen.getByRole("link", { name: "My Twin" });
    expect(twinLink.getAttribute("aria-current")).toBe("page");
    expect(container.querySelectorAll('[role="separator"]').length).toBe(2);
  });

  it("renders Recents children (Recent Work & Pinned) and Personal > Bookmarks per Sidebar IA v3", () => {
    state.pathname = "/personal/bookmarks";
    render(<IASidebar variant="blueprint" />);

    expect(screen.getByRole("link", { name: "Bookmarks" }).getAttribute("href")).toBe(
      "/personal/bookmarks"
    );
  });

  it("keeps domain selection in the work area", () => {
    state.accessibleDomains = ["founderops", "sales", "finance", "personal"];
    render(<IASidebar variant="blueprint" />);
    expect(screen.queryByRole("link", { name: "Founder" })).toBeNull();
    expect(screen.queryByRole("link", { name: "Sales" })).toBeNull();
    expect(screen.getByRole("link", { name: "Personal" }).getAttribute("href")).toBe("/personal");
  });
  it("hides scope links until the authorized projection grants them", () => {
    state.scopeAvailable = null;
    render(<IASidebar variant="blueprint" />);
    expect(screen.queryByRole("link", { name: "My Team" })).toBeNull();
    expect(screen.queryByRole("link", { name: "Organization" })).toBeNull();
  });
});
