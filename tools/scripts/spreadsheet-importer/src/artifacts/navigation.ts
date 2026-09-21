import { banner, GENERATED_GUARD_COMMENT, valueToTS } from "../generator.js";
import type { ViewRegistryEntry } from "../types.js";
import type {
  CommonNavigationItem,
  EcosystemNavigationItem,
  PlatformNavigationItem,
  WorkbenchNavigationGroup,
} from "@integratewise/workbench-config";

const ECOSYSTEM_ITEMS: EcosystemNavigationItem[] = [
  {
    id: "ecosystem-information",
    label: "Available information",
    href: "/ecosystem/information",
    group: "ecosystem",
    requiredPermission: "ecosystem:read",
  },
  {
    id: "ecosystem-actions",
    label: "Available actions",
    href: "/ecosystem/actions",
    group: "ecosystem",
    requiredPermission: "ecosystem:read",
  },
  {
    id: "ecosystem-health",
    label: "Connection health",
    href: "/ecosystem/health",
    group: "ecosystem",
    requiredPermission: "ecosystem:read",
  },
  {
    id: "ecosystem-request-access",
    label: "Request access",
    href: "/ecosystem/request-access",
    group: "ecosystem",
    requiredPermission: "ecosystem:read",
  },
  {
    id: "ecosystem-add-tool",
    label: "Add a tool",
    href: "/ecosystem/add-tool",
    group: "ecosystem",
    requiredPermission: "ecosystem:write",
  },
];

