import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
const actor = vi.hoisted(() => ({ resolve: vi.fn() }));
vi.mock("@/lib/server/session", () => ({ resolveActor: actor.resolve }));
import { GET, DELETE } from "./route";
beforeEach(() => actor.resolve.mockReset());
afterEach(() => vi.unstubAllEnvs());
describe("Console session boundary", () => {
  it("returns only the verified current identity and workspace", async () => {
    actor.resolve.mockResolvedValue({ userId: "person-a", tenantId: "tenant-a", workspaceId: "workspace-a", profile: "admin", via: "session" });
    const response = await GET(new Request("https://platform.example.test/api/v1/auth/session"));
    expect(await response.json()).toEqual({ authenticated: true, userId: "person-a", tenantId: "tenant-a", workspaceId: "workspace-a", profile: "admin", via: "session" });
    expect(response.headers.get("cache-control")).toBe("private, no-store");
  });
  it("does not report cookie presence as authentication", async () => {
    actor.resolve.mockResolvedValue(null); const response = await GET(new Request("https://platform.example.test/api/v1/auth/session", { headers: { cookie: "iw_session=forged" } }));
    expect(response.status).toBe(401); expect(await response.json()).toEqual({ authenticated: false });
  });
  it("retires host-only cookies without racing a newer shared-domain session", async () => {
    vi.stubEnv("NODE_ENV", "production"); const response = await DELETE(new Request("https://platform.example.test/api/v1/auth/session", { method: "DELETE", headers: { origin: "https://platform.example.test" } }));
    expect(response.status).toBe(200); expect(response.headers.get("set-cookie")).toContain("Max-Age=0");
    expect(response.headers.get("set-cookie")).not.toContain("Domain=");
    expect(response.headers.get("set-cookie")).toContain("Secure");
  });
  it("rejects cross-origin logout before cookie changes", async () => {
    const response = await DELETE(new Request("https://platform.example.test/api/v1/auth/session", { method: "DELETE", headers: { origin: "https://attacker.test" } }));
    expect(response.status).toBe(403); expect(response.headers.get("set-cookie")).toBeNull();
  });
});
