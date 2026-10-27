// @vitest-environment jsdom

import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import userEvent from "@testing-library/user-event";
import { ThemeProvider } from "@/components/theme-provider";
import { createContext, useContext } from "react";
import { DescopeAuthProvider } from "@/components/providers/descope-auth-provider";
import { IASidebar } from "./ia-sidebar";
import { IAAppShell } from "./ia-app-shell";

const state = vi.hoisted(() => ({
  user: { name: "Alex Morgan", email: "alex@example.test", membershipRole: "member", accessibleDomains: [] },
  status: "authenticated",
  replace: vi.fn(), refresh: vi.fn(), clearIdentity: vi.fn(), refreshIdentity: vi.fn(), navigateToSignIn: vi.fn(),
  sdkLogout: vi.fn(), useDescope: vi.fn(),
}));
const sdkBoundary = createContext(false);
vi.mock("@descope/nextjs-sdk", () => ({
  AuthProvider: ({ children }: { children: React.ReactNode }) => <sdkBoundary.Provider value={true}>{children}</sdkBoundary.Provider>,
}));
vi.mock("@descope/nextjs-sdk/client", () => ({
  useDescope: () => {
    if (!useContext(sdkBoundary)) throw new Error("Descope SDK used outside its provider");
    state.useDescope();
    return { logout: state.sdkLogout };
  },
}));
// jsdom cannot load another document; keep that browser boundary explicit.
vi.mock("@/lib/auth/navigate-to-sign-in", () => ({ navigateToSignIn: state.navigateToSignIn }));
vi.mock("next/navigation", () => ({
  usePathname: () => "/workspace/home",
  useRouter: () => ({ push: vi.fn(), replace: state.replace, refresh: state.refresh }),
  useSearchParams: () => new URLSearchParams(),
}));
vi.mock("@/lib/hooks/use-authenticated-user", async (importOriginal) => ({
  ...await importOriginal<typeof import("@/lib/hooks/use-authenticated-user")>(),
  AuthenticatedUserProvider: ({ children }: { children: React.ReactNode }) => children,
  useAuthenticatedUser: () => ({ ...state, user: state.status === "authenticated" ? state.user : null }),
}));
vi.mock("@/components/providers/department-provider", () => ({
  useDepartment: () => ({ department: null, profile: null }),
}));
vi.mock("@/lib/hooks/use-nav-summary", () => ({
  WorkbenchNavSummaryProvider: ({ children }: { children: React.ReactNode }) => children,
  useWorkbenchNavSummary: () => null,
}));
vi.mock("@/lib/twin-context", () => ({ TwinProvider: ({ children }: { children: React.ReactNode }) => children }));
vi.mock("./teleport-switcher", () => ({ TeleportSwitcher: () => null }));

beforeEach(() => {
  state.status = "authenticated";
  vi.stubEnv("NEXT_PUBLIC_DESCOPE_PROJECT_ID", "");
  state.sdkLogout.mockReset().mockResolvedValue({ ok: true });
  vi.stubGlobal("matchMedia", vi.fn(() => ({ matches: false, addListener: vi.fn(), removeListener: vi.fn() })));
  vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ ok: true }));
});
afterEach(() => { cleanup(); vi.unstubAllGlobals(); vi.unstubAllEnvs(); vi.clearAllMocks(); window.localStorage?.clear?.(); document.documentElement.className = ""; });

async function openSidebarAccount() {
  render(<ThemeProvider attribute="class" defaultTheme="light"><DescopeAuthProvider><IASidebar variant="legacy" /></DescopeAuthProvider></ThemeProvider>);
  fireEvent.keyDown(screen.getByRole("button", { name: "Account menu — Alex Morgan" }), { key: "Enter" });
  return screen.findByRole("menu");
}

