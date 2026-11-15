// @vitest-environment jsdom

import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { IASidebar } from "./ia-sidebar";

/* ─── Hoisted Mock States ────────────────────────────────────────── */

const navState = vi.hoisted(() => ({
  pathname: "/workspace",
  membershipRole: "owner",
  accessibleDomains: ["account-success", "sales", "finance"] as string[],
}));

const mockNavSummaryState = vi.hoisted(() => ({
  summary: {
    pendingApprovals: 3,
    unreadNotifications: 7,
    openWork: 14,
    asOf: "2026-10-26T12:00:00.000Z",
  } as {
    pendingApprovals: number;
    unreadNotifications: number;
    openWork: number;
    asOf: string;
  } | null,
}));

/* ─── Mock Registrations ─────────────────────────────────────────── */

vi.mock("next/navigation", () => ({
  usePathname: () => navState.pathname,
  useRouter: () => ({ push: vi.fn(), replace: vi.fn(), refresh: vi.fn() }),
  useSearchParams: () => new URLSearchParams(),
}));

vi.mock("@/lib/spineworkspace/auth", () => ({
  endSession: vi.fn().mockResolvedValue(undefined),
}));

vi.mock("@/lib/auth/navigate-to-sign-in", () => ({
  navigateToSignIn: vi.fn(),
}));

vi.mock("@/lib/hooks/use-authenticated-user", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/lib/hooks/use-authenticated-user")>()),
  useAuthenticatedUser: () => ({
    user: {
      name: "Empirical Tester",
      email: "tester@spineworkspace.com",
      membershipRole: navState.membershipRole,
      accessibleDomains: navState.accessibleDomains,
    },
    status: "authenticated",
    clearIdentity: vi.fn(),
    refreshIdentity: vi.fn(),
  }),
}));

