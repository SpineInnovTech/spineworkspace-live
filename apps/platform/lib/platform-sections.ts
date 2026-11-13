/**
 * Canonical control-plane sections. These are the routes the platform shell
 * already links to. Sources distinguish verified workspace discovery from the
 * reference MCP catalog. Sections without authoritative evidence stay unbound.
 * Each section opens the catalog screen in `legacy-platform-redirects.json`.
 */
import { platformSectionRedirects } from "./legacy-platform-redirects";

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
  "context-assembly",
  "audit",
  "policies",
  "organizations",
  "users",
  "roles",
  "billing",
  "deployments",
  "security",
  "settings",
] as const;

export type PlatformSectionId = (typeof PLATFORM_SECTIONS)[number];

export type PlatformSectionSource = "discovery" | "mcp-catalog" | "unbound";

export type PlatformSectionCopy = {
  id: PlatformSectionId;
  title: string;
  description: string;
  source: PlatformSectionSource;
  /** Catalog screen that owns this section. The catch-all route redirects there. */
  redirectTo?: string;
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
  "context-assembly": {
    id: "context-assembly",
    title: "Context Assembly",
    description: "No live context-assembly trace is bound on this surface.",
    source: "unbound",
  },
  audit: {
    id: "audit",
    title: "Audit Log",
    description: "No live audit projection is bound on this surface.",
    source: "unbound",
  },
  policies: {
    id: "policies",
    title: "Policies",
    description: "No live policy projection is bound on this surface.",
    source: "unbound",
  },
  organizations: {
    id: "organizations",
    title: "Organizations",
    description: "No live organization projection is bound on this surface.",
    source: "unbound",
  },
  users: {
    id: "users",
    title: "Users",
    description: "No live member or invitation projection is bound on this surface.",
    source: "unbound",
  },
  roles: {
    id: "roles",
    title: "Roles & Permissions",
    description: "No live role or permission projection is bound on this surface.",
    source: "unbound",
  },
  billing: {
    id: "billing",
    title: "Billing",
    description: "No live subscription or invoice projection is bound on this surface.",
    source: "unbound",
  },
  deployments: {
    id: "deployments",
    title: "Deployments",
    description: "No live deployment or release projection is bound on this surface.",
    source: "unbound",
  },
  security: {
    id: "security",
    title: "Security",
    description: "No live security posture projection is bound on this surface.",
    source: "unbound",
  },
  settings: {
    id: "settings",
    title: "Platform Settings",
    description: "No live platform settings projection is bound on this surface.",
    source: "unbound",
  },
};

export function resolvePlatformSection(
  slug: string | undefined | null
): PlatformSectionCopy | null {
  const key = (slug ?? "").trim().toLowerCase();
  if (!Object.hasOwn(SECTIONS, key)) return null;
  const section = SECTIONS[key as PlatformSectionId];
  return { ...section, redirectTo: platformSectionRedirects[section.id] };
}
