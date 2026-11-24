/**
 * Platform section slugs.
 *
 * Canonical ids match the canonical shell (`WORKBENCH_SHELL` /
 * `PLATFORM_CHILDREN`, product topology 2026-10-06): Connector Marketplace.
 * Legacy path aliases (connected-ecosystem, ecosystem, marketplace) stay so
 * old bookmarks and generated nav hrefs continue to resolve.
 */

export const PLATFORM_SECTIONS = [
  "integration-manager",
  "connector-marketplace",
  "activation-hub",
  "capability-manager",
  "mcp-pool",
  "ai-models",
  "knowledge",
  "memory-continuity",
  "automation",
  "pipelines",
  "governance",
  "observability",
  "runtime",
] as const;

export type PlatformSectionId = (typeof PLATFORM_SECTIONS)[number];

const ALIASES: Record<string, PlatformSectionId> = {
  connectors: "integration-manager",
  integrations: "integration-manager",
  "integration-manager": "integration-manager",
  ecosystem: "connector-marketplace",
  "connected-ecosystem": "connector-marketplace",
  marketplace: "connector-marketplace",
  "connector-marketplace": "connector-marketplace",
  activation: "activation-hub",
  "activation-hub": "activation-hub",
  capabilities: "capability-manager",
  "capability-manager": "capability-manager",
  mcp: "mcp-pool",
  "mcp-pool": "mcp-pool",
  "mcp-registry": "mcp-pool",
  models: "ai-models",
  "ai-models": "ai-models",
  agents: "ai-models",
  knowledge: "knowledge",
  memory: "memory-continuity",
  "memory-continuity": "memory-continuity",
  runtime: "runtime",
  automation: "automation",
  pipelines: "pipelines",
  governance: "governance",
  observability: "observability",
  // Platform Health moved out of domain Work into Platform → Observability.
  "platform-health": "observability",
  health: "observability",
};

export function resolvePlatformSection(slug: string | undefined | null): PlatformSectionId {
  const key = (slug ?? "").trim().toLowerCase();
  return ALIASES[key] ?? "integration-manager";
}
