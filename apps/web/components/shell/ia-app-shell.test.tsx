// @vitest-environment jsdom

import type { ReactNode } from "react";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { IAAppShell } from "./ia-app-shell";

vi.mock("next/navigation", () => ({ usePathname: () => "/workspace/home", useRouter: () => ({ push: vi.fn(), replace: vi.fn(), refresh: vi.fn(), prefetch: vi.fn(), back: vi.fn() }), useSearchParams: () => new URLSearchParams() }));
vi.mock("@/components/providers/department-provider", () => ({
  useDepartment: () => ({ department: null, profile: null }),
}));
vi.mock("./ia-sidebar", () => ({ IASidebar: () => <a href="/workspace/home">Home</a> }));
vi.mock("@/lib/twin-context", () => ({ TwinProvider: ({ children }: { children: ReactNode }) => children }));
vi.mock("./teleport-switcher", () => ({ TeleportSwitcher: () => null }));
vi.mock("@/lib/twin-handoff", () => ({ openAIWorkbench: vi.fn() }));

afterEach(cleanup);

describe("option-1 workspace shell", () => {
  it("prioritizes the work canvas without fabricated health claims", () => {
    render(<IAAppShell><h1>Current work</h1></IAAppShell>);
    expect(screen.queryByText(/18 Connected|12ms Latency|Spine Fabric: Synced|Auth: Verified/)).toBeNull();
    expect(screen.getByRole("link", { name: "Skip to work" }).getAttribute("href")).toBe("#workspace-content");
    expect(screen.getByRole("main").id).toBe("workspace-content");
    expect(screen.getByRole("button", { name: "Find a work view" })).toBeTruthy();
  });
});
