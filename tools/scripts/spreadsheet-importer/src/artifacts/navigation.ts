import { banner, GENERATED_GUARD_COMMENT, valueToTS } from "../generator.js";
import type { ViewRegistryEntry } from "../types.js";
import type {
  CommonNavigationItem,
  PlatformNavigationItem,
  WorkbenchNavigationGroup,
} from "@integratewise/workbench-config";

const PLATFORM_ITEMS: PlatformNavigationItem[] = [
  {
    id: "integration-manager",
    label: "Integration Manager",
    href: "https://platform.spineworkspace.com/integrations",
    owner: "apps/platform",
    group: "platform",
    requiredPermission: "platform:integrations:read",
  },
  {
    id: "configuration-manager",
    label: "Configuration Manager",
    href: "https://platform.spineworkspace.com/configuration",
    owner: "apps/platform",
    group: "platform",
    requiredPermission: "platform:configuration:read",
  },
  {
    id: "activation-hub",
    label: "Activation Hub",
    href: "https://platform.spineworkspace.com/activation",
    owner: "apps/platform",
    group: "platform",
    requiredPermission: "platform:activation:read",
  },
  {
    id: "network-graphs",
    label: "Network Graphs",
    href: "https://platform.spineworkspace.com/network-graphs",
    owner: "apps/platform",
    group: "platform",
    requiredPermission: "platform:network-graphs:read",
  },
  {
    id: "governance",
    label: "Governance",
    href: "https://platform.spineworkspace.com/governance",
    owner: "apps/platform",
    group: "platform",
    requiredPermission: "platform:governance:read",
  },
  {
    id: "continuity",
    label: "Continuity",
    href: "https://platform.spineworkspace.com/continuity",
    owner: "apps/platform",
    group: "platform",
    requiredPermission: "platform:continuity:read",
  },
];

export function generateNavigationArtifact(
  views: ViewRegistryEntry[],
  spreadsheetVersion: string
): string {
  const workNavByRole = buildWorkNavigationByRole(views);

  return [
    banner(spreadsheetVersion),
    GENERATED_GUARD_COMMENT,
    'import type { CommonNavigationItem, PlatformNavigationItem, WorkbenchNavigationGroup } from "../types.js";',
    "",
    commonNavSection(),
    platformNavSection(),
    workbenchGroupsSection(),
    "",
    `export const WORK_NAVIGATION_BY_ROLE: Record<string, CommonNavigationItem[]> = ${valueToTS(
      workNavByRole
    )};`,
    "",
    helperFunctions(),
    "",
  ].join("\n");
}

function buildWorkNavigationByRole(
  views: ViewRegistryEntry[]
): Record<string, CommonNavigationItem[]> {
  const map: Record<string, CommonNavigationItem[]> = {};
  for (const view of views) {
    if (!map[view.roleKey]) map[view.roleKey] = [];
    map[view.roleKey].push({
      id: view.viewId,
      label: view.section,
      href: view.tenantRoute,
      requiredPermission: "work:read",
    });
  }
  return map;
}

function commonNavSection(): string {
  const items: CommonNavigationItem[] = [
    { id: "home", label: "Home", href: "/home", requiredPermission: "common:read" },
    { id: "my-work", label: "My Work", href: "/my-work", requiredPermission: "common:read" },
    { id: "inbox", label: "Inbox", href: "/inbox", requiredPermission: "common:read" },
    { id: "tasks", label: "Tasks", href: "/tasks", requiredPermission: "common:read" },
    { id: "calendar", label: "Calendar", href: "/calendar", requiredPermission: "common:read" },
    { id: "documents", label: "Docs", href: "/docs", requiredPermission: "common:read" },
    {
      id: "approvals",
      label: "Approvals",
      href: "/approvals",
      requiredPermission: "proposal:read",
    },
  ];
  return `/** Shared across every configured operational hostname. */\nexport const COMMON_NAVIGATION: readonly CommonNavigationItem[] = ${valueToTS(items)};`;
}

function platformNavSection(): string {
  return `/** Links to the separately owned Platform Control Plane. */\nexport const PLATFORM_NAVIGATION: readonly PlatformNavigationItem[] = ${valueToTS(PLATFORM_ITEMS)};`;
}