const PLATFORM_ITEMS: PlatformNavigationItem[] = [
  // Platform (control plane)
  {
    id: "integration-manager",
    label: "Connected Tools",
    href: "/platform/integrations",
    owner: "apps/platform",
    group: "platform",
    external: false,
    requiredPermission: "platform:read",
  },
  {
    id: "activation-hub",
    label: "Workspace Setup",
    href: "/platform/activation",
    owner: "apps/platform",
    group: "platform",
    external: false,
    requiredPermission: "platform:read",
  },
  {
    id: "capability-manager",
    label: "Available Actions",
    href: "/platform/capabilities",
    owner: "apps/platform",
    group: "platform",
    external: false,
    requiredPermission: "platform:read",
  },
  {
    id: "mcp-pool",
    label: "Developer Tools",
    href: "/platform/mcp",
    owner: "apps/platform",
    group: "platform",
    external: false,
    requiredPermission: "platform:read",
  },
  {
    id: "ai-models",
    label: "AI Settings",
    href: "/platform/models",
    owner: "apps/platform",
    group: "platform",
    external: false,
    requiredPermission: "platform:read",
  },
  {
    id: "knowledge-infra",
    label: "Knowledge",
    href: "/platform/knowledge",
    owner: "apps/platform",
    group: "platform",
    external: false,
    requiredPermission: "platform:read",
  },
  {
    id: "memory-continuity",
    label: "Memory & History",
    href: "/platform/memory",
    owner: "apps/platform",
    group: "platform",
    external: false,
    requiredPermission: "platform:read",
  },
  {
    id: "automation",
    label: "Automations",
    href: "/platform/automation",
    owner: "apps/platform",
    group: "platform",
    external: false,
    requiredPermission: "platform:read",
  },
  {
    id: "pipelines",
    label: "Data Updates",
    href: "/platform/pipelines",
    owner: "apps/platform",
    group: "platform",
    external: false,
    requiredPermission: "platform:read",
  },
  {
    id: "governance",
    label: "Approvals & Policies",
    href: "/platform/governance",
    owner: "apps/platform",
    group: "platform",
    external: false,
    requiredPermission: "platform:read",
  },
  {
    id: "observability",
    label: "System Health",
    href: "/platform/observability",
    owner: "apps/platform",
    group: "platform",
    external: false,
    requiredPermission: "platform:read",
  },
  // Administration (in-workspace)
  {
    id: "organizations",
    label: "Organization",
    href: "/administration/organizations",
    owner: "apps/web",
    group: "administration",
    external: false,
    requiredPermission: "admin:read",
  },
  {
    id: "users",
    label: "Users",
    href: "/administration/users",
    owner: "apps/web",
    group: "administration",
    external: false,
    requiredPermission: "admin:read",
  },
  {
    id: "roles-permissions",
    label: "Roles & Permissions",
    href: "/administration/roles",
    owner: "apps/web",
    group: "administration",
    external: false,
    requiredPermission: "admin:read",
  },
  {
    id: "audit",
    label: "Audit",
    href: "/administration/audit",
    owner: "apps/web",
    group: "administration",
    external: false,
    requiredPermission: "admin:read",
  },
  {
    id: "billing",
    label: "Billing",
    href: "/administration/billing",
    owner: "apps/web",
    group: "administration",
    external: false,
    requiredPermission: "admin:read",
  },
  {
    id: "deployments",
    label: "Deployment Settings",
    href: "/administration/deployments",
    owner: "apps/web",
    group: "administration",
    external: false,
    requiredPermission: "admin:read",
  },
  {
    id: "api-keys",
    label: "API Keys",
    href: "/administration/api-keys",
    owner: "apps/web",
    group: "administration",
    external: false,
    requiredPermission: "admin:read",
  },
  {
    id: "security",
    label: "Security",
    href: "/administration/security",
    owner: "apps/web",
    group: "administration",
    external: false,
    requiredPermission: "admin:read",
  },
  // Commercial (plan & usage)
  {
    id: "plan-usage",
    label: "Plan & Usage",
    href: "/commercial/plan-usage",
    owner: "apps/web",
    group: "commercial",
    external: false,
    requiredPermission: "admin:read",
  },
  {
    id: "subscription",
    label: "Subscription",
    href: "/commercial/subscription",
    owner: "apps/web",
    group: "commercial",
    external: false,
    requiredPermission: "admin:read",
  },
  {
    id: "upgrade",
    label: "Upgrade",
    href: "/commercial/upgrade",
    owner: "apps/web",
    group: "commercial",
    external: false,
    requiredPermission: "admin:read",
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
    'import type { CommonNavigationItem, EcosystemNavigationItem, PlatformNavigationItem, WorkbenchNavigationGroup } from "../types.js";',
    "",
    commonNavSection(),
    ecosystemNavSection(),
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
    { id: "home", label: "Home", href: "/workspace", requiredPermission: "common:read" },
    {
      id: "my-work",
      label: "My Work",
      href: "/workspace/my-work",
      requiredPermission: "common:read",
    },
    { id: "inbox", label: "Inbox", href: "/workspace/inbox", requiredPermission: "common:read" },
    { id: "tasks", label: "Tasks", href: "/workspace/tasks", requiredPermission: "common:read" },
    {
      id: "calendar",
      label: "Calendar",
      href: "/workspace/communications/calendar",
      requiredPermission: "common:read",
    },
    {
      id: "documents",
      label: "Docs",
      href: "/workspace/communications/documents",
      requiredPermission: "common:read",
    },
    {
      id: "approvals",
      label: "Approvals",
      href: "/workspace/approvals",
      requiredPermission: "proposal:read",
    },
  ];
  return `/** Shared across every configured operational hostname. */\nexport const COMMON_NAVIGATION: readonly CommonNavigationItem[] = ${valueToTS(items)};`;
}

function ecosystemNavSection(): string {
  return `/** Connected Ecosystem — in-workspace view of available tools, information, and actions. */\nexport const ECOSYSTEM_NAVIGATION: readonly EcosystemNavigationItem[] = ${valueToTS(ECOSYSTEM_ITEMS)};`;
}

function platformNavSection(): string {
  return `/** Platform & Administration — System Path surface, grouped by \`group\` into Platform / Administration / Commercial. */\nexport const PLATFORM_NAVIGATION: readonly PlatformNavigationItem[] = ${valueToTS(PLATFORM_ITEMS)};`;
}

