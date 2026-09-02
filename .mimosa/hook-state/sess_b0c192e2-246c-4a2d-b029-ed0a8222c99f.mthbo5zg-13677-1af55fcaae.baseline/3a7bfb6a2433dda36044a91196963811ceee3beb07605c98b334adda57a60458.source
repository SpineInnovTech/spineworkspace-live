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
      { id: "activity-feed", label: "Activity Feed", icon: Activity },
      { id: "email", label: "Email", icon: Mail, badge: "23" },
      { id: "calendar", label: "Calendar", icon: Calendar },
      { id: "meetings", label: "Meetings", icon: Video },
      { id: "chat", label: "Chat", icon: MessageSquare },
      { id: "calls", label: "Calls", icon: Phone },
      { id: "documents-shared", label: "Documents Shared", icon: FileText },
    ],
  },
  {
    id: "personal",
    label: "Personal",
    items: [
      { id: "notes", label: "Notes", icon: ScrollText },
      { id: "knowledge-base", label: "Knowledge Base", icon: BookOpen },
      { id: "brainstorming", label: "Brainstorming Sessions", icon: Lightbulb },
      { id: "activity", label: "Activity", icon: Activity },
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
    id: "platform",
    label: "Platform",
    items: [
      { id: "integration-manager", label: "Integration Manager", icon: Plug },
      { id: "connector-marketplace", label: "Connector Marketplace", icon: Store },
      { id: "activation-hub", label: "Activation Hub", icon: Rocket },
      { id: "capability-manager", label: "Capability Manager", icon: Boxes },
      { id: "mcp-pool", label: "MCP Pool", icon: Cable },
      { id: "ai-models", label: "AI Models", icon: Sparkles },
      { id: "knowledge", label: "Knowledge", icon: Database },
      { id: "memory-continuity", label: "Memory & Continuity", icon: Brain },
      { id: "automation", label: "Automation", icon: Zap },
      { id: "pipelines", label: "Pipelines", icon: GitBranch },
      { id: "governance", label: "Governance", icon: Landmark },
      { id: "observability", label: "Observability", icon: Eye },
    ],
  },
  {
    id: "administration",
    label: "Administration",
    items: [
      { id: "organizations", label: "Organizations", icon: Building2 },
      { id: "users", label: "Users", icon: Users },
      { id: "roles", label: "Roles", icon: UserCog },
      { id: "permissions", label: "Permissions", icon: Lock },
      { id: "audit", label: "Audit", icon: ScrollText },
      { id: "billing", label: "Billing", icon: CreditCard },
      { id: "deployments", label: "Deployments", icon: Layers },
      { id: "api-keys", label: "API Keys", icon: KeyRound },
      { id: "security", label: "Security", icon: Shield },
      { id: "admin", label: "Admin", icon: UserCog },
      { id: "paywall", label: "Paywall", icon: CreditCard },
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
