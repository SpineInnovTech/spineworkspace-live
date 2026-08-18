// Work Router - resolves workspace views based on user profile and context

import type {
  UserProfile,
  Permission,
  Capability,
  CapabilityId,
  Environment,
  Role,
  Department,
  Industry,
} from "@/lib/data/types";

// Section definition
export interface WorkSection {
  id: string;
  label: string;
  icon: string;
  description?: string;
  requiredPermissions?: string[];
  requiredCapabilities?: string[];
  requiredPlugins?: string[];
  component: string; // Component name to render
}

// Work context - all runtime information needed to resolve a view
export interface WorkContext {
  profile: UserProfile;
  permissions: Permission[];
  installedPlugins: string[];
  availableCapabilities: Capability[];
  environment: Environment;
}

// Resolved work view
export interface ResolvedWorkView {
  role: Role;
  title: string;
  description: string;
  sections: WorkSection[];
  capabilities: Capability[];
  environmentBadge: {
    label: string;
    variant: "default" | "secondary" | "warning" | "danger";
  };
}

// Role view definitions - base sections for each role
const ROLE_DEFINITIONS: Record<
  Role,
  { title: string; description: string; sections: WorkSection[] }
> = {
  founder: {
    title: "Founder Dashboard",
    description: "Company overview and strategic decisions",
    sections: [
      {
        id: "company-overview",
        label: "Company Overview",
        icon: "Building2",
        description: "Metrics, KPIs, and company health",
        requiredPermissions: ["view:dashboard"],
        component: "CompanyOverviewSection",
      },
      {
        id: "priorities",
        label: "Strategic Priorities",
        icon: "Target",
        description: "OKRs and company priorities",
        component: "PrioritiesSection",
      },
      {
        id: "revenue",
        label: "Revenue",
        icon: "TrendingUp",
        description: "MRR, ARR, and financial metrics",
        requiredPermissions: ["view:reports"],
        component: "RevenueSection",
      },
      {
        id: "pipeline",
        label: "Pipeline Overview",
        icon: "Workflow",
        description: "Sales pipeline and opportunities",
        component: "PipelineSection",
      },
      {
        id: "agent-activity",
        label: "Agent Activity",
        icon: "Zap",
        description: "Deployed agents and automation",
        component: "AgentActivitySection",
      },
    ],
  },
  "sales-rep": {
    title: "Sales Workspace",
    description: "Accounts and opportunity management",
    sections: [
      {
        id: "accounts",
        label: "My Accounts",
        icon: "Users",
        description: "Assigned customer accounts",
        requiredPermissions: ["view:dashboard"],
        component: "AccountsSection",
      },
      {
        id: "contacts",
        label: "Contacts",
        icon: "Users2",
        description: "Decision makers and contacts",
        component: "ContactsSection",
      },
      {
        id: "opportunities",
        label: "Opportunities",
        icon: "Target",
        description: "Active and potential deals",
        requiredPermissions: ["view:dashboard"],
        component: "OpportunitiesSection",
      },
      {
        id: "activities",
        label: "Activities",
        icon: "Calendar",
        description: "Calls, emails, and meetings",
        component: "ActivitiesSection",
      },
      {
        id: "playbooks",
        label: "Sales Playbooks",
        icon: "BookOpen",
        description: "Sales methodologies and templates",
        component: "PlaybooksSection",
      },
    ],
  },
  "sales-manager": {
    title: "Sales Management",
    description: "Pipeline and team performance",
    sections: [
      {
        id: "pipeline",
        label: "Pipeline",
        icon: "Workflow",
        description: "Team sales pipeline overview",
        requiredPermissions: ["view:reports"],
        component: "PipelineSection",
      },
      {
        id: "forecast",
        label: "Forecast",
        icon: "TrendingUp",
        description: "Revenue forecast and projections",
        component: "ForecastSection",
      },
      {
        id: "team-performance",
        label: "Team Performance",
        icon: "BarChart3",
        description: "Sales team metrics and KPIs",
        requiredPermissions: ["view:reports"],
        component: "TeamPerformanceSection",
      },
      {
        id: "deal-risk",
        label: "Deal Risk",
        icon: "AlertTriangle",
        description: "At-risk deals and interventions",
        component: "DealRiskSection",
      },
    ],
  },
  "cs-manager": {
    title: "Customer Success",
    description: "Customer portfolio and renewals",
    sections: [
      {
        id: "portfolio",
        label: "Customer Portfolio",
        icon: "Users",
        description: "All managed customer accounts",
        requiredPermissions: ["view:dashboard"],
        component: "PortfolioSection",
      },
      {
        id: "account-360",
        label: "Account 360",
        icon: "BarChart3",
        description: "Deep dive account analytics",
        component: "Account360Section",
      },
      {
        id: "health",
        label: "Customer Health",
        icon: "Heart",
        description: "Health scores and engagement",
        requiredPermissions: ["view:dashboard"],
        component: "HealthSection",
      },
      {
        id: "renewals",
        label: "Renewals",
        icon: "RefreshCw",
        description: "Upcoming renewals and expansion",
        component: "RenewalsSection",
      },
      {
        id: "qbrs",
        label: "QBRs",
        icon: "Calendar",
        description: "Quarterly business reviews",
        component: "QBRsSection",
      },
    ],
  },
  marketing: {
    title: "Marketing Operations",
    description: "Campaigns and content",
    sections: [
      {
        id: "campaigns",
        label: "Campaigns",
        icon: "Send",
        description: "Active and planned campaigns",
        requiredPermissions: ["view:dashboard"],
        component: "CampaignsSection",
      },
      {
        id: "content",
        label: "Content",
        icon: "FileText",
        description: "Content library and assets",
        component: "ContentSection",
      },
      {
        id: "calendar",
        label: "Calendar",
        icon: "Calendar",
        description: "Marketing calendar and timeline",
        component: "CalendarSection",
      },
      {
        id: "analytics",
        label: "Analytics",
        icon: "BarChart3",
        description: "Campaign performance metrics",
        requiredPermissions: ["view:reports"],
        component: "AnalyticsSection",
      },
      {
        id: "launches",
        label: "Product Launches",
        icon: "Rocket",
        description: "Launch planning and execution",
        component: "LaunchesSection",
      },
    ],
  },
  finance: {
    title: "Financial Dashboard",
    description: "Revenue and planning",
    sections: [
      {
        id: "revenue",
        label: "Revenue",
        icon: "DollarSign",
        description: "MRR, ARR, and bookings",
        requiredPermissions: ["view:reports"],
        component: "RevenueSection",
      },
      {
        id: "expenses",
        label: "Expenses",
        icon: "TrendingDown",
        description: "Cost tracking and budgets",
        component: "ExpensesSection",
      },
      {
        id: "subscriptions",
        label: "Subscriptions",
        icon: "RefreshCw",
        description: "Subscription and churn analysis",
        component: "SubscriptionsSection",
      },
      {
        id: "forecast",
        label: "Forecast",
        icon: "LineChart",
        description: "Revenue projections",
        requiredPermissions: ["view:reports"],
        component: "ForecastSection",
      },
      {
        id: "costs",
        label: "Infrastructure Costs",
        icon: "Zap",
        description: "Cloud and operational costs",
        component: "CostsSection",
      },
    ],
  },
  operations: {
    title: "Operations Center",
    description: "Tasks and workflows",
    sections: [
      {
        id: "queues",
        label: "Queues",
        icon: "ListTodo",
        description: "Work queues and assignments",
        requiredPermissions: ["view:dashboard"],
        component: "QueuesSection",
      },
      {
        id: "tasks",
        label: "Tasks",
        icon: "CheckSquare",
        description: "Tasks and action items",
        component: "TasksSection",
      },
      {
        id: "approvals",
        label: "Approvals",
        icon: "CheckCircle",
        description: "Pending approvals and reviews",
        component: "ApprovalsSection",
      },
      {
        id: "incidents",
        label: "Incidents",
        icon: "AlertTriangle",
        description: "Service incidents and issues",
        requiredPermissions: ["view:admin"],
        component: "IncidentsSection",
      },
      {
        id: "deployments",
        label: "Deployments",
        icon: "Upload",
        description: "Release and deployment status",
        component: "DeploymentsSection",
      },
    ],
  },
  product: {
    title: "Product Management",
    description: "Roadmap and features",
    sections: [
      {
        id: "roadmap",
        label: "Roadmap",
        icon: "Map",
        description: "Product roadmap and timeline",
        requiredPermissions: ["view:dashboard"],
        component: "RoadmapSection",
      },
      {
        id: "feedback",
        label: "Feedback",
        icon: "MessageSquare",
        description: "Customer feedback and requests",
        component: "FeedbackSection",
      },
      {
        id: "releases",
        label: "Releases",
        icon: "Package",
        description: "Release planning and notes",
        component: "ReleasesSection",
      },
      {
        id: "decisions",
        label: "Decisions",
        icon: "Lightbulb",
        description: "Product decisions and ADRs",
        requiredPermissions: ["view:dashboard"],
        component: "DecisionsSection",
      },
    ],
  },
  engineering: {
    title: "Engineering Hub",
    description: "Connections and integrations",
    sections: [
      {
        id: "connections",
        label: "Connections",
        icon: "Link2",
        description: "Active integrations and APIs",
        requiredPermissions: ["view:dashboard"],
        component: "ConnectionsSection",
      },
      {
        id: "capabilities",
        label: "Capabilities",
        icon: "Zap",
        description: "Available capabilities and tools",
        requiredPermissions: ["view:dashboard"],
        component: "CapabilitiesSection",
      },
      {
        id: "runs",
        label: "Job Runs",
        icon: "Activity",
        description: "Execution runs and workflows",
        component: "RunsSection",
      },
      {
        id: "logs",
        label: "Logs",
        icon: "FileText",
        description: "System and error logs",
        requiredPermissions: ["view:admin"],
        component: "LogsSection",
      },
      {
        id: "deployments",
        label: "Deployments",
        icon: "Upload",
        description: "Service deployments",
        component: "DeploymentsSection",
      },
    ],
  },
  revops: {
    title: "Revenue Operations",
    description: "Revenue architecture and pipeline operations",
    sections: [
      {
        id: "pipeline",
        label: "Pipeline",
        icon: "Workflow",
        description: "Team sales pipeline overview",
        requiredPermissions: ["view:reports"],
        component: "PipelineSection",
      },
      {
        id: "forecast",
        label: "Forecast",
        icon: "TrendingUp",
        description: "Revenue forecast and projections",
        component: "ForecastSection",
      },
      {
        id: "revenue",
        label: "Revenue Analytics",
        icon: "BarChart3",
        description: "Revenue analytics and metrics",
        component: "RevenueSection",
      },
    ],
  },
  support: {
    title: "Customer Support",
    description: "Ticket resolution and service operations",
    sections: [
      {
        id: "queues",
        label: "Queues",
        icon: "ListTodo",
        description: "Support ticket queues",
        requiredPermissions: ["view:dashboard"],
        component: "QueuesSection",
      },
      {
        id: "tasks",
        label: "Tasks",
        icon: "CheckSquare",
        description: "Customer action items",
        component: "TasksSection",
      },
    ],
  },
  hr: {
    title: "People & Talent",
    description: "Team growth, onboarding, and workforce policies",
    sections: [
      {
        id: "company-overview",
        label: "Organization",
        icon: "Building2",
        description: "Company teams and headcounts",
        requiredPermissions: ["view:dashboard"],
        component: "CompanyOverviewSection",
      },
    ],
  },
  legal: {
    title: "Legal & Compliance",
    description: "Contract reviews, approvals, and compliance",
    sections: [
      {
        id: "approvals",
        label: "Approvals",
        icon: "CheckCircle",
        description: "Contract sign-offs and approvals",
        requiredPermissions: ["view:dashboard"],
        component: "ApprovalsSection",
      },
    ],
  },
  admin: {
    title: "Administration",
    description: "System management and configuration",
    sections: [
      {
        id: "organizations",
        label: "Organizations",
        icon: "Building2",
        description: "Tenant and org management",
        requiredPermissions: ["view:admin"],
        component: "OrganizationsSection",
      },
      {
        id: "users",
        label: "Users",
        icon: "Users",
        description: "User management and roles",
        requiredPermissions: ["manage:users"],
        component: "UsersSection",
      },
      {
        id: "roles",
        label: "Roles & Permissions",
        icon: "Shield",
        description: "Role-based access control",
        requiredPermissions: ["manage:users"],
        component: "RolesSection",
      },
      {
        id: "plugins",
        label: "Plugins",
        icon: "Box",
        description: "Plugin and integration management",
        requiredPermissions: ["view:admin"],
        component: "PluginsSection",
      },
      {
        id: "audit",
        label: "Audit Log",
        icon: "FileText",
        description: "System audit and activity log",
        requiredPermissions: ["view:admin"],
        component: "AuditSection",
      },
    ],
  },
};

