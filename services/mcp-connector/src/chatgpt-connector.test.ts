import { describe, expect, it } from "vitest";
import { chatgptConnectionMode, chatgptConnectorDescriptor } from "./chatgpt-connector";

describe("ChatGPT Spine Network connection", () => {
  it("stays a custom connector until the marketplace installation is active", () => {
    expect(chatgptConnectionMode(null)).toBe("custom");
    expect(chatgptConnectionMode("initiated")).toBe("custom");
    const descriptor = chatgptConnectorDescriptor({
      mcpUrl: "https://mcp.spineworkspace.com/mcp",
      marketplaceStatus: "consent_required",
    });
    expect(descriptor.connection).toBe("custom");
    expect(descriptor.custom_connector.server_url).toBe("https://mcp.spineworkspace.com/mcp");
    expect(descriptor.marketplace.status).toBe("unpublished");
  });

  it("becomes a direct connection after the marketplace installation is active", () => {
    expect(chatgptConnectionMode("active")).toBe("direct");
    const descriptor = chatgptConnectorDescriptor({
      mcpUrl: "https://mcp.spineworkspace.com/mcp",
      marketplaceStatus: "active",
    });
    expect(descriptor.connection).toBe("direct");
    expect(descriptor.marketplace.status).toBe("published");
    expect(descriptor.instructions).toContain("direct connection");
  });
});
