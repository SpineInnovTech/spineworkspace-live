import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const { resolveActor, getGatewaySessionCredential } = vi.hoisted(() => ({
  resolveActor: vi.fn(),
  getGatewaySessionCredential: vi.fn(),
}));

vi.mock("server-only", () => ({}));
vi.mock("@/lib/server/session", () => ({ resolveActor, getGatewaySessionCredential }));

import { BOARD_SCOPE_HEADER, boardScopeKey } from "@/lib/board-scope";
import { GET } from "./route";

const actor = { userId: "user", tenantId: "tenant", workspaceId: "workspace", profile: "member", via: "session" };
const envelope = { tenantId: actor.tenantId, workspaceId: actor.workspaceId, data: { navigation: [], capabilities: [] } };
const request = new Request("https://platform.fixture/api/v1/workspace/discovery", {
  headers: {
    authorization: "Bearer ignored",
    "x-tenant-id": "forged",
    "x-actor-access": "admin",
    [BOARD_SCOPE_HEADER]: boardScopeKey(actor),
  },
});

describe("Platform workspace discovery", () => {
  beforeEach(() => {
    vi.stubEnv("IW_GATEWAY_URL", "https://gateway.fixture");
    resolveActor.mockResolvedValue(actor);
    getGatewaySessionCredential.mockResolvedValue("fixture-session");
  });

  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
  });

  it("forwards the verified credential and uses only the verified tenant hint", async () => {
    const fetcher = vi.fn().mockResolvedValue(Response.json(envelope));
    vi.stubGlobal("fetch", fetcher);
    const result = await GET(request);

    expect(result.status).toBe(200);
    expect(await result.json()).toMatchObject({ userId: "user", tenantId: "tenant", workspaceId: "workspace" });
    expect(fetcher).toHaveBeenCalledWith("https://gateway.fixture/api/v1/workspace/discovery", expect.objectContaining({
      headers: expect.objectContaining({
        authorization: "Bearer fixture-session",
        "x-tenant-id": "tenant",
        "x-expected-workspace-id": "workspace",
      }),
      cache: "no-store",
      redirect: "manual",
    }));
    expect(result.headers.get("x-correlation-id")).toEqual(expect.any(String));
  });

  it("refuses a missing or stale board scope before calling the Gateway", async () => {
    const fetcher = vi.fn();
    vi.stubGlobal("fetch", fetcher);
    const stale = new Request("https://platform.fixture/api/v1/workspace/discovery", {
      headers: { [BOARD_SCOPE_HEADER]: "stale" },
    });
    const missing = new Request("https://platform.fixture/api/v1/workspace/discovery");
    expect((await GET(stale)).status).toBe(409);
    expect((await GET(missing)).status).toBe(409);
    expect(fetcher).not.toHaveBeenCalled();
  });

  it("withholds a projection from another workspace", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(Response.json({ ...envelope, workspaceId: "other" })));
    const result = await GET(request);

    expect(result.status).toBe(502);
    expect(await result.json()).not.toHaveProperty("navigation");
  });
});
