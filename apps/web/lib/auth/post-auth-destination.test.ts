import { afterEach, describe, expect, it, vi } from "vitest";
import { safeReturnTo, settleAuthenticatedEntry } from "@/lib/auth/post-auth-destination";

describe("safeReturnTo", () => {
  it("rejects off-site paths", () => {
    expect(safeReturnTo("//evil.example")).toBe("/workspace");
    expect(safeReturnTo("https://evil.example")).toBe("/workspace");
  });

  it("allows in-app paths", () => {
    expect(safeReturnTo("/workspace/my-work")).toBe("/workspace/my-work");
  });
});

describe("settleAuthenticatedEntry", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    delete process.env.IW_GATEWAY_URL;
  });

  it("provisions a tenant from the session and still returns My Work when the gateway is down", async () => {
    process.env.IW_GATEWAY_URL = "http://gateway.test";
    const fetchMock = vi.fn(async (input: RequestInfo | URL) => {
      const url = String(input);
      if (url.endsWith("/api/v1/auth/me")) {
        return new Response(JSON.stringify({}), { status: 200 });
      }
      if (url.endsWith("/api/v1/onboarding/workspace")) {
        return new Response(JSON.stringify({ error: "workspace_store_unavailable" }), { status: 503 });
      }
      throw new Error(`unexpected ${url}`);
    });
    vi.stubGlobal("fetch", fetchMock);

    const settled = await settleAuthenticatedEntry("Bearer header.payload.sig", "/workspace/my-work");

    expect(settled.returnTo).toBe("/workspace/my-work");
    expect(settled.workspace.ok).toBe(false);
    expect(fetchMock).toHaveBeenCalledWith(
      "http://gateway.test/api/v1/onboarding/workspace",
      expect.objectContaining({ method: "POST", body: "{}" })
    );
  });

  it("records the gateway tenant without taking a client tenant id", async () => {
    process.env.IW_GATEWAY_URL = "http://gateway.test";
    vi.stubGlobal(
      "fetch",
      vi.fn(async (input: RequestInfo | URL) => {
        const url = String(input);
        if (url.endsWith("/api/v1/auth/me")) {
          return new Response(JSON.stringify({ tenant_id: "ignored-by-destination" }), { status: 200 });
        }
        return new Response(
          JSON.stringify({ tenant_id: "tenant-from-principal", created: true }),
          { status: 200 }
        );
      })
    );

    const settled = await settleAuthenticatedEntry("Bearer header.payload.sig", "/onboarding");

    expect(settled.returnTo).toBe("/workspace/my-work");
    expect(settled.workspace).toEqual({
      ok: true,
      tenantId: "tenant-from-principal",
      created: true,
    });
  });
});
