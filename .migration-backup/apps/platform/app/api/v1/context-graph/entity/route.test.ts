import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { BOARD_SCOPE_HEADER, boardScopeKey } from "@/lib/board-scope";
const { resolveActor, getGatewaySessionCredential } = vi.hoisted(() => ({ resolveActor: vi.fn(), getGatewaySessionCredential: vi.fn() }));
vi.mock("@/lib/server/session", () => ({ resolveActor, getGatewaySessionCredential })); vi.mock("server-only", () => ({}));
import { GET } from "./route";
const actor = { userId: "user-a", tenantId: "tenant-a", workspaceId: "workspace-a", profile: "member", via: "session" };
const entity = {
  version: "workspace-entity.v1",
  scope: { tenantId: actor.tenantId, workspaceId: actor.workspaceId, principalId: actor.userId },
  observedAt: "2026-11-10T12:00:00Z",
  requestedRef: "canonical-a",
  entity: { id: "canonical-a", label: "Fixture", type: "Account", version: 1, source: "fixture", admittedAt: "2026-11-10T12:00:00Z", evidenceRef: `intake:${"a".repeat(64)}`, data: { name: "Fixture" } },
};
const request = (search = "?ref=canonical-a", scope = boardScopeKey(actor)) => new Request(`https://platform.fixture/api/v1/context-graph/entity${search}`, { headers: { [BOARD_SCOPE_HEADER]: scope, "x-tenant-id": "forged" } });
beforeEach(() => { resolveActor.mockResolvedValue(actor); getGatewaySessionCredential.mockResolvedValue("fixture-session"); vi.stubEnv("IW_GATEWAY_URL", "https://gateway.fixture"); });
afterEach(() => { vi.unstubAllEnvs(); vi.unstubAllGlobals(); vi.clearAllMocks(); });
it("opens one admitted record by reference through the session-derived scope", async () => {
  const fetch = vi.fn().mockResolvedValue(Response.json(entity)); vi.stubGlobal("fetch", fetch);
  const response = await GET(request()); expect(response.status).toBe(200);
  expect(await response.json()).toMatchObject({ scope: boardScopeKey(actor), data: entity });
  const [url, init] = fetch.mock.calls[0] as [string, RequestInit];
  expect(url).toBe("https://gateway.fixture/api/v1/context-graph?entity_ref=canonical-a");
  expect((init.headers as Record<string, string>)["x-expected-workspace-id"]).toBe(actor.workspaceId);
});
it("refuses unbounded or ambiguous references before owner access", async () => {
  const fetch = vi.fn(); vi.stubGlobal("fetch", fetch);
  for (const search of ["", "?ref=", `?ref=${"a".repeat(241)}`, "?ref=canonical-a&ref=b", "?ref=canonical-a&x=1"]) {
    expect((await GET(request(search))).status).toBe(400);
  }
  expect(fetch).not.toHaveBeenCalled();
});
it("keeps a not-admitted reference distinct from an outage and never fabricates a record", async () => {
  vi.stubGlobal("fetch", vi.fn()
    .mockResolvedValueOnce(Response.json({ error: "workspace_entity_not_admitted" }, { status: 404 }))
    .mockResolvedValueOnce(Response.json({ ...entity, requestedRef: "other" }))
    .mockResolvedValueOnce(Response.json({ error: "unavailable" }, { status: 503 })));
  const notAdmitted = await GET(request()); expect(notAdmitted.status).toBe(404); expect(await notAdmitted.json()).toMatchObject({ code: "workspace_entity_not_admitted" });
  const mismatch = await GET(request()); expect(mismatch.status).toBe(503); expect(await mismatch.json()).not.toHaveProperty("data");
  const outage = await GET(request()); expect(outage.status).toBe(503);
});
