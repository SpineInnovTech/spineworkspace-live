/**
 * ChatGPT reaches Spine through the gateway custom connector. That host is
 * not behind Cloudflare Access. The marketplace listing later uses the MCP
 * host directly. Neither mode lists ChatGPT's private tools.
 *
 * Hosts are never hardcoded here. They come from the config fabric
 * (config/platform-bindings.yaml url_rules → deployment_env_map):
 *   gateway_url → GATEWAY_URL      (custom connector server)
 *   mcp_url     → MCP_GATEWAY_URL  (direct marketplace server)
 *   auth_url    → AUTH_ORIGIN      (OAuth authorization server)
 * A missing binding is reported in `unconfigured`, never silently filled.
 */

export type ChatgptConnectionMode = "custom" | "direct";

/** Deployment vars rendered from the config fabric. */
export interface ChatgptConnectorUrlBindings {
  GATEWAY_URL?: string;
  MCP_GATEWAY_URL?: string;
  AUTH_ORIGIN?: string;
}

export function chatgptConnectionMode(marketplaceStatus?: string | null): ChatgptConnectionMode {
  return marketplaceStatus === "active" ? "direct" : "custom";
}

function origin(value: string | undefined): string | null {
  const v = (value ?? "").trim().replace(/\/$/, "");
  return v.length > 0 ? v : null;
}

export function chatgptConnectorDescriptor(
  input: {
    marketplaceStatus?: string | null;
    bindings?: ChatgptConnectorUrlBindings;
  } = {}
) {
  const connection = chatgptConnectionMode(input.marketplaceStatus);
  const gateway = origin(input.bindings?.GATEWAY_URL);
  const mcp = origin(input.bindings?.MCP_GATEWAY_URL);
  const auth = origin(input.bindings?.AUTH_ORIGIN);

  const customMcpUrl = gateway ? `${gateway}/mcp` : null;
  const directMcpUrl = mcp ? `${mcp}/mcp` : null;
  const mcpUrl = connection === "direct" ? directMcpUrl : customMcpUrl;

  const unconfigured = [
    ...(gateway ? [] : ["GATEWAY_URL"]),
    ...(mcp ? [] : ["MCP_GATEWAY_URL"]),
    ...(auth ? [] : ["AUTH_ORIGIN"]),
  ];

  return {
    host: "chatgpt",
    name: "Spine Network",
    connection,
    mcp_url: mcpUrl,
    auth: "oauth2",
    authorization_server: auth,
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
    ...(unconfigured.length > 0 ? { unconfigured } : {}),
    instructions:
      connection === "custom"
        ? "Add the gateway server URL as a ChatGPT custom connector. Do not use the direct MCP host; Cloudflare Access blocks it. After the marketplace listing is published and the installation is active, use the direct MCP URL instead."
        : "The ChatGPT marketplace installation is active. Use the direct MCP URL. Do not add another custom connector.",
  };
}
