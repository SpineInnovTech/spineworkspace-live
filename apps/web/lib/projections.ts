import type { LucideIcon } from "lucide-react"
import {
  Activity,
  AppWindow,
  Archive,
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
  Users,
  Workflow,
  Wrench,
} from "lucide-react"

export type ProjectionKind = "table" | "board" | "calendar" | "dashboard" | "canvas" | "feed"
export type AccessCapability = "work:read" | "work:approve" | "knowledge:read" | "platform:read" | "admin:read"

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
  description?: string,
): ProjectionDestination => ({
  label,
  href: `/projections/${slug}`,
  icon,
  entity,
  projection,
  capability,
  description,
})

export const CURRENT_VIEWER: ProjectionViewer = {
  role: "founder",
  department: "operations",
  industry: "saas",
  capabilities: ["work:read", "work:approve", "knowledge:read", "platform:read", "admin:read"],
}

// ── Static groups (same for every viewer) ─────────────────────────────

const HOME_GROUP: ProjectionGroup = {
  label: "Home",
  items: [
    shell("home", "Home", Home, "workspace", "dashboard", "work:read"),
  ],
}

const MY_WORK_GROUP: ProjectionGroup = {
  label: "My Work",
  items: [
    shell("inbox", "Inbox", Inbox, "work_item", "feed", "work:read", "Signals and requests triaged for you"),
    shell("tasks", "Tasks", ListChecks, "task", "table", "work:read"),
    shell("my-queue", "My Queue", Archive, "work_item", "board", "work:read"),
    shell("approvals", "Approvals", CheckCheck, "approval", "table", "work:approve"),
    shell("notifications", "Notifications", Bell, "notification", "feed", "work:read"),
    shell("recent-work", "Recent Work", Clock3, "activity", "feed", "work:read"),
    shell("favorites", "Favorites", Heart, "saved_entity", "table", "work:read"),
  ],
}

const COMMUNICATIONS_GROUP: ProjectionGroup = {
  label: "Communications",
  items: [
    shell("activity-feed", "Activity Feed", Activity, "activity", "feed", "work:read"),
    shell("email", "Email", Mail, "message", "table", "work:read"),
    shell("calendar", "Calendar", CalendarDays, "event", "calendar", "work:read"),
    shell("meetings", "Meetings", Users, "meeting", "table", "work:read"),
    shell("chat", "Chat", MessageSquare, "conversation", "feed", "work:read"),
    shell("calls", "Calls", Phone, "call", "table", "work:read"),
    shell("shared-documents", "Documents Shared", FileText, "document", "table", "work:read"),
  ],
}

const PERSONAL_GROUP: ProjectionGroup = {
  label: "Personal",
  items: [
    shell("notes", "Notes", NotebookPen, "note", "canvas", "knowledge:read"),
    shell("knowledge-base", "Knowledge Base", BookOpen, "page", "canvas", "knowledge:read", "Company knowledge projected as connected pages"),
    shell("brainstorming", "Brainstorming Sessions", Brain, "hypothesis", "canvas", "knowledge:read"),
    shell("my-activity", "Activity", RadioTower, "activity", "feed", "work:read"),
    shell("finance-manager", "Finance Manager", CircleDollarSign, "financial_record", "dashboard", "work:read", "Financial records, invoices, budgets, and cash flow"),
  ],
}

// ── Work views: dynamic projections routed by role × department × industry ──

const WORK_VIEWS: ProjectionDestination[] = [
  shell("operations", "Operations Overview", LayoutDashboard, "operation", "dashboard", "work:read", "Operational metrics and status"),
  shell("projects", "Projects", Workflow, "project", "table", "work:read", "Active projects and milestones"),
  shell("sales", "Sales", AppWindow, "opportunity", "dashboard", "work:read", "Pipeline and opportunity tracking"),
  shell("customer-success", "Customer Success", Users, "account", "dashboard", "work:read", "Account health and engagement"),
  shell("strategy", "Strategy", Sparkles, "initiative", "canvas", "work:read", "Strategic initiatives and OKRs"),
]

// Tag each work view with the roles/departments that surface it
WORK_VIEWS[0].department = "operations"
WORK_VIEWS[1].department = "operations"
WORK_VIEWS[2].department = "sales"
WORK_VIEWS[3].department = "customer_success"
WORK_VIEWS[4].roles = ["founder", "executive"]

const WORK_GROUP: ProjectionGroup = {
  label: "Work",
  description: "Role × Department × Industry",
  items: WORK_VIEWS,
}

// ── Platform & Administration ─────────────────────────────────────────

const PLATFORM_GROUP: ProjectionGroup = {
  label: "Platform",
  items: [
    shell("integration-manager", "Integration Manager", Plug, "integration", "table", "platform:read"),
    shell("connector-marketplace", "Connector Marketplace", Store, "connector", "table", "platform:read"),
    shell("activation-hub", "Activation Hub", Rocket, "activation", "dashboard", "platform:read"),
    shell("capability-manager", "Capability Manager", Boxes, "capability", "table", "platform:read"),
    shell("mcp-pool", "MCP Pool", Network, "mcp_server", "table", "platform:read"),
    shell("ai-models", "AI Models", Bot, "model", "table", "platform:read"),
    shell("knowledge", "Knowledge", Library, "knowledge_object", "canvas", "platform:read"),
    shell("memory", "Memory & Continuity", Brain, "memory", "table", "platform:read"),
    shell("automation", "Automation", Wrench, "automation", "board", "platform:read"),
    shell("pipelines", "Pipelines", GitBranch, "pipeline", "board", "platform:read"),
    shell("governance", "Governance", ShieldCheck, "policy", "table", "platform:read"),
    shell("observability", "Observability", SearchCode, "telemetry", "dashboard", "platform:read"),
  ],
}

const ADMINISTRATION_GROUP: ProjectionGroup = {
  label: "Administration",
  items: [
    shell("organizations", "Organizations", Building2, "organization", "table", "admin:read"),
    shell("users", "Users", Users, "user", "table", "admin:read"),
    shell("roles", "Roles", Shield, "role", "table", "admin:read"),
    shell("permissions", "Permissions", KeyRound, "permission", "table", "admin:read"),
    shell("audit", "Audit", ReceiptText, "audit_event", "table", "admin:read"),
    shell("billing", "Billing", CircleDollarSign, "invoice", "table", "admin:read"),
    shell("deployments", "Deployments", CloudCog, "deployment", "table", "admin:read"),
    shell("api-keys", "API Keys", FileKey, "api_key", "table", "admin:read"),
    shell("security", "Security", ShieldCheck, "security_setting", "canvas", "admin:read"),
  ],
}

// ── Assembled projection groups ───────────────────────────────────────

export const PROJECTION_GROUPS: ProjectionGroup[] = [
  HOME_GROUP,
  MY_WORK_GROUP,
  COMMUNICATIONS_GROUP,
  PERSONAL_GROUP,
  WORK_GROUP,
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