function workbenchGroupsSection(): string {
  const groups: WorkbenchNavigationGroup[] = [
    {
      id: "home",
      label: "Home",
      items: [{ id: "home", label: "IWHome", href: "/home", requiredPermission: "common:read" }],
    },
    {
      id: "my-work",
      label: "My Work",
      items: [
        { id: "inbox", label: "Inbox", href: "/inbox", requiredPermission: "common:read" },
        { id: "tasks", label: "Tasks", href: "/tasks", requiredPermission: "common:read" },
        { id: "my-queue", label: "My Queue", href: "/queue", requiredPermission: "common:read" },
        {
          id: "approvals",
          label: "Approvals",
          href: "/approvals",
          requiredPermission: "proposal:read",
        },
        {
          id: "notifications",
          label: "Notifications",
          href: "/notifications",
          requiredPermission: "common:read",
        },
      ],
    },
    {
      id: "recent-work",
      label: "Recent Work",
      items: [
        {
          id: "recent-work",
          label: "Recent Work",
          href: "/recent-work",
          requiredPermission: "common:read",
        },
      ],
    },
    {
      id: "favorites",
      label: "Favorites",
      items: [
        {
          id: "favorites",
          label: "Favorites",
          href: "/favorites",
          requiredPermission: "common:read",
        },
      ],
    },
    {
      id: "communications",
      label: "Communications",
      items: [
        {
          id: "activity-feed",
          label: "Activity Feed",
          href: "/communications/activity",
          requiredPermission: "common:read",
        },
        {
          id: "email",
          label: "Email",
          href: "/communications/email",
          requiredPermission: "common:read",
        },
        {
          id: "calendar",
          label: "Calendar",
          href: "/communications/calendar",
          requiredPermission: "common:read",
        },
        {
          id: "meetings",
          label: "Meetings",
          href: "/communications/meetings",
          requiredPermission: "common:read",
        },
        {
          id: "chat",
          label: "Chat",
          href: "/communications/chat",
          requiredPermission: "common:read",
        },
        {
          id: "calls",
          label: "Calls",
          href: "/communications/calls",
          requiredPermission: "common:read",
        },
        {
          id: "shared-documents",
          label: "Documents Shared",
          href: "/communications/documents",
          requiredPermission: "common:read",
        },
      ],
    },
    {
      id: "personal",
      label: "Personal",
      items: [
        {
          id: "notes",
          label: "Notes",
          href: "/personal/notes",
          requiredPermission: "knowledge:read",
        },
        {
          id: "knowledge-base",
          label: "Knowledge Base",
          href: "/personal/knowledge",
          requiredPermission: "knowledge:read",
        },
        {
          id: "brainstorming",
          label: "Brainstorming Sessions",
          href: "/personal/brainstorming",
          requiredPermission: "knowledge:read",
        },
        {
          id: "my-activity",
          label: "Activity",
          href: "/personal/activity",
          requiredPermission: "common:read",
        },
      ],
    },
    {
      id: "work",
      label: "Work",
      description:
        "Route based on role × department × industry. See WORK_NAVIGATION_BY_ROLE for role-specific items.",
      items: [
        {
          id: "operations",
          label: "Operations Overview",
          href: "/work/operations",
          requiredPermission: "work:read",
        },
        {
          id: "projects",
          label: "Projects",
          href: "/work/projects",
          requiredPermission: "work:read",
        },
        { id: "sales", label: "Sales", href: "/work/sales", requiredPermission: "work:read" },
        {
          id: "customer-success",
          label: "Customer Success",
          href: "/work/customer-success",
          requiredPermission: "work:read",
        },
        {
          id: "strategy",
          label: "Strategy",
          href: "/work/strategy",
          requiredPermission: "work:read",
        },
      ],
    },
    {
      id: "platform",
      label: "Platform",
      owner: "apps/platform",
      items: PLATFORM_ITEMS.map((item) => ({ ...item })),
    },
    {
      id: "administration",
      label: "Administration",
      items: [
        {
          id: "organizations",
          label: "Organizations",
          href: "/administration/organizations",
          requiredPermission: "admin:read",
        },
        {
          id: "users",
          label: "Users",
          href: "/administration/users",
          requiredPermission: "admin:read",
        },
        {
          id: "roles",
          label: "Roles",
          href: "/administration/roles",
          requiredPermission: "admin:read",
        },
        {
          id: "permissions",
          label: "Permissions",
          href: "/administration/permissions",
          requiredPermission: "admin:read",
        },
        {
          id: "audit",
          label: "Audit",
          href: "/administration/audit",
          requiredPermission: "admin:read",
        },
        {
          id: "billing",
          label: "Billing",
          href: "/administration/billing",
          requiredPermission: "admin:read",
        },
        {
          id: "deployments",
          label: "Deployments",
          href: "/administration/deployments",
          requiredPermission: "admin:read",
        },
        {
          id: "api-keys",
          label: "API Keys",
          href: "/administration/api-keys",
          requiredPermission: "admin:read",
        },
        {
          id: "security",
          label: "Security",
          href: "/administration/security",
          requiredPermission: "admin:read",
        },
      ],
    },
  ];
  return `export const WORKBENCH_NAVIGATION_GROUPS: readonly WorkbenchNavigationGroup[] = ${valueToTS(groups)};`;
}

function helperFunctions(): string {
  return `/** Resolve common navigation items filtered by permissions. */
export function resolveCommonNavigation(permissions: readonly string[]): CommonNavigationItem[] {
  return COMMON_NAVIGATION.filter((item) => permits(permissions, item.requiredPermission)).map((item) => ({ ...item }));
}

/** Resolve platform navigation items filtered by permissions. */
export function resolvePlatformNavigation(permissions: readonly string[]): PlatformNavigationItem[] {
  return PLATFORM_NAVIGATION.filter((item) => permits(permissions, item.requiredPermission)).map((item) => ({ ...item }));
}

/** Resolve workbench navigation groups filtered by permissions. */
export function resolveWorkbenchNavigationGroups(permissions: readonly string[]): WorkbenchNavigationGroup[] {
  return WORKBENCH_NAVIGATION_GROUPS
    .map((group) => ({
      ...group,
      items: group.items.filter((item) => permits(permissions, item.requiredPermission)),
    }))
    .filter((group) => group.items.length > 0);
}

/** Resolve role-specific work navigation items. */
export function resolveWorkNavigationForRole(roleKey: string, permissions: readonly string[]): CommonNavigationItem[] {
  const items = WORK_NAVIGATION_BY_ROLE[roleKey] ?? [];
  return items.filter((item) => permits(permissions, item.requiredPermission)).map((item) => ({ ...item }));
}

function permits(grants: readonly string[], required: string): boolean {
  return grants.includes("*") || grants.includes(required);
}`;
}