function workbenchGroupsSection(): string {
  const groups: WorkbenchNavigationGroup[] = [
    {
      id: "home",
      label: "Home",
      items: [
        { id: "home", label: "IWHome", href: "/workspace", requiredPermission: "common:read" },
      ],
    },
    {
      id: "my-work",
      label: "My Work",
      items: [
        {
          id: "inbox",
          label: "Inbox",
          href: "/workspace/inbox",
          requiredPermission: "common:read",
        },
        {
          id: "tasks",
          label: "Tasks",
          href: "/workspace/tasks",
          requiredPermission: "common:read",
        },
        {
          id: "my-queue",
          label: "My Queue",
          href: "/workspace/queue",
          requiredPermission: "common:read",
        },
        {
          id: "approvals",
          label: "Approvals",
          href: "/workspace/approvals",
          requiredPermission: "proposal:read",
        },
        {
          id: "notifications",
          label: "Notifications",
          href: "/workspace/notifications",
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
          href: "/workspace/recent-work",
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
          href: "/workspace/favorites",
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
          label: "Activity",
          href: "/workspace/communications/activity",
          requiredPermission: "common:read",
        },
        {
          id: "email",
          label: "Email",
          href: "/workspace/communications/email",
          requiredPermission: "common:read",
        },
        {
          id: "calendar",
          label: "Calendar",
          href: "/workspace/communications/calendar",
          requiredPermission: "common:read",
        },
        {
          id: "meetings",
          label: "Meetings",
          href: "/workspace/communications/meetings",
          requiredPermission: "common:read",
        },
        {
          id: "chat",
          label: "Chat",
          href: "/workspace/communications/chat",
          requiredPermission: "common:read",
        },
        {
          id: "calls",
          label: "Calls",
          href: "/workspace/communications/calls",
          requiredPermission: "common:read",
        },
        {
          id: "shared-documents",
          label: "Shared Documents",
          href: "/workspace/communications/documents",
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
          href: "/workspace/personal/notes",
          requiredPermission: "knowledge:read",
        },
        {
          id: "knowledge-base",
          label: "Knowledge",
          href: "/workspace/personal/knowledge",
          requiredPermission: "knowledge:read",
        },
        {
          id: "brainstorming",
          label: "Brainstorming",
          href: "/workspace/personal/brainstorming",
          requiredPermission: "knowledge:read",
        },
        {
          id: "my-activity",
          label: "Activity",
          href: "/workspace/personal/activity",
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
          href: "/workspace/work/operations",
          requiredPermission: "work:read",
        },
        {
          id: "projects",
          label: "Projects",
          href: "/workspace/work/projects",
          requiredPermission: "work:read",
        },
        {
          id: "sales",
          label: "Sales",
          href: "/workspace/work/sales",
          requiredPermission: "work:read",
        },
        {
          id: "customer-success",
          label: "Customer Success",
          href: "/workspace/work/customer-success",
          requiredPermission: "work:read",
        },
        {
          id: "strategy",
          label: "Strategy",
          href: "/workspace/work/strategy",
          requiredPermission: "work:read",
        },
      ],
    },
    // Platform — shared control-plane capabilities + Connected Ecosystem.
    // Canonical sidebar nests Connected Ecosystem under Platform. Items are
    // emitted in the uniform CommonNavigationItem shape so the mixed
    // platform+ecosystem list resolves to NavigationGroup<CommonNavigationItem>.
    {
      id: "platform",
      label: "Platform",
      owner: "apps/platform",
      items: [
        ...PLATFORM_ITEMS.filter((item) => item.group === "platform").map((item) => ({
          id: item.id,
          label: item.label,
          href: item.href,
          requiredPermission: item.requiredPermission,
          group: item.group,
        })),
        ...ECOSYSTEM_ITEMS.map((item) => ({
          id: item.id,
          label: item.label,
          href: item.href,
          requiredPermission: item.requiredPermission,
          group: item.group,
        })),
      ],
    },
    // Administration — organizational governance + Plan & Usage (commercial).
    // Canonical sidebar folds Plan & Usage under Administration.
    {
      id: "administration",
      label: "Administration",
      items: PLATFORM_ITEMS.filter(
        (item) => item.group === "administration" || item.group === "commercial"
      ).map((item) => ({ ...item })),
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

/** Resolve connected-ecosystem navigation items filtered by permissions. */
export function resolveEcosystemNavigation(permissions: readonly string[]): EcosystemNavigationItem[] {
  return ECOSYSTEM_NAVIGATION.filter((item) => permits(permissions, item.requiredPermission)).map((item) => ({ ...item }));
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
  return (
    grants.includes("*") ||
    grants.includes(required) ||
    grants.some((g) => g.startsWith("platform:") && required === "platform:read") ||
    grants.some((g) => g.startsWith("admin:") && required === "admin:read") ||
    grants.some((g) => g.startsWith("ecosystem:") && required === "ecosystem:read")
  );
}`;
}
