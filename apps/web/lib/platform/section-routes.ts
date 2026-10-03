/**
 * Platform section slugs.
 *
 * The sidebar, department profile, and host catalog have used more than one
 * path for the same module (`/platform/connectors` and `/platform/integrations`
 * both mean Integration Manager). Resolve them to the key the page config uses.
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
] as const;

export type PlatformSectionId = (typeof PLATFORM_SECTIONS)[number];

const ALIASES: Record<string, PlatformSectionId> = {
  connectors: "integration-manager",
  integrations: "integration-manager",
  "integration-manager": "integration-manager",
  marketplace: "connector-marketplace",
  "connector-marketplace": "connector-marketplace",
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
