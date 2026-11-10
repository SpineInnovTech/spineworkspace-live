// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { WorkspaceSessionRenewal } from "./workspace-session-renewal";
import { endSession } from "@/lib/spineworkspace/auth";

const state = vi.hoisted(() => ({ router: { refresh: vi.fn() }, refreshIdentity: vi.fn(async () => {}) }));
vi.mock("next/navigation", () => ({ useRouter: () => state.router }));
vi.mock("@/lib/hooks/use-authenticated-user", () => ({ useAuthenticatedUser: () => ({ refreshIdentity: state.refreshIdentity }) }));
vi.mock("@/lib/auth/neon-client", () => ({ neonAuthPublicUrl: () => "https://auth.example.test/neondb/auth" }));
const initial = Date.parse("2026-11-01T12:00:00Z");
const seconds = () => Math.floor(Date.now() / 1000);
let channels: Channel[];
class Channel {
  onmessage: ((event: { data: unknown }) => void) | null = null;
  closed = false;
  constructor(readonly name: string) { channels.push(this); }
  postMessage(data: unknown) { for (const channel of channels) if (channel !== this && !channel.closed) channel.onmessage?.({ data }); }
  close() { this.closed = true; }
}
beforeEach(() => {
  vi.useFakeTimers(); vi.setSystemTime(initial); channels = [];
  vi.stubGlobal("navigator", { userAgent: "fixture", locks: { request: (_name: string, _options: unknown, run: () => Promise<unknown>) => run() } });
  vi.stubGlobal("BroadcastChannel", Channel);
  window.history.replaceState({}, "", "/workspace/work/sales/dashboard?filter=mine#today");
});
afterEach(() => { cleanup(); vi.useRealTimers(); vi.unstubAllGlobals(); vi.clearAllMocks(); });
const tick = (time = 0) => act(async () => { await vi.advanceTimersByTimeAsync(time); });
const props = () => ({ userId: "person-a", tenantId: "selected-tenant", workspaceId: "workspace-selected", expiresAt: seconds() + 30 });

