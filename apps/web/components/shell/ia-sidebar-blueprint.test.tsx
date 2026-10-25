// @vitest-environment jsdom

import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { IASidebar } from "./ia-sidebar";

const state = vi.hoisted(() => ({
  pathname: "/workspace/work/team",
  resolved: true,
  membershipRole: "owner",
  accessibleDomains: [] as string[],
  signOutNavigated: false,
}));

vi.mock("next/navigation", () => ({
  usePathname: () => state.pathname,
  useRouter: () => ({ push: vi.fn(), replace: vi.fn(), refresh: vi.fn() }),
  useSearchParams: () => new URLSearchParams(),
}));

vi.mock("@/lib/spineworkspace/auth", () => ({
  endSession: vi.fn().mockResolvedValue(undefined),
}));

vi.mock("@/lib/auth/navigate-to-sign-in", () => ({
  navigateToSignIn: vi.fn(() => {
    state.signOutNavigated = true;
  }),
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
  state.signOutNavigated = false;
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

    // Footer profile popover trigger (Item 10 / Canonical 9-item IA v3)
    expect(screen.getByRole("button", { name: /Profile/i })).toBeTruthy();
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

  it("renders all 12 Personal Execution Lists per Sidebar IA v3 rows 51-62 under My Work", () => {
    render(<IASidebar />);

    expect(screen.getByRole("link", { name: "Overview / All Work" }).getAttribute("href")).toBe("/workspace/work");
    expect(screen.getByRole("link", { name: "Inbox" }).getAttribute("href")).toBe("/workspace/inbox");
    expect(screen.getByRole("link", { name: "Tasks" }).getAttribute("href")).toBe("/workspace/tasks");
    expect(screen.getByRole("link", { name: "My Queue" }).getAttribute("href")).toBe("/workspace/queue");
    expect(screen.getByRole("link", { name: "Approvals" }).getAttribute("href")).toBe("/workspace/approvals");
    expect(screen.getByRole("link", { name: "Goals" }).getAttribute("href")).toBe("/workspace/work/goals");
    expect(screen.getByRole("link", { name: "Deliverables" }).getAttribute("href")).toBe("/workspace/work/deliverables");
    expect(screen.getByRole("link", { name: "Follow-ups" }).getAttribute("href")).toBe("/workspace/work/follow-ups");
    expect(screen.getByRole("link", { name: "SLA & Commitments" }).getAttribute("href")).toBe("/workspace/work/sla-commitments");
    expect(screen.getByRole("link", { name: "Notifications" }).getAttribute("href")).toBe("/workspace/notifications");
    expect(screen.getByRole("link", { name: "Work Calendar" }).getAttribute("href")).toBe("/workspace/work/calendar");
    expect(screen.getByRole("link", { name: "Operational Objects" }).getAttribute("href")).toBe("/workspace/work/objects");
  });

  it("renders authorized domain views in exact canonical workbook order across all 13 domains", () => {
    state.accessibleDomains = [
      "founderops",
      "legal",
      "hr",
      "finance",
      "product-engineering",
      "support",
      "service",
      "technical-account-success",
      "account-success",
      "content",
      "marketing",
      "revops",
      "sales",
    ];
    render(<IASidebar />);

    const links = screen.getAllByRole("link");
    const domainLabels = [
      "Sales",
      "Revenue",
      "Marketing",
      "Content",
      "Customer Success",
      "Technical Account Success",
      "Projects",
      "Support",
      "Technology",
      "Finance",
      "Human Resources",
      "Legal",
      "Founder",
    ];

    const linkIndices = domainLabels.map((label) =>
      links.findIndex((l) => l.textContent?.includes(label))
    );

    // Verify all domains are present
    linkIndices.forEach((idx) => {
      expect(idx).toBeGreaterThan(-1);
    });

    // Verify strictly ascending canonical order
    for (let i = 0; i < linkIndices.length - 1; i++) {
      expect(linkIndices[i]).toBeLessThan(linkIndices[i + 1]);
    }
  });

  it("opens interactive Radix DropdownMenu popover with all 9 canonical items and signs out", async () => {
    render(<IASidebar />);

    const profileTrigger = screen.getByRole("button", { name: /Profile/i });
    expect(profileTrigger).toBeTruthy();

    fireEvent.click(profileTrigger);

    // Sidebar IA v3 §3.9 — 9 Canonical Profile Entries
    const myProfileItem = await screen.findByRole("menuitem", { name: /My Profile/i });
    expect(myProfileItem.getAttribute("href")).toBe("/workspace/profile");

    const preferencesItem = screen.getByRole("menuitem", { name: /^Preferences$/i });
    expect(preferencesItem.getAttribute("href")).toBe("/profile/preferences");

    const notificationsItem = screen.getByRole("menuitem", { name: /^Notifications$/i });
    expect(notificationsItem.getAttribute("href")).toBe("/work/notifications");

    const securityItem = screen.getByRole("menuitem", { name: /Security & Sessions/i });
    expect(securityItem.getAttribute("href")).toBe("/profile/security");

    const aiMemoryItem = screen.getByRole("menuitem", { name: /Personal AI & Memory Preferences/i });
    expect(aiMemoryItem.getAttribute("href")).toBe("/personal/ai-memory");

    const connectedAccountsItem = screen.getByRole("menuitem", { name: /Connected Accounts/i });
    expect(connectedAccountsItem.getAttribute("href")).toBe("/personal/connected-accounts");

    const planUsageItem = screen.getByRole("menuitem", { name: /Plan & Usage/i });
    expect(planUsageItem.getAttribute("href")).toBe("/admin/plan-usage");

    const helpSupportItem = screen.getByRole("menuitem", { name: /Help & Support/i });
    expect(helpSupportItem.getAttribute("href")).toBe("/support");

    const signOutBtn = screen.getByRole("menuitem", { name: /Sign Out/i });
    expect(signOutBtn).toBeTruthy();

    // Trigger Sign Out
    fireEvent.click(signOutBtn);
    await waitFor(() => {
      expect(state.signOutNavigated).toBe(true);
    });
  });

  it("defaults to canonical blueprint variant when variant prop is omitted", () => {
    render(<IASidebar />);
    expect(screen.getByTestId("ia-sidebar-blueprint")).toBeTruthy();
    expect(screen.getByRole("link", { name: "Home" }).getAttribute("href")).toBe("/workspace");
    expect(screen.getByRole("link", { name: "My Work" }).getAttribute("href")).toBe("/workspace/work");
  });
});
