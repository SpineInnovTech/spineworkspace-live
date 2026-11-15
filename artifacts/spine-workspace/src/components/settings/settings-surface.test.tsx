// @vitest-environment jsdom

import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ThemeProvider } from "@/components/theme-provider";
import { SettingsSurface } from "./settings-surface";

const state = vi.hoisted(() => ({
  user: {
    name: "Alex Morgan", email: "alex@example.test", tenantId: "org-example",
    tenantName: "Example Organization", membershipRole: "member",
    workProfile: { role: "sales", projectionId: "sales" },
  },
  status: "authenticated",
}));
vi.mock("@/lib/hooks/use-authenticated-user", () => ({ useAuthenticatedUser: () => state }));
vi.mock("@/components/providers/department-provider", () => ({
  useDepartment: () => ({ department: { name: "Sales" }, profile: { projectionId: "sales" } }),
}));

beforeEach(() => {
  vi.stubGlobal("matchMedia", vi.fn(() => ({ matches: false, addListener: vi.fn(), removeListener: vi.fn() })));
});
afterEach(() => { cleanup(); vi.unstubAllGlobals(); localStorage.clear(); document.documentElement.className = ""; });

describe("My Settings", () => {
  it("lets the signed-in user change the persisted appearance", () => {
    render(<ThemeProvider attribute="class" defaultTheme="light"><SettingsSurface /></ThemeProvider>);
    fireEvent.change(screen.getByRole("combobox", { name: "Appearance" }), { target: { value: "dark" } });
    expect(document.documentElement.classList.contains("dark")).toBe(true);
    expect(localStorage.getItem("theme")).toBe("dark");
  });

  it("shows the actual organization instead of the work department", () => {
    render(<SettingsSurface />);
    fireEvent.click(screen.getByRole("button", { name: "General" }));
    expect(screen.getByText("Example Organization")).toBeTruthy();
    expect(screen.queryByText("Sales")).toBeNull();
  });

  it("describes the signed-in user's membership without fabricating a directory", () => {
    render(<SettingsSurface />);
    fireEvent.click(screen.getByRole("button", { name: "Membership" }));
    expect(screen.getByText("alex@example.test")).toBeTruthy();
    expect(screen.getByText("Member")).toBeTruthy();
    expect(screen.getByText(/Your membership/)).toBeTruthy();
    expect(screen.getByRole("link", { name: "Change work role" }).getAttribute("href")).toBe("/onboarding/welcome?next=/workspace/settings");
    expect(screen.queryByRole("button", { name: /invite/i })).toBeNull();
  });

  it("lists the actual work-view shortcut", () => {
    render(<SettingsSurface />);
    fireEvent.click(screen.getByRole("button", { name: "Keyboard shortcuts" }));
    expect(screen.getByText("Find a work view")).toBeTruthy();
    expect(screen.getByText("⌘ K / Ctrl K")).toBeTruthy();
  });

  it("searches section and group names and reports an empty search", () => {
    render(<SettingsSurface />);
    fireEvent.change(screen.getByRole("textbox", { name: "Search settings" }), { target: { value: "Organization" } });
    const nav = screen.getByRole("navigation", { name: "Settings sections" });
    expect(within(nav).getByRole("button", { name: "General" })).toBeTruthy();
    expect(within(nav).queryByRole("button", { name: "Preferences" })).toBeNull();
    fireEvent.change(screen.getByRole("textbox", { name: "Search settings" }), { target: { value: "unmatched" } });
    expect(screen.getByText("No settings match your search.")).toBeTruthy();
  });

  it("normalizes initialTab aliases to canonical settings sections", () => {
    const { unmount } = render(<SettingsSurface initialTab="security" />);
    expect(screen.getByRole("heading", { name: "Security & Sessions" })).toBeTruthy();
    expect(screen.getByText("One Access Governed Session")).toBeTruthy();
    unmount();

    const { unmount: unmount2 } = render(<SettingsSurface initialTab="connected-accounts" />);
    expect(screen.getByText("Manage the connections available to you.")).toBeTruthy();
    unmount2();

    const { unmount: unmount3 } = render(<SettingsSurface initialTab="profile" />);
    expect(screen.getByText("Email")).toBeTruthy();
    expect(screen.getByText("Active Work Projection Role")).toBeTruthy();
    unmount3();
  });
});