describe("workspace session renewal surface", () => {
  it("renews in place and recovers identity/server views after sleep without changing the selected workspace", async () => {
    const fetcher = vi.fn().mockResolvedValueOnce(Response.json({ token: "fixture.payload.signature" }))
      .mockResolvedValueOnce(Response.json({ authenticated: true, userId: "person-a", tenantId: "selected-tenant", workspaceId: "workspace-selected", expiresAt: seconds() + 900 }));
    vi.stubGlobal("fetch", fetcher);
    render(<WorkspaceSessionRenewal {...props()} expiresAt={seconds() - 1} />);
    await tick();
    expect(screen.queryByRole("alert")).toBeNull();
    expect(state.refreshIdentity).toHaveBeenCalledOnce(); expect(state.router.refresh).toHaveBeenCalledOnce();
    expect(JSON.parse(fetcher.mock.calls[1][1].body)).toMatchObject({ expectedUserId: "person-a", requestedTenantId: "selected-tenant", expectedWorkspaceId: "workspace-selected", returnTo: "/workspace/work/sales/dashboard?filter=mine#today" });
    expect(window.location.pathname).toBe("/workspace/work/sales/dashboard");
  });
  it("shows one recovery banner for an outage and preserves the destination in its sign-in link", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(Response.json({}, { status: 503 })));
    render(<WorkspaceSessionRenewal {...props()} />); await tick();
    expect(screen.getAllByRole("alert")).toHaveLength(1);
    expect(screen.getByRole("alert").textContent).toContain("Check your connection");
    expect(screen.getByRole("link", { name: "Sign in" }).getAttribute("href")).toBe("/login?next=%2Fworkspace%2Fwork%2Fsales%2Fdashboard%3Ffilter%3Dmine%23today");
    fireEvent.click(screen.getByRole("button", { name: "Try again" }));
    await tick(); expect(fetch).toHaveBeenCalledOnce();
    expect(state.router.refresh).not.toHaveBeenCalled();
  });
  it("requires sign-in after provider refusal instead of restoring a signed-out session", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(Response.json({}, { status: 401 })));
    render(<WorkspaceSessionRenewal {...props()} />); await tick();
    expect(screen.getByRole("alert").textContent).toContain("needs a new sign-in");
    expect(screen.queryByRole("button", { name: "Try again" })).toBeNull();
    fireEvent.focus(window); await tick(120_000);
    expect(fetch).toHaveBeenCalledOnce();
  });
  it("cancels the request, channel and wake listeners when unmounted", async () => {
    const fetcher = vi.fn((_url: string, init: RequestInit) => new Promise<Response>((_resolve, reject) => {
      init.signal?.addEventListener("abort", () => reject(new DOMException("Aborted", "AbortError")), { once: true });
    }));
    vi.stubGlobal("fetch", fetcher);
    const view = render(<WorkspaceSessionRenewal {...props()} />); await tick();
    view.unmount(); await tick();
    expect(fetcher.mock.calls[0][1].signal?.aborted).toBe(true);
    expect(channels.every(channel => channel.closed)).toBe(true);
    fireEvent.focus(window); await tick(3_600_000); expect(fetcher).toHaveBeenCalledOnce();
  });
  it("aborts and drains renewal before clearing the app cookie on logout", async () => {
    const calls: string[] = [];
    const fetcher = vi.fn((url: string, init: RequestInit) => {
      calls.push(`${init.method || "GET"} ${url}`);
      if (init.method === "DELETE") return Promise.resolve(Response.json({ ok: true }));
      return new Promise<Response>((_resolve, reject) => {
        init.signal?.addEventListener("abort", () => { calls.push("renewal-aborted"); reject(new DOMException("Aborted", "AbortError")); }, { once: true });
      });
    });
    vi.stubGlobal("fetch", fetcher);
    render(<WorkspaceSessionRenewal {...props()} />); await tick();
    await act(async () => { await endSession(); });
    expect(calls).toEqual(["GET https://auth.example.test/neondb/auth/token", "renewal-aborted", "DELETE /api/auth/session"]);
    fireEvent.focus(window); await tick(3_600_000); expect(fetcher).toHaveBeenCalledTimes(2);
  });
  it("stops renewal when another tab signals logout", async () => {
    vi.stubGlobal("fetch", vi.fn());
    render(<WorkspaceSessionRenewal {...props()} expiresAt={seconds() + 900} />);
    await act(async () => { channels[0].onmessage?.({ data: "end-session" }); });
    expect(screen.getByRole("alert").textContent).toContain("needs a new sign-in");
    fireEvent.focus(window); await tick(3_600_000);
    expect(fetch).not.toHaveBeenCalled();
  });

  it("drains an already-running exchange POST before logout DELETE and never renews again", async () => {
    const calls: string[] = [];
    const fetcher = vi.fn((url: string, init: RequestInit) => {
      const method = init.method || "GET";
      calls.push(`${method} ${url}`);
      if (method === "GET") return Promise.resolve(Response.json({ token: "fixture.payload.signature" }));
      if (method === "DELETE") return Promise.resolve(Response.json({ ok: true }));
      return new Promise<Response>((_resolve, reject) => {
        init.signal?.addEventListener("abort", () => { calls.push("exchange-aborted"); reject(new DOMException("Aborted", "AbortError")); }, { once: true });
      });
    });
    vi.stubGlobal("fetch", fetcher);
    render(<WorkspaceSessionRenewal {...props()} />); await tick();
    expect(calls).toEqual(["GET https://auth.example.test/neondb/auth/token", "POST /api/auth/session"]);
    await act(async () => { await endSession(); });
    expect(calls).toEqual(["GET https://auth.example.test/neondb/auth/token", "POST /api/auth/session", "exchange-aborted", "DELETE /api/auth/session"]);
    fireEvent.focus(window); await tick(3_600_000);
    expect(fetcher).toHaveBeenCalledTimes(3);
    expect(state.router.refresh).not.toHaveBeenCalled();
  });

  it("uses storage logout events when BroadcastChannel construction is unavailable", async () => {
    vi.stubGlobal("BroadcastChannel", class { constructor() { throw new DOMException("Restricted", "SecurityError"); } });
    vi.stubGlobal("fetch", vi.fn());
    render(<WorkspaceSessionRenewal {...props()} expiresAt={seconds() + 900} />);
    fireEvent(window, new StorageEvent("storage", { key: "spineworkspace-session-ended", newValue: "fixture-logout" }));
    expect(screen.getByRole("alert").textContent).toContain("needs a new sign-in");
    fireEvent.focus(window); await tick(3_600_000);
    expect(fetch).not.toHaveBeenCalled();
  });
});
