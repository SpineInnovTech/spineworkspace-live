import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { BOARD_SCOPE_HEADER, boardScopeKey } from "@/lib/board-scope";
const { resolveActor } = vi.hoisted(() => ({ resolveActor: vi.fn() }));
vi.mock("@/lib/server/session", () => ({ resolveActor, changeAuthorityRequired: vi.fn() })); vi.mock("server-only", () => ({}));
import { GET } from "./route";
const actor = { userId: "user-a", tenantId: "tenant-a", workspaceId: "workspace-a", profile: "member", via: "session" };
const catalog = {
  endpoint: "https://mcp.spineworkspace.com/mcp",
  transport: "streamable-http",
  authorization: "oauth",
  packages: [
    { id: "spine-network-chatgpt", name: "Spine Network for ChatGPT", hostId: "chatgpt", surface: "ChatGPT", setup: "manual", manifest: "distribution/chatgpt/package.json", artifacts: [] },
    { id: "spine-network-cursor", name: "Spine Network for Cursor", hostId: "cursor", surface: "Cursor", setup: "config", manifest: "distribution/cursor/package.json", artifacts: ["distribution/cursor/mcp.json"] },
  ],
};
const request = (search = "", scope = boardScopeKey(actor)) =>
  new Request(`https://platform.fixture/api/v1/marketplace/distribution${search}`, {
    headers: { [BOARD_SCOPE_HEADER]: scope },
  });
beforeEach(() => { resolveActor.mockResolvedValue(actor); });
afterEach(() => { vi.unstubAllGlobals(); vi.clearAllMocks(); });
it("reads the public distribution catalog", async () => {
  vi.stubGlobal("fetch", vi.fn().mockResolvedValue(Response.json(catalog)));
  const response = await GET(request());
  expect(response.status).toBe(200);
  const body = (await response.json()) as { data?: { packages?: { id: string }[] } };
  expect(body.data?.packages?.map((entry) => entry.id)).toEqual(["spine-network-chatgpt", "spine-network-cursor"]);
});
it("refuses queries, unverified sessions and unreadable catalogs", async () => {
  expect((await GET(request("?x=1"))).status).toBe(400);
  resolveActor.mockResolvedValue(null);
  expect((await GET(request())).status).toBe(401);
  resolveActor.mockResolvedValue(actor);
  vi.stubGlobal("fetch", vi.fn().mockResolvedValueOnce(Response.json({}, { status: 502 })).mockResolvedValueOnce(Response.json({ endpoint: "x" })));
  expect((await GET(request())).status).toBe(503);
  expect((await GET(request())).status).toBe(503);
});
