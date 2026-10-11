/**
 * ChatGPT reaches Spine through the gateway custom connector. That host is
 * not behind Cloudflare Access. The marketplace listing later uses the MCP
 * host directly. Neither mode lists ChatGPT's private tools.
 */

export const CHATGPT_CUSTOM_MCP_URL = "https://gateway.spineworkspace.com/mcp";
export const CHATGPT_DIRECT_MCP_URL = "https://mcp.spineworkspace.com/mcp";

export type ChatgptConnectionMode = "custom" | "direct";

export function chatgptConnectionMode(marketplaceStatus?: string | null): ChatgptConnectionMode {
  return marketplaceStatus === "active" ? "direct" : "custom";
}

export function chatgptConnectorDescriptor(input: {
  marketplaceStatus?: string | null;
  customMcpUrl?: string;
  directMcpUrl?: string;
} = {}) {
  const connection = chatgptConnectionMode(input.marketplaceStatus);
  const customMcpUrl = input.customMcpUrl || CHATGPT_CUSTOM_MCP_URL;
  const directMcpUrl = input.directMcpUrl || CHATGPT_DIRECT_MCP_URL;
  const mcpUrl = connection === "direct" ? directMcpUrl : customMcpUrl;
  return {
    host: "chatgpt",
    name: "Spine Network",
    connection,
    mcp_url: mcpUrl,
    auth: "oauth2",
    authorization_server: "https://auth.spineworkspace.com",
    marketplace: {
      channel: "chatgpt",
      status: connection === "direct" ? "published" : "unpublished",
      direct_when: "active",
      direct_mcp_url: directMcpUrl,
    },
    custom_connector: {
      name: "Spine Network",
      server_url: customMcpUrl,
      authentication: "oauth",
    },
    instructions:
      connection === "custom"
        ? "Add the gateway server URL as a ChatGPT custom connector. Do not use mcp.spineworkspace.com; Cloudflare Access blocks that host. After the marketplace listing is published and the installation is active, use the direct MCP URL instead."
        : "The ChatGPT marketplace installation is active. Use the direct MCP URL. Do not add another custom connector.",
  };
}
