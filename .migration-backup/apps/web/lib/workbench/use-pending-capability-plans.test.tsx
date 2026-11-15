// @vitest-environment jsdom
import { act, renderHook, waitFor, cleanup } from "@testing-library/react";
import { beforeEach, afterEach, describe, expect, it, vi } from "vitest";
import { readPendingCapabilityPlans, usePendingCapabilityPlans } from "./use-pending-capability-plans";
const api = vi.hoisted(() => vi.fn());
vi.mock("@/lib/api-client", () => ({ apiFetch: api }));
const scope = { tenantId: "tenant-a", workspaceId: "workspace-a", principalId: "user-a", capabilityId: "salesforce.account.update", viewId: "accounts", entityId: "account-1" };
function result() {
  return { scope: { ...scope }, activeContext: { viewId: scope.viewId, entityId: scope.entityId }, truncated: false,
    plans: [{ id: "saved-1", capabilityId: scope.capabilityId, status: "pending_approval", canApprove: true,
      context: { viewId: scope.viewId, entityId: scope.entityId }, review: { industry: "Private value" }, expiresAt: new Date(Date.now()+60000).toISOString() }] };
}
beforeEach(() => api.mockReset());
afterEach(() => { cleanup(); vi.useRealTimers(); vi.restoreAllMocks(); });
describe("pending action authority on resume", () => {
  it("refreshes a newly prepared action after an initially empty read and drops authority on denial", async () => {
    vi.useFakeTimers();
    vi.spyOn(document, "visibilityState", "get").mockReturnValue("visible");
    api.mockResolvedValueOnce({ ...result(), plans: [] }).mockRejectedValueOnce(new Error("membership revoked"));
    const hook = renderHook(({ localPlan }) => usePendingCapabilityPlans(scope, false, localPlan), {
      initialProps: { localPlan: false },
    });
    await act(async () => {});
    expect(hook.result.current.state).toBe("ready");
    await act(async () => { await vi.advanceTimersByTimeAsync(30_000); });
    expect(api).toHaveBeenCalledTimes(1);

    hook.rerender({ localPlan: true });
    await act(async () => { await vi.advanceTimersByTimeAsync(30_000); });
    expect(api).toHaveBeenCalledTimes(2);
    expect(hook.result.current.state).toBe("error");
    expect(hook.result.current.plans).toEqual([]);
  });
  it("pauses fresh-plan polling during submission and resumes it afterward", async () => {
    vi.useFakeTimers();
    vi.spyOn(document, "visibilityState", "get").mockReturnValue("visible");
    api.mockResolvedValue({ ...result(), plans: [] });
    const hook = renderHook(({ paused }) => usePendingCapabilityPlans(scope, paused, true), {
      initialProps: { paused: true },
    });
    await act(async () => {});
    await act(async () => { await vi.advanceTimersByTimeAsync(60_000); });
    expect(api).toHaveBeenCalledTimes(1);
    hook.rerender({ paused: false });
    await act(async () => { await vi.advanceTimersByTimeAsync(30_000); });
    expect(api).toHaveBeenCalledTimes(2);
    hook.unmount();
    await act(async () => { await vi.advanceTimersByTimeAsync(60_000); });
    expect(api).toHaveBeenCalledTimes(2);
  });
  it.each(["tenantId", "workspaceId", "principalId"] as const)("rejects mismatched %s without returning review data", async (key) => {
    const response = result(); response.scope[key] = "other"; api.mockResolvedValue(response);
    await expect(readPendingCapabilityPlans(scope)).rejects.toThrow("authority");
  });
  it.each(["viewId", "entityId"] as const)("rejects an action from another %s", async (key) => {
    const response = result(); response.plans[0].context[key] = "other"; api.mockResolvedValue(response);
    await expect(readPendingCapabilityPlans(scope)).rejects.toThrow("verified");
  });
  it.each(["not-a-date", "2000-01-01T00:00:00Z"])("rejects pending plans with invalid expiry %s", async (expiry) => {
    const response = result(); response.plans[0].expiresAt = expiry; api.mockResolvedValue(response);
    await expect(readPendingCapabilityPlans(scope)).rejects.toThrow("verified");
  });
  it("retains uncertain submitted actions without approval authority even after their proposal expires", async () => {
    const response = result(); Object.assign(response.plans[0], { status: "verification_pending", canApprove: false, expiresAt: "2000-01-01T00:00:00Z" }); api.mockResolvedValue(response);
    expect((await readPendingCapabilityPlans(scope)).plans[0].status).toBe("verification_pending");
    expect(api).toHaveBeenCalledWith(expect.stringContaining("capability-plans?"), expect.objectContaining({ method: "GET", cache: "no-store" }));
  });
  it("drops old principal data synchronously and ignores a delayed response after scope changes", async () => {
    let finish: (value: unknown) => void = () => {};
    api.mockImplementationOnce(() => new Promise((resolve) => { finish = resolve; }));
    const next = { ...scope, principalId: "user-b" };
    api.mockResolvedValueOnce({ ...result(), scope: next, plans: [] });
    const hook = renderHook(({ current }) => usePendingCapabilityPlans(current), { initialProps: { current: scope } });
    hook.rerender({ current: next });
    expect(hook.result.current.plans).toEqual([]);
    await waitFor(() => expect(hook.result.current.state).toBe("ready"));
    finish(result());
    await waitFor(() => expect(hook.result.current.plans).toEqual([]));
    expect(api.mock.calls[0][1].signal.aborted).toBe(true);
  });
  it("retains the current read when an equivalent scope is recreated in a different property order", async () => {
    api.mockResolvedValue(result());
    const hook = renderHook(({ current }) => usePendingCapabilityPlans(current), { initialProps: { current: scope } });
    await waitFor(() => expect(hook.result.current.state).toBe("ready"));
    hook.rerender({ current: {
      entityId: scope.entityId, viewId: scope.viewId, capabilityId: scope.capabilityId,
      principalId: scope.principalId, workspaceId: scope.workspaceId, tenantId: scope.tenantId,
    } });
    expect(api).toHaveBeenCalledTimes(1);
    expect(api.mock.calls[0][1].signal.aborted).toBe(false);
    expect(hook.result.current.plans[0].id).toBe("saved-1");
  });
  it.each(["tenantId", "workspaceId", "principalId", "capabilityId", "viewId", "entityId"] as const)(
    "clears saved review and aborts the prior read when %s changes", async (field) => {
      api.mockResolvedValueOnce(result()).mockImplementationOnce(() => new Promise(() => {}));
      const hook = renderHook(({ current }) => usePendingCapabilityPlans(current), { initialProps: { current: scope } });
      await waitFor(() => expect(hook.result.current.state).toBe("ready"));
      hook.rerender({ current: { ...scope, [field]: `${scope[field]}-new` } });
      expect(hook.result.current.state).toBe("loading");
      expect(hook.result.current.plans).toEqual([]);
      expect(api).toHaveBeenCalledTimes(2);
      expect(api.mock.calls[0][1].signal.aborted).toBe(true);
    },
  );
  it("continues past a page of reconciled history before returning older pending work", async () => {
    api.mockResolvedValueOnce({ ...result(), plans: [], truncated: true, nextCursor: "next-page" }).mockResolvedValueOnce(result());
    expect((await readPendingCapabilityPlans(scope)).plans.map(plan => plan.id)).toEqual(["saved-1"]);
    expect(api.mock.calls[1][0]).toContain("cursor=next-page");
  });
  it("fails closed if a continuation repeats instead of returning a false empty list", async () => {
    api.mockResolvedValue({ ...result(), plans: [], truncated: true, nextCursor: "repeated" });
    await expect(readPendingCapabilityPlans(scope)).rejects.toThrow("continued");
    expect(api).toHaveBeenCalledTimes(2);
  });
  it("revalidates authority on every continuation page", async () => {
    api.mockResolvedValueOnce({ ...result(), plans: [], truncated: true, nextCursor: "next-page" })
      .mockResolvedValueOnce({ ...result(), scope: { ...scope, principalId: "other-user" } });
    await expect(readPendingCapabilityPlans(scope)).rejects.toThrow("authority");
  });

});
