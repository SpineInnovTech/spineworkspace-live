import { NextRequest } from "next/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import { POST } from "./route";
import { GET as callbackGET } from "./callback/route";

afterEach(() => vi.unstubAllGlobals());

describe("retired Descope connection routes", () => {
  it("does not send a supplied management key to the old MCP service", async () => {
    const fetcher = vi.fn();
    vi.stubGlobal("fetch", fetcher);
    const response = await POST(new NextRequest("https://app.spineworkspace.com/api/connections/descope", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ projectId: "legacy-project", managementKey: "fixture-key" }),
    }));
    expect(response.status).toBe(410);
    expect(await response.json()).toEqual({ ok: false, error: "retired_connection" });
    expect(response.headers.get("Cache-Control")).toBe("no-store");
    expect(fetcher).not.toHaveBeenCalled();
  });

  it("does not exchange a legacy callback authorization code", async () => {
    const fetcher = vi.fn();
    vi.stubGlobal("fetch", fetcher);
    const response = await callbackGET(new NextRequest("https://app.spineworkspace.com/api/connections/descope/callback?code=fixture"));
    expect(response.status).toBe(410);
    expect(await response.json()).toEqual({ ok: false, error: "retired_connection" });
    expect(fetcher).not.toHaveBeenCalled();
  });
});
