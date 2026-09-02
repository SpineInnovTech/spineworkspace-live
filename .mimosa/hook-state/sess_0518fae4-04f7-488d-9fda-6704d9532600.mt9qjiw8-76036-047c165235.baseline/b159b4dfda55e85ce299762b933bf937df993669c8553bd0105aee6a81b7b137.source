/**
 * Workbench Information Architecture — 3-zone sidebar
 *
 * Zone 1: Common  — universal operations, identical on every subdomain
 * Zone 2: Work    — department-specific projections (injected at runtime)
 * Zone 3: Platform — shared infrastructure + administration
 *
 * Per SPINEWORKSPACE_INFORMATION_ARCHITECTURE.md §3
 */

export type SidebarZone = "common" | "work" | "platform";

export interface NavigationItem {
  id: string;
  label: string;
  href: string;
  zone: SidebarZone;
  icon: string;
  description?: string;
  spineDomains: string[];
  requiresAuth?: boolean;
  badge?: "beta" | "new" | "updated";
  parentId?: string;
}

export interface NavigationGroup {
  id: string;
  zone: SidebarZone;
  label: string;
  description: string;
  items: NavigationItem[];
  subGroups?: NavigationSubGroup[];
}

export interface NavigationSubGroup {
  id: string;
  label: string;
  items: NavigationItem[];
}

/**
 * COMMON ZONE — §4
 * Universal operations identical across all department subdomains.
 */
export const commonZone: NavigationGroup = {
  id: "common",
  zone: "common",
  label: "Common",
  description: "Universal operations",
  items: [
    {
      id: "home",
      label: "Home",
      href: "/home",
      zone: "common",
      icon: "Home",
      description: "Personal operational dashboard",
      spineDomains: ["Work", "Communication", "Signal", "Memory"],
      requiresAuth: true,
    },
    {
      id: "my-work",
      label: "My Work",
      href: "/my-work",
      zone: "common",
      icon: "CheckSquare",
      description: "Personal execution surface",
      spineDomains: ["Work"],
      requiresAuth: true,
    },
    {
      id: "inbox",
      label: "Inbox",
      href: "/inbox",
      zone: "common",
      icon: "Mail",
      description: "Unified operational inbox",
      spineDomains: ["Communication", "Work", "Signal"],
      requiresAuth: true,
    },
    {
      id: "tasks",
      label: "Tasks",
      href: "/tasks",
      zone: "common",
      icon: "ListTodo",
      description: "Universal task execution",
      spineDomains: ["Work"],
      requiresAuth: true,
    },
    {
      id: "queue",
      label: "My Queue",
      href: "/queue",
      zone: "common",
      icon: "Zap",
      description: "Dynamic execution queue",
      spineDomains: ["Work", "Governance"],
      requiresAuth: true,
    },
    {
      id: "approvals",
      label: "Approvals",
      href: "/approvals",
      zone: "common",
      icon: "Check",
      description: "Human-in-the-loop governance",
      spineDomains: ["Governance"],
      requiresAuth: true,
    },
    {
      id: "notifications",
      label: "Notifications",
      href: "/notifications",
      zone: "common",
      icon: "Bell",
      description: "Workspace event stream",
      spineDomains: ["Signal"],
      requiresAuth: true,
    },
    {
      id: "recent-work",
      label: "Recent Work",
      href: "/recent-work",
      zone: "common",
      icon: "Clock",
      description: "Continuity surface",
      spineDomains: ["Memory", "Work"],
      requiresAuth: true,
    },
    {
      id: "favorites",
      label: "Favorites",
      href: "/favorites",
      zone: "common",
      icon: "Star",
      description: "Pinned operational assets",
      spineDomains: ["Memory"],
      requiresAuth: true,
    },
  ],
  subGroups: [
    {
      id: "communications",
      label: "Communications",
      items: [
        {
          id: "activity-feed",
          label: "Activity Feed",
          href: "/communications/activity",
          zone: "common",
          icon: "Zap",
          description: "Operational timeline",
          spineDomains: ["Signal", "Work", "Communication"],
          requiresAuth: true,
        },
        {
          id: "email",
          label: "Email",
          href: "/communications/email",
          zone: "common",
          icon: "Mail",
          description: "Multi-provider inbox with AI",
          spineDomains: ["Communication"],
          requiresAuth: true,
        },
        {
          id: "calendar",
          label: "Calendar",
          href: "/communications/calendar",
          zone: "common",
          icon: "Calendar",
          description: "Multi-provider scheduling",
          spineDomains: ["Communication"],
          requiresAuth: true,
        },
        {
          id: "meetings",
          label: "Meetings",
          href: "/communications/meetings",
          zone: "common",
          icon: "Users",
          description: "Meeting operating system",
          spineDomains: ["Communication", "Knowledge"],
          requiresAuth: true,
        },
        {
          id: "chat",
          label: "Chat",
          href: "/communications/chat",
          zone: "common",
          icon: "MessageSquare",
          description: "Unified conversation",
          spineDomains: ["Communication"],
          requiresAuth: true,
        },
        {
          id: "calls",
          label: "Calls",
          href: "/communications/calls",
          zone: "common",
          icon: "Phone",
          description: "Voice communication",
          spineDomains: ["Communication"],
          requiresAuth: true,
        },
      ],
    },
    {
      id: "documents",
      label: "Documents",
      items: [
        {
          id: "documents",
          label: "Shared",
          href: "/communications/documents",
          zone: "common",
          icon: "FileText",
          description: "Collaborative document workspace",
          spineDomains: ["Knowledge"],
          requiresAuth: true,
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
          zone: "common",
          icon: "BookOpen",
          description: "Personal operational memory",
          spineDomains: ["Knowledge", "Memory"],
          requiresAuth: true,
        },
        {
          id: "knowledge-base",
          label: "Knowledge Base",
          href: "/personal/knowledge",
          zone: "common",
          icon: "Library",
          description: "Workspace knowledge graph",
          spineDomains: ["Knowledge"],
          requiresAuth: true,
        },
        {
          id: "brainstorming",
          label: "Brainstorming",
          href: "/personal/brainstorming",
          zone: "common",
          icon: "Lightbulb",
          description: "Collaborative ideation",
          spineDomains: ["Knowledge", "Memory"],
          requiresAuth: true,
        },
      ],
    },
    {
      id: "activity",
      label: "Activity",
      items: [
        {
          id: "activity-log",
          label: "Activity",
          href: "/personal/activity",
          zone: "common",
          icon: "History",
          description: "Personal operational timeline",
          spineDomains: ["Memory"],
          requiresAuth: true,
        },
      ],
    },
  ],
};

