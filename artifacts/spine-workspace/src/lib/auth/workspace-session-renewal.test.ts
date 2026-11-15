import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createSessionRenewal, registerSessionRenewal, renewWorkspaceSession, SessionRenewalError, stopSessionRenewals } from "./workspace-session-renewal";
import { sessionExpiryFromHeaders } from "@/lib/session";

const initial = Date.parse("2026-11-01T12:00:00Z");
const seconds = () => Math.floor(Date.now() / 1000);
const controls: ReturnType<typeof createSessionRenewal>[] = [];
beforeEach(() => {
  vi.useFakeTimers(); vi.setSystemTime(initial);
  const storage = new Map<string, string>();
  vi.stubGlobal("localStorage", { getItem: (key: string) => storage.get(key) ?? null,
    setItem: (key: string, value: string) => { storage.set(key, value); }, removeItem: (key: string) => { storage.delete(key); } });
  vi.stubGlobal("navigator", { locks: { request: (_name: string, _options: unknown, run: () => Promise<unknown>) => run() } });
});
afterEach(async () => { await Promise.all(controls.splice(0).map(control => control.stop())); vi.useRealTimers(); vi.unstubAllGlobals(); });
function controller(options: Partial<Parameters<typeof createSessionRenewal>[0]> = {}) {
  const renew = vi.fn(async () => seconds() + 900);
  const onStatus = vi.fn(), onRenewed = vi.fn();
  const control = createSessionRenewal({ expiresAt: seconds() + 900, renew, visible: () => true, onStatus, onRenewed, ...options });
  controls.push(control); control.start();
  return { control, renew, onStatus, onRenewed };
}

describe("workspace renewal lifecycle", () => {
  it("renews before expiry and schedules from the newly verified lifetime", async () => {
    const { renew, onRenewed } = controller();
    await vi.advanceTimersByTimeAsync(839_999); expect(renew).not.toHaveBeenCalled();
    await vi.advanceTimersByTimeAsync(1); expect(renew).toHaveBeenCalledOnce();
    expect(onRenewed).toHaveBeenCalledWith(false);
    await vi.advanceTimersByTimeAsync(839_999); expect(renew).toHaveBeenCalledOnce();
    await vi.advanceTimersByTimeAsync(1); expect(renew).toHaveBeenCalledTimes(2);
  });
  it("recovers an expired active view after a sleeping tab becomes visible", async () => {
    let visible = false;
    const { control, renew, onRenewed } = controller({ visible: () => visible });
    await vi.advanceTimersByTimeAsync(960_000); expect(renew).not.toHaveBeenCalled();
    visible = true; await control.wake();
    expect(renew).toHaveBeenCalledOnce(); expect(onRenewed).toHaveBeenCalledWith(true);
  });
  it("coalesces simultaneous timer, focus and manual requests", async () => {
    let finish!: (expiry: number) => void;
    const renew = vi.fn(() => new Promise<number>(resolve => { finish = resolve; }));
    const { control } = controller({ expiresAt: seconds() - 1, renew });
    await vi.advanceTimersByTimeAsync(0);
    const wake = control.wake(), retry = control.retry();
    expect(renew).toHaveBeenCalledOnce();
    finish(seconds() + 900); await Promise.all([wake, retry]);
    await control.wake(); expect(renew).toHaveBeenCalledOnce();
  });
  it("stops automatic retries after three failures and bounds manual/focus attempts", async () => {
    const renew = vi.fn().mockRejectedValue(new Error("offline"));
    const { control, onStatus } = controller({ expiresAt: seconds() + 30, renew });
    await vi.advanceTimersByTimeAsync(0); expect(renew).toHaveBeenCalledOnce();
    await Promise.all([control.wake(), control.retry(), control.retry()]);
    expect(renew).toHaveBeenCalledOnce();
    await vi.advanceTimersByTimeAsync(90_000); expect(renew).toHaveBeenCalledTimes(3);
    await vi.advanceTimersByTimeAsync(3_600_000); await control.wake();
    expect(renew).toHaveBeenCalledTimes(3); expect(onStatus).toHaveBeenLastCalledWith("unavailable");
    await control.retry(); expect(renew).toHaveBeenCalledTimes(4);
  });
  it("does not loop on a provider that returns the same near-expiry JWT", async () => {
    const expiry = seconds() + 30;
    const renew = vi.fn(async () => expiry);
    const { onRenewed } = controller({ expiresAt: expiry, renew });
    await vi.advanceTimersByTimeAsync(3_600_000);
    expect(renew).toHaveBeenCalledTimes(3); expect(onRenewed).not.toHaveBeenCalled();
  });
  it("requires sign-in after identity refusal and never retries it in the background", async () => {
    const renew = vi.fn().mockRejectedValue(new SessionRenewalError("sign-in-required"));
    const { control, onStatus } = controller({ expiresAt: seconds() - 1, renew });
    await vi.advanceTimersByTimeAsync(0); await vi.advanceTimersByTimeAsync(3_600_000);
    await control.wake(); await control.retry();
    expect(renew).toHaveBeenCalledOnce(); expect(onStatus).toHaveBeenLastCalledWith("sign-in-required");
  });
  it("cancels an in-flight request on unmount and emits no later state changes", async () => {
    const renew = vi.fn((signal: AbortSignal) => new Promise<number>((_resolve, reject) => {
      signal.addEventListener("abort", () => reject(new DOMException("Aborted", "AbortError")), { once: true });
    }));
    const { control, onStatus, onRenewed } = controller({ expiresAt: seconds() - 1, renew });
    await vi.advanceTimersByTimeAsync(0); expect(onStatus).toHaveBeenLastCalledWith("renewing");
    await control.stop(); await vi.advanceTimersByTimeAsync(3_600_000);
    expect(renew.mock.calls[0][0].aborted).toBe(true);
    expect(onStatus).toHaveBeenCalledOnce(); expect(onRenewed).not.toHaveBeenCalled();
  });
  it("aborts a stalled request and limits its retry lifetime", async () => {
    const renew = vi.fn((signal: AbortSignal) => new Promise<number>((_resolve, reject) => {
      signal.addEventListener("abort", () => reject(new DOMException("Aborted", "AbortError")), { once: true });
    }));
    const { onStatus } = controller({ expiresAt: seconds() - 1, renew });
    await vi.advanceTimersByTimeAsync(15_000);
    expect(renew).toHaveBeenCalledOnce(); expect(onStatus).toHaveBeenLastCalledWith("unavailable");
    expect(renew.mock.calls[0][0].aborted).toBe(true);
  });
  it("drains registered renewal before logout can clear cookies", async () => {
    let finish!: () => void;
    const stop = vi.fn(() => new Promise<void>(resolve => { finish = resolve; }));
    const unregister = registerSessionRenewal(stop);
    let drained = false;
    const ending = stopSessionRenewals().then(() => { drained = true; });
    expect(stop).toHaveBeenCalledOnce(); expect(drained).toBe(false);
    finish(); await ending; expect(drained).toBe(true);
    unregister(); await stopSessionRenewals(); expect(stop).toHaveBeenCalledOnce();
  });
});

