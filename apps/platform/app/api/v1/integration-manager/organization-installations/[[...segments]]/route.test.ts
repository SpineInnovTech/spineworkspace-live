import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { BOARD_SCOPE_HEADER, boardScopeKey } from "@/lib/board-scope";
const { resolveActor, getGatewaySessionCredential, gatewayBase, changeAuthorityRequired } =
  vi.hoisted(() => ({
    resolveActor: vi.fn(), getGatewaySessionCredential: vi.fn(), gatewayBase: vi.fn(),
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

const actor = { tenantId: "tenant", workspaceId: "workspace", userId: "person", profile: "admin", via: "session" };
const ID = "0f1e2d3c-4b5a-4968-8776-655443322110";
const gatewayInstallation = {
  id: ID, tenantId: "tenant", workspaceId: "workspace", providerKey: "github",
  connectorUid: "github/private-connector", installationId: "177736886", source: "operator_installation",
  boundByActorId: "person", updatedByActorId: "other-admin", accountLogin: "Example-Org", enabled: true, version: 3,
  syncRequestedAt: null,
  lastRun: { status: "completed", at: "2026-11-12T10:00:00.000Z", completedAt: "2026-11-12T10:04:00.000Z", error: null },
  createdAt: "2026-11-12T09:00:00.000Z", updatedAt: "2026-11-12T10:04:00.000Z",
};
const consoleInstallation = {
  id: ID, providerKey: "github", source: "operator_installation", installationId: "177736886", accountLogin: "Example-Org",
  enabled: true, version: 3, syncRequestedAt: null,
  lastRun: { status: "completed", at: "2026-11-12T10:00:00.000Z", completedAt: "2026-11-12T10:04:00.000Z", error: null },
  boundByViewer: true, createdAt: "2026-11-12T09:00:00.000Z", updatedAt: "2026-11-12T10:04:00.000Z",
};
const route = (...segments: string[]) => ({ params: Promise.resolve(segments.length ? { segments } : {}) });
function request(method = "GET", body?: unknown, path = "") {
  return new Request(`https://platform.test/api/v1/integration-manager/organization-installations${path}`, {
    method,
    headers: { origin: "https://platform.test", "content-type": "application/json", [BOARD_SCOPE_HEADER]: boardScopeKey(actor) },
    ...(body === undefined ? {} : { body: typeof body === "string" ? body : JSON.stringify(body) }),
  });
}
beforeEach(() => {
  vi.resetAllMocks();
  resolveActor.mockResolvedValue(actor);
  getGatewaySessionCredential.mockResolvedValue("verified-session");
  gatewayBase.mockReturnValue("https://gateway.test");
  changeAuthorityRequired.mockResolvedValue(false);
});
afterEach(() => vi.unstubAllGlobals());

it("lists installations without broker references or actor identities", async () => {
  const fetcher = vi.fn(async () => Response.json({ installations: [gatewayInstallation] }));
  vi.stubGlobal("fetch", fetcher);
  const response = await GET(request(), route());
  expect(response.status).toBe(200);
  expect(await response.json()).toEqual({ installations: [consoleInstallation] });
  expect(response.headers.get("cache-control")).toBe("private, no-store");
  expect(fetcher).toHaveBeenCalledWith("https://gateway.test/api/v1/organization-installations", expect.objectContaining({
    method: "GET",
    headers: {
      authorization: "Bearer verified-session", "content-type": "application/json", "x-tenant-id": "tenant", "x-expected-workspace-id": "workspace",
      "x-correlation-id": response.headers.get("x-correlation-id"),
    },
  }));
});

it("binds only an explicit provider key and forwards each item action to its exact path", async () => {
  const fetcher = vi.fn(async () => Response.json({ installation: gatewayInstallation }, { status: 201 }));
  vi.stubGlobal("fetch", fetcher);
  const bound = await POST(request("POST", { providerKey: "github" }), route());
  expect(bound.status).toBe(201);
  expect(await bound.json()).toEqual({ installation: consoleInstallation });
  expect(fetcher).toHaveBeenLastCalledWith("https://gateway.test/api/v1/organization-installations",
    expect.objectContaining({ method: "POST", body: JSON.stringify({ providerKey: "github" }) }));

  for (const action of ["disable", "enable", "sync"]) {
    fetcher.mockResolvedValueOnce(Response.json({ installation: gatewayInstallation }, { status: action === "sync" ? 202 : 200 }));
    const changed = await POST(request("POST", undefined, `/${ID}/${action}`), route(ID, action));
    expect(changed.status).toBe(action === "sync" ? 202 : 200);
    expect(fetcher).toHaveBeenLastCalledWith(`https://gateway.test/api/v1/organization-installations/${ID}/${action}`,
      expect.not.objectContaining({ body: expect.anything() }));
  }
});

it("refuses injected fields, unknown providers, unknown paths, cross-origin and a changed workspace before the Gateway", async () => {
  const fetcher = vi.fn();
  vi.stubGlobal("fetch", fetcher);
  expect((await POST(request("POST", { providerKey: "github", installationId: "1" }), route())).status).toBe(400);
  expect((await POST(request("POST", { providerKey: "gitlab" }), route())).status).toBe(400);
  expect((await POST(request("POST", "not json"), route())).status).toBe(400);
  expect((await POST(request("POST", undefined, `/${ID}/delete`), route(ID, "delete"))).status).toBe(404);
  expect((await POST(request("POST", undefined, "/not-an-id/sync"), route("not-an-id", "sync"))).status).toBe(404);
  expect((await GET(request("GET", undefined, `/${ID}/sync`), route(ID, "sync"))).status).toBe(404);
  const crossOrigin = request("POST", { providerKey: "github" });
  crossOrigin.headers.set("origin", "https://other.test");
  expect((await POST(crossOrigin, route())).status).toBe(403);
  resolveActor.mockResolvedValue({ ...actor, workspaceId: "new-workspace" });
  expect((await GET(request(), route())).status).toBe(409);
  resolveActor.mockResolvedValue({ ...actor, profile: "guest" });
  expect((await GET(request(), route())).status).toBe(403);
  resolveActor.mockResolvedValue(null);
  expect((await GET(request(), route())).status).toBe(401);
  expect(fetcher).not.toHaveBeenCalled();
});

it("explains known Gateway refusals and never reflects unknown upstream text", async () => {
  vi.stubGlobal("fetch", vi.fn(async () => Response.json({ error: "installation_flow_required" }, { status: 403 })));
  const flow = await POST(request("POST", { providerKey: "github" }), route());
  expect(flow.status).toBe(403);
  expect(await flow.json()).toEqual({
    error: "Installing the GitHub App on your own organization is not available yet.", code: "installation_flow_required",
  });
  vi.stubGlobal("fetch", vi.fn(async () => Response.json({ error: "<script>raw upstream</script>" }, { status: 500 })));
  const unknown = await GET(request(), route());
  expect(unknown.status).toBe(502);
  const body = await unknown.json();
  expect(body.code).toBe("unavailable");
  expect(JSON.stringify(body)).not.toContain("script");
});

it("refuses an upstream installation it cannot validate", async () => {
  vi.stubGlobal("fetch", vi.fn(async () => Response.json({ installations: [{ ...gatewayInstallation, lastRun: { ...gatewayInstallation.lastRun, status: "unknown" } }] })));
  expect((await GET(request(), route())).status).toBe(502);
  vi.stubGlobal("fetch", vi.fn(async () => Response.json({ installations: [{ ...gatewayInstallation, providerKey: "gitlab" }] })));
  expect((await GET(request(), route())).status).toBe(502);
});
