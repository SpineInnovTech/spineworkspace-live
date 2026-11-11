import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

let cookieValue: string | undefined;
let legacyCookieValue: string | undefined;
const { verifyCredential } = vi.hoisted(() => ({ verifyCredential: vi.fn() }));

vi.mock("server-only", () => ({}));
vi.mock("./credential", () => ({ verifyCredential }));
vi.mock("next/headers", () => ({
  cookies: async () => ({
    get: (name: string) =>
      name === "iw_session" && cookieValue !== undefined
        ? { name, value: cookieValue }
        : name === "DS" && legacyCookieValue !== undefined
          ? { name, value: legacyCookieValue }
          : undefined,
  }),
}));
vi.mock("next/navigation", () => ({
  notFound: () => {
    throw new Error("NEXT_NOT_FOUND");
  },
}));

import { getGatewaySessionCredential, resolveActor } from "./session";
import { resolveBoardActor } from "./board/authority";
import { getViewer, requirePlatformOwner } from "./viewer";
import { callGateway } from "./board/upstream";

function request(headers: Record<string, string> = {}): Request {
  return new Request("https://platform.test/api/v1/anything", { headers });
}

describe("Platform identity authority", () => {
  beforeEach(() => {
    cookieValue = undefined;
    legacyCookieValue = undefined;
    verifyCredential.mockReset();
    verifyCredential.mockResolvedValue({ ok: false, error: "Invalid credential", status: 401 });
  });

  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
  });

  it.each(["development", "test", "production"])(
    "rejects a request with no session in %s, even with a spoofed tenant header",
    async (nodeEnv) => {
      vi.stubEnv("NODE_ENV", nodeEnv);
      expect(await resolveActor(request({ "x-tenant-id": "tenant-a" }))).toBeNull();
      expect(await getViewer()).toBeNull();
    }
  );

  it("rejects a locally invented cookie when Gateway does not verify it", async () => {
    cookieValue = "local-hmac-payload.signature";
    expect(await resolveActor(request())).toBeNull();
    expect(await getGatewaySessionCredential()).toBeNull();
    expect(await getViewer()).toBeNull();
  });

  it("fails closed when Gateway is unavailable", async () => {
    cookieValue = "unreachable-token";
    verifyCredential.mockResolvedValue({ ok: false, error: "Gateway unavailable", status: 503 });
    expect(await resolveActor(request())).toBeNull();
  });

  it("uses only Gateway verified identity and forwards that credential", async () => {
    cookieValue = "verified-token";
    verifyCredential.mockResolvedValue({
      ok: true,
      userId: "user-1",
      tenantId: "tenant-a",
      workspaceId: "workspace-a",
      profile: "member",
    });
    expect(
      await resolveActor(
        request({ "x-tenant-id": "other-tenant", "x-workspace-id": "workspace-b" })
      )
    ).toMatchObject({
      userId: "user-1",
      tenantId: "tenant-a",
      workspaceId: "workspace-a",
      via: "session",
    });
    expect(await getGatewaySessionCredential()).toBe("verified-token");
    expect(await getViewer()).toMatchObject({
      userId: "user-1",
      tenantId: "tenant-a",
      via: "session",
    });
    expect(await resolveBoardActor(request({ "x-workspace-id": "workspace-b" }))).toMatchObject({
      workspaceId: "workspace-a",
    });
  });

  it("hides operator controls from an unauthenticated request and customer admin", async () => {
    await expect(requirePlatformOwner()).rejects.toThrow("NEXT_NOT_FOUND");
    cookieValue = "customer-admin-token";
    verifyCredential.mockResolvedValue({
      ok: true,
      userId: "user-1",
      tenantId: "customer-tenant",
      workspaceId: "workspace-a",
      profile: "admin",
    });
    await expect(requirePlatformOwner()).rejects.toThrow("NEXT_NOT_FOUND");
  });

  it("retains the exact verified credential for one request through an identity-service outage", async () => {
    cookieValue = "verified-token";
    verifyCredential
      .mockResolvedValueOnce({
        ok: true,
        userId: "user-1",
        tenantId: "tenant-a",
        workspaceId: "workspace-a",
        profile: "member",
      })
      .mockResolvedValue({ ok: false, error: "Gateway unavailable", status: 503 });
    const current = request({ authorization: "Bearer unrelated-token" });
    const actor = await resolveBoardActor(current);
    expect(actor).not.toBeNull();
    expect(JSON.stringify(actor)).not.toContain("verified-token");
    vi.stubEnv("IW_GATEWAY_URL", "https://gateway.fixture");
    const fetcher = vi.fn().mockResolvedValue(Response.json({ connectors: [] }));
    vi.stubGlobal("fetch", fetcher);
    expect(
      await callGateway(current, actor!, "/api/v1/connectors/catalog?view=marketplace")
    ).toMatchObject({ ok: true });
    expect(new Headers(fetcher.mock.calls[0][1].headers).get("authorization")).toBe(
      "Bearer verified-token"
    );
    expect(verifyCredential).toHaveBeenCalledTimes(1);
    expect(await getGatewaySessionCredential(request())).toBeNull();
    expect(verifyCredential).toHaveBeenCalledTimes(2);
  });

  it("uses a verified legacy cookie fallback and keeps it paired with its actor", async () => {
    cookieValue = "invalid-primary";
    legacyCookieValue = "verified-legacy";
    verifyCredential.mockImplementation(async (credential: string) =>
      credential === legacyCookieValue
        ? {
            ok: true,
            userId: "legacy-user",
            tenantId: "tenant-b",
            workspaceId: "workspace-b",
            profile: "member",
          }
        : { ok: false, error: "Invalid credential", status: 401 }
    );
    const current = request();
    expect(await resolveActor(current)).toMatchObject({ userId: "legacy-user" });
    cookieValue = "changed-cookie";
    legacyCookieValue = undefined;
    expect(await getGatewaySessionCredential(current)).toBe("verified-legacy");
    expect(verifyCredential).toHaveBeenCalledTimes(2);
  });

  it("shares in-flight verification for the same request and verifies bearer fallback", async () => {
    verifyCredential.mockResolvedValue({
      ok: true,
      userId: "bearer-user",
      tenantId: "tenant-a",
      workspaceId: "workspace-a",
      profile: "member",
    });
    const current = request({ authorization: "Bearer verified-bearer" });
    const [actor, credential] = await Promise.all([
      resolveActor(current),
      getGatewaySessionCredential(current),
    ]);
    expect(actor).toMatchObject({ userId: "bearer-user", via: "session" });
    expect(credential).toBe("verified-bearer");
    expect(verifyCredential).toHaveBeenCalledTimes(1);
  });

  it("never forwards anonymously or uses an unverified bearer when credentials cannot be verified", async () => {
    vi.stubEnv("IW_GATEWAY_URL", "https://gateway.fixture");
    const fetcher = vi.fn();
    vi.stubGlobal("fetch", fetcher);
    const current = request({ authorization: "Bearer invalid-token" });
    const suppliedActor = {
      userId: "user-1",
      tenantId: "tenant-a",
      workspaceId: "workspace-a",
      role: "member",
      profile: "member",
      via: "session",
      permissions: ["board.read"],
      policyVersion: "fixture",
      traceId: "fixture",
    } as const;
    expect(
      await callGateway(current, suppliedActor, "/api/v1/connectors/catalog?view=marketplace")
    ).toMatchObject({ ok: false, state: "denied", status: 401 });
    expect(await resolveActor(current)).toBeNull();
    expect(verifyCredential).toHaveBeenCalledTimes(1);
    expect(fetcher).not.toHaveBeenCalled();
  });
});
