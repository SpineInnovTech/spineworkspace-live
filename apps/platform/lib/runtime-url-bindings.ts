/**
 * Client-safe platform URL bindings — populated at build/deploy from platform-bindings SSOT.
 * Do not import YAML or node:fs here.
 */

function binding(name: string, fallback: string): string {
  const value = process.env[name];
  return value && value.trim().length > 0 ? value.trim() : fallback;
}

export const WORKSPACE_DOMAIN = binding("SPINE_WORKSPACE_DOMAIN", "spineworkspace.com");

export const MCP_GATEWAY_URL = binding(
  "MCP_GATEWAY_URL",
  binding("NEXT_PUBLIC_MCP_GATEWAY_URL", "https://mcp.spineworkspace.com"),
);

export const GATEWAY_ORIGIN = binding(
  "GATEWAY_URL",
  binding("NEXT_PUBLIC_GATEWAY_URL", binding("NEXT_PUBLIC_IW_API_URL", "https://gateway.spineworkspace.com")),
);

export const PLATFORM_ORIGIN = binding(
  "NEXT_PUBLIC_PLATFORM_URL",
  binding("WEB_APP_URL", `https://platform.${WORKSPACE_DOMAIN}`),
);

/** Work lens hostname (e.g. sales.spineworkspace.com). */
export function workLensHostname(hostLabel: string): string {
  return `${hostLabel.trim().toLowerCase()}.${WORKSPACE_DOMAIN}`;
}

export function mcpPoolUrl(): string {
  const base = MCP_GATEWAY_URL.replace(/\/$/, "");
  return `${base}/pool`;
}
