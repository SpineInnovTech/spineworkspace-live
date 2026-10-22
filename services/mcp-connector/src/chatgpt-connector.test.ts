import { describe, expect, it } from "vitest";
import { chatgptConnectionMode, chatgptConnectorDescriptor } from "./chatgpt-connector";

describe("ChatGPT Spine Network connection", () => {
  // Values as rendered by the config fabric for prod (platform-bindings url_rules).
  const prodBindings = {
    GATEWAY_URL: "https://gateway.spineworkspace.com",
    MCP_GATEWAY_URL: "https://mcp.spineworkspace.com",
    AUTH_ORIGIN: "https://auth.spineworkspace.com",
  };

  it("uses the gateway custom connector until the marketplace installation is active", () => {
    expect(chatgptConnectionMode(null)).toBe("custom");
    expect(chatgptConnectionMode("initiated")).toBe("custom");
    const descriptor = chatgptConnectorDescriptor({
      marketplaceStatus: "consent_required",
      bindings: prodBindings,
    });
    expect(descriptor.connection).toBe("custom");
    expect(descriptor.mcp_url).toBe("https://gateway.spineworkspace.com/mcp");
    expect(descriptor.custom_connector.server_url).toBe("https://gateway.spineworkspace.com/mcp");
    expect(descriptor.authorization_server).toBe("https://auth.spineworkspace.com");
    expect(descriptor.marketplace.status).toBe("unpublished");
    expect(descriptor.marketplace.direct_mcp_url).toBe("https://mcp.spineworkspace.com/mcp");
    expect(descriptor.unconfigured).toBeUndefined();
  });

  it("becomes a direct connection after the marketplace installation is active", () => {
    expect(chatgptConnectionMode("active")).toBe("direct");
    const descriptor = chatgptConnectorDescriptor({ marketplaceStatus: "active", bindings: prodBindings });
    expect(descriptor.connection).toBe("direct");
    expect(descriptor.mcp_url).toBe("https://mcp.spineworkspace.com/mcp");
    expect(descriptor.marketplace.status).toBe("published");
    expect(descriptor.instructions).toContain("direct MCP URL");
  });

  it("never invents hosts: missing config-fabric bindings are reported, not filled", () => {
    const descriptor = chatgptConnectorDescriptor({ marketplaceStatus: null });
    expect(descriptor.mcp_url).toBeNull();
    expect(descriptor.authorization_server).toBeNull();
    expect(descriptor.unconfigured).toEqual(["GATEWAY_URL", "MCP_GATEWAY_URL", "AUTH_ORIGIN"]);
    const testEnv = chatgptConnectorDescriptor({
      bindings: { GATEWAY_URL: "https://gateway.test.spineworkspace.com/" },
    });
    expect(testEnv.custom_connector.server_url).toBe("https://gateway.test.spineworkspace.com/mcp");
    expect(testEnv.unconfigured).toEqual(["MCP_GATEWAY_URL", "AUTH_ORIGIN"]);
  });
});
