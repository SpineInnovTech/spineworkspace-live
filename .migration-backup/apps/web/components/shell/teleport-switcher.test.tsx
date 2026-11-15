// @vitest-environment jsdom

import { describe, expect, it, vi, afterEach, beforeEach } from "vitest";
import { render, screen, fireEvent, cleanup } from "@testing-library/react";
import { TeleportSwitcher, TELEPORT_DOMAINS } from "./teleport-switcher";

const session = vi.hoisted(() => ({
  status: "authenticated",
  user: { accessibleDomains: [] as string[] },
}));
const department = vi.hoisted(() => ({
  profile: null as { status: string; projectionId: string; workMenu?: { items: { viewId: string; status: string; href: string }[] } } | null,
  workViews: [] as { id: string; label: string; path: string; href: string }[],
}));
const push = vi.hoisted(() => vi.fn());
const refreshIdentity = vi.hoisted(() => vi.fn());
const originalLocation = window.location;
beforeEach(() => {
  session.status = "authenticated";
  session.user.accessibleDomains = TELEPORT_DOMAINS.map((domain) => domain.id);
  department.profile = null;
  department.workViews = [];
  push.mockClear();
  refreshIdentity.mockClear();
});
afterEach(() => {
  cleanup();
  Object.defineProperty(window, "location", { configurable: true, value: originalLocation });
});
vi.mock("@/lib/hooks/use-authenticated-user", () => ({ useAuthenticatedUser: () => ({ ...session, refreshIdentity }) }));
vi.mock("@/components/providers/department-provider", () => ({ useDepartment: () => department }));

// Mock next/navigation
vi.mock("next/navigation", () => ({
  useRouter: () => ({
    push,
  }),
}));

