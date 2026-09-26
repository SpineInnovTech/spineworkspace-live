import { describe, expect, it, vi } from "vitest";

import { createWorkspaceDiscoveryClient, connectedToolsFromDiscovery } from "./workspace-discovery";

describe("entry Discovery client", () => {
  it("returns only the current connected tools supplied by authenticated Discovery", () => {
    expect(
      connectedToolsFromDiscovery({
        contractVersion: "workspace-discovery.v1",
        state: "ready",
        data: {
          connectedTools: [
            {
              id: "slack",
              name: "Slack",
              status: "active",
              capabilityIds: ["slack.message.send"],
            },
          ],
        },
      })
    ).toEqual([
      {
        id: "slack",
        name: "Slack",
        status: "active",
        capabilityIds: ["slack.message.send"],
      },
    ]);
  });

  it("does not substitute catalog tools when no connections are activated", () => {
    expect(
      connectedToolsFromDiscovery({
        contractVersion: "workspace-discovery.v1",
        state: "ready",
        data: { connectedTools: [] },
      })
    ).toEqual([]);
  });

  it("reads Discovery through the Gateway with the current identity token", async () => {
    const fetcher = vi.fn(async () =>
      Response.json({
        contractVersion: "workspace-discovery.v1",
        state: "ready",
        data: { connectedTools: [] },
      })
    );
    const discover = createWorkspaceDiscoveryClient({
      gatewayUrl: "https://gateway.spineworkspace.com/",
      getAccessToken: () => "session-token",
      fetcher,
    });

    await discover();

    expect(fetcher).toHaveBeenCalledWith(
      "https://gateway.spineworkspace.com/api/v1/workspace/discovery",
      expect.objectContaining({
        method: "GET",
        headers: expect.objectContaining({ Authorization: "Bearer session-token" }),
      })
    );
  });
});
