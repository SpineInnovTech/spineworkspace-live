import { beforeEach, describe, expect, it, vi } from "vitest";

const { resolveActor } = vi.hoisted(() => ({ resolveActor: vi.fn() }));
vi.mock("@/lib/server/session", () => ({ resolveActor }));
vi.mock("server-only", () => ({}));

import { GET, POST } from "./route";
import { DELETE } from "./[keyId]/route";
import { listApiKeys, saveApiKey, type ApiKeyRecord } from "@/lib/server/store";

const admin = {
  userId: "key-admin",
  tenantId: "key-test-tenant",
  workspaceId: "key-test-workspace",
  profile: "admin",
  via: "session",
};
const original: ApiKeyRecord = {
  id: "key-existing",
  tenantId: admin.tenantId,
  name: "Existing local record",
  prefix: "iw_test_0000",
  hash: "0".repeat(64),
  scopes: ["gateway:read"],
  createdBy: admin.userId,
  createdAt: "2026-11-10T00:00:00Z",
  lastUsedAt: null,
  revokedAt: null,
};
const endpoint = "https://platform.fixture/api/v1/keys";
function request(method = "GET", headers: Record<string, string> = {}) {
  return new Request(endpoint, {
    method,
    headers: { origin: "https://platform.fixture", "content-type": "application/json", ...headers },
    ...(method === "POST"
      ? {
          body: JSON.stringify({
            name: "Escalated",
            scopes: ["gateway:write", "spine:write", "mcp:invoke"],
          }),
        }
      : {}),
  });
}
const remove = (req: Request) => DELETE(req, { params: Promise.resolve({ keyId: original.id }) });

describe("API key management authority", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    resolveActor.mockResolvedValue(admin);
    saveApiKey({ ...original });
  });

  it("does not let a read-only key mint stronger keys or revoke another key", async () => {
    resolveActor.mockResolvedValue({
      ...admin,
      via: "api-key",
      profile: "integrator",
      scopes: ["gateway:read"],
    });
    const before = listApiKeys(admin.tenantId);
    expect((await POST(request("POST"))).status).toBe(403);
    expect((await remove(request("DELETE"))).status).toBe(403);
    expect((await GET(request())).status).toBe(403);
    expect(listApiKeys(admin.tenantId)).toEqual(before);
    expect(listApiKeys(admin.tenantId).find((key) => key.id === original.id)?.revokedAt).toBeNull();
  });

  it("does not expose local records or issue pretend durable credentials", async () => {
    const before = listApiKeys(admin.tenantId);
    for (const response of [
      await GET(request()),
      await POST(request("POST")),
      await remove(request("DELETE")),
    ]) {
      expect(response.status).toBe(503);
      expect(response.headers.get("cache-control")).toBe("private, no-store");
      expect(await response.json()).toMatchObject({
        error: "api_key_management_unavailable",
        state: "unavailable",
      });
    }
    expect(listApiKeys(admin.tenantId)).toEqual(before);
  });

  it("rejects a tenant selector that disagrees with the verified actor", async () => {
    const headers = { "x-tenant-id": "other-tenant" };
    expect((await GET(request("GET", headers))).status).toBe(403);
    expect((await POST(request("POST", headers))).status).toBe(403);
    expect((await remove(request("DELETE", headers))).status).toBe(403);
  });

  it.each(["guest", "analyst", "member"])(
    "denies management to the %s profile",
    async (profile) => {
      resolveActor.mockResolvedValue({ ...admin, profile });
      expect((await GET(request())).status).toBe(403);
      expect((await POST(request("POST"))).status).toBe(403);
      expect((await remove(request("DELETE"))).status).toBe(403);
    }
  );

  it("requires a verified human workspace session", async () => {
    resolveActor.mockResolvedValue(null);
    expect((await GET(request())).status).toBe(401);
    resolveActor.mockResolvedValue({ ...admin, workspaceId: undefined });
    expect((await GET(request())).status).toBe(403);
  });

  it("rejects cross-origin management calls", async () => {
    expect((await POST(request("POST", { origin: "https://untrusted.fixture" }))).status).toBe(403);
    expect((await remove(request("DELETE", { origin: "https://untrusted.fixture" }))).status).toBe(
      403
    );
  });

  it("keeps identity service failures distinct from absent keys", async () => {
    resolveActor.mockRejectedValue(new Error("private provider detail"));
    const response = await GET(request());
    expect(response.status).toBe(503);
    expect(await response.json()).toEqual({ error: "session_unavailable" });
  });
});
