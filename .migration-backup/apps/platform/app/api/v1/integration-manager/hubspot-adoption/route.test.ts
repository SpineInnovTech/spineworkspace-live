import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { BOARD_SCOPE_HEADER, boardScopeKey } from "@/lib/board-scope";
const { resolveActor, getGatewaySessionCredential, gatewayBase } = vi.hoisted(() => ({
  resolveActor: vi.fn(), getGatewaySessionCredential: vi.fn(), gatewayBase: vi.fn(),
}));
vi.mock("server-only", () => ({}));
vi.mock("@/lib/server/session", () => ({ resolveActor, getGatewaySessionCredential }));
vi.mock("@/lib/server/board/upstream", () => ({ gatewayBase }));
import { GET, POST } from "./route";

const actor = { tenantId: "tenant", workspaceId: "workspace", userId: "person", profile: "admin", via: "session" };
const source = { reference: "approved-source", revision: "1", label: "Approved account", portalId: "42" };
function request(method = "GET", body?: unknown) {
  return new Request("https://platform.test/api/v1/integration-manager/hubspot-adoption", {
    method, headers: { origin: "https://platform.test", "content-type": "application/json", [BOARD_SCOPE_HEADER]: boardScopeKey(actor) },
    ...(body ? { body: JSON.stringify(body) } : {}),
  });
}
beforeEach(() => {
  vi.resetAllMocks(); resolveActor.mockResolvedValue(actor);
  getGatewaySessionCredential.mockResolvedValue("verified-session"); gatewayBase.mockReturnValue("https://gateway.test");
});
afterEach(() => vi.unstubAllGlobals());

it("shows only public, workspace-approved reference metadata", async () => {
  vi.stubGlobal("fetch", vi.fn(async () => Response.json({ available: [{ ...source, connectionId: "private" }], adopted: { ...source, state: "authorized", credentials: "private" } })));
  const response = await GET(request());
  expect(await response.json()).toEqual({ available: [source], adopted: { ...source, state: "authorized" } });
  expect(response.headers.get("cache-control")).toBe("private, no-store");
});

it("forwards only an explicit opaque reference and verified workspace", async () => {
  const fetcher = vi.fn(async () => Response.json({ available: [source], adopted: { ...source, state: "authorized" } }, { status: 201 }));
  vi.stubGlobal("fetch", fetcher);
  const response = await POST(request("POST", { reference: source.reference, revision: source.revision }));
  expect(response.status).toBe(201);
  expect(fetcher).toHaveBeenCalledWith(expect.any(String), expect.objectContaining({
    body: JSON.stringify({ reference: source.reference, revision: source.revision }),
    headers: {
      authorization: "Bearer verified-session", "content-type": "application/json", "x-tenant-id": "tenant", "x-expected-workspace-id": "workspace",
      "x-correlation-id": response.headers.get("x-correlation-id"),
    },
  }));
});

it("rejects injected broker identifiers, changed workspace and cross-origin adoption", async () => {
  const fetcher = vi.fn(); vi.stubGlobal("fetch", fetcher);
  const body = { reference: source.reference, revision: source.revision };
  expect((await POST(request("POST", { ...body, connectionId: "private" }))).status).toBe(400);
  const crossOrigin = request("POST", body); crossOrigin.headers.set("origin", "https://other.test");
  expect((await POST(crossOrigin)).status).toBe(403);
  resolveActor.mockResolvedValue({ ...actor, workspaceId: "new-workspace" });
  expect((await POST(request("POST", body))).status).toBe(409);
  expect((await GET(request())).status).toBe(409);
  expect(fetcher).not.toHaveBeenCalled();
});

it("rejects an unconfirmed upstream adoption state", async () => {
  vi.stubGlobal("fetch", vi.fn(async () => Response.json({ available: [source], adopted: { ...source, state: "pending" } })));
  expect((await GET(request())).status).toBe(502);
});
