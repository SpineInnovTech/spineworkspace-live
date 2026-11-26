import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { BOARD_SCOPE_HEADER, boardScopeKey } from "@/lib/board-scope";

const { resolveActor, getGatewaySessionCredential } = vi.hoisted(() => ({
  resolveActor: vi.fn(),
  getGatewaySessionCredential: vi.fn(),
}));
vi.mock("server-only", () => ({}));
vi.mock("@/lib/server/session", () => ({ resolveActor, getGatewaySessionCredential }));
vi.mock("@/lib/server/board/upstream", () => ({ gatewayBase: () => "https://gateway.fixture" }));
import { GET } from "./route";

const actor = {
  tenantId: "tenant-review",
  workspaceId: "workspace-review",
  userId: "reviewer",
  profile: "admin",
  via: "session",
};
const planId = "xpl_review";
const review = {
  planId,
  planHash: "a".repeat(64),
  capabilityId: "ticket.create",
  toolCapabilityId: "jira.ticket.create",
  risk: "medium",
  reversibility: "reversible",
  createdAt: "2026-11-10T00:00:00Z",
  effects: [
    { operation: "create", targetType: "ticket", description: "Create the reviewed ticket" },
  ],
};
const envelope = {
  mode: "review_only",
  scope: { tenantId: actor.tenantId, workspaceId: actor.workspaceId },
  review,
};
let fetch: ReturnType<typeof vi.fn<typeof globalThis.fetch>>;
function request(id = planId, headers: Record<string, string> = {}) {
  return GET(new Request(`https://platform.fixture/api/v1/govern/approvals/${id}`, { headers }), {
    params: Promise.resolve({ planId: id }),
  });
}
beforeEach(() => {
  vi.clearAllMocks();
  resolveActor.mockResolvedValue(actor);
  getGatewaySessionCredential.mockResolvedValue("fixture-user-session");
  fetch = vi.fn<typeof globalThis.fetch>().mockImplementation(async () => Response.json(envelope));
  vi.stubGlobal("fetch", fetch);
});
afterEach(() => vi.unstubAllGlobals());

it("uses the verified workspace session and returns a private allowlisted review", async () => {
  fetch.mockResolvedValueOnce(
    Response.json({
      ...envelope,
      approval_token: "private-token",
      review: { ...review, normalizedInput: { private: true } },
    })
  );
  const response = await request(planId, {
    [BOARD_SCOPE_HEADER]: boardScopeKey(actor),
    "x-actor-id": "forged",
  });
  expect(response.status).toBe(200);
  expect(response.headers.get("cache-control")).toBe("private, no-store");
  expect(response.headers.get("vary")).toBe("Cookie, Authorization");
  expect(await response.json()).toEqual({ state: "ready", review });
  expect(fetch).toHaveBeenCalledWith(
    `https://gateway.fixture/api/v1/govern/approvals/${planId}`,
    expect.objectContaining({
      headers: expect.objectContaining({
        authorization: "Bearer fixture-user-session",
        "x-tenant-id": actor.tenantId,
        "x-expected-workspace-id": actor.workspaceId,
        accept: "application/json",
        "x-correlation-id": expect.any(String),
      }),
      cache: "no-store",
      redirect: "manual",
    })
  );
});

it("rejects API-key and non-admin callers before reading the owner", async () => {
  for (const changed of [{ via: "api-key" }, { profile: "member" }, { workspaceId: undefined }]) {
    resolveActor.mockResolvedValue({ ...actor, ...changed });
    expect((await request()).status).toBe(403);
  }
  expect(fetch).not.toHaveBeenCalled();
});

it("rejects a stale client workspace selection", async () => {
  expect(
    (
      await request(planId, {
        [BOARD_SCOPE_HEADER]: boardScopeKey({ ...actor, workspaceId: "previous" }),
      })
    ).status
  ).toBe(409);
  expect(fetch).not.toHaveBeenCalled();
});

it("does not expose a response for another tenant, workspace or plan", async () => {
  for (const response of [
    { ...envelope, scope: { ...envelope.scope, tenantId: "foreign" } },
    { ...envelope, scope: { ...envelope.scope, workspaceId: "foreign" } },
    { ...envelope, review: { ...review, planId: "xpl_foreign" } },
    { ...envelope, review: { ...review, effects: [{}] } },
  ]) {
    fetch.mockResolvedValueOnce(Response.json(response));
    const result = await request();
    expect(result.status).toBe(503);
    expect(await result.json()).toEqual({ state: "unavailable" });
  }
});

it("keeps missing, denied and unavailable owner states distinct", async () => {
  for (const [status, expected, state] of [
    [404, 404, "not_found"],
    [403, 403, "denied"],
    [500, 503, "unavailable"],
  ] as const) {
    fetch.mockResolvedValueOnce(Response.json({ private: "owner failure" }, { status }));
    const response = await request();
    expect(response.status).toBe(expected);
    expect(await response.json()).toEqual({ state });
  }
});

it.each([2_000, 2_001])("honors the owner's effect description boundary at %s characters", async (length) => {
  const description = "d".repeat(length);
  const detailedReview = {
    ...review, effects: review.effects.map((effect) => ({ ...effect, description })),
  };
  fetch.mockResolvedValueOnce(Response.json({ ...envelope, review: detailedReview }));
  const response = await request();
  expect(response.status).toBe(length === 2_000 ? 200 : 503);
  expect(await response.json()).toEqual(length === 2_000
    ? { state: "ready", review: detailedReview }
    : { state: "unavailable" });
});

it("fails closed for expired or unavailable sessions without returning plan data", async () => {
  resolveActor.mockResolvedValueOnce(null);
  expect((await request()).status).toBe(401);
  getGatewaySessionCredential.mockResolvedValueOnce(null);
  expect((await request()).status).toBe(403);
  resolveActor.mockRejectedValueOnce(new Error("private provider error"));
  const result = await request();
  expect(result.status).toBe(503);
  expect(await result.json()).toEqual({ error: "approval_review_unavailable" });
  expect(fetch).not.toHaveBeenCalled();
});

it("does not reinterpret a Workbench proposal as a Govern plan", async () => {
  expect((await request("wcp_review")).status).toBe(404);
  expect(fetch).not.toHaveBeenCalled();
});
