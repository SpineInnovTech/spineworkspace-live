import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { endSession, establishSession } from "@/lib/spineworkspace/auth";
import { renewWorkspaceSession } from "./workspace-session-renewal";
import { automaticSessionMutationAvailable, SESSION_END_CHANNEL, SESSION_MUTATION_LOCK, sessionMutationGeneration, withSessionMutation } from "./session-mutation";

function deferred<T>() {
  let resolve!: (value: T) => void;
  const promise = new Promise<T>(done => { resolve = done; });
  return { promise, resolve };
}
const input = () => ({ authUrl: "https://auth.example.test", userId: "person-a", tenantId: "tenant-a", workspaceId: "workspace-a",
  returnTo: "/workspace", signal: new AbortController().signal });
const renewalResult = () => Response.json({ authenticated: true, userId: "person-a", tenantId: "tenant-a", workspaceId: "workspace-a", expiresAt: Math.floor(Date.now() / 1000) + 900 });
let requestLock: ReturnType<typeof vi.fn>;
beforeEach(() => {
  // One origin-wide FIFO, shared by all callers, models the Web Locks contract.
  let tail: Promise<unknown> = Promise.resolve();
  requestLock = vi.fn((_name: string, options: { signal?: AbortSignal }, run: () => Promise<unknown>) => {
    const next = tail.then(() => {
      if (options.signal?.aborted) throw new DOMException("Aborted", "AbortError");
      return run();
    });
    tail = next.catch(() => {});
    return next;
  });
  const storage = new Map<string, string>();
  vi.stubGlobal("navigator", { locks: { request: requestLock } });
  vi.stubGlobal("localStorage", { getItem: (key: string) => storage.get(key) ?? null,
    setItem: (key: string, value: string) => { storage.set(key, value); }, removeItem: (key: string) => { storage.delete(key); } });
});
afterEach(() => { vi.unstubAllGlobals(); });

