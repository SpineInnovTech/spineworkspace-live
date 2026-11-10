import { beforeEach, afterEach, expect, it, vi } from "vitest";
import { BOARD_SCOPE_HEADER, boardScopeKey } from "@/lib/board-scope";
const { resolveActor, getGatewaySessionCredential, gatewayBase } = vi.hoisted(() => ({
  resolveActor: vi.fn(),
  getGatewaySessionCredential: vi.fn(),
  gatewayBase: vi.fn(),
}));
vi.mock("server-only", () => ({}));
vi.mock("@/lib/server/session", () => ({ resolveActor, getGatewaySessionCredential }));
vi.mock("@/lib/server/board/upstream", () => ({ gatewayBase }));
import { GET, POST } from "./route";
const actor = {
  tenantId: "tenant-a",
  workspaceId: "workspace-a",
  userId: "actor-a",
  via: "session",
  profile: "member",
};
const evidence = () => ({
  scope: { tenantId: actor.tenantId, workspaceId: actor.workspaceId, actorId: actor.userId },
  activations: [],
});
const route = (path: string[] = []) => ({ params: Promise.resolve({ path }) });
function req(method = "GET", headers: Record<string, string> = {}) {
  return new Request("https://platform.example.com/api/v1/personal-activation", {
    method,
    headers: {
      origin: "https://platform.example.com",
      [BOARD_SCOPE_HEADER]: boardScopeKey(actor),
      ...headers,
    },
    ...(method === "POST" ? { body: "{}" } : {}),
  });
}
beforeEach(() => {
  vi.resetAllMocks();
  resolveActor.mockResolvedValue(actor);
  getGatewaySessionCredential.mockResolvedValue("fixture-session");
  gatewayBase.mockReturnValue("https://gateway.example.com");
  vi.stubGlobal(
    "fetch",
    vi.fn(async () => Response.json(evidence()))
  );
});
afterEach(() => vi.unstubAllGlobals());
it("allows the verified personal member session and forwards exact workspace authority", async () => {
  const response = await GET(req(), route());
  expect(response.status).toBe(200);
  expect(await response.json()).toMatchObject({ scope: boardScopeKey(actor), data: evidence() });
  expect(fetch).toHaveBeenCalledWith(
    "https://gateway.example.com/api/v1/activation/personal/hubspot",
    expect.objectContaining({
      headers: expect.objectContaining({
        "x-expected-workspace-id": actor.workspaceId,
        authorization: "Bearer fixture-session",
      }),
    })
  );
});
it.each([null, { ...actor, via: "api-key" }, { ...actor, profile: "guest" }])(
  "denies unverified/unsupported identity %j",
  async (value) => {
    resolveActor.mockResolvedValue(value);
    expect((await GET(req(), route())).status).toBe(value ? 403 : 401);
    expect(fetch).not.toHaveBeenCalled();
  }
);
it("rejects cross-origin and changed workspace mutations", async () => {
  expect((await POST(req("POST", { origin: "https://other.example.com" }), route())).status).toBe(
    403
  );
  expect((await POST(req("POST", { [BOARD_SCOPE_HEADER]: "other" }), route())).status).toBe(409);
  expect(fetch).not.toHaveBeenCalled();
});
it.each(["tenantId", "workspaceId", "actorId"])(
  "refuses mismatched owner %s in readback",
  async (key) => {
    vi.mocked(fetch).mockResolvedValue(
      Response.json({ ...evidence(), scope: { ...evidence().scope, [key]: "other" } })
    );
    expect((await GET(req(), route())).status).toBe(502);
  }
);
it("does not proxy unrecognized actions", async () => {
  expect(
    (await POST(req("POST"), route(["11111111-1111-4111-8111-111111111111", "execute"]))).status
  ).toBe(400);
  expect(fetch).not.toHaveBeenCalled();
});
it("does not interpret an executor response as canonical verification", async () => {
  vi.mocked(fetch).mockResolvedValue(Response.json({ scope: evidence().scope, complete: true }));
  expect((await GET(req(), route())).status).toBe(502);
});
