import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

let cookieValue: string | undefined;
const { verifyCredential } = vi.hoisted(() => ({ verifyCredential: vi.fn() }));

vi.mock("server-only", () => ({}));
vi.mock("./credential", () => ({ verifyCredential }));
vi.mock("next/headers", () => ({
  cookies: async () => ({
    get: (name: string) => name === "iw_session" && cookieValue !== undefined
      ? { name, value: cookieValue } : undefined,
  }),
}));
vi.mock("next/navigation", () => ({
  notFound: () => { throw new Error("NEXT_NOT_FOUND"); },
}));

import { getGatewaySessionCredential, resolveActor } from "./session";
import { resolveBoardActor } from "./board/authority";
import { getViewer, requirePlatformOwner } from "./viewer";

function request(headers: Record<string, string> = {}): Request {
  return new Request("https://platform.test/api/v1/anything", { headers });
}

describe("Platform identity authority", () => {
  beforeEach(() => {
    cookieValue = undefined;
    verifyCredential.mockReset();
    verifyCredential.mockResolvedValue({ ok: false, error: "Invalid credential", status: 401 });
  });

  afterEach(() => vi.unstubAllEnvs());

  it.each(["development", "test", "production"])(
    "rejects a request with no session in %s, even with a spoofed tenant header",
    async (nodeEnv) => {
      vi.stubEnv("NODE_ENV", nodeEnv);
      expect(await resolveActor(request({ "x-tenant-id": "tenant-a" }))).toBeNull();
      expect(await getViewer()).toBeNull();
    },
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
    verifyCredential.mockResolvedValue({ ok: true, userId: "user-1", tenantId: "tenant-a", workspaceId: "workspace-a", profile: "member" });
    expect(await resolveActor(request({ "x-tenant-id": "other-tenant", "x-workspace-id": "workspace-b" }))).toMatchObject({
      userId: "user-1", tenantId: "tenant-a", workspaceId: "workspace-a", via: "session",
    });
    expect(await getGatewaySessionCredential()).toBe("verified-token");
    expect(await getViewer()).toMatchObject({ userId: "user-1", tenantId: "tenant-a", via: "session" });
    expect(await resolveBoardActor(request({ "x-workspace-id": "workspace-b" }))).toMatchObject({ workspaceId: "workspace-a" });
  });

  it("hides operator controls from an unauthenticated request and customer admin", async () => {
    await expect(requirePlatformOwner()).rejects.toThrow("NEXT_NOT_FOUND");
    cookieValue = "customer-admin-token";
    verifyCredential.mockResolvedValue({ ok: true, userId: "user-1", tenantId: "customer-tenant", workspaceId: "workspace-a", profile: "admin" });
    await expect(requirePlatformOwner()).rejects.toThrow("NEXT_NOT_FOUND");
  });
});
