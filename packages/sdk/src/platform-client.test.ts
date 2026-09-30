import { describe, expect, it, vi } from "vitest";
import { createPlatformClient } from "./index";

describe("@spineworkspace/sdk public capability client", () => {
  it("uses only the governed Gateway plan-and-approve routes", async () => {
    const fetch = vi
      .fn<typeof globalThis.fetch>()
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            activeContext: { contextId: "ctx_1", route: "/", viewId: "sales" },
            capabilities: [],
          }),
          { headers: { "Content-Type": "application/json" } }
        )
      )
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            status: "pending_approval",
            plan: {
              id: "wcp_1",
              status: "pending_approval",
              capabilityId: "slack.message.send",
              title: "Send Slack message",
              provider: "slack",
              risk: "medium",
              review: {},
              context: { contextId: "ctx_1", route: "/", viewId: "sales" },
              expiresAt: "2026-07-22T12:00:00.000Z",
            },
          }),
          { status: 201, headers: { "Content-Type": "application/json" } }
        )
      )
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ status: "executed", planId: "wcp_1", result: {} }), {
          headers: { "Content-Type": "application/json" },
        })
      );
    const client = createPlatformClient({
      baseUrl: "https://gateway.spineworkspace.com/",
      getAccessToken: () => "session-token",
      fetch,
    });

    await client.capability.resolve();
    await client.capability.prepare("slack.message.send", { channel: "#sales", text: "Ready" });
    await client.capability.approve("wcp_1");

    expect(fetch.mock.calls.map(([url]) => url)).toEqual([
      "https://gateway.spineworkspace.com/api/v1/workbench/capabilities/resolve",
      "https://gateway.spineworkspace.com/api/v1/workbench/capabilities/slack.message.send/invoke",
      "https://gateway.spineworkspace.com/api/v1/workbench/capability-plans/wcp_1/approve",
    ]);
    expect(fetch.mock.calls[2]?.[1]).toMatchObject({ body: '{"confirmation":"approve"}' });
    expect(new Headers(fetch.mock.calls[0]?.[1]?.headers).get("authorization")).toBe(
      "Bearer session-token"
    );
  });

  it("fails before a request when no authenticated session is available", async () => {
    const fetch = vi.fn<typeof globalThis.fetch>();
    const client = createPlatformClient({
      baseUrl: "https://gateway.spineworkspace.com",
      getAccessToken: () => null,
      fetch,
    });

    await expect(client.capability.resolve()).rejects.toMatchObject({
      name: "ApiError",
      status: 401,
      code: "unauthorized",
    });
    expect(fetch).not.toHaveBeenCalled();
  });

  it("discovers the public Gateway contract without a session or browser credentials", async () => {
    const fetch = vi.fn<typeof globalThis.fetch>().mockResolvedValue(
      new Response(
        JSON.stringify({
          version: "spineworkspace-platform-catalog.v1",
          packages: [{ name: "@spineworkspace/sdk", version: "1.0.0", access: "public" }],
        }),
        { headers: { "Content-Type": "application/json" } }
      )
    );
    const client = createPlatformClient({
      baseUrl: "https://gateway.spineworkspace.com",
      fetch,
    });

    const catalogue = await client.platform.packages();

    expect(catalogue.packages[0]?.name).toBe("@spineworkspace/sdk");
    expect(fetch).toHaveBeenCalledWith(
      "https://gateway.spineworkspace.com/api/v1/platform/packages",
      {
        method: "GET",
        headers: { Accept: "application/json" },
        credentials: "omit",
      }
    );
  });
});
