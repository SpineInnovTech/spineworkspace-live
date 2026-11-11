// @vitest-environment jsdom
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
let root: Root | undefined;
let container: HTMLDivElement;
async function render(element: React.ReactNode) { container = document.createElement("div"); document.body.appendChild(container); root = createRoot(container); await act(async () => root!.render(element)); }
function cleanup() { act(() => root?.unmount()); container?.remove(); }
const screen = {
  getByRole: (role: string, options?: { name: string }) => {
    const selector = role === "textbox" ? "input" : role === "button" ? "button" : `[role="${role}"]`;
    const found = [...document.querySelectorAll(selector)].find(node => !options || node.textContent === options.name);
    if (!found) throw new Error(`Missing ${role}`); return found;
  },
  queryByRole: (role: string) => document.querySelector(`[role="${role}"]`),
};
const fireEvent = { click: (element: Element) => act(() => element.dispatchEvent(new MouseEvent("click", { bubbles: true }))) };
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
const state = vi.hoisted(() => ({ create: vi.fn(), router: { refresh: vi.fn() }, mutate: vi.fn() }));
vi.mock("next/navigation", () => ({ useRouter: () => state.router }));
vi.mock("swr", () => ({ mutate: state.mutate }));
vi.mock("@spineworkspace/sdk/browser-session", async original => ({ ...await original<typeof import("@spineworkspace/sdk/browser-session")>(), createBrowserSessionBridge: state.create }));
import { PlatformSessionRenewal } from "./session-renewal";
import { endConsoleSession } from "@/lib/session-renewal";
const scope = { userId: "person-a", tenantId: "tenant-a", workspaceId: "workspace-a" };
const initial = Date.parse("2026-11-10T10:00:00Z");
const seconds = () => Math.floor(Date.now() / 1000);
const bridge = () => ({ status: vi.fn(async () => ({ status: "current", expiresAt: seconds() - 1 })), renew: vi.fn(async () => seconds() + 900), logout: vi.fn(async () => {}), close: vi.fn() });
const props = { scope, ownerOrigin: "https://app.example.test", loginUrl: "https://app.example.test/login" };
const tick = () => act(async () => { await vi.advanceTimersByTimeAsync(0); });
beforeEach(() => { vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true); vi.useFakeTimers(); vi.setSystemTime(initial); state.create.mockReset(); state.router.refresh.mockClear(); state.mutate.mockClear(); window.history.replaceState({}, "", "/govern/approvals/xpl_1?work=w1#review"); });
afterEach(() => { cleanup(); vi.useRealTimers(); vi.unstubAllGlobals(); });
describe("Platform renewal", () => {
  it("renews in place, preserves Work and refreshes data only after expired recovery", async () => {
    const owner = bridge(); state.create.mockReturnValue(owner);
    await render(<><PlatformSessionRenewal {...props} scope={{ ...scope, profile: "admin" } as typeof scope} /><input aria-label="Work draft" defaultValue="Keep my draft" /></>);
    await tick(); expect(owner.renew).toHaveBeenCalledOnce(); expect((screen.getByRole("textbox") as HTMLInputElement).value).toBe("Keep my draft");
    expect(window.location.pathname + window.location.search + window.location.hash).toBe("/govern/approvals/xpl_1?work=w1#review");
    expect(state.create.mock.calls[0][0].scope).toEqual(scope); expect(state.router.refresh).toHaveBeenCalledOnce();
    expect(screen.queryByRole("alert")).toBeNull();
  });
  it("recreates a timed-out owner handshake when retry is selected", async () => {
    const first = bridge(), second = bridge(); first.status.mockRejectedValue(new Error("offline"));
    state.create.mockReturnValueOnce(first).mockReturnValue(second);
    await render(<PlatformSessionRenewal {...props} />); await tick(); expect(screen.getByRole("alert")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Try again" })); await tick();
    expect(first.close).toHaveBeenCalledOnce(); expect(second.renew).toHaveBeenCalledOnce(); expect(screen.queryByRole("alert")).toBeNull();
  });
  it("uses the same owner for logout and stops renewing on cross-tab sign-out", async () => {
    const owner = bridge(); state.create.mockReturnValue(owner); await render(<PlatformSessionRenewal {...props} />); await tick();
    await endConsoleSession(); expect(owner.logout).toHaveBeenCalledOnce();
    await act(async () => state.create.mock.calls[0][0].onSessionEnded());
    expect(screen.getByRole("alert").textContent).toContain("new sign-in");
    await act(async () => { await vi.advanceTimersByTimeAsync(900_000); }); expect(owner.renew).toHaveBeenCalledOnce();
  });
  it("shows unavailable without crashing for an invalid or unconfigured owner", async () => {
    state.create.mockImplementation(() => { throw new Error("invalid_session_owner"); });
    await render(<PlatformSessionRenewal {...props} />); await tick(); expect(screen.getByRole("alert").textContent).toContain("couldn't renew");
  });
});
