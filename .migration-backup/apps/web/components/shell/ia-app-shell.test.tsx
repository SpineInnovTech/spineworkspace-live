// @vitest-environment jsdom

import type { ReactNode } from "react";
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { IAAppShell } from "./ia-app-shell";

const route = vi.hoisted(() => ({ pathname: "/workspace/home", push: vi.fn(), domains: [] as string[], realSidebar: false }));

vi.mock("@/lib/hooks/use-authenticated-user", async (original) => ({
  ...await original<typeof import("@/lib/hooks/use-authenticated-user")>(),
  AuthenticatedUserProvider: ({ children }: { children: ReactNode }) => children,
  useAuthenticatedUser: () => ({ user: { name: "Sample User", accessibleDomains: route.domains }, status: "ready", refreshIdentity: vi.fn(), clearIdentity: vi.fn() }),
}));
vi.mock("next/navigation", () => ({ usePathname: () => route.pathname, useRouter: () => ({ push: route.push, replace: vi.fn(), refresh: vi.fn(), prefetch: vi.fn(), back: vi.fn() }), useSearchParams: () => new URLSearchParams() }));
vi.mock("@/components/providers/department-provider", () => ({
  useDepartment: () => ({ department: null, profile: null }),
}));
vi.mock("./ia-sidebar", async (original) => {
  const { IASidebar } = await original<typeof import("./ia-sidebar")>();
  return { IASidebar: (props: Parameters<typeof IASidebar>[0]) =>
    route.realSidebar ? <IASidebar {...props} /> : <a href="/workspace/home">Home</a> };
});
vi.mock("@/lib/twin-context", () => ({ TwinProvider: ({ children }: { children: ReactNode }) => children }));
vi.mock("./teleport-switcher", () => ({ TeleportSwitcher: () => null }));
vi.mock("@/lib/twin-handoff", () => ({ openAIWorkbench: vi.fn() }));

afterEach(() => { cleanup(); route.pathname = "/workspace/home"; route.domains = []; route.realSidebar = false; route.push.mockClear(); });

describe("option-1 workspace shell", () => {
  it("prioritizes the work canvas without fabricated health claims", () => {
    render(<IAAppShell><h1>Current work</h1></IAAppShell>);
    expect(screen.queryByText(/18 Connected|12ms Latency|Spine Fabric: Synced|Auth: Verified/)).toBeNull();
    expect(screen.getByRole("link", { name: "Skip to work" }).getAttribute("href")).toBe("#workspace-content");
    expect(screen.getByRole("main").id).toBe("workspace-content");
    expect(screen.getByRole("button", { name: "Find a work view" })).toBeTruthy();
  });

  it("resolves breadcrumb for workspace routes even before profile is hydrated", () => {
    render(<IAAppShell><h1>Current work</h1></IAAppShell>);
    const breadcrumb = screen.getByRole("navigation", { name: "Breadcrumb" });
    expect(breadcrumb.textContent).toContain("Workspace");
    expect(breadcrumb.textContent).toContain("Home");
  });

  it.each([
    ["/workspace/my-work", "My Work"],
    ["/workspace/twin", "My Twin"],
  ])("labels %s by its destination", (pathname, label) => {
    route.pathname = pathname;
    render(<IAAppShell><h1>Current work</h1></IAAppShell>);
    expect(screen.getByRole("navigation", { name: "Breadcrumb" }).textContent).toContain(label);
  });

  it("renders mobile navigation toggle with accessible touch target", () => {
    render(<IAAppShell><h1>Current work</h1></IAAppShell>);
    const toggle = screen.getByTestId("mobile-nav-toggle");
    expect(toggle.getAttribute("aria-label")).toBe("Open navigation");
    expect(toggle.className).toContain("size-9");
  });

  it("deduplicates domain aliases and uses the registered default view", () => {
    route.domains = ["founder", "Founder", "founderops", "operations", "businessops", "bizops", "ops", "personal"];
    render(<IAAppShell><h1>Current work</h1></IAAppShell>);
    const selector = screen.getByRole("combobox", { name: "Switch workspace domain" });
    const values = within(selector).getAllByRole("option").map(option => option.getAttribute("value")).filter(Boolean);
    expect(values).toEqual(["founderops", "operations", "ops", "personal"]);
    fireEvent.change(selector, { target: { value: "founderops" } });
    expect(route.push).toHaveBeenCalledWith("/workspace/work/founderops/company-overview");
    fireEvent.change(selector, { target: { value: "personal" } });
    expect(route.push).toHaveBeenCalledWith("/workspace/personal/notes");
  });

  it("keeps the closed mobile copy hidden from assistive navigation", () => {
    render(<IAAppShell><h1>Current work</h1></IAAppShell>);
    expect(screen.queryByRole("navigation", { name: "Workspace mobile" })).toBeNull();
    const mobile = document.querySelector('nav[aria-label="Workspace mobile"]')!;
    expect(mobile.parentElement?.hasAttribute("inert")).toBe(true);
    fireEvent.click(screen.getByTestId("mobile-nav-toggle"));
    expect(mobile.parentElement?.hasAttribute("inert")).toBe(false);
    expect(screen.getByRole("navigation", { name: "Workspace mobile" })).toBeTruthy();
  });

  it("uses product branding without presenting the workspace as illustrative", () => {
    route.realSidebar = true;
    render(<IAAppShell><h1>Current work</h1></IAAppShell>);
    const desktopNavigation = screen.getByRole("navigation", { name: "Workspace", exact: true });
    expect(within(desktopNavigation).getByRole("link", { name: "SpineWorkspace home" }).getAttribute("href")).toBe("/workspace");
    expect(screen.queryByText(/ILLUSTRATIVE INTERFACE|NO LIVE DATA/)).toBeNull();
  });
});
