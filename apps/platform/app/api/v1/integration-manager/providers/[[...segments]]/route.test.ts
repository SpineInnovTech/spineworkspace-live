import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { BOARD_SCOPE_HEADER, boardScopeKey } from "@/lib/board-scope";
const { resolveActor, getGatewaySessionCredential, gatewayBase, changeAuthorityRequired } =
  vi.hoisted(() => ({
    resolveActor: vi.fn(),
    getGatewaySessionCredential: vi.fn(),
    gatewayBase: vi.fn(),
    changeAuthorityRequired: vi.fn(),
  }));
vi.mock("server-only", () => ({}));
vi.mock("@/lib/server/session", () => ({
  resolveActor,
  getGatewaySessionCredential,
  changeAuthorityRequired,
  CHANGE_AUTHORITY_MESSAGE: "Requires an organization owner or admin",
}));
vi.mock("@/lib/server/board/upstream", () => ({ gatewayBase }));
import { GET, POST } from "./route";
const actor = {
  userId: "person-a",
  tenantId: "tenant-a",
  workspaceId: "workspace-a",
  profile: "admin",
  via: "session",
};
const account = {
  id: "12345678-1234-4123-8123-123456789abc",
  providerId: "github",
  name: "GitHub",
  version: 1,
  enabled: true,
  state: "authorized",
  updatedAt: "2026-01-01T00:00:00Z",
  connectionScope: "personal",
  authorizationOnly: true,
};
const context = (segments: string[] = []) => ({ params: Promise.resolve({ segments }) });
function request(method = "GET", body?: string, scope = boardScopeKey(actor)) {
  return new Request("https://platform.test/api/v1/integration-manager/providers", {
    method,
    headers: {
      origin: "https://platform.test",
      "content-type": "application/json",
      [BOARD_SCOPE_HEADER]: scope,
      authorization: "Bearer ignored-client-token",
      "x-tenant-id": "foreign",
    },
    ...(body === undefined ? {} : { body }),
  });
}
beforeEach(() => {
  vi.resetAllMocks();
  resolveActor.mockResolvedValue(actor);
  gatewayBase.mockReturnValue("https://gateway.test");
  getGatewaySessionCredential.mockResolvedValue("verified-session");
  changeAuthorityRequired.mockResolvedValue(false);
});
afterEach(() => vi.unstubAllGlobals());
describe("personal provider facade", () => {
  it("uses authoritative scope and strips private broker fields", async () => {
    const fetcher = vi.fn(async () =>
      Response.json({
        accounts: [{ ...account, credentials: "secret", connection_id: "private" }],
        token: "secret",
      })
    );
    vi.stubGlobal("fetch", fetcher);
    const response = await GET(request(), context());
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ accounts: [account] });
    const [url, options] = fetcher.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toBe("https://gateway.test/api/v1/managed-connection-intents/providers");
    expect(new Headers(options.headers).get("authorization")).toBe("Bearer verified-session");
    expect(new Headers(options.headers).get("x-tenant-id")).toBe("tenant-a");
    expect(new Headers(options.headers).get("x-expected-workspace-id")).toBe("workspace-a");
  });
  it("rejects stale scope and unverified identity before calling upstream", async () => {
    const fetcher = vi.fn();
    vi.stubGlobal("fetch", fetcher);
    expect((await GET(request("GET", undefined, "stale"), context())).status).toBe(409);
    resolveActor.mockResolvedValue(null);
    expect((await GET(request(), context())).status).toBe(401);
    expect(fetcher).not.toHaveBeenCalled();
  });
  it("removes only the selected personal intent with its expected version", async () => {
    const fetcher = vi.fn(async () =>
      Response.json({ account: { ...account, enabled: false, state: "disabled", version: 2 } })
    );
    vi.stubGlobal("fetch", fetcher);
    expect(
      (await POST(request("POST", JSON.stringify({ version: 1 })), context(["github", "disable"])))
        .status
    ).toBe(200);
    const [url, options] = fetcher.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toBe(
      "https://gateway.test/api/v1/managed-connection-intents/providers/github/disable"
    );
    expect(options.body).toBe('{"version":1}');
  });
  it("rejects cross-origin removal, malformed bodies and caller identity fields", async () => {
    const fetcher = vi.fn();
    vi.stubGlobal("fetch", fetcher);
    const cross = request("POST", "{}");
    cross.headers.set("origin", "https://foreign.test");
    expect((await POST(cross, context(["github", "disable"]))).status).toBe(403);
    for (const body of ["{", '{"version":1,"actorId":"foreign"}'])
      expect((await POST(request("POST", body), context(["github", "disable"]))).status).toBe(400);
    expect(fetcher).not.toHaveBeenCalled();
  });
  it("never renders an unsupported successful response as a confirmed account", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => Response.json({ accounts: [{ ...account, state: "ingested" }] }))
    );
    expect((await GET(request(), context())).status).toBe(502);
  });
});
