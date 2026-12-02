import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

let cookieValue: string | undefined;
let signedInAt = 0;
const { verifyCredential } = vi.hoisted(() => ({ verifyCredential: vi.fn() }));

vi.mock("server-only", () => ({}));
vi.mock("./credential", () => ({ verifyCredential }));
vi.mock("next/headers", () => ({ cookies: async () => ({ get: () => undefined }) }));
// The Console session cookie pair (ADR-2026-11-20-01): a credential with signed state.
vi.mock("./console-session", async (original) => ({
  ...(await original<typeof import("./console-session")>()),
  readConsoleSession: async () =>
    cookieValue === undefined
      ? null
      : {
          credential: cookieValue,
          state: {
            principalId: "user-1",
            tenantId: "tenant-a",
            credentialBinding: "0".repeat(64),
            signedInAt,
            expiresAt: signedInAt + 8 * 60 * 60,
            credentialExpiresAt: signedInAt + 900,
          },
        },
}));
vi.mock("next/navigation", () => ({
  notFound: () => {
    throw new Error("NEXT_NOT_FOUND");
  },
}));

import {
  changeAuthorityRequired,
  getGatewaySessionCredential,
  reauthenticationRequired,
  resolveActor,
} from "./session";
import { resolveBoardActor } from "./board/authority";
import { getViewer, requirePlatformOwner } from "./viewer";
import { callGateway } from "./board/upstream";

function request(headers: Record<string, string> = {}): Request {
  return new Request("https://platform.test/api/v1/anything", { headers });
}

describe("Platform identity authority", () => {
  beforeEach(() => {
    cookieValue = undefined;
    signedInAt = Math.floor(Date.now() / 1000) - 60;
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
      profile: "admin",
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
    expect(verifyCredential).toHaveBeenCalledWith("verified-token", { principalId: "user-1", tenantId: "tenant-a" });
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
        profile: "admin",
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

  it("gives a verified member a read-only Console session", async () => {
    cookieValue = "member-token";
    verifyCredential.mockResolvedValue({
      ok: true,
      userId: "user-1",
      tenantId: "tenant-a",
      workspaceId: "workspace-a",
      profile: "member",
    });
    expect(await resolveActor(request())).toMatchObject({ userId: "user-1", profile: "member", via: "session" });
    expect(await getViewer()).toMatchObject({ userId: "user-1", profile: "member" });
    expect(await getGatewaySessionCredential()).toBe("member-token");
  });

  it("refuses a member's change by role, independent of sign-in age", async () => {
    cookieValue = "member-token";
    verifyCredential.mockResolvedValue({
      ok: true,
      userId: "user-1",
      tenantId: "tenant-a",
      workspaceId: "workspace-a",
      profile: "member",
    });
    const change = new Request("https://platform.test/api/v1/members", { method: "POST" });
    const read = new Request("https://platform.test/api/v1/members", { method: "GET" });
    expect(await resolveActor(change)).toBeNull();
    expect(await changeAuthorityRequired(change)).toBe(true);
    expect(await changeAuthorityRequired(read)).toBe(false);
    expect(await reauthenticationRequired(change)).toBe(false);
    expect(await resolveActor(read)).toMatchObject({ profile: "member" });
  });

  it("never gives a guest a Console session", async () => {
    cookieValue = "guest-token";
    verifyCredential.mockResolvedValue({
      ok: true,
      userId: "user-1",
      tenantId: "tenant-a",
      workspaceId: "workspace-a",
      profile: "guest",
    });
    expect(await resolveActor(request())).toBeNull();
    expect(await getViewer()).toBeNull();
    expect(await getGatewaySessionCredential()).toBeNull();
  });

  it("keeps reads open but refuses changes after the recent sign-in window", async () => {
    cookieValue = "admin-token";
    signedInAt = Math.floor(Date.now() / 1000) - 16 * 60;
    verifyCredential.mockResolvedValue({
      ok: true,
      userId: "user-1",
      tenantId: "tenant-a",
      workspaceId: "workspace-a",
      profile: "admin",
    });
    const read = new Request("https://platform.test/api/v1/members", { method: "GET" });
    const change = new Request("https://platform.test/api/v1/members", { method: "POST" });
    expect(await resolveActor(read)).toMatchObject({ userId: "user-1", via: "session" });
    expect(await resolveActor(change)).toBeNull();
    expect(await reauthenticationRequired(change)).toBe(true);
    expect(await reauthenticationRequired(read)).toBe(false);
  });

  it("allows changes within 15 minutes of sign-in", async () => {
    cookieValue = "admin-token";
    signedInAt = Math.floor(Date.now() / 1000) - 5 * 60;
    verifyCredential.mockResolvedValue({
      ok: true,
      userId: "user-1",
      tenantId: "tenant-a",
      workspaceId: "workspace-a",
      profile: "admin",
    });
    const change = new Request("https://platform.test/api/v1/members", { method: "PATCH" });
    expect(await resolveActor(change)).toMatchObject({ userId: "user-1" });
    expect(await reauthenticationRequired(change)).toBe(false);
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
