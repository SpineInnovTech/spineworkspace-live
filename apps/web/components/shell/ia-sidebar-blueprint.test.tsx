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

  it.each([false, true])("exposes Connect apps without expanding Platform (compact=%s)", (compact) => {
    render(<IASidebar compact={compact} />);
    expect(screen.getByRole("link", { name: "Connect apps" }).getAttribute("href")).toBe("/platform/connector-marketplace");
    expect(screen.queryByRole("link", { name: "Connector Marketplace" })).toBeNull();
  });

  it("marks active page correctly and supports compact mode", () => {
    state.pathname = "/workspace/twin";
    const { container } = render(<IASidebar variant="blueprint" compact />);

    const twinLink = screen.getByRole("link", { name: "My Twin" });
    expect(twinLink.getAttribute("aria-current")).toBe("page");
    expect(container.querySelectorAll('[role="separator"]').length).toBe(2);
  });

  it("renders Recents [7 items] with canonical items and badge counts, and Personal [4 items]", () => {
    state.pathname = "/workspace/personal";
    render(<IASidebar variant="blueprint" />);

    // Recents [7 items]
    expect(screen.getByRole("link", { name: /Inbox/i }).getAttribute("href")).toBe("/workspace/inbox");
    expect(screen.getByRole("link", { name: /Tasks/i }).getAttribute("href")).toBe("/workspace/tasks");
    expect(screen.getByRole("link", { name: /My Queue/i }).getAttribute("href")).toBe("/workspace/queue");
    expect(screen.getByRole("link", { name: /Approvals/i }).getAttribute("href")).toBe("/workspace/approvals");
    expect(screen.getByRole("link", { name: /Notifications/i }).getAttribute("href")).toBe("/workspace/notifications");
    expect(screen.getByRole("link", { name: /Recent Work/i }).getAttribute("href")).toBe("/workspace/recent-work");
    expect(screen.getByRole("link", { name: /Favorites/i }).getAttribute("href")).toBe("/workspace/favorites");

    // Personal [4 items] - strictly 4 items, Bookmarks removed
    expect(screen.getByRole("link", { name: "Notes" }).getAttribute("href")).toBe("/workspace/personal/notes");
    expect(screen.getByRole("link", { name: "Knowledge Base" }).getAttribute("href")).toBe("/workspace/personal/knowledge");
    expect(screen.getByRole("link", { name: "Brainstorming Sessions" }).getAttribute("href")).toBe("/workspace/personal/brainstorming");
    expect(screen.getByRole("link", { name: "Activity" }).getAttribute("href")).toBe("/workspace/personal/activity");
    expect(screen.queryByRole("link", { name: "Bookmarks" })).toBeNull();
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

  it("renders Platform [6 items] and Administration [8 items] in canonical blueprint parity", () => {
    state.pathname = "/platform";
    render(<IASidebar />);

    // Platform [6 items]
    expect(screen.getByRole("link", { name: "Integrations Manager" }).getAttribute("href")).toBe("/platform/integration-manager");
    expect(screen.getByRole("link", { name: "Connector Marketplace" }).getAttribute("href")).toBe("/platform/connector-marketplace");
    expect(screen.getByRole("link", { name: "Activation Hub" }).getAttribute("href")).toBe("/platform/activation-hub");
    expect(screen.getByRole("link", { name: "Capability Manager" }).getAttribute("href")).toBe("/platform/capability-manager");
    expect(screen.getByRole("link", { name: "Pipelines" }).getAttribute("href")).toBe("/platform/pipelines");
    expect(screen.getByRole("link", { name: "Observability" }).getAttribute("href")).toBe("/platform/observability");

    // Administration [8 items]
    fireEvent.click(screen.getByRole("button", { name: "Expand Admin" }));
    expect(screen.getByRole("link", { name: "Organizations" }).getAttribute("href")).toBe("/admin/organizations");
    expect(screen.getByRole("link", { name: "Users" }).getAttribute("href")).toBe("/admin/users");
    expect(screen.getByRole("link", { name: "Roles" }).getAttribute("href")).toBe("/admin/roles");
    expect(screen.getByRole("link", { name: "Permissions" }).getAttribute("href")).toBe("/admin/permissions");
    expect(screen.getByRole("link", { name: "Audit" }).getAttribute("href")).toBe("/admin/audit");
    expect(screen.getByRole("link", { name: "Billing" }).getAttribute("href")).toBe("/admin/billing");
    expect(screen.getByRole("link", { name: "Deployments" }).getAttribute("href")).toBe("/admin/deployments");
    expect(screen.getByRole("link", { name: "Security" }).getAttribute("href")).toBe("/admin/security");

    // My Work does NOT contain execution lists
    expect(screen.queryByText("Execution Lists")).toBeNull();
  });

  it("hands Integrations Manager to control-plane connections when origin is configured", () => {
    const prevOrigin = process.env.NEXT_PUBLIC_PLATFORM_ORIGIN;
    const prevUrl = process.env.NEXT_PUBLIC_PLATFORM_URL;
    process.env.NEXT_PUBLIC_PLATFORM_ORIGIN = "https://platform.example.com";
    delete process.env.NEXT_PUBLIC_PLATFORM_URL;
    state.pathname = "/platform";
    try {
      render(<IASidebar />);
      const im = screen.getByRole("link", { name: "Integrations Manager" });
      expect(im.getAttribute("href")).toBe("https://platform.example.com/integrate?view=connections");
      expect(im.getAttribute("target")).toBe("_blank");
      expect(im.getAttribute("rel")).toBe("noreferrer");
      expect(im.getAttribute("href")).not.toContain("view=mine");
    } finally {
      process.env.NEXT_PUBLIC_PLATFORM_ORIGIN = prevOrigin;
      process.env.NEXT_PUBLIC_PLATFORM_URL = prevUrl;
    }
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

    const links = Array.from(screen.getByTestId("authorized-domain-views-tree").querySelectorAll(":scope > ul > li > div > a"));
    const domainLabels = ["Founder", "Customer Success", "Sales", "Support", "Services", "Marketing", "Content", "Product & Engineering", "Human Resources", "Finance", "Revenue", "Legal", "Technical Account Success"];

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

  it("auto-expands Full-Parity v2 My Work views on domain routes and expands My Team / Organization sub-views", () => {
    state.pathname = "/workspace/work/account-success/dashboard";
    state.accessibleDomains = ["account-success"];
    render(<IASidebar variant="blueprint" />);

    const domainWorkTree = screen.getByTestId("domain-work-views-tree");
    expect(domainWorkTree).toBeTruthy();
    expect(screen.getByRole("link", { name: "CS Today" }).getAttribute("href")).toBe(
      "/workspace/work/account-success/cs-today"
    );
    expect(screen.getByRole("link", { name: "CSM Accounts Hub" }).getAttribute("href")).toBe(
      "/workspace/work/account-success/csm-accounts-hub"
    );
    expect(screen.getByRole("link", { name: "Risk Matrix" }).getAttribute("href")).toBe(
      "/workspace/work/account-success/risk-matrix"
    );

    fireEvent.click(screen.getByRole("button", { name: "Expand My Team Views" }));
    expect(screen.getByTestId("domain-team-views-tree")).toBeTruthy();
    expect(screen.getByRole("link", { name: "Success Plans" }).getAttribute("href")).toBe(
      "/workspace/work/account-success/team/success-plans"
    );

    fireEvent.click(screen.getByRole("button", { name: "Expand Organization Views" }));
    expect(screen.getByTestId("domain-org-views-tree")).toBeTruthy();
    expect(screen.getByRole("link", { name: "Strategic Objectives" }).getAttribute("href")).toBe(
      "/workspace/work/account-success/organization/strategic-objectives"
    );
  });
});
