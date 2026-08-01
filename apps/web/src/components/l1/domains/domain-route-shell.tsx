"use client";

/**
 * Domain workspace chrome and view slot.
 *
 * The chrome (DomainWorkspaceShell) is mounted by app/domains/[domain]/layout.tsx
 * so it persists across view navigation; the page renders only DomainViewSlot.
 *
 * ActiveContextProvider lives here rather than in a page because the Twin's
 * four canonical controls and the contextual capabilities read it through
 * useActiveContext(), which throws when no provider is mounted. A provider in
 * the layout also keeps the active work context continuous across a view
 * change instead of tearing it down on every navigation.
 */

import { useMemo, useState, type ReactNode } from "react";
import { usePathname, useRouter } from "next/navigation";
import { AuthProvider } from "@/contexts/auth-context";
import { ActiveContextProvider } from "@/components/l1/workbench/active-context-provider";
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
  contacts: <Contact className="w-4 h-4" />,
  renewals: <RefreshCw className="w-4 h-4" />,
  "risk-matrix": <AlertTriangle className="w-4 h-4" />,
  meetings: <CalendarDays className="w-4 h-4" />,
  calendar: <CalendarDays className="w-4 h-4" />,
  projects: <FolderKanban className="w-4 h-4" />,
  tasks: <CheckSquare className="w-4 h-4" />,
  documents: <FileText className="w-4 h-4" />,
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
  "at-risk": <AlertTriangle className="w-4 h-4" />,
};

/** Resolve the active view id from the URL so the layout never needs the child param. */
function activeViewIdFrom(pathname: string | null, domainId: string): string {
  if (!pathname) return "dashboard";
  const prefix = `/domains/${domainId}`;
  if (!pathname.startsWith(prefix)) return "dashboard";
  const rest = pathname.slice(prefix.length).replace(/^\/+|\/+$/g, "");
  return rest || "dashboard";
}

/**
 * Persistent domain chrome. Mounted by the layout, so the sidebar and the
 * active work context survive navigation between views.
 */
export function DomainWorkspaceShell({
  domainId,
  children,
}: {
  domainId: string;
  children: ReactNode;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false);

  const domain = getDomain(domainId);
  const activeView = activeViewIdFrom(pathname, domainId);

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

  return (
    <AuthProvider>
      <ActiveContextProvider domain={domainId} department={domainId}>
        <div className="flex h-screen bg-background text-foreground overflow-hidden">
          <DomainSidebar
            domain={sidebarConfig}
            navItems={navItems}
            activeView={activeView}
            onViewChange={(next) =>
              router.push(
                next === "dashboard" ? `/domains/${domainId}` : `/domains/${domainId}/${next}`
              )
            }
            onBackToConsole={() => router.push("/domains")}
            collapsed={collapsed}
            onToggleCollapse={() => setCollapsed((c) => !c)}
          />
          <main className="flex-1 min-w-0 overflow-hidden">{children}</main>
        </div>
      </ActiveContextProvider>
    </AuthProvider>
  );
}

/**
 * The routed view itself. Rendered by the page inside the layout's chrome,
 * so it is the only part of the tree that changes on navigation.
 */
export function DomainViewSlot({ domainId, viewId }: { domainId: string; viewId: string }) {
  const domain = getDomain(domainId);
  if (!domain) return null;

  const view = getDomainView(domainId, viewId) ?? domain.views[0];
  const ActiveView = view.component;
  return <ActiveView />;
}
