import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { BOARD_SCOPE_HEADER, boardScopeKey } from "@/lib/board-scope";
const { resolveActor, getGatewaySessionCredential, gatewayBase } = vi.hoisted(() => ({
  resolveActor: vi.fn(), getGatewaySessionCredential: vi.fn(), gatewayBase: vi.fn(),
}));
vi.mock("server-only", () => ({}));
vi.mock("@/lib/server/session", () => ({ resolveActor, getGatewaySessionCredential }));
vi.mock("@/lib/server/board/upstream", () => ({ gatewayBase }));
import { GET } from "./route";

const actor = { tenantId: "tenant", workspaceId: "workspace", userId: "person", profile: "member", via: "session" };
const sources = { organization_installation: "available", managed_intent: "available", tenant_connection: "unavailable", mcp_server: "available" };
const organization = {
  id: "organization_installation:0f1e2d3c", source: "organization_installation", tenantId: "tenant", workspaceId: "workspace",
  ownershipMode: "platform_managed", subject: "organization", broker: "vercel_connect", providerKey: "github",
  actorId: "person", grantedScopes: null,
  credentialReference: { broker: "vercel_connect", reference: "github/private-connector", installationId: "177736886" },
  delegationReference: null, status: "active", verification: "readback", lastVerifiedAt: "2026-11-12T10:04:00.000Z",
  version: 3, updatedAt: "2026-11-12T10:04:00.000Z",
};
const personal = {
  ...organization, id: "managed_intent:abc", source: "managed_intent", subject: "user", broker: "nango", providerKey: "hubspot",
  actorId: "person", grantedScopes: ["crm.objects.companies.read"],
  credentialReference: { broker: "nango", reference: "nango:private" }, status: "active",
};
const host = {
  ...organization, id: "mcp_server:srv", source: "mcp_server", ownershipMode: "host_managed", subject: "organization", broker: "host",
  providerKey: "mcp:Customer Server", actorId: "someone-else", credentialReference: null, delegationReference: "server-private",
  status: "pending", verification: "none", lastVerifiedAt: null,
};
function request() {
  return new Request("https://platform.test/api/v1/integration-manager/connection-registry", {
    headers: { [BOARD_SCOPE_HEADER]: boardScopeKey(actor) },
  });
}
beforeEach(() => {
  vi.resetAllMocks();
  resolveActor.mockResolvedValue(actor);
  getGatewaySessionCredential.mockResolvedValue("verified-session");
  gatewayBase.mockReturnValue("https://gateway.test");
});
afterEach(() => vi.unstubAllGlobals());

it("shows both ownership modes and source availability without credential or delegation references", async () => {
  const fetcher = vi.fn(async () => Response.json({ connections: [organization, personal, host], sources }));
  vi.stubGlobal("fetch", fetcher);
  const response = await GET(request());
  expect(response.status).toBe(200);
  const body = await response.json();
  expect(body.sources).toEqual(sources);
  expect(body.connections.map((item: { id: string; yours: boolean; ownershipMode: string }) => [item.id, item.ownershipMode, item.yours])).toEqual([
    ["organization_installation:0f1e2d3c", "platform_managed", false],
    ["managed_intent:abc", "platform_managed", true],
    ["mcp_server:srv", "host_managed", false],
  ]);
  const text = JSON.stringify(body);
  for (const secret of ["private-connector", "nango:private", "server-private", "177736886", "someone-else"]) expect(text).not.toContain(secret);
  expect(fetcher).toHaveBeenCalledWith("https://gateway.test/api/v1/connections", expect.objectContaining({
    headers: {
      authorization: "Bearer verified-session", "x-tenant-id": "tenant", "x-expected-workspace-id": "workspace",
      "x-correlation-id": response.headers.get("x-correlation-id"),
    },
  }));
  expect(response.headers.get("x-correlation-id")).toMatch(/^[0-9a-f-]{36}$/);
});

it("refuses a changed workspace, a guest and a missing session before the Gateway", async () => {
  const fetcher = vi.fn();
  vi.stubGlobal("fetch", fetcher);
  resolveActor.mockResolvedValue({ ...actor, workspaceId: "new-workspace" });
  expect((await GET(request())).status).toBe(409);
  resolveActor.mockResolvedValue({ ...actor, profile: "guest" });
  expect((await GET(request())).status).toBe(403);
  resolveActor.mockResolvedValue(actor);
  getGatewaySessionCredential.mockResolvedValue(null);
  expect((await GET(request())).status).toBe(401);
  expect(fetcher).not.toHaveBeenCalled();
});

it("refuses a registry it cannot validate rather than showing a partial list", async () => {
  vi.stubGlobal("fetch", vi.fn(async () => Response.json({ connections: [{ ...organization, status: "connected" }], sources })));
  expect((await GET(request())).status).toBe(502);
  vi.stubGlobal("fetch", vi.fn(async () => Response.json({ connections: [], sources: { ...sources, mcp_server: undefined } })));
  expect((await GET(request())).status).toBe(502);
  vi.stubGlobal("fetch", vi.fn(async () => Response.json({ error: "integration_workspace_changed" }, { status: 409 })));
  expect((await GET(request())).status).toBe(409);
});
