import type { LucideIcon } from "lucide-react"
import {
  Activity,
  AppWindow,
  Archive,
  BarChart3,
  Bell,
  BookOpen,
  Bot,
  Boxes,
  Brain,
  Building2,
  CalendarDays,
  CheckCheck,
  CircleDollarSign,
  Clock3,
  CloudCog,
  FileKey,
  FileText,
  GitBranch,
  Heart,
  Home,
  Inbox,
  KeyRound,
  LayoutDashboard,
  Library,
  ListChecks,
  Mail,
  MessageSquare,
  Network,
  NotebookPen,
  Phone,
  Plug,
  RadioTower,
  ReceiptText,
  Rocket,
  SearchCode,
  Shield,
  ShieldCheck,
  Sparkles,
  Store,
  Target,
  Users,
  Workflow,
  Wrench,
} from "lucide-react"

export type ProjectionKind = "table" | "board" | "calendar" | "dashboard" | "canvas" | "feed"
export type AccessCapability = "work:read" | "work:approve" | "knowledge:read" | "platform:read" | "admin:read"
export type SyncMode = "webhook" | "connector" | "pipeline" | "workflow"

/**
 * A workbench projection is a read-only view over Spine entities.
 * It can also surface one or more tool capabilities. When a user
 * interacts with a capability in the Workbench, the resulting intent
 * is written back to source systems through the configured sync modes
 * (webhook, connector sync, pipeline, or workflow).
 */
export interface ProjectionDestination {
  label: string
  href: string
  icon?: LucideIcon
  entity: string
  projection: ProjectionKind
  capability: AccessCapability
  description?: string
  roles?: string[]
  department?: string
  industry?: string
  /** Capabilities surfaced by this projection (e.g. `tasks.create`, `sync.*`). */
  capabilityRef?: string
  /** Channels through which changes to this projection are synced back to sources. */
  syncModes: SyncMode[]
  /** Connected source systems that this projection reads from / writes to. */
  sourceSystems?: string[]
  children?: ProjectionDestination[]
}

export interface ProjectionGroup {
  label: string
  description?: string
  items: ProjectionDestination[]
}

export interface ProjectionViewer {
  role: string
  department: string
  industry?: string
  capabilities: AccessCapability[]
}

const shell = (
  slug: string,
  label: string,
  icon: LucideIcon,
  entity: string,
  projection: ProjectionKind,
  capability: AccessCapability,
  options?: {
    description?: string
    capabilityRef?: string
    syncModes?: SyncMode[]
    sourceSystems?: string[]
    roles?: string[]
    department?: string
    industry?: string
  },
): ProjectionDestination => ({
  label,
  href: `/projections/${slug}`,
  icon,
  entity,
  projection,
  capability,
  description: options?.description,
  capabilityRef: options?.capabilityRef,
  syncModes: options?.syncModes ?? ["connector"],
  sourceSystems: options?.sourceSystems,
  roles: options?.roles,
  department: options?.department,
  industry: options?.industry,
})

export const CURRENT_VIEWER: ProjectionViewer = {
  role: "founder",
  department: "operations",
  industry: "saas",
  capabilities: ["work:read", "work:approve", "knowledge:read", "platform:read", "admin:read"],
}

// ── Static groups (same structure for every viewer; visibility is capability/role filtered) ──

const HOME_GROUP: ProjectionGroup = {
  label: "Home",
  items: [
    shell("home", "IWHome", Home, "workspace", "dashboard", "work:read", {
      description: "Your IntegrateWise home dashboard",
      capabilityRef: "workspace.home",
      syncModes: ["webhook"],
    }),
  ],
}

