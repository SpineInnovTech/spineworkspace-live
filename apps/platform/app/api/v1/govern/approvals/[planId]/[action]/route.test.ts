import { beforeEach, afterEach, expect, it, vi } from "vitest";
import { BOARD_SCOPE_HEADER, boardScopeKey } from "@/lib/board-scope";
const { resolveActor, getGatewaySessionCredential } = vi.hoisted(() => ({ resolveActor: vi.fn(), getGatewaySessionCredential: vi.fn() }));
vi.mock("server-only", () => ({}));
vi.mock("@/lib/server/session", () => ({ resolveActor, getGatewaySessionCredential }));
vi.mock("@/lib/server/board/upstream", () => ({ gatewayBase: () => "https://gateway.fixture" }));
import { GET, POST } from "./route";
const actor = { userId: "reviewer", tenantId: "tenant", workspaceId: "workspace", profile: "admin", via: "session" };
const planId = "xpl_fixture";
const outcome = { scope: { tenantId: actor.tenantId, workspaceId: actor.workspaceId }, execution_plan_id: planId,
  governance_decision_id: "gvd_fixture", plan_hash: "a".repeat(64), decision: null, history: [], execution: null, complete: false };
const fetch = vi.fn<typeof globalThis.fetch>();
function call(action = "outcome", headers: Record<string, string> = {}, body = "{}") {
  const writing = action === "decide";
  return (writing ? POST : GET)(new Request(`https://platform.fixture/api/v1/govern/approvals/${planId}/${action}`, {
    method: writing ? "POST" : "GET", headers: { origin: "https://platform.fixture", [BOARD_SCOPE_HEADER]: boardScopeKey(actor), ...headers },
    ...(writing ? { body } : {}),
  }), { params: Promise.resolve({ planId, action }) });
}
beforeEach(() => { vi.resetAllMocks(); resolveActor.mockResolvedValue(actor); getGatewaySessionCredential.mockResolvedValue("fixture-session");
  fetch.mockResolvedValue(Response.json({ outcome })); vi.stubGlobal("fetch", fetch); });
afterEach(() => vi.unstubAllGlobals());
it("forwards only verified session scope and projects credential-free independent outcome", async () => {
  fetch.mockResolvedValue(Response.json({ outcome: { ...outcome, approval_token: "private" }, approval_token: "private" }));
  const response = await call();
  expect(response.status).toBe(200); expect(await response.json()).toEqual({ outcome });
  expect(response.headers.get("cache-control")).toBe("private, no-store");
  expect(fetch.mock.calls[0][1]).toMatchObject({ headers: { authorization: "Bearer fixture-session", "x-tenant-id": "tenant", "x-expected-workspace-id": "workspace" }, redirect: "manual", cache: "no-store" });
});
it("blocks cross-origin mutations, stale scope, keys and non-admin roles before Gateway access", async () => {
  expect((await call("decide", { origin: "https://other.fixture" })).status).toBe(403);
  expect((await call("decide", { "sec-fetch-site": "cross-site" })).status).toBe(403);
  expect((await call("decide", { [BOARD_SCOPE_HEADER]: "" })).status).toBe(409);
  resolveActor.mockResolvedValue({ ...actor, via: "api-key" }); expect((await call("decide")).status).toBe(403);
  resolveActor.mockResolvedValue({ ...actor, profile: "member" }); expect((await call("decide")).status).toBe(403);
  expect(fetch).not.toHaveBeenCalled();
});
it("rejects cross-workspace or falsely completed evidence", async () => {
  for (const change of [{ scope: { tenantId: "tenant", workspaceId: "other" } }, { complete: true }]) {
    fetch.mockResolvedValue(Response.json({ outcome: { ...outcome, ...change } }));
    expect((await call()).status).toBe(502);
  }
});
it("does not turn a lost mutation response into a confirmed failure or retry", async () => {
  fetch.mockRejectedValue(new Error("lost response"));
  const response = await call("decide");
  expect(response.status).toBe(503);
  expect(await response.json()).toEqual({ error: "approval_request_unconfirmed" });
  expect(fetch).toHaveBeenCalledTimes(1);
});
it("refuses oversized writes before forwarding", async () => {
  expect((await call("decide", {}, "x".repeat(6_001))).status).toBe(400);
  expect(fetch).not.toHaveBeenCalled();
});
it("allows an active member to restore only their exact scoped Work without approval rights", async () => {
  resolveActor.mockResolvedValue({ ...actor, profile: "member" });
  const resumption = { scope: { ...outcome.scope, actorId: actor.userId }, planId, planHash: outcome.plan_hash,
    work: { id: "work-fixture", title: "Existing Work", state: "active" }, outcome: { ...outcome, work_id: "work-fixture" },
    continuity: { state: "pending", runId: null } };
  fetch.mockResolvedValue(Response.json({ ...resumption, private: "must not pass" }));
  const response = await call("resume");
  expect(response.status).toBe(200); expect(await response.json()).toEqual({ resumption });
  fetch.mockResolvedValue(Response.json({ ...resumption, scope: { ...resumption.scope, actorId: "other" } }));
  expect((await call("resume")).status).toBe(502);
  expect((await call("decide")).status).toBe(403);
});
it.each([[409,"plan_domain_context_required"],[403,"domain_policy_invalid"],[403,"domain_membership_required"]])("preserves safe domain denial %s/%s without owner details", async (status, code) => {
  fetch.mockResolvedValue(Response.json({error: code, private: "owner-secret"}, {status: Number(status)}));
  const response = await call("decide");
  expect(response.status).toBe(status); expect(await response.json()).toEqual({error: code});
});
it("does not relay arbitrary owner error details as a domain denial", async () => {
  fetch.mockResolvedValue(Response.json({error: "private-owner-message"}, {status: 409}));
  expect(await (await call("decide")).json()).toEqual({error: "approval_request_unconfirmed"});
});
