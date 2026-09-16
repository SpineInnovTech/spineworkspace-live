import {
  Activity,
  Bell,
  BookOpen,
  Bot,
  Boxes,
  Brain,
  Building2,
  Cable,
  Calendar,
  CheckSquare,
  CircleDollarSign,
  Clock,
  CreditCard,
  Database,
  Eye,
  FileText,
  GitBranch,
  Home,
  Inbox,
  KeyRound,
  Landmark,
  Layers,
  LayoutDashboard,
  Lightbulb,
  ListChecks,
  Lock,
  Mail,
  MessageSquare,
  Phone,
  Plug,
  Rocket,
  ScrollText,
  Shield,
  ShieldCheck,
  Sparkles,
  Star,
  Store,
  UserCog,
  Users,
  Video,
  Workflow,
  Zap,
  type LucideIcon,
} from "lucide-react";
import { DEPARTMENT_WORKBENCHES } from "./workbench-catalog";

export type NavItem = {
  id: string;
  label: string;
  icon: LucideIcon;
  badge?: string;
};

export type NavSection = {
  id: string;
  label: string | null;
  items: NavItem[];
};

export const NAV_SECTIONS: NavSection[] = [
  {
    id: "iw",
    label: "IW",
    items: [{ id: "home", label: "Home", icon: Home }],
  },
  {
    id: "my-work",
    label: "My Work",

    items: [
      { id: "inbox", label: "Inbox", icon: Inbox, badge: "12" },
      { id: "tasks", label: "Tasks", icon: CheckSquare, badge: "8" },
      { id: "my-queue", label: "My Queue", icon: ListChecks },
      { id: "approvals", label: "Approvals", icon: ShieldCheck, badge: "4" },
      { id: "notifications", label: "Notifications", icon: Bell },
      { id: "recent-work", label: "Recent Work", icon: Clock },
      { id: "favorites", label: "Favorites", icon: Star },
    ],
  },
  {
    id: "communications",
    label: "Communications",
    items: [
      { id: "activity-feed", label: "Activity", icon: Activity },
      { id: "email", label: "Email", icon: Mail, badge: "23" },
      { id: "calendar", label: "Calendar", icon: Calendar },
      { id: "meetings", label: "Meetings", icon: Video },
      { id: "triage", label: "Triage Hub", icon: Bot, badge: "5" },
      { id: "calls", label: "Calls", icon: Phone },
      { id: "documents-shared", label: "Shared Documents", icon: FileText },
    ],
  },
  {
    id: "personal",
    label: "Personal",
    items: [
      { id: "notes", label: "Notes", icon: ScrollText },
      { id: "drafts", label: "My Drafts", icon: BookOpen },
      { id: "brainstorming", label: "Brainstorming", icon: Lightbulb },
      { id: "my-files", label: "My Files", icon: FileText },
    ],
  },
  {
    id: "work",
    label: "Work",
    items: DEPARTMENT_WORKBENCHES.map((workbench) => ({
      id: workbench.viewId,
      label: workbench.label,
      icon: workbench.icon,
    })),
  },
  {
    id: "connected-ecosystem",
    label: "Connected Ecosystem",
    items: [
      { id: "ecosystem-information", label: "Available information", icon: Cable },
      { id: "ecosystem-actions", label: "Available actions", icon: Zap },
      { id: "ecosystem-health", label: "Connection health", icon: Activity },
      { id: "ecosystem-request-access", label: "Request access", icon: KeyRound },
      { id: "ecosystem-add-tool", label: "Add a tool", icon: Store },
    ],
  },
  {
    id: "platform",
    label: "Platform",
    items: [
      { id: "integration-manager", label: "Connected Tools", icon: Plug },
      { id: "activation-hub", label: "Workspace Setup", icon: Rocket },
      { id: "capability-manager", label: "Available Actions", icon: Boxes },
      { id: "mcp-pool", label: "Developer Tools", icon: Cable },
      { id: "ai-models", label: "AI Settings", icon: Sparkles },
      { id: "knowledge", label: "Knowledge", icon: Database },
      { id: "memory-continuity", label: "Memory & History", icon: Brain },
      { id: "automation", label: "Automations", icon: Zap },
      { id: "pipelines", label: "Data Updates", icon: GitBranch },
      { id: "governance", label: "Approvals & Policies", icon: Landmark },
      { id: "observability", label: "System Health", icon: Eye },
    ],
  },
  {
    id: "administration",
    label: "Administration",
    items: [
      { id: "organizations", label: "Organization", icon: Building2 },
      { id: "users", label: "Users", icon: Users },
      { id: "roles-permissions", label: "Roles & Permissions", icon: UserCog },
      { id: "audit", label: "Audit", icon: ScrollText },
      { id: "billing", label: "Billing", icon: CreditCard },
      { id: "deployments", label: "Deployment Settings", icon: Layers },
      { id: "api-keys", label: "API Keys", icon: KeyRound },
      { id: "security", label: "Security", icon: Shield },
    ],
  },
  {
    id: "commercial",
    label: "Commercial",
    items: [
      { id: "plan-usage", label: "Plan & Usage", icon: CircleDollarSign },
      { id: "subscription", label: "Subscription", icon: CreditCard },
      { id: "upgrade", label: "Upgrade", icon: Rocket },
    ],
  },
];

export const NAV_INDEX: Record<string, { item: NavItem; section: NavSection }> = Object.fromEntries(
  NAV_SECTIONS.flatMap((section) => section.items.map((item) => [item.id, { item, section }]))
);

export const ICONS = {
  LayoutDashboard,
  Bot,
  Workflow,
  Shield,
};
