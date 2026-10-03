/**
 * Platform section slugs.
 *
 * Canonical ids match UI-DOCTRINE / `PLATFORM_CHILDREN` (Connected Ecosystem,
 * not Connector Marketplace). Legacy path aliases stay so old bookmarks and
 * generated nav hrefs continue to resolve.
 */

export const PLATFORM_SECTIONS = [
  "integration-manager",
  "connected-ecosystem",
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
] as const;

export type PlatformSectionId = (typeof PLATFORM_SECTIONS)[number];

const ALIASES: Record<string, PlatformSectionId> = {
  connectors: "integration-manager",
  integrations: "integration-manager",
  "integration-manager": "integration-manager",
  ecosystem: "connected-ecosystem",
  "connected-ecosystem": "connected-ecosystem",
  marketplace: "connected-ecosystem",
  "connector-marketplace": "connected-ecosystem",
  activation: "activation-hub",
  "activation-hub": "activation-hub",
  capabilities: "capability-manager",
  "capability-manager": "capability-manager",
  mcp: "mcp-pool",
  "mcp-pool": "mcp-pool",
  models: "ai-models",
  "ai-models": "ai-models",
  knowledge: "knowledge",
  memory: "memory-continuity",
  "memory-continuity": "memory-continuity",
  automation: "automation",
  pipelines: "pipelines",
  governance: "governance",
  observability: "observability",
};

export function resolvePlatformSection(slug: string | undefined | null): PlatformSectionId {
  const key = (slug ?? "").trim().toLowerCase();
  return ALIASES[key] ?? "integration-manager";
}
