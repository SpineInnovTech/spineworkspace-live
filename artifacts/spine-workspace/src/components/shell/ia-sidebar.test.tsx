// @vitest-environment jsdom

import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { IASidebar } from "./ia-sidebar";

const state = vi.hoisted(() => ({
  pathname: "/workspace/work/founder/dashboard",
  resolved: true,
  profileState: undefined as undefined | "loading" | "ready" | "denied" | "unavailable",
  membershipRole: "owner",
  domain: "founder",
  accessibleDomains: [] as string[],
}));
vi.mock("next/navigation", () => ({
  usePathname: () => state.pathname,
  useRouter: () => ({ push: vi.fn(), replace: vi.fn(), refresh: vi.fn() }),
  useSearchParams: () => new URLSearchParams(),
}));
vi.mock("@/lib/hooks/use-authenticated-user", async (importOriginal) => ({
  ...await importOriginal<typeof import("@/lib/hooks/use-authenticated-user")>(),
  useAuthenticatedUser: () => ({
    user: {
      name: "Alex Morgan",
      email: "alex@example.test",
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
    department: { slug: state.domain, name: "Founder", color: "#0176d3" },
    isDepartmentResolved: state.resolved,
    profileState: state.profileState,
    profile: state.resolved ? {
      projectionId: state.domain,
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

afterEach(() => {
  cleanup();
  state.domain = "founder";
  state.pathname = "/workspace/work/founder/dashboard";
  state.resolved = true;
  state.profileState = undefined;
  state.membershipRole = "owner";
  state.accessibleDomains = [];
});

describe("option-1 navigation", () => {
  it("keeps sensitive administration links out of a member's navigation", () => {
    state.membershipRole = "member";
    render(<IASidebar variant="legacy" />);
    fireEvent.click(screen.getByRole("button", { name: "Expand Administration" }));
    expect(screen.queryByRole("link", { name: "Users" })).toBeNull();
    expect(screen.queryByRole("link", { name: "Paywall" })).toBeNull();
    expect(screen.getByText("Organization administrator access required.")).toBeTruthy();
  });

  it("keeps authorized destinations named and the current page identifiable when compact", () => {
    const { container } = render(<IASidebar variant="legacy" compact />);
    expect(screen.getByRole("link", { name: "Home" }).getAttribute("href")).toBe("/workspace/home");
    expect(screen.getByRole("link", { name: "Inbox" })).toBeTruthy();
    expect(screen.getByRole("link", { name: "Founder overview" }).getAttribute("aria-current")).toBe("page");
    expect(screen.queryByRole("link", { name: "Administration" })).toBeNull();
    expect(container.querySelectorAll('[role="separator"]').length).toBeGreaterThan(0);
  });

  it("lets users quiet a navigation group without losing its destinations", () => {
    render(<IASidebar variant="legacy" />);
    expect(screen.getByText("SpineWorkspace")).toBeTruthy();
    expect(screen.getByText("by Spine InnovTech")).toBeTruthy();
    expect(screen.queryByText(/InnovLabs/)).toBeNull();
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
    render(<IASidebar variant="legacy" />);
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
    render(<IASidebar variant="legacy" />);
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
    render(<IASidebar variant="legacy" />);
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
    render(<IASidebar variant="legacy" />);
    expect(screen.getByRole("link", { name: "All Work" })).toBeTruthy();
    expect(screen.getByRole("link", { name: "Inbox" })).toBeTruthy();
    expect(screen.getByText("Resolving work views…")).toBeTruthy();
    expect(screen.getByRole("button", { name: "Expand Platform" })).toBeTruthy();
  });

  it("a denied domain host says the domain isn't granted instead of resolving forever", () => {
    state.resolved = false;
    state.profileState = "denied";
    render(<IASidebar variant="legacy" />);
    expect(screen.getByText(/This domain isn't granted to your account/)).toBeTruthy();
    expect(screen.queryByText("Resolving work views…")).toBeNull();
    // Base Work stays reachable on a denied host.
    expect(screen.getByRole("link", { name: "All Work" })).toBeTruthy();
  });

  it("an unavailable profile is not presented as still resolving", () => {
    state.resolved = false;
    state.profileState = "unavailable";
    render(<IASidebar variant="legacy" />);
    expect(screen.getByText("Domain work views are unavailable right now.")).toBeTruthy();
    expect(screen.queryByText("Resolving work views…")).toBeNull();
  });
});

describe("Canonical Sidebar IA v3 default", () => {
  it("defaults to canonical Blueprint variant when variant is not specified", () => {
    render(<IASidebar />);
    expect(screen.getByTestId("ia-sidebar-blueprint")).toBeTruthy();
    expect(screen.getByRole("link", { name: "Home" }).getAttribute("href")).toBe("/workspace");
    expect(screen.getByRole("link", { name: "My Work" }).getAttribute("href")).toBe("/workspace/work");
  });

  it("renders collapsible authorized domain views tree inside My Work card and toggles expansion", () => {
    state.accessibleDomains = ["sales", "founderops"];
    render(<IASidebar />);

    const tree = screen.getByTestId("authorized-domain-views-tree");
    expect(tree).toBeTruthy();
    expect(screen.getByText("Authorized Domain Views")).toBeTruthy();

    // Defaults expanded
    expect(screen.getByRole("link", { name: "Sales" })).toBeTruthy();
    expect(screen.getByRole("link", { name: "Founder" })).toBeTruthy();

    // Toggle collapse
    const collapseButton = screen.getByRole("button", { name: "Collapse Authorized Domain Views" });
    fireEvent.click(collapseButton);

    expect(screen.queryByRole("link", { name: "Sales" })).toBeNull();
    expect(screen.queryByRole("link", { name: "Founder" })).toBeNull();

    // Toggle expand
    const expandButton = screen.getByRole("button", { name: "Expand Authorized Domain Views" });
    fireEvent.click(expandButton);

    expect(screen.getByRole("link", { name: "Sales" })).toBeTruthy();
    expect(screen.getByRole("link", { name: "Founder" })).toBeTruthy();
  });
});

describe("explicit workbench menu selection", () => {
  it("keeps personal navigation in the shared shell rather than a department projection", () => {
    state.domain = "personal";
    state.pathname = "/workspace/personal/notes";
    state.accessibleDomains = ["personal"];
    render(<IASidebar />);
    expect(screen.getByRole("link", { name: "Notes" }).getAttribute("href")).toBe("/workspace/personal/notes");
    expect(screen.queryByTestId("authorized-domain-views-tree")).toBeNull();
  });
  it.each(["operations", "ops"])("keeps %s native navigation without borrowing Founder Ops", (domain) => {
    state.domain = domain;
    state.pathname = `/workspace/work/${domain}/dashboard`;
    state.accessibleDomains = [domain];
    render(<IASidebar />);
    const targets = screen.getAllByRole("link").map((link) => link.getAttribute("href"));
    expect(targets).not.toContain("/workspace/work/founderops/command-center");
    expect(targets).not.toContain("/workspace/work/founderops/team/initiatives");
    expect(targets).toContain(`/workspace/work/${domain}/dashboard`);
    expect(screen.getByRole("link", { name: "My Twin" }).getAttribute("href")).toBe("/workspace/twin");
  });
});
