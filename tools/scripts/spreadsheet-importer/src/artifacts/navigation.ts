import { banner, GENERATED_GUARD_COMMENT, valueToTS } from "../generator.js";
import type { ViewRegistryEntry } from "../types.js";
import type {
  CommonNavigationItem,
  EcosystemNavigationItem,
} from "@spineworkspace/workbench-config";

/**
 * Common sidebar navigation — User Path surface.
 * Common Workbench routes resolve under `/workspace/*`; the flat route group
 * apps/web/app/(workspace) was flattened into apps/web/app/workspace/.
 */
const COMMON_ITEMS: CommonNavigationItem[] = [
  {
    id: "home",
    label: "Home",
    href: "/workspace/home",
    requiredPermission: "common:read",
    group: "home",
    description: "Personal operational dashboard",
  },
  {
    id: "my-work",
    label: "My Work",
    href: "/workspace/my-work",
    requiredPermission: "common:read",
    group: "my-work",
    description: "Personal execution surface",
  },
  {
    id: "inbox",
    label: "Inbox",
    href: "/workspace/inbox",
    requiredPermission: "common:read",
    group: "my-work",
    description: "Unified operational inbox",
  },
  {
    id: "tasks",
    label: "Tasks",
    href: "/workspace/tasks",
    requiredPermission: "common:read",
    group: "my-work",
    description: "Universal task execution",
  },
  {
    id: "queue",
    label: "My Queue",
    href: "/workspace/queue",
    requiredPermission: "common:read",
    group: "my-work",
    description: "Priority-ranked execution queue",
  },
  {
    id: "approvals",
    label: "Approvals",
    href: "/workspace/approvals",
    requiredPermission: "proposal:read",
    group: "my-work",
    description: "Human-governed decisions",
  },
  {
    id: "notifications",
    label: "Notifications",
    href: "/workspace/notifications",
    requiredPermission: "common:read",
    group: "my-work",
    description: "Workspace event stream",
  },
  {
    id: "recent-work",
    label: "Recent Work",
    href: "/workspace/recent-work",
    requiredPermission: "common:read",
    group: "my-work",
    description: "Continuity and resume surface",
  },
  {
    id: "favorites",
    label: "Favorites",
    href: "/workspace/favorites",
    requiredPermission: "common:read",
    group: "my-work",
    description: "Pinned operational assets",
  },
  {
    id: "activity-feed",
    label: "Activity",
    href: "/workspace/communications/activity",
    requiredPermission: "common:read",
    group: "communications",
    description: "Operational timeline",
  },
  {
    id: "email",
    label: "Email",
    href: "/workspace/communications/email",
    requiredPermission: "common:read",
    group: "communications",
    description: "Unified email workspace",
  },
  {
    id: "calendar",
    label: "Calendar",
    href: "/workspace/communications/calendar",
    requiredPermission: "common:read",
    group: "communications",
    description: "Unified scheduling",
  },
  {
    id: "meetings",
    label: "Meetings",
    href: "/workspace/communications/meetings",
    requiredPermission: "common:read",
    group: "communications",
    description: "Meeting operating surface",
  },
  {
    id: "chat",
    label: "Chat",
    href: "/workspace/communications/chat",
    requiredPermission: "common:read",
    group: "communications",
    description: "Unified conversations",
  },
  {
    id: "calls",
    label: "Calls",
    href: "/workspace/communications/calls",
    requiredPermission: "common:read",
    group: "communications",
    description: "Voice communication",
  },
  {
    id: "documents-shared",
    label: "Shared Documents",
    href: "/workspace/communications/documents",
    requiredPermission: "common:read",
    group: "communications",
    description: "Collaborative documents",
  },
  {
    id: "notes",
    label: "Notes",
    href: "/workspace/personal/notes",
    requiredPermission: "common:read",
    group: "personal",
    description: "Personal operational memory",
  },
  {
    id: "knowledge-base",
    label: "Knowledge",
    href: "/workspace/personal/knowledge",
    requiredPermission: "common:read",
    group: "personal",
    description: "Workspace knowledge projection",
  },
  {
    id: "brainstorming-sessions",
    label: "Brainstorming",
    href: "/workspace/personal/brainstorming",
    requiredPermission: "common:read",
    group: "personal",
    description: "Collaborative ideation",
  },
  {
    id: "activity",
    label: "Activity",
    href: "/workspace/personal/activity",
    requiredPermission: "common:read",
    group: "personal",
    description: "Personal operational timeline",
  },
];

