/**
 * ChatGPT reaches Spine Network MCP as a custom connector until the
 * marketplace listing is published. An active marketplace installation
 * for channel "chatgpt" switches the same endpoint to a direct connection.
 * Neither mode lists ChatGPT's private tools or copies a credential.
 */

export type ChatgptConnectionMode = "custom" | "direct";

export function chatgptConnectionMode(marketplaceStatus?: string | null): ChatgptConnectionMode {
  return marketplaceStatus === "active" ? "direct" : "custom";
}

export function chatgptConnectorDescriptor(input: {
  mcpUrl: string;
  marketplaceStatus?: string | null;
}) {
  const connection = chatgptConnectionMode(input.marketplaceStatus);
  return {
    host: "chatgpt",
    name: "Spine Network",
    connection,
    mcp_url: input.mcpUrl,
    auth: "oauth2",
    marketplace: {
      channel: "chatgpt",
      status: connection === "direct" ? "published" : "unpublished",
      direct_when: "active",
    },
    custom_connector: {
      name: "Spine Network",
      server_url: input.mcpUrl,
      authentication: "oauth",
    },
    instructions:
      connection === "custom"
        ? "Add this server URL as a ChatGPT custom connector. After the marketplace listing is published and the installation is active, use the direct connection instead of a second custom connector."
        : "The ChatGPT marketplace installation is active. Use the direct connection. Do not add another custom connector.",
  };
}
