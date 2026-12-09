import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { BOARD_SCOPE_HEADER, boardScopeKey } from "@/lib/board-scope";
const { resolveActor, getGatewaySessionCredential } = vi.hoisted(() => ({ resolveActor: vi.fn(), getGatewaySessionCredential: vi.fn() }));
vi.mock("@/lib/server/session", () => ({ resolveActor, getGatewaySessionCredential })); vi.mock("server-only", () => ({}));
import { GET } from "./route";
import { DATA_QUALITY_VERSION } from "@spineworkspace/contracts";
const actor = { userId: "user-a", tenantId: "tenant-a", workspaceId: "workspace-a", profile: "member", via: "session" };
const evidence = {
  version: DATA_QUALITY_VERSION,
  scope: { tenantId: actor.tenantId, workspaceId: actor.workspaceId, principalId: actor.userId },
  observedAt: "2026-12-08T12:00:00.000Z",
  totals: { currentEntities: 12, retiredEntities: 3, intakeEvents: 40, evolvedEntities: 2, entitiesWithoutRelationships: 5 },
  latestIntakeAt: "2026-12-08T11:00:00.000Z",
};
const request = (search = "", scope = boardScopeKey(actor)) =>
  new Request(`https://platform.fixture/api/v1/data-quality${search}`, { headers: { [BOARD_SCOPE_HEADER]: scope } });
beforeEach(() => { resolveActor.mockResolvedValue(actor); getGatewaySessionCredential.mockResolvedValue("fixture-session"); vi.stubEnv("IW_GATEWAY_URL", "https://gateway.fixture"); });
afterEach(() => { vi.unstubAllEnvs(); vi.unstubAllGlobals(); vi.clearAllMocks(); });
it("relays the canonical projection for the session scope", async () => {
  const fetch = vi.fn().mockResolvedValue(Response.json(evidence)); vi.stubGlobal("fetch", fetch);
  const response = await GET(request()); expect(response.status).toBe(200);
  expect(await response.json()).toMatchObject({ scope: boardScopeKey(actor), data: evidence });
  const [url, init] = fetch.mock.calls[0] as [string, RequestInit];
  expect(url).toBe("https://gateway.fixture/api/v1/data-quality");
  expect((init.headers as Record<string, string>)["x-expected-workspace-id"]).toBe(actor.workspaceId);
});
it("refuses queries and never fabricates counts from failed or foreign evidence", async () => {
  const fetch = vi.fn()
    .mockResolvedValueOnce(Response.json({ ...evidence, scope: { ...evidence.scope, workspaceId: "other" } }))
    .mockResolvedValueOnce(Response.json({ error: "data_quality_unavailable" }, { status: 503 }));
  vi.stubGlobal("fetch", fetch);
  expect((await GET(request("?x=1"))).status).toBe(400);
  const foreign = await GET(request()); expect(foreign.status).toBe(503); expect(await foreign.json()).not.toHaveProperty("data");
  const unavailable = await GET(request()); expect(unavailable.status).toBe(503);
});
