import { describe, expect, it } from "vitest";
import { GET, POST } from "./route";

describe("retired legacy identity endpoint", () => {
  it("never treats client identity headers or provider parameters as an authenticated session", async () => {
    const response = GET(new Request("https://legacy.example.test/api/v1/auth?provider=github", {
      headers: { "x-user-id": "forged-user", "x-tenant-id": "forged-tenant", authorization: "Bearer mock_jwt_token" },
    }));
    expect(response.status).toBe(410);
    expect(response.headers.get("cache-control")).toContain("no-store");
    expect(await response.json()).toEqual({
      error: "legacy_auth_retired",
      message: "Use the workspace sign-in or account creation page.",
      authenticated: false,
    });
    expect(response.headers.get("set-cookie")).toBeNull();
  });

  it.each([
    JSON.stringify({ action: "sign-in", email: "fixture@example.test", password: "fixture-only" }),
    JSON.stringify({ action: "sign-up", email: "fixture@example.test" }),
    "{malformed",
  ])("rejects legacy credential submissions without reading them", async (body) => {
    const request = new Request("https://legacy.example.test/api/v1/auth", { method: "POST", body });
    const response = POST(request);
    expect(response.status).toBe(410);
    expect(request.bodyUsed).toBe(false);
    expect(response.headers.get("cache-control")).toContain("no-store");
    expect(response.headers.get("set-cookie")).toBeNull();
    expect(response.headers.get("location")).toBeNull();
    const result = await response.json();
    expect(result.authenticated).toBe(false);
    for (const name of ["token", "user_id", "tenant_id", "redirectTo", "email", "password"]) {
      expect(result).not.toHaveProperty(name);
    }
  });
});
