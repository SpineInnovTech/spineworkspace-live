import { describe, expect, it } from "vitest";
import { chatgptConnectionMode, chatgptConnectorDescriptor } from "./chatgpt-connector";

describe("ChatGPT Spine Network connection", () => {
  it("uses the gateway custom connector until the marketplace installation is active", () => {
    expect(chatgptConnectionMode(null)).toBe("custom");
    expect(chatgptConnectionMode("initiated")).toBe("custom");
    const descriptor = chatgptConnectorDescriptor({ marketplaceStatus: "consent_required" });
    expect(descriptor.connection).toBe("custom");
    expect(descriptor.mcp_url).toBe("https://gateway.spineworkspace.com/mcp");
    expect(descriptor.custom_connector.server_url).toBe("https://gateway.spineworkspace.com/mcp");
    expect(descriptor.authorization_server).toBe("https://auth.spineworkspace.com");
    expect(descriptor.marketplace.status).toBe("unpublished");
    expect(descriptor.marketplace.direct_mcp_url).toBe("https://mcp.spineworkspace.com/mcp");
  });

  it("becomes a direct connection after the marketplace installation is active", () => {
    expect(chatgptConnectionMode("active")).toBe("direct");
    const descriptor = chatgptConnectorDescriptor({ marketplaceStatus: "active" });
    expect(descriptor.connection).toBe("direct");
    expect(descriptor.mcp_url).toBe("https://mcp.spineworkspace.com/mcp");
    expect(descriptor.marketplace.status).toBe("published");
    expect(descriptor.instructions).toContain("direct MCP URL");
  });
});
