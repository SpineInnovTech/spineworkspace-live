import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { SESSION_BRIDGE_REQUEST, SESSION_BRIDGE_RESPONSE, SESSION_BRIDGE_ENDED } from "@spineworkspace/sdk/browser-session";
const dependencies = vi.hoisted(() => ({ renew: vi.fn(), register: vi.fn(), end: vi.fn(), signOut: vi.fn(), generation: vi.fn() }));
vi.mock("./workspace-session-renewal", async importOriginal => ({ ...await importOriginal<typeof import("./workspace-session-renewal")>(), renewWorkspaceSession: dependencies.renew, registerSessionRenewal: dependencies.register }));
vi.mock("./session-mutation", async importOriginal => ({ ...await importOriginal<typeof import("./session-mutation")>(), sessionMutationGeneration: dependencies.generation }));
vi.mock("@/lib/spineworkspace/auth", () => ({ endSession: dependencies.end }));
vi.mock("./neon-client", () => ({ getNeonAuthClient: () => ({ auth: { signOut: dependencies.signOut } }) }));
import { mountSessionBridgeOwner } from "./session-bridge-owner";
const scope = { userId: "person-a", tenantId: "tenant-a", workspaceId: "workspace-a" };
const origin = "https://platform.example.test";
const listeners = new Map<string, (event: MessageEvent<unknown>) => void>();
let parent: { postMessage: ReturnType<typeof vi.fn> };
let stop: (() => void) | undefined;
const flush = async () => { for (let i = 0; i < 16; i++) await Promise.resolve(); };
function request(action: string, extra: Record<string, unknown> = {}, eventOrigin = origin, source: unknown = parent) {
  listeners.get("message")?.({ origin: eventOrigin, source, data: { type: SESSION_BRIDGE_REQUEST, id: "request-1", action, scope, ...extra } } as MessageEvent);
}
beforeEach(() => {
  vi.clearAllMocks(); listeners.clear(); parent = { postMessage: vi.fn() };
  vi.stubGlobal("window", { parent, addEventListener: (type: string, listener: (event: MessageEvent) => void) => listeners.set(type, listener), removeEventListener: (type: string) => listeners.delete(type) });
  vi.stubGlobal("BroadcastChannel", undefined);
  dependencies.generation.mockReturnValue("generation-before-io"); dependencies.register.mockReturnValue(vi.fn());
  dependencies.renew.mockResolvedValue(2_000_000_000); dependencies.signOut.mockResolvedValue({ error: null });
  dependencies.end.mockImplementation(async (options: { verifyCurrentSession(): Promise<void>; signOutIdentity(): Promise<void> }) => { await options.verifyCurrentSession(); await options.signOutIdentity(); });
  vi.stubGlobal("fetch", vi.fn().mockResolvedValue(Response.json({ authenticated: true, ...scope, expiresAt: 2_000_000_000 })));
  stop = mountSessionBridgeOwner({ authUrl: "https://auth.example.test/auth", allowedOrigins: [origin] });
});
afterEach(() => { stop?.(); vi.unstubAllGlobals(); });
describe("session bridge owner", () => {
  it("ignores foreign origins, lookalikes, foreign windows and credential-bearing messages", async () => {
    request("renew", {}, "https://attacker.test"); request("renew", {}, `${origin}.attacker.test`); request("renew", {}, origin, {});
    request("renew", { token: "must-not-cross" }); await flush();
    expect(dependencies.renew).not.toHaveBeenCalled(); expect(parent.postMessage).not.toHaveBeenCalled();
  });
  it("returns only exact current scope and expiry, never a bearer", async () => {
    request("status"); await flush();
    expect(parent.postMessage).toHaveBeenCalledWith({ type: SESSION_BRIDGE_RESPONSE, id: "request-1", scope, status: "current", expiresAt: 2_000_000_000 }, origin);
  });
  it("denies a changed current workspace", async () => {
    vi.mocked(fetch).mockResolvedValue(Response.json({ authenticated: true, ...scope, workspaceId: "other", expiresAt: 2_000_000_000 }));
    request("status"); await flush(); expect(parent.postMessage).toHaveBeenCalledWith(expect.objectContaining({ status: "sign-in-required" }), origin);
  });
  it("captures generation before provider I/O and restricts renewal to requested verified scope", async () => {
    request("renew"); await flush();
    expect(dependencies.renew).toHaveBeenCalledWith(expect.objectContaining({ ...scope, generation: "generation-before-io", returnTo: "/workspace" }));
    expect(parent.postMessage).toHaveBeenCalledWith(expect.objectContaining({ status: "renewed" }), origin);
  });
  it("does not answer an aborted or late renewal", async () => {
    let finish!: (expiry: number) => void; dependencies.renew.mockReturnValue(new Promise<number>(resolve => { finish = resolve; }));
    request("renew"); await flush(); request("cancel"); finish(2_000_000_000); await flush();
    expect(dependencies.renew.mock.calls[0][0].signal.aborted).toBe(true); expect(parent.postMessage).not.toHaveBeenCalled();
  });
  it("scope-checks logout and includes provider sign-out in the owner queue", async () => {
    request("logout"); await flush(); expect(dependencies.end).toHaveBeenCalledOnce(); expect(dependencies.signOut).toHaveBeenCalledOnce();
    expect(parent.postMessage).toHaveBeenCalledWith(expect.objectContaining({ status: "signed-out" }), origin);
  });
  it("refuses stale-scope logout without signing out the newer identity", async () => {
    vi.mocked(fetch).mockResolvedValue(Response.json({ authenticated: true, ...scope, userId: "new-person", expiresAt: 2_000_000_000 }));
    request("logout"); await flush(); expect(dependencies.signOut).not.toHaveBeenCalled();
    expect(parent.postMessage).toHaveBeenCalledWith(expect.objectContaining({ status: "sign-in-required" }), origin);
  });
  it("redacts unexpected provider failures", async () => {
    dependencies.renew.mockRejectedValue(new Error("private provider token")); request("renew"); await flush();
    expect(parent.postMessage).toHaveBeenCalledWith({ type: SESSION_BRIDGE_RESPONSE, id: "request-1", scope, status: "unavailable" }, origin);
  });
  it("sends a credential-free ended event when another owner-origin tab signs out", async () => {
    request("status"); await flush(); listeners.get("storage")?.({ key: "spineworkspace-session-ended", newValue: "generation" } as unknown as MessageEvent);
    expect(parent.postMessage).toHaveBeenLastCalledWith({ type: SESSION_BRIDGE_ENDED }, origin);
  });
});