const MY_WORK_GROUP: ProjectionGroup = {
  label: "My Work",
  items: [
    shell("inbox", "Inbox", Inbox, "work_item", "feed", "work:read", {
      description: "Signals and requests triaged for you",
      capabilityRef: "work.inbox",
      syncModes: ["connector", "webhook"],
      sourceSystems: ["gmail", "slack", "intercom"],
    }),
    shell("tasks", "Tasks", ListChecks, "task", "table", "work:read", {
      capabilityRef: "tasks.*",
      syncModes: ["connector", "pipeline"],
      sourceSystems: ["jira", "asana", "linear", "todoist"],
    }),
    shell("my-queue", "My Queue", Archive, "work_item", "board", "work:read", {
      capabilityRef: "work.queue",
      syncModes: ["connector", "workflow"],
    }),
    shell("approvals", "Approvals", CheckCheck, "approval", "table", "work:approve", {
      capabilityRef: "governance.approve",
      syncModes: ["webhook", "workflow"],
    }),
    shell("notifications", "Notifications", Bell, "notification", "feed", "work:read", {
      capabilityRef: "work.notifications",
      syncModes: ["webhook", "connector"],
      sourceSystems: ["slack", "gmail"],
    }),
  ],
}

const RECENT_WORK_GROUP: ProjectionGroup = {
  label: "Recent Work",
  items: [
    shell("recent-work", "Recent Work", Clock3, "activity", "feed", "work:read", {
      capabilityRef: "work.recent",
      syncModes: ["webhook"],
    }),
  ],
}

const FAVORITES_GROUP: ProjectionGroup = {
  label: "Favorites",
  items: [
    shell("favorites", "Favorites", Heart, "saved_entity", "table", "work:read", {
      capabilityRef: "work.favorites",
      syncModes: ["webhook"],
    }),
  ],
}

const COMMUNICATIONS_GROUP: ProjectionGroup = {
  label: "Communications",
  items: [
    shell("activity-feed", "Activity Feed", Activity, "activity", "feed", "work:read", {
      capabilityRef: "work.activity",
      syncModes: ["connector", "webhook"],
    }),
    shell("email", "Email", Mail, "message", "table", "work:read", {
      capabilityRef: "email.*",
      syncModes: ["connector", "pipeline"],
      sourceSystems: ["gmail", "outlook"],
    }),
    shell("calendar", "Calendar", CalendarDays, "event", "calendar", "work:read", {
      capabilityRef: "calendar.*",
      syncModes: ["connector", "webhook"],
      sourceSystems: ["google-calendar", "outlook-calendar"],
    }),
    shell("meetings", "Meetings", Users, "meeting", "table", "work:read", {
      capabilityRef: "meetings.*",
      syncModes: ["connector", "webhook"],
      sourceSystems: ["zoom", "google-meet", "calendly"],
    }),
    shell("chat", "Chat", MessageSquare, "conversation", "feed", "work:read", {
      capabilityRef: "chat.*",
      syncModes: ["connector", "webhook"],
      sourceSystems: ["slack", "teams", "intercom"],
    }),
    shell("calls", "Calls", Phone, "call", "table", "work:read", {
      capabilityRef: "calls.*",
      syncModes: ["connector"],
      sourceSystems: ["gong", "zoom"],
    }),
    shell("shared-documents", "Documents Shared", FileText, "document", "table", "work:read", {
      capabilityRef: "docs.shared",
      syncModes: ["connector", "pipeline"],
      sourceSystems: ["google-drive", "notion", "confluence"],
    }),
  ],
}

const PERSONAL_GROUP: ProjectionGroup = {
  label: "Personal",
  items: [
    shell("notes", "Notes", NotebookPen, "note", "canvas", "knowledge:read", {
      capabilityRef: "knowledge.notes",
      syncModes: ["connector", "pipeline"],
      sourceSystems: ["notion", "obsidian"],
    }),
    shell("knowledge-base", "Knowledge Base", BookOpen, "page", "canvas", "knowledge:read", {
      description: "Company knowledge projected as connected pages",
      capabilityRef: "knowledge.search",
      syncModes: ["connector", "pipeline"],
      sourceSystems: ["notion", "confluence", "google-drive"],
    }),
    shell("brainstorming", "Brainstorming Sessions", Brain, "hypothesis", "canvas", "knowledge:read", {
      capabilityRef: "knowledge.brainstorm",
      syncModes: ["pipeline", "workflow"],
    }),
    shell("my-activity", "Activity", RadioTower, "activity", "feed", "work:read", {
      capabilityRef: "work.activity",
      syncModes: ["webhook"],
    }),
  ],
}

