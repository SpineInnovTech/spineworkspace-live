import type { ConnectedEcosystemEstate, SupportedHostType } from "@spineworkspace/contracts";

/**
 * Canonical list of hosts SpineWorkspace can be linked to after One Auth.
 *
 * Every picker, drawer, and status indicator reads from here so a selected
 * host can never silently resolve to a different provider. Only hosts in
 * `SupportedHostType` are offered; anything else connects through the
 * generic MCP client entry with accurate instructions.
 */
export type HostKind = "ai_host" | "dev_tool" | "mcp_client";

export interface SupportedHost {
  id: SupportedHostType;
  name: string;
  kind: HostKind;
  url?: string;
  logo?: string;
  /** Host identifiers the gateway may report for this host's bindings. */
  aliases: readonly string[];
  setupHint: string;
}

export const SUPPORTED_HOSTS: readonly SupportedHost[] = [
  {
    id: "chatgpt",
    name: "ChatGPT",
    kind: "ai_host",
    url: "https://chatgpt.com",
    logo: "/images/hosts/openai.svg",
    aliases: ["chatgpt", "openai-chatgpt"],
    setupHint: "In ChatGPT, open Settings, then Connectors, and add a custom connector with the server URL.",
  },
  {
    id: "claude",
    name: "Claude",
    kind: "ai_host",
    url: "https://claude.ai",
    logo: "/images/hosts/anthropic.svg",
    aliases: ["claude", "claude-desktop", "claude-code"],
    setupHint: "In Claude, open Settings, then Connectors, and add a custom connector. Claude Code uses the same server URL.",
  },
  {
    id: "cursor",
    name: "Cursor",
    kind: "dev_tool",
    url: "https://cursor.com",
    aliases: ["cursor"],
    setupHint: "In Cursor, open Settings, then MCP, and add a new remote server with the server URL.",
  },
  {
    id: "devin",
    name: "Devin",
    kind: "dev_tool",
    url: "https://app.devin.ai",
    aliases: ["devin"],
    setupHint: "In Devin, open Settings, then MCP Marketplace, and add a custom server with the server URL.",
  },
  {
    id: "windsurf",
    name: "Windsurf",
    kind: "dev_tool",
    url: "https://windsurf.com",
    aliases: ["windsurf"],
    setupHint: "In Windsurf, open Cascade settings, then MCP servers, and add the server URL.",
  },
  {
    id: "generic_mcp",
    name: "Other MCP client",
    kind: "mcp_client",
    aliases: ["generic_mcp"],
    setupHint: "Add the server URL as a remote MCP server in your client. It opens SpineWorkspace sign-in for consent.",
  },
];

export function getSupportedHost(id: SupportedHostType): SupportedHost {
  return SUPPORTED_HOSTS.find((host) => host.id === id) ?? SUPPORTED_HOSTS[0];
}

/**
 * Selected → Setup required → Authorization pending → Binding verified → Capabilities discovered.
 * Only gateway-reported bindings can move a host past "setup_required".
 */
export type HostConnectionStage =
  | "selected"
  | "setup_required"
  | "authorization_pending"
  | "binding_verified"
  | "capabilities_discovered";

export const HOST_CONNECTION_STAGES: readonly { id: HostConnectionStage; label: string }[] = [
  { id: "selected", label: "Selected" },
  { id: "setup_required", label: "Setup required" },
  { id: "authorization_pending", label: "Authorization pending" },
  { id: "binding_verified", label: "Verified" },
  { id: "capabilities_discovered", label: "Capabilities discovered" },
];

type EstateBinding = ConnectedEcosystemEstate["bindings"][number];

export function bindingsForHost(
  estate: ConnectedEcosystemEstate | undefined,
  host: SupportedHost,
): EstateBinding[] {
  if (!estate) return [];
  return estate.bindings.filter((binding) =>
    binding.hosts.some((reported) => host.aliases.includes(reported.toLowerCase())),
  );
}

export function deriveHostConnectionStage(input: {
  estate: ConnectedEcosystemEstate | undefined;
  host: SupportedHost;
  setupStarted: boolean;
}): HostConnectionStage {
  const bindings = bindingsForHost(input.estate, input.host);
  const verified = bindings.filter((binding) => binding.status === "verified");
  if (verified.some((binding) => binding.routeCount > 0)) return "capabilities_discovered";
  if (verified.length > 0) return "binding_verified";
  if (bindings.length > 0) return "authorization_pending";
  return input.setupStarted ? "setup_required" : "selected";
}

export function isHostStageVerified(stage: HostConnectionStage): boolean {
  return stage === "binding_verified" || stage === "capabilities_discovered";
}

/** True when the gateway reports at least one verified binding for any supported host. */
export function hasAnyVerifiedHostBinding(estate: ConnectedEcosystemEstate | undefined): boolean {
  return SUPPORTED_HOSTS.some((host) =>
    bindingsForHost(estate, host).some((binding) => binding.status === "verified"),
  );
}