describe("TeleportSwitcher Component", () => {
  it("retains the 13 canonical domains and existing additional catalog entries", () => {
    expect(TELEPORT_DOMAINS.length).toBe(18);
    const subdomains = TELEPORT_DOMAINS.map((d) => d.subdomain);
    expect(subdomains).toContain("founderops");
    expect(subdomains).toContain("sales");
    expect(subdomains).toContain("account-success");
    expect(subdomains).toContain("technical-account-success");
    expect(subdomains).toContain("businessops");
    expect(subdomains).toContain("finance");
    expect(subdomains).toContain("revops");
    expect(subdomains).toContain("marketing");
    expect(subdomains).toContain("content");
    expect(subdomains).toContain("service");
    expect(subdomains).toContain("productengineering");
    expect(subdomains).toContain("personal");
    expect(subdomains).toContain("humanresources");
    expect(subdomains).toContain("legal");
    expect(subdomains).toContain("support");
    expect(subdomains).toContain("ops");
    expect(subdomains).toContain("brandstore");
    expect(subdomains).toContain("orgmemory");
  });

  it("renders modal when isOpen is true", () => {
    const handleClose = vi.fn();
    render(<TeleportSwitcher isOpen={true} onClose={handleClose} currentDomain="sales" />);

    expect(screen.getByRole("textbox", { name: "Search work views" })).toBeDefined();
    expect(screen.getByText("Sales Pipeline")).toBeDefined();
    expect(screen.getByText("Founder Ops")).toBeDefined();
  });

  it("filters domains when typing in search query", () => {
    const handleClose = vi.fn();
    render(<TeleportSwitcher isOpen={true} onClose={handleClose} currentDomain="sales" />);

    const input = screen.getByRole("textbox", { name: "Search work views" });
    fireEvent.change(input, { target: { value: "dora" } });

    // Product Engineering has DORA metrics
    expect(screen.getByText("Product Engineering")).toBeDefined();
    // Sales should not match
    expect(screen.queryByText("Sales Pipeline")).toBeNull();
    expect(screen.getByRole("status").textContent).toBe("1 result");
  });

  it("offers every workspace through an accessible button without claiming activation", () => {
    render(<TeleportSwitcher isOpen={true} onClose={vi.fn()} />);

    expect(screen.getByRole("button", { name: "Open Sales Pipeline" })).toBeDefined();
    expect(screen.getByRole("button", { name: "All views" }).getAttribute("aria-pressed")).toBe("true");
    expect(screen.getByRole("status").textContent).toBe(`${TELEPORT_DOMAINS.length} results`);
    expect(screen.queryByText(/Domains Activated/i)).toBeNull();
    expect(screen.queryByText(/context.*preserved/i)).toBeNull();
  });

  it("announces category filtering and supports the empty result state", () => {
    render(<TeleportSwitcher isOpen={true} onClose={vi.fn()} />);
    const executive = screen.getByRole("button", { name: "Executive" });
    fireEvent.click(executive);

    expect(executive.getAttribute("aria-pressed")).toBe("true");
    expect(screen.getByRole("status").textContent).toBe("2 results");

    fireEvent.change(screen.getByRole("textbox", { name: "Search work views" }), { target: { value: "no-such-view" } });
    expect(screen.getByRole("status").textContent).toBe("0 results");
    expect(screen.getByText(/No matching workspaces or views/)).toBeDefined();
  });

  it.each(["app.spineworkspace.com", "app.test.spineworkspace.com", "127.0.0.1"])("keeps navigation inside the app on %s", (hostname) => {
    const location = { hostname, protocol: "https:", href: `https://${hostname}/workspace` };
    Object.defineProperty(window, "location", { configurable: true, value: location });
    render(<TeleportSwitcher isOpen onClose={vi.fn()} />);
    fireEvent.click(screen.getByRole("button", { name: "Open Sales Pipeline" }));

    expect(push).toHaveBeenCalledWith("/workspace/work/sales/dashboard");
    expect(location.href).toBe(`https://${hostname}/workspace`);
  });

  it("offers only session-authorized workspaces and resolved, available shortcuts", () => {
    session.user.accessibleDomains = ["sales"];
    department.profile = {
      status: "configured", projectionId: "sales",
      workMenu: { items: [
        { viewId: "leads", status: "available", href: "/workspace/work/sales/leads" },
        { viewId: "forecast", status: "needs_connector", href: "/workspace/work/sales/forecast" },
      ] },
    };
    department.workViews = [
      { id: "leads", label: "Leads", path: "leads", href: "/workspace/work/sales/leads" },
      { id: "forecast", label: "Forecast", path: "forecast", href: "/workspace/work/sales/forecast" },
      { id: "not-a-view", label: "Invented shortcut", path: "not-a-view", href: "/workspace/work/sales/not-a-view" },
    ];
    render(<TeleportSwitcher isOpen onClose={vi.fn()} />);

    expect(screen.queryByRole("button", { name: "Open Finance & Treasury" })).toBeNull();
    expect(screen.queryByRole("button", { name: /Forecast|Invented shortcut/ })).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "→ Leads" }));
    expect(push).toHaveBeenCalledWith("/workspace/work/sales/leads");
    expect(screen.getByRole("status").textContent).toBe("1 result");
  });

  it("does not show catalog destinations while the session is loading", () => {
    session.status = "loading";
    render(<TeleportSwitcher isOpen onClose={vi.fn()} />);
    expect(screen.queryByRole("button", { name: "Open Sales Pipeline" })).toBeNull();
    expect(screen.getByText("Loading your workspaces…")).toBeDefined();
  });

  it("removes a focused destination when its session grant is revoked", () => {
    session.user.accessibleDomains = ["sales"];
    const { rerender } = render(<TeleportSwitcher isOpen onClose={vi.fn()} />);
    const sales = screen.getByRole("button", { name: "Open Sales Pipeline" });
    sales.focus();
    session.user.accessibleDomains = [];
    rerender(<TeleportSwitcher isOpen onClose={vi.fn()} />);

    expect(document.contains(sales)).toBe(false);
    expect(screen.queryByRole("button", { name: "Open Sales Pipeline" })).toBeNull();
    fireEvent.keyDown(document.activeElement ?? document.body, { key: "Enter" });
    expect(push).not.toHaveBeenCalled();
    expect(screen.getByText("No workspaces are available for this account.")).toBeDefined();
  });

  it("allows retrying unavailable identity without inventing workspace access", () => {
    session.status = "unavailable";
    render(<TeleportSwitcher isOpen onClose={vi.fn()} />);

    expect(screen.queryByRole("button", { name: "Open Sales Pipeline" })).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Try again" }));
    expect(refreshIdentity).toHaveBeenCalledOnce();
  });
});