// ── Work views: dynamic projections routed by role × department × industry ──

const WORK_VIEWS: ProjectionDestination[] = [
  shell("operations", "Operations Overview", LayoutDashboard, "operation", "dashboard", "work:read", {
    description: "Operational metrics and status",
    capabilityRef: "work.operations",
    syncModes: ["connector", "pipeline"],
    department: "operations",
  }),
  shell("projects", "Projects", Workflow, "project", "table", "work:read", {
    description: "Active projects and milestones",
    capabilityRef: "projects.*",
    syncModes: ["connector", "pipeline"],
    department: "operations",
    sourceSystems: ["jira", "linear", "asana"],
  }),
  shell("sales", "Sales", AppWindow, "opportunity", "dashboard", "work:read", {
    description: "Pipeline and opportunity tracking",
    capabilityRef: "sales.*",
    syncModes: ["connector", "pipeline"],
    department: "sales",
    sourceSystems: ["salesforce", "hubspot"],
  }),
  shell("customer-success", "Customer Success", Users, "account", "dashboard", "work:read", {
    description: "Account health and engagement",
    capabilityRef: "cs.*",
    syncModes: ["connector", "pipeline"],
    department: "customer_success",
    sourceSystems: ["salesforce", "gainsight", "zendesk"],
  }),
  shell("strategy", "Strategy", Sparkles, "initiative", "canvas", "work:read", {
    description: "Strategic initiatives and OKRs",
    capabilityRef: "strategy.*",
    syncModes: ["pipeline", "workflow"],
    roles: ["founder", "executive"],
  }),
]

const WORK_GROUP: ProjectionGroup = {
  label: "Work",
  description: "Route Based on Role × Department × Industry",
  items: WORK_VIEWS,
}

// ── Business Context: role-projected entity lifecycle views ───────────────────

const BUSINESS_CONTEXT_GROUP: ProjectionGroup = {
  label: "Business Context",
  description: "Tenant and org lifecycle entities projected by role",
  items: [
    shell("strategic-objectives", "Strategic Objectives", Target, "strategic_objective", "canvas", "work:read", {
      description: "Goals, initiatives and OKRs",
      capabilityRef: "strategy.*",
      syncModes: ["pipeline", "workflow"],
      roles: ["founder", "executive"],
    }),
    shell("opportunity-portfolio", "Opportunities", AppWindow, "opportunity", "dashboard", "work:read", {
      description: "Pipeline and deal portfolio",
      capabilityRef: "sales.*",
      syncModes: ["connector", "pipeline"],
      roles: ["sales", "founder", "executive"],
      sourceSystems: ["salesforce", "hubspot"],
    }),
    shell("account-portfolio", "Accounts", Building2, "account", "dashboard", "work:read", {
      description: "Account health and engagement",
      capabilityRef: "cs.*",
      syncModes: ["connector", "pipeline"],
      roles: ["customer-success", "founder", "executive"],
      sourceSystems: ["salesforce", "gainsight", "zendesk"],
    }),
    shell("project-portfolio", "Projects", Workflow, "project", "table", "work:read", {
      description: "Project portfolio and delivery status",
      capabilityRef: "projects.*",
      syncModes: ["connector", "pipeline"],
      roles: ["project-management", "technology", "operations", "founder"],
      sourceSystems: ["jira", "linear", "asana"],
    }),
    shell("invoice-portfolio", "Invoices", ReceiptText, "invoice", "table", "work:read", {
      description: "AR, billing and invoice portfolio",
      capabilityRef: "finance.*",
      syncModes: ["connector", "pipeline"],
      roles: ["finance", "founder", "executive"],
      sourceSystems: ["stripe", "quickbooks", "netsuite"],
    }),
  ],
}

