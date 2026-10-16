import { afterEach, describe, expect, it, vi } from "vitest";
import { requireMarketplaceBffAuth } from "./gateway-bff";

function sessionBearer(sub: string): string {
  const payload = Buffer.from(JSON.stringify({
    sub,
    exp: Math.floor(Date.now() / 1000) + 600,
  })).toString("base64url");
  return `Bearer header.${payload}.sig`;
}

afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

describe("marketplace signup provisioning", () => {
  it("provisions the session's own tenant and keeps the person id", async () => {
    vi.stubEnv("IW_GATEWAY_URL", "https://gateway.example.test");
    const calls: string[] = [];
    vi.stubGlobal("fetch", vi.fn(async (input: string | URL | Request, init?: RequestInit) => {
      const url = String(input);
      calls.push(`${init?.method ?? "GET"} ${url}`);
      if (url.endsWith("/api/v1/workbench/actor")) {
        return new Response("{}", { status: 401 });
      }
      if (url.endsWith("/api/v1/onboarding/workspace")) {
        return Response.json({ tenant_id: "tenant-external", created: true }, { status: 201 });
      }
      return new Response("{}", { status: 404 });
    }));

    const bearer = sessionBearer("external-user");
    const result = await requireMarketplaceBffAuth(new Request("https://app.spineworkspace.com/api/marketplace/activate", {
      method: "POST",
      headers: { authorization: bearer },
    }), { provisionWorkspaceIfMissing: true });

    expect(result).toEqual({
      ok: true,
      bearer,
      tenantId: "tenant-external",
      actorId: "external-user",
    });
    expect(calls.some((call) => call.startsWith("POST ") && call.endsWith("/api/v1/onboarding/workspace"))).toBe(true);
    expect(JSON.stringify(result)).not.toContain("iw-customer-zero");
  });
});