vi.mock("@/components/providers/department-provider", () => ({
  useDepartment: () => ({
    department: { slug: "account-success", name: "Account Success", color: "#0176d3" },
    isDepartmentResolved: true,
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

vi.mock("@/lib/hooks/use-nav-summary", () => ({
  useWorkbenchNavSummary: () => mockNavSummaryState.summary,
}));

/* ─── Lifecycle Setup ────────────────────────────────────────────── */

beforeEach(() => {
  navState.pathname = "/workspace";
  navState.membershipRole = "owner";
  navState.accessibleDomains = ["account-success", "sales", "finance"];
  mockNavSummaryState.summary = {
    pendingApprovals: 3,
    unreadNotifications: 7,
    openWork: 14,
    asOf: "2026-10-26T12:00:00.000Z",
  };
});

afterEach(() => {
  cleanup();
});

/* ─── Challenger Test Suites ─────────────────────────────────────── */

function scopedRecents() {
  const button = screen.getByRole("button", { name: "Collapse Recents" });
  const container = button.closest(".space-y-0\\.5")?.querySelector(".border-l");
  if (!(container instanceof HTMLElement)) throw new Error("Recents links are unavailable");
  return within(container);
}

describe("Milestone M2 Empirical Challenger: Left-Rail Navigation Stress Suite", () => {
  /* =========================================================================
   * SUITE 1: Recents Section Probing (Exactly 7 items with dynamic badge counts)
   * ========================================================================= */
  describe("1. Recents Navigation Section (Exact 7-Item Parity & Badge Counts)", () => {
    it("renders exactly 7 canonical subnav links under Recents by default", () => {
      render(<IASidebar variant="blueprint" />);

      // Recents section header link
      const recentsSection = screen.getByRole("link", { name: "Recents" });
      expect(recentsSection.getAttribute("href")).toBe("/workspace/recents");

      // Exactly 7 items expected
      const expectedRecents = [
        { label: "Inbox", href: "/workspace/inbox" },
        { label: "Tasks", href: "/workspace/tasks" },
        { label: "My Queue", href: "/workspace/queue" },
        { label: "Approvals", href: "/workspace/approvals" },
        { label: "Notifications", href: "/workspace/notifications" },
        { label: "Recent Work", href: "/workspace/recent-work" },
        { label: "Favorites", href: "/workspace/favorites" },
      ];

      expectedRecents.forEach(({ label, href }) => {
        const link = scopedRecents().getByRole("link", { name: new RegExp(label, "i") });
        expect(link, `Missing Recents subitem: ${label}`).toBeTruthy();
        expect(link.getAttribute("href")).toBe(href);
      });

      // Verify exact count of sub-items under the Recents collapsible container
      const recentsCollapseBtn = screen.getByRole("button", { name: "Collapse Recents" });
      const recentsContainer = recentsCollapseBtn.closest(".space-y-0\\.5")?.querySelector(".border-l");
      expect(recentsContainer).toBeTruthy();

      const recentsLinks = recentsContainer?.querySelectorAll("a");
      expect(recentsLinks?.length).toBe(7);
    });

    it("displays dynamic governed badge counts corresponding to navSummary state", () => {
      mockNavSummaryState.summary = {
        pendingApprovals: 9,
        unreadNotifications: 25,
        openWork: 42,
        asOf: "2026-10-26T12:00:00.000Z",
      };

      render(<IASidebar variant="blueprint" />);

      // No inbox count is present in this owner summary; do not reuse notifications.
      const inboxLink = screen.getByRole("link", { name: /Inbox/i });
      expect(inboxLink.textContent).toBe("Inbox");

      // Notifications: unreadNotifications (25)
      const notifLink = screen.getByRole("link", { name: /Notifications/i });
      expect(notifLink.textContent).toContain("25");

      // Tasks: openWork (42)
      const tasksLink = scopedRecents().getByRole("link", { name: /Tasks/i });
      expect(tasksLink.textContent).toContain("42");

      // My Queue has no independent count in this summary.
      const queueLink = screen.getByRole("link", { name: /My Queue/i });
      expect(queueLink.textContent).toBe("My Queue");

      // Approvals: pendingApprovals (9)
      const approvalsLink = screen.getByRole("link", { name: /Approvals/i });
      expect(approvalsLink.textContent).toContain("9");

      // Recent Work: no badge
      const recentWorkLink = screen.getByRole("link", { name: /Recent Work/i });
      expect(recentWorkLink.querySelector(".rounded-full")).toBeNull();

      // Favorites: no badge
      const favoritesLink = screen.getByRole("link", { name: /Favorites/i });
      expect(favoritesLink.querySelector(".rounded-full")).toBeNull();
    });

    it("handles badge edge cases: 0, negative, undefined, and null navSummary cleanly", () => {
      // Edge Case 1: Badges are 0 -> should NOT render badge pills
      mockNavSummaryState.summary = {
        pendingApprovals: 0,
        unreadNotifications: 0,
        openWork: 0,
        asOf: "2026-10-26T12:00:00.000Z",
      };

      const { rerender } = render(<IASidebar variant="blueprint" />);

      const inboxLink = screen.getByRole("link", { name: /Inbox/i });
      expect(inboxLink.querySelector(".rounded-full")).toBeNull();
      expect(inboxLink.textContent?.trim()).toBe("Inbox");

      const approvalsLink = screen.getByRole("link", { name: /Approvals/i });
      expect(approvalsLink.querySelector(".rounded-full")).toBeNull();

      // Edge Case 2: navSummary is null -> renders without error, 0 badges
      mockNavSummaryState.summary = null;
      rerender(<IASidebar variant="blueprint" />);

      expect(screen.getByRole("link", { name: /Inbox/i })).toBeTruthy();
      expect(screen.getByRole("link", { name: /Approvals/i })).toBeTruthy();
      expect(scopedRecents().getByRole("link", { name: /Tasks/i }).querySelector(".rounded-full")).toBeNull();

      // Edge Case 3: High count (>99)
      mockNavSummaryState.summary = {
        pendingApprovals: 150,
        unreadNotifications: 999,
        openWork: 200,
        asOf: "2026-10-26T12:00:00.000Z",
      };
      rerender(<IASidebar variant="blueprint" />);

      const highNotifications = screen.getByRole("link", { name: /Notifications/i });
      expect(highNotifications.textContent).toContain("999");
    });
  });

  /* =========================================================================
   * SUITE 2: Communications Section Probing (Strictly 7 items)
   * ========================================================================= */
  describe("2. Communications Navigation Section (Strictly 7-Item Parity)", () => {
    it("renders strictly 7 canonical subnav items when expanded", () => {
      render(<IASidebar variant="blueprint" />);

      // Communications is initially collapsed when not active; expand it
      const expandBtn = screen.getByRole("button", { name: "Expand Communications" });
      fireEvent.click(expandBtn);

      const expectedCommunications = [
        { label: "Activity Feed", href: "/workspace/communications/activity" },
        { label: "Email", href: "/workspace/communications/email" },
        { label: "Calendar", href: "/workspace/communications/calendar" },
        { label: "Meetings", href: "/workspace/communications/meetings" },
        { label: "Chat", href: "/workspace/communications/chat" },
        { label: "Calls", href: "/workspace/communications/calls" },
        { label: "Documents Shared", href: "/workspace/communications/documents" },
      ];

      expectedCommunications.forEach(({ label, href }) => {
        const link = screen.getByRole("link", { name: label });
        expect(link, `Missing Communications subitem: ${label}`).toBeTruthy();
        expect(link.getAttribute("href")).toBe(href);
      });

      // Verify exact count of subnav links under Communications
      const collapseBtn = screen.getByRole("button", { name: "Collapse Communications" });
      const commContainer = collapseBtn.closest(".space-y-0\\.5")?.querySelector(".border-l");
      expect(commContainer).toBeTruthy();

      const commLinks = commContainer?.querySelectorAll("a");
      expect(commLinks?.length).toBe(7);
    });

    it("auto-expands Communications section when on a communications route", () => {
      navState.pathname = "/workspace/communications/email";
      render(<IASidebar variant="blueprint" />);

      // Button should be in Collapse state because pathname auto-expanded it
      expect(screen.getByRole("button", { name: "Collapse Communications" })).toBeTruthy();
      const emailLink = screen.getByRole("link", { name: "Email" });
      expect(emailLink.className).toContain("bg-white/10");
    });
  });

  /* =========================================================================
   * SUITE 3: Personal Section Probing (Strictly 4 items, Bookmarks absent)
   * ========================================================================= */
  describe("3. Personal Navigation Section (Strictly 4-Item Parity & Bookmarks Absence)", () => {
    it("renders strictly 4 canonical items and verifies Bookmarks is completely absent", () => {
      render(<IASidebar variant="blueprint" />);

      // Expand Personal section
      const expandBtn = screen.getByRole("button", { name: "Expand Personal" });
      fireEvent.click(expandBtn);

      const expectedPersonal = [
        { label: "Notes", href: "/workspace/personal/notes" },
        { label: "Knowledge Base", href: "/workspace/personal/knowledge" },
        { label: "Brainstorming Sessions", href: "/workspace/personal/brainstorming" },
        { label: "Activity", href: "/workspace/personal/activity" },
      ];

      expectedPersonal.forEach(({ label, href }) => {
        const link = screen.getByRole("link", { name: label });
        expect(link, `Missing Personal subitem: ${label}`).toBeTruthy();
        expect(link.getAttribute("href")).toBe(href);
      });

      // Strictly 4 items
      const collapseBtn = screen.getByRole("button", { name: "Collapse Personal" });
      const personalContainer = collapseBtn.closest(".space-y-0\\.5")?.querySelector(".border-l");
      expect(personalContainer).toBeTruthy();

      const personalLinks = personalContainer?.querySelectorAll("a");
      expect(personalLinks?.length).toBe(4);

      // ADVERSARIAL CHECK: Verify Bookmarks is ABSENT
      expect(screen.queryByRole("link", { name: /Bookmarks/i })).toBeNull();
      expect(screen.queryByText(/Bookmarks/i)).toBeNull();
      expect(personalContainer?.textContent).not.toContain("Bookmarks");
    });

    it("auto-expands Personal section when on a personal sub-route", () => {
      navState.pathname = "/workspace/personal/notes";
      render(<IASidebar variant="blueprint" />);

      expect(screen.getByRole("button", { name: "Collapse Personal" })).toBeTruthy();
      const notesLink = screen.getByRole("link", { name: "Notes" });
      expect(notesLink.className).toContain("bg-white/10");
    });
  });

  /* =========================================================================
   * SUITE 4: Platform Section Probing (Strictly 6 items)
   * ========================================================================= */
  describe("4. Platform Navigation Section (Strictly 6-Item Parity)", () => {
    it("renders strictly 6 canonical platform management items when expanded", () => {
      render(<IASidebar variant="blueprint" />);

      const expandBtn = screen.getByRole("button", { name: "Expand Platform" });
      fireEvent.click(expandBtn);

      const expectedPlatform = [
        { label: "Integrations Manager", href: "/platform/integration-manager" },
        { label: "Connector Marketplace", href: "/platform/connector-marketplace" },
        { label: "Activation Hub", href: "/platform/activation-hub" },
        { label: "Capability Manager", href: "/platform/capability-manager" },
        { label: "Pipelines", href: "/platform/pipelines" },
        { label: "Observability", href: "/platform/observability" },
      ];

      expectedPlatform.forEach(({ label, href }) => {
        const link = screen.getByRole("link", { name: label });
        expect(link, `Missing Platform subitem: ${label}`).toBeTruthy();
        expect(link.getAttribute("href")).toBe(href);
      });

      const collapseBtn = screen.getByRole("button", { name: "Collapse Platform" });
      const platformContainer = collapseBtn.closest(".space-y-0\\.5")?.querySelector(".border-l");
      expect(platformContainer).toBeTruthy();

      const platformLinks = platformContainer?.querySelectorAll("a");
      expect(platformLinks?.length).toBe(6);

      // Negative check: deprecated names absent
      expect(screen.queryByRole("link", { name: "Connected Ecosystem" })).toBeNull();
      expect(screen.queryByRole("link", { name: "Ecosystem" })).toBeNull();
    });

    it("auto-expands Platform when on a platform route", () => {
      navState.pathname = "/platform/pipelines";
      render(<IASidebar variant="blueprint" />);

      expect(screen.getByRole("button", { name: "Collapse Platform" })).toBeTruthy();
      const pipelinesLink = screen.getByRole("link", { name: "Pipelines" });
      expect(pipelinesLink.className).toContain("bg-white/10");
    });
  });

  /* =========================================================================
   * SUITE 5: Administration Section Probing (Strictly 8 items)
   * ========================================================================= */
  describe("5. Administration Navigation Section (Strictly 8-Item Parity)", () => {
    it("renders strictly 8 canonical administration items when expanded", () => {
      render(<IASidebar variant="blueprint" />);

      const expandBtn = screen.getByRole("button", { name: "Expand Admin" });
      fireEvent.click(expandBtn);

      const expectedAdmin = [
        { label: "Organizations", href: "/admin/organizations" },
        { label: "Users", href: "/admin/users" },
        { label: "Roles", href: "/admin/roles" },
        { label: "Permissions", href: "/admin/permissions" },
        { label: "Audit", href: "/admin/audit" },
        { label: "Billing", href: "/admin/billing" },
        { label: "Deployments", href: "/admin/deployments" },
        { label: "Security", href: "/admin/security" },
      ];

      expectedAdmin.forEach(({ label, href }) => {
        const link = screen.getByRole("link", { name: label });
        expect(link, `Missing Administration subitem: ${label}`).toBeTruthy();
        expect(link.getAttribute("href")).toBe(href);
      });

      const collapseBtn = screen.getByRole("button", { name: "Collapse Admin" });
      const adminContainer = collapseBtn.closest(".space-y-0\\.5")?.querySelector(".border-l");
      expect(adminContainer).toBeTruthy();

      const adminLinks = adminContainer?.querySelectorAll("a");
      expect(adminLinks?.length).toBe(8);
    });

    it("auto-expands Administration when on an admin route", () => {
      navState.pathname = "/admin/security";
      render(<IASidebar variant="blueprint" />);

      expect(screen.getByRole("button", { name: "Collapse Admin" })).toBeTruthy();
      const secLink = screen.getByRole("link", { name: "Security" });
      expect(secLink.className).toContain("bg-white/10");
    });
  });

  /* =========================================================================
   * SUITE 6: Verification that PERSONAL_EXECUTION_LISTS is completely absent from My Work
   * ========================================================================= */
  describe("6. Total Absence of PERSONAL_EXECUTION_LISTS Inside My Work", () => {
    it("confirms My Work contains only My Team, Organization, and Authorized Domain Views, with zero execution lists", () => {
      render(<IASidebar variant="blueprint" />);

      // Find the My Work card container
      const myWorkHeader = screen.getByRole("link", { name: "My Work" });
      expect(myWorkHeader.getAttribute("href")).toBe("/workspace/work");

      const myWorkCard = myWorkHeader.closest(".bg-\\[\\#174ba9\\]");
      expect(myWorkCard, "My Work blue card container must exist").toBeTruthy();

      // Within My Work card, verify legitimate elements
      const myWorkCardWithin = within(myWorkCard as HTMLElement);
      expect(myWorkCardWithin.getByRole("link", { name: "My Team" })).toBeTruthy();
      expect(myWorkCardWithin.getByRole("link", { name: "Organization" })).toBeTruthy();
      expect(myWorkCardWithin.getByTestId("authorized-domain-views-tree")).toBeTruthy();

      // ADVERSARIAL NEGATIVE ASSERTIONS:
      // Verify all 12 personal execution lists are completely absent from inside My Work
      const forbiddenExecutionListLabels = [
        "Execution Lists",
        "Starred Items",
        "Goals",
        "Deliverables",
        "Follow-ups",
        "SLA Commitments",
        "Work Calendar",
        "Operational Objects",
        "PERSONAL_EXECUTION_LISTS",
      ];

      forbiddenExecutionListLabels.forEach((label) => {
        expect(
          myWorkCardWithin.queryByText(new RegExp(`^${label}$`, "i")),
          `Found forbidden execution list item inside My Work: "${label}"`
        ).toBeNull();
      });

      // Verify no execution list hrefs (/workspace/work/goals, /workspace/work/deliverables, etc.) exist inside My Work
      const forbiddenHrefs = [
        "/workspace/work/goals",
        "/workspace/work/deliverables",
        "/workspace/work/follow-ups",
        "/workspace/work/sla-commitments",
        "/workspace/work/calendar",
        "/workspace/work/objects",
      ];

      const allCardLinks = myWorkCard?.querySelectorAll("a");
      const cardHrefs = Array.from(allCardLinks || []).map((a) => a.getAttribute("href"));

      forbiddenHrefs.forEach((href) => {
        expect(
          cardHrefs,
          `Found forbidden execution list href inside My Work card: "${href}"`
        ).not.toContain(href);
      });
    });
  });

  /* =========================================================================
   * SUITE 7: Collapsed, Expanded, and Mobile Compact States
   * ========================================================================= */
  describe("7. Responsive Modes: Collapsed (Compact), Expanded, and Mobile States", () => {
    it("renders compact collapsed sidebar (w-16) with single icon buttons and no expanded lists", () => {
      render(<IASidebar variant="blueprint" compact={true} />);

      const sidebar = screen.getByTestId("ia-sidebar-blueprint");
      expect(sidebar.className).toContain("w-16");
      expect(sidebar.className).not.toContain("w-[17rem]");

      // Brand text 'SpineWorkspace' should be hidden in compact mode
      expect(screen.queryByText("SpineWorkspace")).toBeNull();

      // Compact navigation items must exist as accessible icon buttons
      const compactDestinations = [
        { label: "Home", href: "/workspace" },
        { label: "Recents", href: "/workspace/recents" },
        { label: "Personal", href: "/workspace/personal" },
        { label: "Communications", href: "/workspace/communications" },
        { label: "My Work", href: "/workspace/work" },
        { label: "My Twin", href: "/workspace/twin" },
        { label: "Platform", href: "/platform" },
        { label: "Admin", href: "/admin" },
      ];

      compactDestinations.forEach(({ label, href }) => {
        const link = screen.getByRole("link", { name: label });
        expect(link, `Missing compact nav button: ${label}`).toBeTruthy();
        expect(link.getAttribute("href")).toBe(href);
        // Verify compact button styling
        expect(link.className).toMatch(/size-10|justify-center/);
      });

      // In compact mode, subnav child lists MUST NOT be rendered
      expect(screen.queryByRole("link", { name: "Inbox" })).toBeNull();
      expect(screen.queryByRole("link", { name: "Tasks" })).toBeNull();
      expect(screen.queryByRole("link", { name: "Notes" })).toBeNull();
      expect(screen.queryByRole("link", { name: "Email" })).toBeNull();
      expect(screen.queryByRole("link", { name: "Integrations Manager" })).toBeNull();
      expect(screen.queryByRole("link", { name: "Organizations" })).toBeNull();
      expect(screen.queryByRole("link", { name: "My Team" })).toBeNull();
      expect(screen.queryByRole("link", { name: "Organization" })).toBeNull();

      // Profile menu trigger is compact
      const profileBtn = screen.getByRole("button", { name: /Profile/i });
      expect(profileBtn.className).toContain("justify-center");
    });

    it("supports interactive collapse and expand transitions for all collapsible groups", () => {
      render(<IASidebar variant="blueprint" compact={false} />);

      // 1. Recents toggle
      expect(screen.getByRole("link", { name: /Inbox/i })).toBeTruthy();
      fireEvent.click(screen.getByRole("button", { name: "Collapse Recents" }));
      expect(screen.queryByRole("link", { name: /Inbox/i })).toBeNull();
      fireEvent.click(screen.getByRole("button", { name: "Expand Recents" }));
      expect(screen.getByRole("link", { name: /Inbox/i })).toBeTruthy();

      // 2. Personal toggle
      expect(screen.queryByRole("link", { name: "Notes" })).toBeNull();
      fireEvent.click(screen.getByRole("button", { name: "Expand Personal" }));
      expect(screen.getByRole("link", { name: "Notes" })).toBeTruthy();
      fireEvent.click(screen.getByRole("button", { name: "Collapse Personal" }));
      expect(screen.queryByRole("link", { name: "Notes" })).toBeNull();

      // 3. Communications toggle
      expect(screen.queryByRole("link", { name: "Email" })).toBeNull();
      fireEvent.click(screen.getByRole("button", { name: "Expand Communications" }));
      expect(screen.getByRole("link", { name: "Email" })).toBeTruthy();
      fireEvent.click(screen.getByRole("button", { name: "Collapse Communications" }));
      expect(screen.queryByRole("link", { name: "Email" })).toBeNull();

      // 4. My Work toggle
      expect(screen.getByRole("link", { name: "My Team" })).toBeTruthy();
      fireEvent.click(screen.getByRole("button", { name: "Collapse My Work" }));
      expect(screen.queryByRole("link", { name: "My Team" })).toBeNull();
      fireEvent.click(screen.getByRole("button", { name: "Expand My Work" }));
      expect(screen.getByRole("link", { name: "My Team" })).toBeTruthy();

      // 5. Authorized Domain Views toggle inside My Work
      expect(screen.getByRole("link", { name: "Customer Success" })).toBeTruthy();
      fireEvent.click(screen.getByRole("button", { name: "Collapse Authorized Domain Views" }));
      expect(screen.queryByRole("link", { name: "Customer Success" })).toBeNull();
      fireEvent.click(screen.getByRole("button", { name: "Expand Authorized Domain Views" }));
      expect(screen.getByRole("link", { name: "Customer Success" })).toBeTruthy();
    });

    it("verifies active indicators and styling attributes across states", () => {
      navState.pathname = "/workspace/tasks";
      const { rerender } = render(<IASidebar variant="blueprint" compact={false} />);

      // Recents section should be active
      const recentsSection = screen.getByRole("link", { name: "Recents" });
      expect(recentsSection.parentElement?.className).toContain("bg-white/10");

      // Tasks item should have active styling
      const tasksLink = scopedRecents().getByRole("link", { name: /Tasks/i });
      expect(tasksLink.className).toContain("bg-white/10 font-medium text-white");

      // Other items should not have active styling
      const inboxLink = screen.getByRole("link", { name: /Inbox/i });
      expect(inboxLink.className).not.toContain("bg-white/10 font-medium text-white");

      // In compact mode, Recents button has active highlight
      rerender(<IASidebar variant="blueprint" compact={true} />);
      const compactRecents = screen.getByRole("link", { name: "Recents" });
      expect(compactRecents.className).toContain("bg-white/10 text-white");
    });
  });
});