// Get environment badge
function getEnvironmentBadge(environment: Environment) {
  if (environment === "production" || environment === "tenant") {
    return { label: "Production", variant: "default" as const };
  }
  if (environment === "staging") {
    return { label: "Staging", variant: "warning" as const };
  }
  return { label: environment, variant: "secondary" as const };
}

// Main router function
export async function resolveWorkView(context: WorkContext): Promise<ResolvedWorkView> {
  const { profile, permissions, installedPlugins, availableCapabilities, environment } = context;

  // Get base role definition
  const roleDefinition = ROLE_DEFINITIONS[profile.role];
  if (!roleDefinition) {
    throw new Error(`Unknown role: ${profile.role}`);
  }

  // Filter sections based on permissions and capabilities
  const permissionKeys = new Set(permissions.map((p) => p.key));
  const capabilityIds = new Set(availableCapabilities.map((c) => c.id));

  let filteredSections = roleDefinition.sections.filter((section) => {
    // Check required permissions
    if (section.requiredPermissions) {
      const hasAllPermissions = section.requiredPermissions.every((p) => permissionKeys.has(p));
      if (!hasAllPermissions) {
        return false;
      }
    }

    // Check required capabilities
    if (section.requiredCapabilities) {
      const hasAllCapabilities = section.requiredCapabilities.every((c) => capabilityIds.has(c));
      if (!hasAllCapabilities) {
        return false;
      }
    }

    return true;
  });

  // Department-based reordering (future: can be expanded to filter too)
  // This is where department would reorder or filter sections
  // For now, we just keep the role's base order

  return {
    role: profile.role,
    title: roleDefinition.title,
    description: roleDefinition.description,
    sections: filteredSections,
    capabilities: availableCapabilities,
    environmentBadge: getEnvironmentBadge(environment),
  };
}
