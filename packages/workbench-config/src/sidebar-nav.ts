/**
 * Fixed sidebar Platform + Administration destinations.
 *
 * Labels are SSOT in `domain-estate.ts` (UI-DOCTRINE). Shell hrefs land in
 * `apps/web` so every Work host keeps one composition. Control-plane paths
 * name the owning `apps/platform` route when a live surface exists.
 */

import {
  ADMINISTRATION_CHILDREN,
  COMMUNICATIONS_CHILDREN,
  MY_WORK_CHILDREN,
  PERSONAL_CHILDREN,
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
    id: "admin-console",
    label: "Admin",
    href: "/admin",
    controlPlanePath: null,
  },
  {
    id: "paywall",
    label: "Paywall",
    href: "/admin/paywall",
    controlPlanePath: "/settings",
  },
  {
    id: "plan-usage",
    label: "Plan & Usage",
    href: "/admin/plan-usage",
    controlPlanePath: "/settings",
  },
] as const;

export type CommonNavGroup = "home" | "my-work" | "communications" | "personal";

export type CommonNavItem = {
  id: string;
  label: string;
  href: string;
  group: CommonNavGroup;
};

/** Same Home / My Work / Communications / Personal items on every subdomain. */
export const COMMON_NAV_ITEMS: readonly CommonNavItem[] = [
  { id: "home", label: "Home", href: "/workspace/home", group: "home" },
  { id: "inbox", label: "Inbox", href: "/workspace/inbox", group: "my-work" },
  { id: "tasks", label: "Tasks", href: "/workspace/tasks", group: "my-work" },
  { id: "queue", label: "My Queue", href: "/workspace/queue", group: "my-work" },
  { id: "approvals", label: "Approvals", href: "/workspace/approvals", group: "my-work" },
  { id: "notifications", label: "Notifications", href: "/workspace/notifications", group: "my-work" },
  { id: "recent-work", label: "Recent Work", href: "/workspace/recent-work", group: "my-work" },
  { id: "favorites", label: "Favorites", href: "/workspace/favorites", group: "my-work" },
  {
    id: "activity-feed",
    label: "Activity Feed",
    href: "/workspace/communications/activity",
    group: "communications",
  },
  { id: "email", label: "Email", href: "/workspace/communications/email", group: "communications" },
  {
    id: "calendar",
    label: "Calendar",
    href: "/workspace/communications/calendar",
    group: "communications",
  },
  {
    id: "meetings",
    label: "Meetings",
    href: "/workspace/communications/meetings",
    group: "communications",
  },
  { id: "chat", label: "Chat", href: "/workspace/communications/chat", group: "communications" },
  { id: "calls", label: "Calls", href: "/workspace/communications/calls", group: "communications" },
  {
    id: "documents-shared",
    label: "Documents Shared",
    href: "/workspace/communications/documents",
    group: "communications",
  },
  { id: "notes", label: "Notes", href: "/workspace/personal/notes", group: "personal" },
  {
    id: "knowledge-base",
    label: "Knowledge Base",
    href: "/workspace/personal/knowledge",
    group: "personal",
  },
  {
    id: "brainstorming",
    label: "Brainstorming Sessions",
    href: "/workspace/personal/brainstorming",
    group: "personal",
  },
  { id: "my-activity", label: "My Activity", href: "/workspace/personal/activity", group: "personal" },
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
  const byGroup = {
    "my-work": COMMON_NAV_ITEMS.filter((item) => item.group === "my-work").map((item) => item.label),
    communications: COMMON_NAV_ITEMS.filter((item) => item.group === "communications").map(
      (item) => item.label
    ),
    personal: COMMON_NAV_ITEMS.filter((item) => item.group === "personal").map((item) => item.label),
  };
  if (byGroup["my-work"].join("|") !== MY_WORK_CHILDREN.join("|")) {
    throw new Error("COMMON_NAV_ITEMS My Work labels drift from MY_WORK_CHILDREN");
  }
  if (byGroup.communications.join("|") !== COMMUNICATIONS_CHILDREN.join("|")) {
    throw new Error("COMMON_NAV_ITEMS Communications labels drift from COMMUNICATIONS_CHILDREN");
  }
  if (byGroup.personal.join("|") !== PERSONAL_CHILDREN.join("|")) {
    throw new Error("COMMON_NAV_ITEMS Personal labels drift from PERSONAL_CHILDREN");
  }
}
