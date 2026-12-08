import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { BOARD_SCOPE_HEADER, boardScopeKey } from "@/lib/board-scope";
const { resolveActor } = vi.hoisted(() => ({ resolveActor: vi.fn() }));
vi.mock("@/lib/server/session", () => ({ resolveActor, changeAuthorityRequired: vi.fn() })); vi.mock("server-only", () => ({}));
import { GET } from "./route";
const actor = { userId: "user-a", tenantId: "tenant-a", workspaceId: "workspace-a", profile: "member", via: "session" };
const registry = {
  name: "@integratewise/sdk",
  "dist-tags": { latest: "1.2.1" },
  time: {
    created: "2026-11-01T00:00:00.000Z",
    modified: "2026-12-08T09:00:00.000Z",
    "1.2.0": "2026-12-01T00:00:00.000Z",
    "1.2.1": "2026-12-08T09:00:00.000Z",
  },
};
const request = (search = "", scope = boardScopeKey(actor)) =>
  new Request(`https://platform.fixture/api/v1/sdk/versions${search}`, {
    headers: { [BOARD_SCOPE_HEADER]: scope },
  });
beforeEach(() => { resolveActor.mockResolvedValue(actor); });
afterEach(() => { vi.unstubAllGlobals(); vi.clearAllMocks(); });
it("reads published versions from the public npm registry", async () => {
  vi.stubGlobal("fetch", vi.fn().mockResolvedValue(Response.json(registry)));
  const response = await GET(request());
  expect(response.status).toBe(200);
  const body = (await response.json()) as { data?: { packageName?: string; latest?: string; versions?: { version: string }[] } };
  expect(body.data?.packageName).toBe("@integratewise/sdk");
  expect(body.data?.latest).toBe("1.2.1");
  expect(body.data?.versions?.map((entry) => entry.version)).toEqual(["1.2.1", "1.2.0"]);
});
it("refuses queries, unverified sessions and unreadable registries", async () => {
  expect((await GET(request("?x=1"))).status).toBe(400);
  resolveActor.mockResolvedValue(null);
  expect((await GET(request())).status).toBe(401);
  resolveActor.mockResolvedValue(actor);
  vi.stubGlobal("fetch", vi.fn().mockResolvedValueOnce(Response.json({ error: "down" }, { status: 500 })).mockResolvedValueOnce(Response.json({ name: "x" })));
  expect((await GET(request())).status).toBe(503);
  expect((await GET(request())).status).toBe(503);
});