// ── Business KPIs: role-projected metrics, signals and dashboards ───────────

const BUSINESS_KPIS_GROUP: ProjectionGroup = {
  label: "Business KPIs",
  description: "Metrics, signals and forecasts projected by role",
  items: [
    shell("pipeline", "Pipeline", BarChart3, "pipeline_metric", "dashboard", "work:read", {
      description: "Pipeline velocity, stage coverage and forecast",
      capabilityRef: "analytics.pipeline-velocity",
      syncModes: ["connector", "pipeline"],
      roles: ["sales", "founder", "executive"],
      sourceSystems: ["salesforce", "hubspot"],
    }),
    shell("signals-risks", "Signals & Risks", Activity, "signal", "table", "work:read", {
      description: "Risks, exceptions and signals across the tenant",
      capabilityRef: "signals.*",
      syncModes: ["connector", "pipeline", "webhook"],
      roles: ["founder", "executive", "customer-success", "sales", "finance"],
    }),
    shell("reports-metrics", "Reports & Metrics", LayoutDashboard, "kpi", "dashboard", "work:read", {
      description: "Role-relevant KPIs, forecasts and summaries",
      capabilityRef: "analytics.*",
      syncModes: ["connector", "pipeline"],
    }),
    shell("health-scores", "Health Scores", Heart, "health_score", "dashboard", "work:read", {
      description: "Account and tenant health scores",
      capabilityRef: "analytics.health-score",
      syncModes: ["connector", "pipeline"],
      roles: ["customer-success", "founder", "executive"],
    }),
    shell("revenue", "Revenue", CircleDollarSign, "revenue_metric", "dashboard", "work:read", {
      description: "Revenue, MRR/ARR and cash flow metrics",
      capabilityRef: "analytics.revenue",
      syncModes: ["connector", "pipeline"],
      roles: ["finance", "founder", "executive"],
      sourceSystems: ["stripe", "quickbooks", "netsuite"],
    }),
  ],
}

// ── Platform & Administration ───────────────────────────────────────────────

const PLATFORM_GROUP: ProjectionGroup = {
  label: "Platform",
  items: [
    shell("integration-manager", "Integration Manager", Plug, "integration", "table", "platform:read", {
      capabilityRef: "connectors.*",
      syncModes: ["connector", "webhook"],
    }),
    shell("connector-marketplace", "Connector Marketplace", Store, "connector", "table", "platform:read", {
      capabilityRef: "connectors.catalog",
      syncModes: ["webhook"],
    }),
    shell("activation-hub", "Activation Hub", Rocket, "activation", "dashboard", "platform:read", {
      capabilityRef: "activation.*",
      syncModes: ["workflow", "pipeline"],
    }),
    shell("capability-manager", "Capability Manager", Boxes, "capability", "table", "platform:read", {
      capabilityRef: "capability.*",
      syncModes: ["webhook"],
    }),
    shell("mcp-pool", "MCP Pool", Network, "mcp_server", "table", "platform:read", {
      capabilityRef: "mcp.*",
      syncModes: ["webhook", "pipeline"],
    }),
    shell("ai-models", "AI Models", Bot, "model", "table", "platform:read", {
      capabilityRef: "ai.models",
      syncModes: ["webhook"],
    }),
    shell("knowledge", "Knowledge", Library, "knowledge_object", "canvas", "platform:read", {
      capabilityRef: "knowledge.*",
      syncModes: ["connector", "pipeline"],
    }),
    shell("memory", "Memory & Continuity", Brain, "memory", "table", "platform:read", {
      capabilityRef: "continuity.*",
      syncModes: ["connector", "pipeline"],
    }),
    shell("automation", "Automation", Wrench, "automation", "board", "platform:read", {
      capabilityRef: "automation.*",
      syncModes: ["workflow", "pipeline"],
    }),
    shell("pipelines", "Pipelines", GitBranch, "pipeline", "board", "platform:read", {
      capabilityRef: "pipelines.*",
      syncModes: ["pipeline", "workflow"],
    }),
    shell("governance", "Governance", ShieldCheck, "policy", "table", "platform:read", {
      capabilityRef: "governance.*",
      syncModes: ["webhook", "workflow"],
    }),
    shell("observability", "Observability", SearchCode, "telemetry", "dashboard", "platform:read", {
      capabilityRef: "observability.*",
      syncModes: ["webhook", "pipeline"],
    }),
  ],
}