describe("verified provider-to-workspace renewal", () => {
  const input = () => ({ authUrl: "https://auth.example.test/neondb/auth", userId: "person-a", tenantId: "tenant-selected", workspaceId: "workspace-selected",
    returnTo: "/workspace/work/sales/dashboard?filter=mine", signal: new AbortController().signal });
  it("requests a fresh signed credential and submits same-principal, selected-tenant constraints", async () => {
    const fetcher = vi.fn().mockResolvedValueOnce(Response.json({ token: "header.payload.signature" }))
      .mockResolvedValueOnce(Response.json({ authenticated: true, userId: "person-a", tenantId: "tenant-selected", workspaceId: "workspace-selected", expiresAt: seconds() + 900 }));
    vi.stubGlobal("fetch", fetcher);
    expect(await renewWorkspaceSession(input())).toBe(seconds() + 900);
    expect(fetcher.mock.calls[0][1]).toMatchObject({ credentials: "include", cache: "no-store" });
    expect(fetcher.mock.calls[1][0]).toBe("/api/auth/session");
    expect(JSON.parse(fetcher.mock.calls[1][1].body)).toEqual({ credential: "header.payload.signature", intent: "renewal",
      expectedUserId: "person-a", requestedTenantId: "tenant-selected", expectedWorkspaceId: "workspace-selected", returnTo: input().returnTo });
  });
  it("does not exchange an app cookie for a signed-out provider session", async () => {
    const fetcher = vi.fn().mockResolvedValue(Response.json({ error: "not_signed_in" }, { status: 401 }));
    vi.stubGlobal("fetch", fetcher);
    await expect(renewWorkspaceSession(input())).rejects.toMatchObject({ status: "sign-in-required" });
    expect(fetcher).toHaveBeenCalledOnce();
  });
  it("keeps membership refusal distinct from a retryable provider outage", async () => {
    const fetcher = vi.fn().mockResolvedValueOnce(Response.json({}, { status: 503 }))
      .mockResolvedValueOnce(Response.json({ token: "header.payload.signature" }))
      .mockResolvedValueOnce(Response.json({ error: "membership_revoked" }, { status: 403 }));
    vi.stubGlobal("fetch", fetcher);
    await expect(renewWorkspaceSession(input())).rejects.toMatchObject({ status: "unavailable" });
    await expect(renewWorkspaceSession(input())).rejects.toMatchObject({ status: "sign-in-required" });
  });
  it("rejects an exchange response for another identity or tenant", async () => {
    const fetcher = vi.fn().mockResolvedValueOnce(Response.json({ token: "header.payload.signature" }))
      .mockResolvedValueOnce(Response.json({ authenticated: true, userId: "person-b", tenantId: "tenant-other", expiresAt: seconds() + 900 }));
    vi.stubGlobal("fetch", fetcher);
    await expect(renewWorkspaceSession(input())).rejects.toMatchObject({ status: "sign-in-required" });
  });
  it("uses JWT expiry only as timing metadata and tolerates missing/invalid values", () => {
    const token = `header.${btoa(JSON.stringify({ exp: seconds() + 900 }))}.signature`;
    expect(sessionExpiryFromHeaders(new Headers({ cookie: `iw_session=${token}` }))).toBe(seconds() + 900);
    for (const cookie of ["", "iw_session=broken", `iw_session=header.${btoa('{"exp":"never"}')}.signature`])
      expect(sessionExpiryFromHeaders(new Headers({ cookie }))).toBeNull();
  });
});
