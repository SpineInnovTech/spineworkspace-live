"use client";

/**
 * DomainRouteShell — direct domain navigation shell.
 *
 * Serves /domains/[domain]/[view] — the fast path when the user knows
 * which domain they want. Uses the static domain-view-registry (159 views
 * with rich metadata) and does NOT require gateway authorization.
 *
 * This is distinct from the projection pipeline (/workspace/work/[...view])
 * which resolves through the gateway for authority-bound projections.
 *
 * Two access patterns, both valid:
 *   /domains/[domain]/[view]  → DomainRouteShell (direct, no gateway)
 *   /workspace/work/[...view] → ProjectionRouteRuntime → DomainViewShell (authority-resolved)
 */

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  LayoutDashboard,
  Users,
  Contact,
  RefreshCw,
  AlertTriangle,
  CalendarDays,
  FolderKanban,
  CheckSquare,
  FileText,
  DollarSign,
  Receipt,
  BarChart3,
  Target,
  Wallet,
  Server,
  ShieldAlert,
  BadgeCheck,
  KeyRound,
  Megaphone,
  Mail,
  Share2,
  PenSquare,
  Globe,
  ClipboardList,
  GitBranch,
  Workflow,
  Plug,
  Gauge,
  Home,
  Sun,
  Lightbulb,
  BookOpen,
  Bookmark,
  Focus,
  TrendingUp,
  HeartPulse,
  GraduationCap,
  Network,
  Sparkles,
  Package,
  FileSignature,
  PiggyBank,
  Map,
  Bug,
  Rocket,
  MessageSquare,
  Ticket,
  SmilePlus,
  Timer,
  Circle,
} from "lucide-react";
import { DomainSidebar, type NavItem } from "./domain-sidebar";
import { getDomain, getDomainView } from "./domain-view-registry";
import type { DomainConfig } from "./domain-types";

const iconMap: Record<string, React.ReactNode> = {
  dashboard: <LayoutDashboard className="w-4 h-4" />,
  accounts: <Users className="w-4 h-4" />,
  "account-master": <Users className="w-4 h-4" />,
  "account-health": <HeartPulse className="w-4 h-4" />,
  "at-risk": <AlertTriangle className="w-4 h-4" />,
  "account-team": <Users className="w-4 h-4" />,
  "people-team": <Users className="w-4 h-4" />,
  contacts: <Contact className="w-4 h-4" />,
  "cs-today": <Sun className="w-4 h-4" />,
  "csm-accounts-hub": <Users className="w-4 h-4" />,
  "intelligence-center": <Gauge className="w-4 h-4" />,
  renewals: <RefreshCw className="w-4 h-4" />,
  "success-plans": <CheckSquare className="w-4 h-4" />,
  "risk-matrix": <AlertTriangle className="w-4 h-4" />,
  "risk-register": <ShieldAlert className="w-4 h-4" />,
  "engagement-log": <CalendarDays className="w-4 h-4" />,
  meetings: <CalendarDays className="w-4 h-4" />,
  calendar: <CalendarDays className="w-4 h-4" />,
  projects: <FolderKanban className="w-4 h-4" />,
  initiatives: <FolderKanban className="w-4 h-4" />,
  "strategic-objectives": <Target className="w-4 h-4" />,
  "stakeholder-outcomes": <Users className="w-4 h-4" />,
  "business-context": <Lightbulb className="w-4 h-4" />,
  tasks: <CheckSquare className="w-4 h-4" />,
  "task-manager": <CheckSquare className="w-4 h-4" />,
  documents: <FileText className="w-4 h-4" />,
  capabilities: <Sparkles className="w-4 h-4" />,
  "platform-health": <Gauge className="w-4 h-4" />,
  "value-streams": <GitBranch className="w-4 h-4" />,
  insights: <BarChart3 className="w-4 h-4" />,
  "company-growth": <TrendingUp className="w-4 h-4" />,
  "strategic-account-success": <Lightbulb className="w-4 h-4" />,
  revenue: <DollarSign className="w-4 h-4" />,
  expenses: <Receipt className="w-4 h-4" />,
  invoices: <FileText className="w-4 h-4" />,
  "invoice-approvals": <BadgeCheck className="w-4 h-4" />,
  reports: <BarChart3 className="w-4 h-4" />,
  forecasting: <TrendingUp className="w-4 h-4" />,
  forecast: <TrendingUp className="w-4 h-4" />,
  budget: <Wallet className="w-4 h-4" />,
  systems: <Server className="w-4 h-4" />,
  incidents: <ShieldAlert className="w-4 h-4" />,
  vulnerabilities: <Bug className="w-4 h-4" />,
  certificates: <BadgeCheck className="w-4 h-4" />,
  licenses: <KeyRound className="w-4 h-4" />,
  campaigns: <Megaphone className="w-4 h-4" />,
  leads: <Target className="w-4 h-4" />,
  email: <Mail className="w-4 h-4" />,
  social: <Share2 className="w-4 h-4" />,
  blog: <PenSquare className="w-4 h-4" />,
  website: <Globe className="w-4 h-4" />,
  forms: <ClipboardList className="w-4 h-4" />,
  attribution: <GitBranch className="w-4 h-4" />,
  analytics: <BarChart3 className="w-4 h-4" />,
  home: <Home className="w-4 h-4" />,
  today: <Sun className="w-4 h-4" />,
  "founder-today": <Sun className="w-4 h-4" />,
  "founder-projects": <FolderKanban className="w-4 h-4" />,
  "founder-decisions": <Lightbulb className="w-4 h-4" />,
  knowledge: <BookOpen className="w-4 h-4" />,
  bookmarks: <Bookmark className="w-4 h-4" />,
  focus: <Focus className="w-4 h-4" />,
  wealth: <PiggyBank className="w-4 h-4" />,
  wellness: <HeartPulse className="w-4 h-4" />,
  learning: <GraduationCap className="w-4 h-4" />,
  relationships: <Network className="w-4 h-4" />,
  "whats-new": <Sparkles className="w-4 h-4" />,
  vendors: <Package className="w-4 h-4" />,
  orders: <ClipboardList className="w-4 h-4" />,
  contracts: <FileSignature className="w-4 h-4" />,
  spend: <DollarSign className="w-4 h-4" />,
  savings: <PiggyBank className="w-4 h-4" />,
  roadmap: <Map className="w-4 h-4" />,
  features: <Sparkles className="w-4 h-4" />,
  bugs: <Bug className="w-4 h-4" />,
  sprints: <Timer className="w-4 h-4" />,
  releases: <Rocket className="w-4 h-4" />,
  feedback: <MessageSquare className="w-4 h-4" />,
  pipeline: <GitBranch className="w-4 h-4" />,
  quota: <Target className="w-4 h-4" />,
  cohorts: <Users className="w-4 h-4" />,
  team: <Users className="w-4 h-4" />,
  metrics: <Gauge className="w-4 h-4" />,
  "pending-review": <ClipboardList className="w-4 h-4" />,
  "decision-log": <Lightbulb className="w-4 h-4" />,
  deals: <DollarSign className="w-4 h-4" />,
  activities: <CheckSquare className="w-4 h-4" />,
  sequences: <Workflow className="w-4 h-4" />,
  tickets: <Ticket className="w-4 h-4" />,
  customers: <Users className="w-4 h-4" />,
  csat: <SmilePlus className="w-4 h-4" />,
  sla: <Timer className="w-4 h-4" />,
  "command-center": <Gauge className="w-4 h-4" />,
  "operations-center": <Gauge className="w-4 h-4" />,
  "strategy-leadership": <Lightbulb className="w-4 h-4" />,
  "bizops-today": <Sun className="w-4 h-4" />,
  "founder-ops": <Sparkles className="w-4 h-4" />,
  ceo: <Users className="w-4 h-4" />,
  coo: <Users className="w-4 h-4" />,
  "cio-cto": <Server className="w-4 h-4" />,
  "business-intelligence": <BarChart3 className="w-4 h-4" />,
  "human-resources": <Users className="w-4 h-4" />,
  "legal-compliance": <FileSignature className="w-4 h-4" />,
  "knowledge-management": <BookOpen className="w-4 h-4" />,
  partnerships: <Network className="w-4 h-4" />,
  "strategic-hub": <Target className="w-4 h-4" />,
  "sales-hub": <DollarSign className="w-4 h-4" />,
  crm: <Contact className="w-4 h-4" />,
  clients: <Users className="w-4 h-4" />,
  workflows: <Workflow className="w-4 h-4" />,
  integrations: <Plug className="w-4 h-4" />,
  students: <GraduationCap className="w-4 h-4" />,
  courses: <BookOpen className="w-4 h-4" />,
  assignments: <ClipboardList className="w-4 h-4" />,
  gradebook: <FileText className="w-4 h-4" />,
};

