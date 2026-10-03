/**
 * Fixed sidebar Platform + Administration destinations.
 *
 * Labels are SSOT in `domain-estate.ts` (UI-DOCTRINE). Shell hrefs land in
 * `apps/web` so every Work host keeps one composition. Control-plane paths
 * name the owning `apps/platform` route when a live surface exists.
 */

import {
  ADMINISTRATION_CHILDREN,
  PLATFORM_CHILDREN,
} from "./domain-estate";

export type SidebarNavItem = {
  id: string;
  label: string;
  /** Same-origin path in the common shell (`apps/web`) */
  href: string;
  /** Path on platform.spineworkspace.com / apps/platform when wired */
  controlPlanePath: string | null;
};

/** Platform children — order matches PLATFORM_CHILDREN / UI-DOCTRINE */
export const PLATFORM_NAV_ITEMS: readonly SidebarNavItem[] = [
  {
    id: "integration-manager",
    label: "Integration Manager",
    href: "/platform/integration-manager",
    controlPlanePath: "/connectors",
  },
  {
    id: "connected-ecosystem",
    label: "Connected Ecosystem",
    href: "/platform/connected-ecosystem",
    controlPlanePath: "/marketplace",
  },
  {
    id: "activation-hub",
    label: "Activation Hub",
    href: "/platform/activation-hub",
    controlPlanePath: "/onboarding",
  },
  {
    id: "capability-manager",
    label: "Capability Manager",
    href: "/platform/capability-manager",
    controlPlanePath: "/admin/capabilities",
  },
  {
    id: "mcp-pool",
    label: "MCP Pool",
    href: "/platform/mcp-pool",
    controlPlanePath: "/network/mcp",
  },
  {
    id: "ai-models",
    label: "AI Models",
    href: "/platform/ai-models",
    controlPlanePath: "/agents",
  },
  {
    id: "knowledge",
    label: "Knowledge",
    href: "/platform/knowledge",
    controlPlanePath: "/admin/brain",
  },
  {
    id: "memory-continuity",
    label: "Memory & Continuity",
    href: "/platform/memory-continuity",
    controlPlanePath: null,
  },
  {
    id: "automation",
    label: "Automation",
    href: "/platform/automation",
    controlPlanePath: null,
  },
  {
    id: "pipelines",
    label: "Pipelines",
    href: "/platform/pipelines",
    controlPlanePath: null,
  },
  {
    id: "governance",
    label: "Governance",
    href: "/platform/governance",
    controlPlanePath: "/governance",
  },
  {
    id: "observability",
    label: "Observability",
    href: "/platform/observability",
    controlPlanePath: "/environment",
  },
] as const;

/** Administration children — order matches ADMINISTRATION_CHILDREN */
export const ADMINISTRATION_NAV_ITEMS: readonly SidebarNavItem[] = [
  {
    id: "organizations",
    label: "Organizations",
    href: "/admin/organizations",
    controlPlanePath: "/tenants",
  },
  {
    id: "users",
    label: "Users",
    href: "/admin/users",
    controlPlanePath: "/admin/tenants",
  },
  {
    id: "roles",
    label: "Roles",
    href: "/admin/roles",
    controlPlanePath: null,
  },
  {
    id: "permissions",
    label: "Permissions",
    href: "/admin/permissions",
    controlPlanePath: null,
  },
  {
    id: "audit",
    label: "Audit",
    href: "/admin/audit",
    controlPlanePath: null,
  },
  {
    id: "billing",
    label: "Billing",
    href: "/admin/billing",
    controlPlanePath: null,
  },
  {
    id: "deployments",
    label: "Deployments",
    href: "/admin/deployments",
    controlPlanePath: null,
  },
  {
    id: "api-keys",
    label: "API Keys",
    href: "/admin/api-keys",
    controlPlanePath: null,
  },
  {
    id: "security",
    label: "Security",
    href: "/admin/security",
    controlPlanePath: null,
  },
  {
    id: "plan-usage",
    label: "Plan & Usage",
    href: "/admin/plan-usage",
    controlPlanePath: "/settings",
  },
] as const;

export function assertSidebarNavMatchesGrammar(): void {
  const platformLabels = PLATFORM_NAV_ITEMS.map((i) => i.label);
  const adminLabels = ADMINISTRATION_NAV_ITEMS.map((i) => i.label);
  if (platformLabels.join("|") !== PLATFORM_CHILDREN.join("|")) {
    throw new Error(
      `PLATFORM_NAV_ITEMS labels drift from PLATFORM_CHILDREN: ${platformLabels.join(", ")}`
    );
  }
  if (adminLabels.join("|") !== ADMINISTRATION_CHILDREN.join("|")) {
    throw new Error(
      `ADMINISTRATION_NAV_ITEMS labels drift from ADMINISTRATION_CHILDREN: ${adminLabels.join(", ")}`
    );
  }
}