const ADMINISTRATION_GROUP: ProjectionGroup = {
  label: "Administration",
  items: [
    shell("organizations", "Organizations", Building2, "organization", "table", "admin:read", {
      capabilityRef: "admin.organizations",
      syncModes: ["webhook"],
    }),
    shell("users", "Users", Users, "user", "table", "admin:read", {
      capabilityRef: "admin.users",
      syncModes: ["webhook"],
    }),
    shell("roles", "Roles", Shield, "role", "table", "admin:read", {
      capabilityRef: "rbac.roles",
      syncModes: ["webhook"],
    }),
    shell("permissions", "Permissions", KeyRound, "permission", "table", "admin:read", {
      capabilityRef: "rbac.permissions",
      syncModes: ["webhook"],
    }),
    shell("audit", "Audit", ReceiptText, "audit_event", "table", "admin:read", {
      capabilityRef: "audit.*",
      syncModes: ["pipeline", "webhook"],
    }),
    shell("billing", "Billing", CircleDollarSign, "invoice", "table", "admin:read", {
      capabilityRef: "billing.*",
      syncModes: ["connector", "webhook"],
      sourceSystems: ["stripe", "chargebee"],
    }),
    shell("deployments", "Deployments", CloudCog, "deployment", "table", "admin:read", {
      capabilityRef: "deployments.*",
      syncModes: ["webhook", "pipeline"],
    }),
    shell("api-keys", "API Keys", FileKey, "api_key", "table", "admin:read", {
      capabilityRef: "admin.api-keys",
      syncModes: ["webhook"],
    }),
    shell("security", "Security", ShieldCheck, "security_setting", "canvas", "admin:read", {
      capabilityRef: "security.*",
      syncModes: ["webhook"],
    }),
  ],
}

// ── Assembled projection groups ─────────────────────────────────────────────

export const PROJECTION_GROUPS: ProjectionGroup[] = [
  HOME_GROUP,
  MY_WORK_GROUP,
  RECENT_WORK_GROUP,
  FAVORITES_GROUP,
  COMMUNICATIONS_GROUP,
  PERSONAL_GROUP,
  WORK_GROUP,
  BUSINESS_CONTEXT_GROUP,
  BUSINESS_KPIS_GROUP,
  PLATFORM_GROUP,
  ADMINISTRATION_GROUP,
]

export function visibleProjectionGroups(viewer: ProjectionViewer = CURRENT_VIEWER) {
  return PROJECTION_GROUPS.map((group) => ({
    ...group,
    items: group.items.filter((item) => {
      const canAccess = viewer.capabilities.includes(item.capability)
      const matchesRole = !item.roles || item.roles.includes(viewer.role)
      const matchesDepartment = !item.department || item.department === viewer.department
      return canAccess && matchesRole && matchesDepartment
    }),
  })).filter((group) => group.items.length > 0)
}

export function projectionBySlug(slug: string) {
  return PROJECTION_GROUPS.flatMap((group) => group.items).find((item) => item.href === `/projections/${slug}`)
}
