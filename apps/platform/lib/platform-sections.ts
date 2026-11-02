/**
 * Canonical control-plane sections. These are the routes the platform shell
 * already links to. Sources distinguish verified workspace discovery from the
 * reference MCP catalog. Sections without authoritative evidence stay unbound.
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

export type PlatformSectionSource = "discovery" | "mcp-catalog" | "unbound";

export type PlatformSectionCopy = {
  id: PlatformSectionId;
  title: string;
  description: string;
  source: PlatformSectionSource;
};

const SECTIONS: Record<PlatformSectionId, PlatformSectionCopy> = {
  "integration-manager": {
    id: "integration-manager",
    title: "Integration Manager",
    description: "Verified connection status and permissions are not available in this view yet.",
    source: "unbound",
  },
  "connector-marketplace": {
    id: "connector-marketplace",
    title: "Connector Marketplace",
    description: "Connection discovery and permissions are not available in this view yet.",
    source: "unbound",
  },
  "activation-hub": {
    id: "activation-hub",
    title: "Activation Hub",
    description: "Workspace navigation for your signed-in account.",
    source: "discovery",
  },
  "capability-manager": {
    id: "capability-manager",
    title: "Capability Manager",
    description: "No live capability source is bound on this surface.",
    source: "unbound",
  },
  "mcp-pool": {
    id: "mcp-pool",
    title: "MCP Pool",
    description:
      "Reference catalog of MCP servers. Connection status and permissions are not verified here.",
    source: "mcp-catalog",
  },
  "ai-models": {
    id: "ai-models",
    title: "AI Models",
    description: "No live model source is bound on this surface.",
    source: "unbound",
  },
  knowledge: {
    id: "knowledge",
    title: "Knowledge",
    description: "No live knowledge source is bound on this surface.",
    source: "unbound",
  },
  "memory-continuity": {
    id: "memory-continuity",
    title: "Memory & Continuity",
    description: "No live continuity source is bound on this surface.",
    source: "unbound",
  },
  automation: {
    id: "automation",
    title: "Automation",
    description: "No live automation source is bound on this surface.",
    source: "unbound",
  },
  pipelines: {
    id: "pipelines",
    title: "Pipelines",
    description: "No live pipeline source is bound on this surface.",
    source: "unbound",
  },
  governance: {
    id: "governance",
    title: "Governance",
    description: "No live governance queue is bound on this surface.",
    source: "unbound",
  },
  observability: {
    id: "observability",
    title: "Observability",
    description: "No live observability source is bound on this surface.",
    source: "unbound",
  },
};

export function resolvePlatformSection(
  slug: string | undefined | null
): PlatformSectionCopy | null {
  const key = (slug ?? "").trim().toLowerCase();
  if (Object.hasOwn(SECTIONS, key)) return SECTIONS[key as PlatformSectionId];
  return null;
}
