/**
 * Client-safe platform URL bindings — populated at build/deploy from platform-bindings SSOT.
 * Do not import YAML or node:fs here.
 */

import {
  compiledUrlBinding,
  type CompiledUrlBindingKey,
} from "@spineworkspace/config/runtime-url-binding";

function binding(name: CompiledUrlBindingKey, fallback: string): string {
  return compiledUrlBinding(name, fallback);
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

/** Platform console host — governed separately from workspace shell (WEB_APP_URL). */
export const PLATFORM_ORIGIN = binding(
  "PLATFORM_ORIGIN",
  binding("NEXT_PUBLIC_PLATFORM_URL", binding("NEXT_PUBLIC_PLATFORM_ORIGIN", `https://platform.${WORKSPACE_DOMAIN}`)),
);

/** Canonical workspace app that owns One Access and the shared session exchange. */
export const WORKSPACE_APP_ORIGIN = binding(
  "WEB_APP_URL",
  binding("NEXT_PUBLIC_WEB_URL", `https://app.${WORKSPACE_DOMAIN}`),
);

/** Keep the post-auth destination on the workspace app; never accept an external return URL. */
export function workspaceLoginHref(next = "/platform"): string {
  const destination = next.startsWith("/") && !next.startsWith("//") ? next : "/platform";
  return `${WORKSPACE_APP_ORIGIN.replace(/\/+$/, "")}/login?next=${encodeURIComponent(destination)}`;
}

/** Work lens hostname (e.g. sales.spineworkspace.com). */
export function workLensHostname(hostLabel: string): string {
  return `${hostLabel.trim().toLowerCase()}.${WORKSPACE_DOMAIN}`;
}

export function mcpPoolUrl(): string {
  const base = MCP_GATEWAY_URL.replace(/\/$/, "");
  return `${base}/pool`;
}
