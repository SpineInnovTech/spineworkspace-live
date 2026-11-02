/**
 * Canonical control-plane sections. These are the routes the platform shell
 * already links to. Each bound source is a real platform API. Unbound sections
 * stay empty rather than rendering the Customer Zero fixture projection.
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

export type PlatformSectionSource = "connections" | "discovery" | "mcp-pool" | "unbound";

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
    description: "Shared connections for this tenant. One connection per provider.",
    source: "connections",
  },
  "connector-marketplace": {
    id: "connector-marketplace",
    title: "Connector Marketplace",
    description: "Connections this tenant has already granted. No catalog is substituted.",
    source: "connections",
  },
  "activation-hub": {
    id: "activation-hub",
    title: "Activation Hub",
    description: "Workspace discovery from the Gateway. This page does not invent navigation.",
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
    description: "MCP pool manifest for this operator session.",
    source: "mcp-pool",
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

export function resolvePlatformSection(slug: string | undefined | null): PlatformSectionCopy | null {
  const key = (slug ?? "").trim().toLowerCase();
  if (key in SECTIONS) return SECTIONS[key as PlatformSectionId];
  return null;
}