describe("shared app-session mutation ordering", () => {
  it("never rewrites the generation while reading it or probing storage support", () => {
    localStorage.setItem(SESSION_END_CHANNEL, "newer-explicit-session");
    const write = vi.spyOn(localStorage, "setItem");
    expect(sessionMutationGeneration()).toBe("newer-explicit-session");
    expect(write).not.toHaveBeenCalled();
    expect(automaticSessionMutationAvailable()).toBe(true);
    expect(write.mock.calls.every(([key]) => key !== SESSION_END_CHANNEL)).toBe(true);
    expect(sessionMutationGeneration()).toBe("newer-explicit-session");
  });
  it("finishes an in-flight renewal before a later explicit account/workspace selection can set its cookies", async () => {
    const entered = deferred<void>(), finish = deferred<Response>();
    const writes: string[] = [];
    vi.stubGlobal("fetch", vi.fn(async (url: string, init: RequestInit) => {
      if (url.endsWith("/token")) return Response.json({ token: "old.account.credential" });
      const body = JSON.parse(init.body as string);
      if (body.intent === "renewal") { entered.resolve(); const response = await finish.promise; writes.push("renewal-a"); return response; }
      writes.push("explicit-b"); return Response.json({ returnTo: "/workspace" });
    }));
    const renewal = renewWorkspaceSession(input()); await entered.promise;
    const selection = establishSession("new.account.credential");
    await Promise.resolve(); expect(writes).toEqual([]);
    finish.resolve(renewalResult()); await Promise.all([renewal, selection]);
    expect(writes).toEqual(["renewal-a", "explicit-b"]);
    expect(requestLock.mock.calls.every(call => call[0] === SESSION_MUTATION_LOCK)).toBe(true);
  });

  it("finishes a delayed renewal before logout DELETE and leaves the cookie cleared", async () => {
    const entered = deferred<void>(), finish = deferred<Response>();
    const writes: string[] = [];
    vi.stubGlobal("fetch", vi.fn(async (url: string, init: RequestInit) => {
      if (url.endsWith("/token")) return Response.json({ token: "old.account.credential" });
      if (init.method === "DELETE") { writes.push("delete"); return Response.json({ ok: true }); }
      entered.resolve(); const response = await finish.promise; writes.push("renewal"); return response;
    }));
    const renewal = renewWorkspaceSession(input()); await entered.promise;
    const logout = endSession(); await Promise.resolve(); expect(writes).toEqual([]);
    finish.resolve(renewalResult()); await Promise.all([renewal, logout]);
    expect(writes).toEqual(["renewal", "delete"]);
  });

  it("rejects a renewal queued behind logout even before a cross-tab logout event is processed", async () => {
    const entered = deferred<void>(), finish = deferred<Response>();
    const generation = sessionMutationGeneration()!;
    const fetcher = vi.fn(async (url: string, init: RequestInit) => {
      if (url.endsWith("/token")) return Response.json({ token: "old.account.credential" });
      if (init.method === "DELETE") { entered.resolve(); return finish.promise; }
      throw new Error("Renewal POST must never run after logout");
    });
    vi.stubGlobal("fetch", fetcher);
    const logout = endSession(); await entered.promise;
    const renewal = renewWorkspaceSession({ ...input(), generation });
    const rejected = expect(renewal).rejects.toMatchObject({ status: "sign-in-required" });
    finish.resolve(Response.json({ ok: true })); await Promise.all([logout, rejected]);
    expect(fetcher.mock.calls.filter(call => call[1]?.method === "POST")).toHaveLength(0);
  });

  it("rejects an earlier token fetch once an explicit session exchange advances the generation", async () => {
    const token = deferred<Response>();
    const fetcher = vi.fn((url: string) => url.endsWith("/token") ? token.promise : Promise.resolve(Response.json({ returnTo: "/workspace" })));
    vi.stubGlobal("fetch", fetcher);
    const renewal = renewWorkspaceSession(input());
    const rejected = expect(renewal).rejects.toMatchObject({ status: "sign-in-required" });
    await establishSession("new.account.credential");
    token.resolve(Response.json({ token: "old.account.credential" })); await rejected;
    expect(fetcher).toHaveBeenCalledTimes(2);
  });

  it.each(["locks", "storage"])("disables automatic renewal without %s while explicit sign-in still works", async capability => {
    if (capability === "locks") vi.stubGlobal("navigator", {});
    else vi.stubGlobal("localStorage", { getItem: () => { throw new Error("disabled"); }, setItem: () => { throw new Error("disabled"); } });
    const fetcher = vi.fn().mockResolvedValue(Response.json({ returnTo: "/workspace" }));
    vi.stubGlobal("fetch", fetcher);
    await expect(renewWorkspaceSession(input())).rejects.toMatchObject({ status: "sign-in-required" });
    expect(fetcher).not.toHaveBeenCalled();
    await expect(establishSession("explicit.user.credential")).resolves.toEqual({ returnTo: "/workspace" });
  });

  it("never runs a queued renewal mutation after it is cancelled", async () => {
    const finish = deferred<void>();
    const first = withSessionMutation(() => finish.promise);
    await Promise.resolve();
    const abort = new AbortController(); const mutate = vi.fn(async () => {});
    const queued = withSessionMutation(mutate, { automatic: true, signal: abort.signal, generation: sessionMutationGeneration()! });
    const rejected = expect(queued).rejects.toMatchObject({ name: "AbortError" });
    abort.abort(); finish.resolve(); await Promise.all([first, rejected]);
    expect(mutate).not.toHaveBeenCalled();
  });
  it("checks the current scope inside the mutation queue and never deletes a newer session", async () => {
    const fetcher = vi.fn(); vi.stubGlobal("fetch", fetcher);
    const verify = vi.fn(async () => { throw new Error("scope_changed"); });
    const signOutIdentity = vi.fn(async () => {});
    await expect(endSession({ verifyCurrentSession: verify, signOutIdentity })).rejects.toThrow("scope_changed");
    expect(verify).toHaveBeenCalledOnce(); expect(fetcher).not.toHaveBeenCalled(); expect(signOutIdentity).not.toHaveBeenCalled();
  });
  it("holds the mutation queue until identity-provider logout finishes", async () => {
    const entered = deferred<void>(), finish = deferred<void>(); const order: string[] = [];
    vi.stubGlobal("fetch", vi.fn(async (_url: string, init: RequestInit) => {
      order.push(init.method === "DELETE" ? "delete" : "new-sign-in"); return Response.json({ returnTo: "/workspace" });
    }));
    const logout = endSession({ verifyCurrentSession: async () => { order.push("verify-scope"); }, signOutIdentity: async () => {
      entered.resolve(); await finish.promise; order.push("provider-sign-out");
    } });
    await entered.promise; const signIn = establishSession("new.identity.credential"); await Promise.resolve();
    expect(order).toEqual(["verify-scope", "delete"]);
    finish.resolve(); await Promise.all([logout, signIn]);
    expect(order).toEqual(["verify-scope", "delete", "provider-sign-out", "new-sign-in"]);
  });

});
