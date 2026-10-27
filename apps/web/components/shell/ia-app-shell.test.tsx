// @vitest-environment jsdom

import type { ReactNode } from "react";
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { IAAppShell } from "./ia-app-shell";

const route = vi.hoisted(() => ({ pathname: "/workspace/home" }));

vi.mock("next/navigation", () => ({ usePathname: () => route.pathname, useRouter: () => ({ push: vi.fn(), replace: vi.fn(), refresh: vi.fn(), prefetch: vi.fn(), back: vi.fn() }), useSearchParams: () => new URLSearchParams() }));
vi.mock("@/components/providers/department-provider", () => ({
  useDepartment: () => ({ department: null, profile: null }),
}));
vi.mock("./ia-sidebar", () => ({ IASidebar: () => <a href="/workspace/home">Home</a> }));
vi.mock("@/lib/twin-context", () => ({ TwinProvider: ({ children }: { children: ReactNode }) => children }));
vi.mock("./teleport-switcher", () => ({ TeleportSwitcher: () => null }));
vi.mock("@/lib/twin-handoff", () => ({ openAIWorkbench: vi.fn() }));

afterEach(() => { cleanup(); route.pathname = "/workspace/home"; });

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

  it("renders the window chrome top bar with illustrative interface indicator", () => {
    render(<IAAppShell><h1>Current work</h1></IAAppShell>);
    expect(screen.getByText("SPINE WORKSPACE · SHARED WORKBENCH")).toBeTruthy();
    expect(screen.getByText("ILLUSTRATIVE INTERFACE · NO LIVE DATA")).toBeTruthy();
  });
});
