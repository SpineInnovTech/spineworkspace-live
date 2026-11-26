import { describe, expect, it } from "vitest";

import { buildMarketplace, MARKETPLACE_VERSION } from "./marketplace-catalog";
import { getConnectorCatalog } from "./workspace-spine";

const internal = {
  spineNetwork: { id: "iw-spine-network", name: "Spine Network", description: "d", endpoint: "https://mcp.spineworkspace.com/mcp" },
  accelerators: [{ id: "acc", name: "Accelerator", required_connector_ids: ["hubspot"] }],
  mcpTools: [{ id: "tool", name: "Tool", description: "t", required_connector_ids: [] }],
};

describe("published marketplace", () => {
  const marketplace = buildMarketplace(internal);

  it("publishes the curated external inventory and Spine's own internal offer", () => {
    expect(marketplace.version).toBe(MARKETPLACE_VERSION);
    expect(marketplace.counts).toMatchObject({ apps: 191, aiHosts: 9, mcpServers: 15, accelerators: 1, mcpTools: 1 });
    expect(marketplace.external.aiHosts.map((host) => host.name)).toContain("Claude");
    expect(marketplace.internal.spineNetwork).toMatchObject({ endpoint: "https://mcp.spineworkspace.com/mcp", authorization: "oauth" });
  });

  it("says how each app connects, and that an app with no route is not available yet", () => {
    const byId = (id: string) => marketplace.external.apps.find((app) => app.id === id)!;
    expect(byId("salesforce").routes).toEqual(["spine-connector", "composio-managed"]);
    expect(byId("tally").routes).toEqual(["spine-connector"]);
    expect(byId("leadsquared")).toMatchObject({ routes: [], availability: "not_available_yet" });
    expect(marketplace.external.apps.filter((app) => app.liveRead).map((app) => app.id).sort()).toEqual(["google-calendar", "google-drive"]);
    for (const app of marketplace.external.apps) expect(app.availability === "available").toBe(app.routes.length > 0);
  });

  it("never presents a listing as a connection", () => {
    const text = JSON.stringify(marketplace).toLowerCase();
    expect(text).not.toMatch(/"connected"|"status":"connected"/);
    for (const server of marketplace.external.mcpServers) expect(server.registration).toBe("not_registered");
    expect(marketplace.internal.capabilities.published).toBe(false);
  });

  it("is served inside the public connector catalog without changing its existing sections", async () => {
    const response = await getConnectorCatalog({ DB: {} } as never);
    const body = (await response.json()) as Record<string, unknown> & { marketplace: ReturnType<typeof buildMarketplace> };
    expect(Object.keys(body)).toEqual(expect.arrayContaining(["connectors", "total", "catalogSize", "accelerators", "mcpServers", "mcpTools", "marketplace"]));
    expect(body.marketplace.counts.apps).toBe(191);
    expect(body.marketplace.internal.spineNetwork?.id).toBe("iw-spine-network");
  });
});