const ECOSYSTEM_ITEMS: EcosystemNavigationItem[] = [
  {
    id: "ecosystem-information",
    label: "Available information",
    href: "/ecosystem/information",
    requiredPermission: "ecosystem:read",
    group: "ecosystem",
    description: "What the connected ecosystem can supply",
  },
  {
    id: "ecosystem-actions",
    label: "Available actions",
    href: "/ecosystem/actions",
    requiredPermission: "ecosystem:read",
    group: "ecosystem",
    description: "Governed actions the ecosystem can perform",
  },
  {
    id: "ecosystem-health",
    label: "Connection health",
    href: "/ecosystem/health",
    requiredPermission: "ecosystem:read",
    group: "ecosystem",
    description: "Coverage, freshness, and health of connected sources",
  },
  {
    id: "ecosystem-request-access",
    label: "Request access",
    href: "/ecosystem/request-access",
    requiredPermission: "ecosystem:read",
    group: "ecosystem",
    description: "Request a new information source or action",
  },
  {
    id: "ecosystem-add-tool",
    label: "Add a tool",
    href: "/ecosystem/add-tool",
    requiredPermission: "ecosystem:write",
    group: "ecosystem",
    description: "Activate a SpineWorkspace package, plugin, or host integration",
  },
];

export function generateNavigationArtifact(
  views: ViewRegistryEntry[],
  spreadsheetVersion: string
): string {
  const workNavByRole = buildWorkNavigationByRole(views);

  return [
    `${banner(spreadsheetVersion)}//\n// Aligned with docs/architecture/CANONICAL_ARCHITECTURE_SPEC.md\n// Two-Path model: User Path (sidebar) + System Path (platform + admin)`,
    GENERATED_GUARD_COMMENT,
    'import type { CommonNavigationItem, EcosystemNavigationItem, PlatformNavigationItem, WorkbenchNavigationGroup } from "../types";',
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
  return `/**
 * Common sidebar navigation — User Path surface.
 * Shared across every configured operational hostname.
 *
 * Source: apps/docs/architecture/CANONICAL_ARCHITECTURE_SPEC.mdx §17
 */
export const COMMON_NAVIGATION: readonly CommonNavigationItem[] = ${valueToTS(COMMON_ITEMS)};`;
}

function ecosystemNavSection(): string {
  return `/**
 * Connected Ecosystem navigation — a top-level stable nav entry.
 *
 * Shows what approved tools, information, and actions are available within the
 * workspace — not a catalog the workspace claims to own. "Marketplace" remains
 * for the external distribution surface; this is the in-workspace view.
 *
 * Source: SPINEWORKSPACE_CANONICAL_PRODUCT_MANUAL — Information Architecture
 */
export const ECOSYSTEM_NAVIGATION: readonly EcosystemNavigationItem[] = ${valueToTS(ECOSYSTEM_ITEMS)};`;
}

// The Platform & Administration list keeps inline section comments in the
// emitted file, so the section is emitted as literal source rather than
// serialized data.
function platformNavSection(): string {
  return `/**
 * Platform & Administration navigation — System Path surface.
 *
 * A single flat list grouped at render time by \`group\` into the three
 * "Platform & Administration" subgroups: Platform (control-plane capabilities),
 * Administration (in-workspace administration), Commercial (plan & usage).
 * Items are permission-scoped so ordinary users do not see control-plane
 * surfaces in their daily sidebar.
 *
 * Source: SPINEWORKSPACE_CANONICAL_PRODUCT_MANUAL — Information Architecture
 */
export const PLATFORM_NAVIGATION: readonly PlatformNavigationItem[] = [
  // ━━━ PLATFORM (control plane) ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  {
    id: "integration-manager",
    label: "Connected Tools",
    href: "/platform/integrations",
    owner: "apps/platform",
    requiredPermission: "platform:read",
    group: "platform",
    external: false,
    description: "Connector lifecycle management",
  },
  {
    id: "activation-hub",
    label: "Workspace Setup",
    href: "/platform/activation",
    owner: "apps/platform",
    requiredPermission: "platform:read",
    group: "platform",
    external: false,
    description: "Workspace onboarding",
  },
  {
    id: "capability-manager",
    label: "Available Actions",
    href: "/platform/capabilities",
    owner: "apps/platform",
    requiredPermission: "platform:read",
    group: "platform",
    external: false,
    description: "Capability fabric",
  },
  {
    id: "mcp-pool",
    label: "Developer Tools",
    href: "/platform/mcp",
    owner: "apps/platform",
    requiredPermission: "platform:read",
    group: "platform",
    external: false,
    description: "Unified MCP runtime",
  },
  {
    id: "ai-models",
    label: "AI Settings",
    href: "/platform/models",
    owner: "apps/platform",
    requiredPermission: "platform:read",
    group: "platform",
    external: false,
    description: "Model management",
  },
  {
    id: "knowledge-infra",
    label: "Knowledge",
    href: "/platform/knowledge",
    owner: "apps/platform",
    requiredPermission: "platform:read",
    group: "platform",
    external: false,
    description: "Knowledge infrastructure",
  },
  {
    id: "memory-continuity",
    label: "Memory & History",
    href: "/platform/memory",
    owner: "apps/platform",
    requiredPermission: "platform:read",
    group: "platform",
    external: false,
    description: "Continuity infrastructure",
  },
  {
    id: "automation",
    label: "Automations",
    href: "/platform/automation",
    owner: "apps/platform",
    requiredPermission: "platform:read",
    group: "platform",
    external: false,
    description: "Automation runtime",
  },
  {
    id: "pipelines",
    label: "Data Updates",
    href: "/platform/pipelines",
    owner: "apps/platform",
    requiredPermission: "platform:read",
    group: "platform",
    external: false,
    description: "Operational data pipelines",
  },
  {
    id: "governance",
    label: "Approvals & Policies",
    href: "/platform/governance",
    owner: "apps/platform",
    requiredPermission: "platform:read",
    group: "platform",
    external: false,
    description: "Operational governance",
  },
  {
    id: "observability",
    label: "System Health",
    href: "/platform/observability",
    owner: "apps/platform",
    requiredPermission: "platform:read",
    group: "platform",
    external: false,
    description: "Platform intelligence",
  },
  // ━━━ ADMINISTRATION (in-workspace) ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  {
    id: "organizations",
    label: "Organization",
    href: "/administration/organizations",
    owner: "apps/web",
    requiredPermission: "admin:read",
    group: "administration",
    external: false,
    description: "Workspace and tenant management",
  },
  {
    id: "users",
    label: "Users",
    href: "/administration/users",
    owner: "apps/web",
    requiredPermission: "admin:read",
    group: "administration",
    external: false,
    description: "Members, invitations, sessions",
  },
  {
    id: "roles-permissions",
    label: "Roles & Permissions",
    href: "/administration/roles",
    owner: "apps/web",
    requiredPermission: "admin:read",
    group: "administration",
    external: false,
    description: "Role definitions, assignments, and access control",
  },
  {
    id: "audit",
    label: "Audit",
    href: "/administration/audit",
    owner: "apps/web",
    requiredPermission: "admin:read",
    group: "administration",
    external: false,
    description: "Immutable audit trail",
  },
  {
    id: "billing",
    label: "Billing",
    href: "/administration/billing",
    owner: "apps/web",
    requiredPermission: "admin:read",
    group: "administration",
    external: false,
    description: "Plans, usage, invoices",
  },
  {
    id: "deployments",
    label: "Deployment Settings",
    href: "/administration/deployments",
    owner: "apps/web",
    requiredPermission: "admin:read",
    group: "administration",
    external: false,
    description: "Release management",
  },
  {
    id: "api-keys",
    label: "API Keys",
    href: "/administration/api-keys",
    owner: "apps/web",
    requiredPermission: "admin:read",
    group: "administration",
    external: false,
    description: "API key lifecycle",
  },
  {
    id: "security",
    label: "Security",
    href: "/administration/security",
    owner: "apps/web",
    requiredPermission: "admin:read",
    group: "administration",
    external: false,
    description: "Security policies, SSO, MFA",
  },
  // ━━━ COMMERCIAL (plan & usage) ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  {
    id: "plan-usage",
    label: "Plan & Usage",
    href: "/commercial/plan-usage",
    owner: "apps/web",
    requiredPermission: "admin:read",
    group: "commercial",
    external: false,
    description: "Current plan and consumption",
  },
  {
    id: "subscription",
    label: "Subscription",
    href: "/commercial/subscription",
    owner: "apps/web",
    requiredPermission: "admin:read",
    group: "commercial",
    external: false,
    description: "Subscription management",
  },
  {
    id: "upgrade",
    label: "Upgrade",
    href: "/commercial/upgrade",
    owner: "apps/web",
    requiredPermission: "admin:read",
    group: "commercial",
    external: false,
    description: "Change plan or add capacity",
  },
];`;
}

// The canonical group list carries section comments and a live spread of
// ECOSYSTEM_NAVIGATION into the Platform group, so it is emitted as literal
// source. User Path hrefs resolve under /workspace/*.
function workbenchGroupsSection(): string {
  return `/**
 * Canonical sidebar navigation groups.
 *
 * Aligns with the Two-Path architecture:
 * - HOME → MY WORK → COMMUNICATIONS → PERSONAL = User Path
 * - WORK → Role-specific domain projections
 * - PLATFORM → ADMINISTRATION = System Path
 *
 * Source: apps/docs/architecture/CANONICAL_ARCHITECTURE_SPEC.mdx §17
 */
export const WORKBENCH_NAVIGATION_GROUPS: readonly WorkbenchNavigationGroup[] = [
  // ━━━ USER PATH ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  {
    id: "home",
    label: "Home",
    items: [
      {
        id: "home",
        label: "Daily Briefing",
        href: "/workspace/home",
        requiredPermission: "common:read",
      },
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
      {
        id: "recent-work",
        label: "Recent Work",
        href: "/workspace/recent-work",
        requiredPermission: "common:read",
      },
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

  // ━━━ ROLE DOMAIN PROJECTIONS ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  {
    id: "work",
    label: "Work",
    description:
      "Dynamic role-specific views (Tables, Boards, Canvases). See WORK_NAVIGATION_BY_ROLE for role-specific items.",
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

  // ━━━ SYSTEM PATH — PLATFORM & ADMINISTRATION ━━━━━━━━━━━━━━━━━━━━━━━━━━━
  {
    id: "platform",
    label: "Platform",
    owner: "apps/platform",
    items: [
      {
        id: "integration-manager",
        label: "Connected Tools",
        href: "/platform/integrations",
        owner: "apps/platform",
        requiredPermission: "platform:read",
      },
      {
        id: "activation-hub",
        label: "Workspace Setup",
        href: "/platform/activation",
        owner: "apps/platform",
        requiredPermission: "platform:read",
      },
      {
        id: "capability-manager",
        label: "Available Actions",
        href: "/platform/capabilities",
        owner: "apps/platform",
        requiredPermission: "platform:read",
      },
      {
        id: "mcp-pool",
        label: "Developer Tools",
        href: "/platform/mcp",
        owner: "apps/platform",
        requiredPermission: "platform:read",
      },
      {
        id: "ai-models",
        label: "AI Settings",
        href: "/platform/models",
        owner: "apps/platform",
        requiredPermission: "platform:read",
      },
      {
        id: "knowledge",
        label: "Knowledge",
        href: "/platform/knowledge",
        owner: "apps/platform",
        requiredPermission: "platform:read",
      },
      {
        id: "memory-continuity",
        label: "Memory & History",
        href: "/platform/memory",
        owner: "apps/platform",
        requiredPermission: "platform:read",
      },
      {
        id: "automation",
        label: "Automations",
        href: "/platform/automation",
        owner: "apps/platform",
        requiredPermission: "platform:read",
      },
      {
        id: "pipelines",
        label: "Data Updates",
        href: "/platform/pipelines",
        owner: "apps/platform",
        requiredPermission: "platform:read",
      },
      {
        id: "governance",
        label: "Approvals & Policies",
        href: "/platform/governance",
        owner: "apps/platform",
        requiredPermission: "platform:read",
      },
      {
        id: "observability",
        label: "System Health",
        href: "/platform/observability",
        owner: "apps/platform",
        requiredPermission: "platform:read",
      },
      // Connected Ecosystem — nested under Platform per the frozen canonical sidebar.
      // Cast to CommonNavigationItem so the mixed platform+ecosystem list satisfies
      // the homogeneous NavigationGroup<CommonNavigationItem> union member.
      ...(ECOSYSTEM_NAVIGATION.map((item) => ({
        id: item.id,
        label: item.label,
        href: item.href,
        requiredPermission: item.requiredPermission,
        group: item.group,
      })) as CommonNavigationItem[]),
    ] as CommonNavigationItem[],
  },
  {
    id: "administration",
    label: "Administration",
    items: [
      {
        id: "organizations",
        label: "Organization",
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
        id: "roles-permissions",
        label: "Roles & Permissions",
        href: "/administration/roles",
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
        label: "Deployment Settings",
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
      // Plan & Usage (commercial) — nested under Administration per the frozen
      // canonical sidebar.
      {
        id: "plan-usage",
        label: "Plan & Usage",
        href: "/commercial/plan-usage",
        requiredPermission: "admin:read",
        group: "commercial",
      },
      {
        id: "subscription",
        label: "Subscription",
        href: "/commercial/subscription",
        requiredPermission: "admin:read",
        group: "commercial",
      },
      {
        id: "upgrade",
        label: "Upgrade",
        href: "/commercial/upgrade",
        requiredPermission: "admin:read",
        group: "commercial",
      },
    ],
  },
];`;
}

function helperFunctions(): string {
  return `/** Resolve common navigation items filtered by permissions. */
export function resolveCommonNavigation(
  permissions: readonly string[]
): CommonNavigationItem[] {
  return COMMON_NAVIGATION.filter((item) => permits(permissions, item.requiredPermission)).map(
    (item) => ({ ...item })
  );
}

/** Resolve platform navigation items filtered by permissions. */
export function resolvePlatformNavigation(
  permissions: readonly string[]
): PlatformNavigationItem[] {
  return PLATFORM_NAVIGATION.filter((item) => permits(permissions, item.requiredPermission)).map(
    (item) => ({ ...item })
  );
}

/** Resolve connected-ecosystem navigation items filtered by permissions. */
export function resolveEcosystemNavigation(
  permissions: readonly string[]
): EcosystemNavigationItem[] {
  return ECOSYSTEM_NAVIGATION.filter((item) => permits(permissions, item.requiredPermission)).map(
    (item) => ({ ...item })
  );
}

/** Resolve workbench navigation groups filtered by permissions. */
export function resolveWorkbenchNavigationGroups(
  permissions: readonly string[]
): WorkbenchNavigationGroup[] {
  return WORKBENCH_NAVIGATION_GROUPS.map((group) => ({
    ...group,
    items: group.items.filter((item: any) => permits(permissions, item.requiredPermission)),
  })).filter((group) => group.items.length > 0);
}

/** Resolve role-specific work navigation items. */
export function resolveWorkNavigationForRole(
  roleKey: string,
  permissions: readonly string[]
): CommonNavigationItem[] {
  const items = WORK_NAVIGATION_BY_ROLE[roleKey] ?? [];
  return items
    .filter((item) => permits(permissions, item.requiredPermission))
    .map((item) => ({ ...item }));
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