/**
 * WORK ZONE — §5
 * Department-specific projections. Items are injected at runtime from the
 * department registry based on the resolved subdomain.
 */
export const workZone: NavigationGroup = {
  id: "work",
  zone: "work",
  label: "Work",
  description: "Department-specific projections",
  items: [],
};

/**
 * PLATFORM ZONE — §6
 * Shared platform capability layer + Administration.
 * Identical across all department subdomains.
 */
export const platformZone: NavigationGroup = {
  id: "platform",
  zone: "platform",
  label: "Platform",
  description: "Shared infrastructure and administration",
  items: [
    {
      id: "integration-manager",
      label: "Integration Manager",
      href: "/platform/integrations",
      zone: "platform",
      icon: "Plug",
      description: "Connector lifecycle management",
      spineDomains: ["Capability", "Platform"],
      requiresAuth: true,
    },
    {
      id: "connector-marketplace",
      label: "Connector Marketplace",
      href: "/platform/marketplace",
      zone: "platform",
      icon: "Store",
      description: "Connector discovery",
      spineDomains: ["Capability"],
      requiresAuth: true,
    },
    {
      id: "activation-hub",
      label: "Activation Hub",
      href: "/platform/activation",
      zone: "platform",
      icon: "Rocket",
      description: "Workspace onboarding",
      spineDomains: ["Platform"],
      requiresAuth: true,
      badge: "new",
    },
    {
      id: "capability-manager",
      label: "Capability Manager",
      href: "/platform/capabilities",
      zone: "platform",
      icon: "Zap",
      description: "Capability fabric",
      spineDomains: ["Capability"],
      requiresAuth: true,
    },
    {
      id: "mcp-pool",
      label: "MCP Pool",
      href: "/platform/mcp",
      zone: "platform",
      icon: "Network",
      description: "Unified MCP runtime",
      spineDomains: ["Capability"],
      requiresAuth: true,
    },
    {
      id: "ai-models",
      label: "AI Models",
      href: "/platform/models",
      zone: "platform",
      icon: "Brain",
      description: "Model management",
      spineDomains: ["Platform"],
      requiresAuth: true,
    },
    {
      id: "knowledge-infra",
      label: "Knowledge",
      href: "/platform/knowledge",
      zone: "platform",
      icon: "BookOpen",
      description: "Knowledge infrastructure",
      spineDomains: ["Knowledge"],
      requiresAuth: true,
    },
    {
      id: "memory-continuity",
      label: "Memory & Continuity",
      href: "/platform/memory",
      zone: "platform",
      icon: "Brain",
      description: "Continuity infrastructure",
      spineDomains: ["Memory", "Governance"],
      requiresAuth: true,
    },
    {
      id: "automation",
      label: "Automation",
      href: "/platform/automation",
      zone: "platform",
      icon: "Cog",
      description: "Automation runtime",
      spineDomains: ["Work", "Governance"],
      requiresAuth: true,
    },
    {
      id: "pipelines",
      label: "Pipelines",
      href: "/platform/pipelines",
      zone: "platform",
      icon: "Share2",
      description: "Operational data pipelines",
      spineDomains: ["Platform"],
      requiresAuth: true,
    },
    {
      id: "governance",
      label: "Governance",
      href: "/platform/governance",
      zone: "platform",
      icon: "Lock",
      description: "Operational governance",
      spineDomains: ["Governance"],
      requiresAuth: true,
    },
    {
      id: "observability",
      label: "Observability",
      href: "/platform/observability",
      zone: "platform",
      icon: "Eye",
      description: "Platform intelligence",
      spineDomains: ["Platform"],
      requiresAuth: true,
    },
  ],
  subGroups: [
    {
      id: "administration",
      label: "Administration",
      items: [
        {
          id: "admin-organizations",
          label: "Organizations",
          href: "/admin/organizations",
          zone: "platform",
          icon: "Building2",
          description: "Workspace and tenant management",
          spineDomains: ["Identity"],
          requiresAuth: true,
        },
        {
          id: "admin-users",
          label: "Users",
          href: "/admin/users",
          zone: "platform",
          icon: "Users",
          description: "Members, invitations, sessions",
          spineDomains: ["Identity"],
          requiresAuth: true,
        },
        {
          id: "admin-roles",
          label: "Roles",
          href: "/admin/roles",
          zone: "platform",
          icon: "Shield",
          description: "Role definitions and assignments",
          spineDomains: ["Governance"],
          requiresAuth: true,
        },
        {
          id: "admin-permissions",
          label: "Permissions",
          href: "/admin/permissions",
          zone: "platform",
          icon: "Lock",
          description: "Resource-level access control",
          spineDomains: ["Governance"],
          requiresAuth: true,
        },
        {
          id: "admin-audit",
          label: "Audit",
          href: "/admin/audit",
          zone: "platform",
          icon: "FileText",
          description: "Immutable audit trail",
          spineDomains: ["Governance"],
          requiresAuth: true,
        },
        {
          id: "admin-billing",
          label: "Billing",
          href: "/admin/billing",
          zone: "platform",
          icon: "CreditCard",
          description: "Plans, usage, invoices",
          spineDomains: ["Platform"],
          requiresAuth: true,
        },
        {
          id: "admin-deployments",
          label: "Deployments",
          href: "/admin/deployments",
          zone: "platform",
          icon: "Rocket",
          description: "Release management",
          spineDomains: ["Platform"],
          requiresAuth: true,
        },
        {
          id: "admin-api-keys",
          label: "API Keys",
          href: "/admin/api-keys",
          zone: "platform",
          icon: "Key",
          description: "API key lifecycle",
          spineDomains: ["Platform"],
          requiresAuth: true,
        },
        {
          id: "admin-security",
          label: "Security",
          href: "/admin/security",
          zone: "platform",
          icon: "Shield",
          description: "Security policies, SSO, MFA",
          spineDomains: ["Governance"],
          requiresAuth: true,
        },
        {
          id: "admin-admin",
          label: "Admin",
          href: "/admin/admin",
          zone: "platform",
          icon: "Cog",
          description: "Platform-level administration",
          spineDomains: ["Platform"],
          requiresAuth: true,
        },
        {
          id: "admin-paywall",
          label: "Paywall",
          href: "/admin/paywall",
          zone: "platform",
          icon: "Lock",
          description: "Feature access control",
          spineDomains: ["Platform"],
          requiresAuth: true,
        },
      ],
    },
  ],
};

export const navigationStructure: NavigationGroup[] = [commonZone, workZone, platformZone];

export const allNavigationItems: NavigationItem[] = navigationStructure.flatMap((group) => [
  ...group.items,
  ...(group.subGroups?.flatMap((sg) => sg.items) ?? []),
]);

export function getZoneItems(zone: SidebarZone): NavigationItem[] {
  return allNavigationItems.filter((item) => item.zone === zone);
}

export function getNavigationItemById(id: string): NavigationItem | undefined {
  return allNavigationItems.find((item) => item.id === id);
}

export function getItemsBySpineDomain(domain: string): NavigationItem[] {
  return allNavigationItems.filter((item) => item.spineDomains.includes(domain));
}