describe("Workbench account menu", () => {
  it("keeps the Blueprint profile menu open after a complete primary-pointer click", async () => {
    vi.stubGlobal("PointerEvent", MouseEvent);
    const user = userEvent.setup();
    render(<ThemeProvider attribute="class" defaultTheme="light"><DescopeAuthProvider><IASidebar /></DescopeAuthProvider></ThemeProvider>);
    const trigger = screen.getByRole("button", { name: "Profile — Alex Morgan" });

    // Exercise pointerdown + pointerup + click: a click-only test misses Radix's toggle.
    await user.click(trigger);
    const menu = await screen.findByRole("menu");
    expect(trigger.getAttribute("aria-expanded")).toBe("true");
    expect(within(menu).getByRole("menuitem", { name: "My Profile" })).toBeTruthy();
    expect(within(menu).getByRole("menuitem", { name: "Preferences", exact: true })).toBeTruthy();
    await user.keyboard("{Escape}");
    await waitFor(() => expect(screen.queryByRole("menu")).toBeNull());
    expect(document.activeElement).toBe(trigger);
  });

  it.each(["{Enter}", " "])("opens the Blueprint profile menu with keyboard %j and restores focus on Escape", async (key) => {
    const user = userEvent.setup();
    render(<ThemeProvider attribute="class" defaultTheme="light"><DescopeAuthProvider><IASidebar /></DescopeAuthProvider></ThemeProvider>);
    const trigger = screen.getByRole("button", { name: "Profile — Alex Morgan" });
    trigger.focus();
    await user.keyboard(key);
    expect(await screen.findByRole("menuitem", { name: "My Profile" })).toBeTruthy();
    expect(trigger.getAttribute("aria-expanded")).toBe("true");
    await user.keyboard("{Escape}");
    await waitFor(() => expect(screen.queryByRole("menu")).toBeNull());
    expect(document.activeElement).toBe(trigger);
  });

  it("shows real identity and usable Dashboard, My Settings, and Help destinations", async () => {
    const menu = await openSidebarAccount();
    expect(within(menu).getByText("alex@example.test")).toBeTruthy();
    expect(within(menu).getByRole("menuitem", { name: "Dashboard" }).getAttribute("href")).toBe("/workspace/home");
    expect(within(menu).getByRole("menuitem", { name: "My Settings" }).getAttribute("href")).toBe("/workspace/settings");
    expect(within(menu).getByRole("menuitem", { name: "Help" }).getAttribute("href")).toBe("https://docs.spineworkspace.com");
  });

  it("opens the same usable menu from the top bar", async () => {
    render(<ThemeProvider attribute="class" defaultTheme="light"><IAAppShell><p>Workspace content</p></IAAppShell></ThemeProvider>);
    const header = screen.getByRole("banner");
    fireEvent.keyDown(within(header).getByRole("button", { name: "Account menu — Alex Morgan" }), { key: "Enter" });
    expect(await screen.findByRole("menuitem", { name: "My Settings" })).toBeTruthy();
  });

  it("selects and persists an appearance from the menu", async () => {
    const menu = await openSidebarAccount();
    fireEvent.keyDown(within(menu).getByRole("menuitem", { name: /Appearance/ }), { key: "ArrowRight" });
    fireEvent.click(await screen.findByRole("menuitemradio", { name: "Dark" }));
    await waitFor(() => expect(document.documentElement.classList.contains("dark")).toBe(true));
    expect(window.localStorage.getItem("theme")).toBe("dark");
  });

  it("waits for server logout before clearing identity and requesting a full sign-in navigation", async () => {
    let finishLogout!: (response: { ok: boolean }) => void;
    vi.stubGlobal("fetch", vi.fn(() => new Promise((resolve) => { finishLogout = resolve; })));
    window.localStorage.setItem("iw_api_token", "legacy-token");
    window.localStorage.setItem("iw_auth_token", "legacy-token");
    window.localStorage.setItem("iw_tenant_id", "legacy-tenant");
    window.localStorage.setItem("unrelated-preference", "keep");
    const menu = await openSidebarAccount();
    fireEvent.click(within(menu).getByRole("menuitem", { name: "Log Out" }));
    expect(await screen.findByText("Logging out…")).toBeTruthy();
    expect(fetch).toHaveBeenCalledWith("/api/auth/session", { method: "DELETE", credentials: "same-origin" });
    expect(state.replace).not.toHaveBeenCalled();
    expect(state.navigateToSignIn).not.toHaveBeenCalled();
    expect(state.clearIdentity).not.toHaveBeenCalled();
    expect(window.localStorage.getItem("iw_api_token")).toBe("legacy-token");
    finishLogout({ ok: true });
    await waitFor(() => expect(state.navigateToSignIn).toHaveBeenCalledOnce());
    expect(state.clearIdentity).toHaveBeenCalledTimes(1);
    expect(state.clearIdentity.mock.invocationCallOrder[0]).toBeLessThan(state.navigateToSignIn.mock.invocationCallOrder[0]);
    expect(state.replace).not.toHaveBeenCalled();
    expect(state.refresh).not.toHaveBeenCalled();
    // Preview renders without an SDK provider and never invokes the SDK hook.
    expect(state.useDescope).not.toHaveBeenCalled();
    expect(state.sdkLogout).not.toHaveBeenCalled();
    expect(window.localStorage.getItem("iw_api_token")).toBeNull();
    expect(window.localStorage.getItem("iw_auth_token")).toBeNull();
    expect(window.localStorage.getItem("iw_tenant_id")).toBeNull();
    expect(window.localStorage.getItem("unrelated-preference")).toBe("keep");
  });

  it("keeps identity and a retryable error visible if logout fails", async () => {
    vi.stubEnv("NEXT_PUBLIC_DESCOPE_PROJECT_ID", "test-project");
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ ok: false, status: 503 }));
    window.localStorage.setItem("iw_api_token", "legacy-token");
    const menu = await openSidebarAccount();
    fireEvent.click(within(menu).getByRole("menuitem", { name: "Log Out" }));
    expect(await screen.findByRole("alert")).toHaveProperty("textContent", "Couldn't log out. Try again.");
    expect(screen.getByRole("menuitem", { name: "Log Out" })).toBeTruthy();
    expect(state.replace).not.toHaveBeenCalled();
    expect(state.navigateToSignIn).not.toHaveBeenCalled();
    expect(state.clearIdentity).not.toHaveBeenCalled();
    expect(state.sdkLogout).not.toHaveBeenCalled();
    expect(window.localStorage.getItem("iw_api_token")).toBe("legacy-token");
  });

  it("waits for remembered-session logout after server logout and before clearing identity", async () => {
    vi.stubEnv("NEXT_PUBLIC_DESCOPE_PROJECT_ID", "test-project");
    let finishServerLogout!: (response: { ok: boolean }) => void;
    vi.stubGlobal("fetch", vi.fn(() => new Promise((resolve) => { finishServerLogout = resolve; })));
    let finishSdkLogout!: (response: { ok: boolean }) => void;
    state.sdkLogout.mockImplementation(() => new Promise((resolve) => { finishSdkLogout = resolve; }));
    const menu = await openSidebarAccount();
    fireEvent.click(within(menu).getByRole("menuitem", { name: "Log Out" }));
    expect(await screen.findByText("Logging out…")).toBeTruthy();
    expect(state.sdkLogout).not.toHaveBeenCalled();
    finishServerLogout({ ok: true });
    await waitFor(() => expect(state.sdkLogout).toHaveBeenCalledOnce());
    expect(state.sdkLogout.mock.invocationCallOrder[0]).toBeGreaterThan(vi.mocked(fetch).mock.invocationCallOrder[0]);
    expect(screen.getByText("Logging out…")).toBeTruthy();
    expect(state.clearIdentity).not.toHaveBeenCalled();
    expect(state.navigateToSignIn).not.toHaveBeenCalled();
    finishSdkLogout({ ok: true });
    await waitFor(() => expect(state.navigateToSignIn).toHaveBeenCalledOnce());
    expect(state.clearIdentity).toHaveBeenCalledOnce();
  });

  it("keeps remembered-session logout failure retryable without navigating", async () => {
    vi.stubEnv("NEXT_PUBLIC_DESCOPE_PROJECT_ID", "test-project");
    state.sdkLogout.mockRejectedValueOnce(new Error("Identity logout unavailable"));
    const menu = await openSidebarAccount();
    fireEvent.click(within(menu).getByRole("menuitem", { name: "Log Out" }));
    expect(await screen.findByRole("alert")).toHaveProperty("textContent", "Couldn't log out. Try again.");
    expect(state.clearIdentity).not.toHaveBeenCalled();
    expect(state.navigateToSignIn).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("menuitem", { name: "Log Out" }));
    await waitFor(() => expect(state.navigateToSignIn).toHaveBeenCalledOnce());
    expect(state.sdkLogout).toHaveBeenCalledTimes(2);
  });

  it("treats an unsuccessful SDK response as a logout failure", async () => {
    vi.stubEnv("NEXT_PUBLIC_DESCOPE_PROJECT_ID", "test-project");
    state.sdkLogout.mockResolvedValue({ ok: false });
    const menu = await openSidebarAccount();
    fireEvent.click(within(menu).getByRole("menuitem", { name: "Log Out" }));
    expect(await screen.findByRole("alert")).toHaveProperty("textContent", "Couldn't log out. Try again.");
    expect(state.clearIdentity).not.toHaveBeenCalled();
    expect(state.navigateToSignIn).not.toHaveBeenCalled();
  });

  it("distinguishes identity lookup failure from a signed-out session", async () => {
    state.status = "unavailable";
    render(<IASidebar variant="legacy" />);
    fireEvent.keyDown(screen.getByRole("button", { name: "Account menu — Identity unavailable" }), { key: "Enter" });
    const menu = await screen.findByRole("menu");
    expect(within(menu).queryByText("Signed-out session")).toBeNull();
    fireEvent.click(within(menu).getByRole("menuitem", { name: "Retry identity" }));
    expect(state.refreshIdentity).toHaveBeenCalledTimes(1);
  });
});
