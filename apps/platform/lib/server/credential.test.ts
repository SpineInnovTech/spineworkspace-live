import { afterEach, describe, expect, it, vi } from "vitest";
import { verifyCredential } from "./credential";
import type { UserProfile } from "../env";

describe("verifyCredential", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    delete process.env.IW_GATEWAY_URL;
    delete process.env.GATEWAY_URL;
    delete process.env.NEXT_PUBLIC_IW_API_URL;
  });

  it("fails closed when Gateway is unreachable", async () => {
    process.env.IW_GATEWAY_URL = "https://gateway.test";
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => {
        throw new Error("connect ECONNREFUSED");
      })
    );

    const result = await verifyCredential("session-token");

    expect(result).toEqual({
      ok: false,
      error: "Identity authority is unreachable",
      status: 503,
    });
  });

  it("fails closed when no Gateway is configured", async () => {
    const result = await verifyCredential("header.payload.sig");
    expect(result).toEqual({
      ok: false,
      error: "Identity authority is not configured",
      status: 503,
    });
  });

  it("does not accept an unverified JWT payload", async () => {
    process.env.IW_GATEWAY_URL = "https://gateway.test";
    const payload = Buffer.from(
      JSON.stringify({ sub: "attacker", tenant_id: "victim-tenant" })
    ).toString("base64url");
    const fetchMock = vi.fn(async () => new Response("no", { status: 401 }));
    vi.stubGlobal("fetch", fetchMock);

    const result = await verifyCredential(`eyJhbGciOiJub25lIn0.${payload}.sig`);

    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.status).toBe(401);
    expect(fetchMock).toHaveBeenCalledWith(
      "https://gateway.test/api/v1/workbench/actor",
      expect.objectContaining({
        headers: { authorization: `Bearer eyJhbGciOiJub25lIn0.${payload}.sig` },
      })
    );
  });

  it("uses the tenant Gateway resolved, not a claim in the credential", async () => {
    process.env.IW_GATEWAY_URL = "https://gateway.test";
    vi.stubGlobal(
      "fetch",
      vi.fn(async () =>
        Response.json({ actor_id: "user-1", tenant_id: "tenant-from-membership", workspace_id: "workspace-from-membership", roles: ["member"] })
      )
    );

    const result = await verifyCredential("session-token");

    expect(result).toEqual({
      ok: true,
      userId: "user-1",
      tenantId: "tenant-from-membership",
      workspaceId: "workspace-from-membership",
      profile: "member",
    });
  });

  it.each([
    [401, 401, "Invalid or expired credential."],
    [403, 403, "Workspace access was denied"],
    [409, 409, "Workspace selection could not be resolved"],
    [429, 429, "Identity checks are temporarily rate limited. Try again shortly."],
    [500, 503, "Identity authority is temporarily unavailable"],
    [503, 503, "Identity authority is temporarily unavailable"],
    [404, 503, "Identity authority is temporarily unavailable"],
  ])("keeps identity failure %s distinct from invalid credentials", async (upstream, status, error) => {
    process.env.IW_GATEWAY_URL = "https://gateway.test";
    const fetchMock = vi.fn(async () => Response.json({ detail: "private-provider-error" }, { status: Number(upstream) }));
    vi.stubGlobal("fetch", fetchMock);
    expect(await verifyCredential("session-token")).toEqual({ ok: false, status, error });
    expect(fetchMock).toHaveBeenCalledWith("https://gateway.test/api/v1/workbench/actor",
      expect.objectContaining({ cache: "no-store", redirect: "manual" }));
  });

  it.each(["not json", "null", "{}"])("rejects malformed authority success without expiring the session: %s", async (body) => {
    process.env.IW_GATEWAY_URL = "https://gateway.test";
    vi.stubGlobal("fetch", vi.fn(async () => new Response(body)));
    expect(await verifyCredential("session-token")).toEqual({
      ok: false, status: 503, error: "Identity authority returned an invalid response",
    });
  });

  it("grants the admin profile only for owner or admin membership", async () => {
    process.env.IW_GATEWAY_URL = "https://gateway.test";
    const profileFor = async (roles: string[]): Promise<UserProfile> => {
      vi.stubGlobal(
        "fetch",
        vi.fn(async () => Response.json({ actor_id: "user-1", tenant_id: "tenant-a", workspace_id: "workspace-a", roles }))
      );
      const result = await verifyCredential("t");
      if (!result.ok) throw new Error("expected verified credential");
      return result.profile;
    };
    expect(await profileFor(["owner"])).toBe("admin");
    expect(await profileFor(["admin"])).toBe("admin");
    expect(await profileFor(["member"])).toBe("member");
    expect(await profileFor([])).toBe("member");
  });

  it("rejects identity without a Gateway-resolved workspace", async () => {
    process.env.IW_GATEWAY_URL = "https://gateway.test";
    vi.stubGlobal("fetch", vi.fn(async () => Response.json({ actor_id: "user-1", tenant_id: "tenant-a", roles: ["admin"] })));
    expect(await verifyCredential("session-token")).toEqual({ ok: false, error: "No workspace context", status: 403 });
  });

  it("forwards only a verified selection and checks the Gateway actor matches it", async () => {
    process.env.IW_GATEWAY_URL = "https://gateway.test";
    const fetchMock = vi.fn(async () => Response.json({ actor_id: "user-1", tenant_id: "tenant-b", workspace_id: "workspace-b", roles: ["member"] }));
    vi.stubGlobal("fetch", fetchMock);
    const selection = { principalId: "user-1", tenantId: "tenant-b" };
    expect(await verifyCredential("session-token", selection)).toMatchObject({ ok: true, tenantId: "tenant-b" });
    expect(fetchMock).toHaveBeenCalledWith(
      "https://gateway.test/api/v1/workbench/actor",
      expect.objectContaining({ headers: { authorization: "Bearer session-token", "x-tenant-id": "tenant-b" } })
    );
    expect(await verifyCredential("session-token", { principalId: "another-user", tenantId: "tenant-b" }))
      .toEqual({ ok: false, error: "Selected tenant was not verified", status: 403 });
  });
});