export function DomainRouteShell({ domainId, viewId }: { domainId: string; viewId: string }) {
  const router = useRouter();
  const [collapsed, setCollapsed] = useState(false);

  const domain = getDomain(domainId);
  const view = domain ? getDomainView(domainId, viewId) : undefined;

  const navItems: NavItem[] = useMemo(() => {
    if (!domain) return [];
    return domain.views.map((v) => ({
      id: v.id,
      label: v.label,
      icon: iconMap[v.id] ?? <Circle className="w-4 h-4" />,
      section: v.section,
    }));
  }, [domain]);

  if (!domain) {
    return (
      <div className="flex items-center justify-center h-full p-8 text-muted-foreground">
        Unknown domain workspace.
      </div>
    );
  }

  const sidebarConfig: DomainConfig = {
    id: domain.id as DomainConfig["id"],
    label: domain.label,
    shortLabel: domain.shortLabel,
    description: domain.description,
    icon: "",
    gradient: domain.gradient,
    accentColor: domain.accentColor,
    spineProjection: domain.spineProjection,
    suggestedConnectors: [],
    defaultRole: "business-ops",
  };

  const ActiveView = (view ?? domain.views[0]).component;

  return (
    <div className="flex h-screen bg-background text-foreground overflow-hidden">
      <DomainSidebar
        domain={sidebarConfig}
        navItems={navItems}
        activeView={view?.id ?? domain.views[0].id}
        onViewChange={(next) =>
          router.push(
            next === "dashboard" ? `/domains/${domainId}` : `/domains/${domainId}/${next}`
          )
        }
        onBackToConsole={() => router.push("/domains")}
        collapsed={collapsed}
        onToggleCollapse={() => setCollapsed((c) => !c)}
      />
      <main className="flex-1 min-w-0 overflow-hidden">
        <ActiveView />
      </main>
    </div>
  );
}
