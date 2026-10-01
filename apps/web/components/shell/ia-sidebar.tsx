"use client";

/**
 * IA Sidebar — canonical SpineWorkspace navigation.
 *
 * Structure (frozen):
 *   Home
 *   My Work (Inbox, Tasks, My Queue, Approvals, Notifications, Recent Work, Favorites)
 *   Communications (Activity Feed, Email, Calendar, Meetings, Chat, Calls, Documents Shared)
 *   Personal (Notes, Knowledge Base, Brainstorming Sessions, Activity)
 *   Work — dynamic, based on Role × Department × Industry projections
 *   Platform — Integration Manager, Connector Marketplace, Activation Hub,
 *              Capability Manager, MCP Pool, AI Models, Knowledge,
 *              Memory & Continuity, Automation, Pipelines, Governance, Observability
 *   Administration — Organizations, Users, Roles, Permissions, Audit,
 *                    Billing, Deployments, API Keys, Security, Admin, Paywall
 *
 * Only Work adapts dynamically; everything else is frozen.
 * Spine is a data store, not a biological spine.
 */

import Link from "next/link";
import { useId, useState, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import {
  Activity, BarChart3, Bell, BookOpen, BriefcaseBusiness, Building2,
  CalendarDays, CheckSquare2, ChevronDown, CircleDollarSign, CreditCard, Database,
  FileText, GitMerge, Globe, History, Home, Inbox, Key, Layers3,
  ListTodo, Lock, Mail, MessageCircle, Network, NotebookPen, Phone,
  Radio, Rocket, Settings, ShieldCheck, Star, Target, UserCog, UserRound,
  UsersRound, Workflow, Zap, type LucideIcon,
} from "lucide-react";
import { useDepartment } from "@/components/providers/department-provider";
import { cn } from "@/lib/utils";

/* ─── Common groups (frozen) ─────────────────────────────────────── */

const commonGroups = [
  { id: "home", label: null, icon: Home },
  { id: "my-work", label: "My Work", icon: UserRound },
  { id: "communications", label: "Communications", icon: MessageCircle },
  { id: "personal", label: "Personal", icon: NotebookPen },
] as const;

/* ─── Platform items (frozen) ────────────────────────────────────── */

const PLATFORM_ITEMS: NavItem[] = [
  { id: "integration-manager", label: "Integration Manager", href: "/platform/integration-manager", icon: GitMerge },
  { id: "connector-marketplace", label: "Connector Marketplace", href: "/platform/connector-marketplace", icon: Globe },
  { id: "activation-hub", label: "Activation Hub", href: "/platform/activation-hub", icon: Zap },
  { id: "capability-manager", label: "Capability Manager", href: "/platform/capability-manager", icon: Layers3 },
  { id: "mcp-pool", label: "MCP Pool", href: "/platform/mcp-pool", icon: Database },
  { id: "ai-models", label: "AI Models", href: "/platform/ai-models", icon: Radio },
  { id: "knowledge", label: "Knowledge", href: "/platform/knowledge", icon: BookOpen },
  { id: "memory-continuity", label: "Memory & Continuity", href: "/platform/memory-continuity", icon: History },
  { id: "automation", label: "Automation", href: "/platform/automation", icon: Workflow },
  { id: "pipelines", label: "Pipelines", href: "/platform/pipelines", icon: GitMerge },
  { id: "governance", label: "Governance", href: "/platform/governance", icon: ShieldCheck },
  { id: "observability", label: "Observability", href: "/platform/observability", icon: BarChart3 },
];

/* ─── Administration items (frozen) ──────────────────────────────── */

const ADMIN_ITEMS: NavItem[] = [
  { id: "organizations", label: "Organizations", href: "/admin/organizations", icon: Building2 },
  { id: "users", label: "Users", href: "/admin/users", icon: UserRound },
  { id: "roles", label: "Roles", href: "/admin/roles", icon: UserCog },
  { id: "permissions", label: "Permissions", href: "/admin/permissions", icon: ShieldCheck },
  { id: "audit", label: "Audit", href: "/admin/audit", icon: FileText },
  { id: "billing", label: "Billing", href: "/admin/billing", icon: CreditCard },
  { id: "deployments", label: "Deployments", href: "/admin/deployments", icon: Rocket },
  { id: "api-keys", label: "API Keys", href: "/admin/api-keys", icon: Key },
  { id: "security", label: "Security", href: "/admin/security", icon: Lock },
  { id: "admin", label: "Admin", href: "/admin", icon: Settings },
  { id: "paywall", label: "Paywall", href: "/admin/paywall", icon: CircleDollarSign },
];

/* ─── Destination icons ──────────────────────────────────────────── */

const destinationIcons: Record<string, LucideIcon> = {
  home: Home, "my-work": UserRound, inbox: Inbox, tasks: CheckSquare2,
  queue: ListTodo, approvals: ShieldCheck, notifications: Bell,
  "recent-work": History, favorites: Star, activity: Activity,
  email: Mail, calendar: CalendarDays, meetings: UsersRound, chat: MessageCircle,
  calls: Phone, documents: FileText, notes: NotebookPen, knowledge: BookOpen,
  brainstorming: Layers3, dashboard: FileText, goals: Target, reports: Activity,
  // Domain-specific icons
  founder: Target, founderops: Target, sales: BriefcaseBusiness,
  marketing: Activity, content: FileText, finance: FileText,
  revops: Activity, operations: Settings, ops: Settings, businessops: Settings,
  product: Target, engineering: Activity, productengineering: Activity,
  "account-success": UsersRound, "technical-account-success": UsersRound,
  support: MessageCircle, service: MessageCircle,
  legal: ShieldCheck, humanresources: UserRound, personal: NotebookPen,
  "business-intelligence": Activity, campaigns: Activity,
  "knowledge-management": BookOpen, "book-of-records": FileText,
  ecosystem: Network,
};

/* ─── ProfileLink ────────────────────────────────────────────────── */

type NavItem = {
  id: string;
  label: string;
  href: string;
  group?: string;
  icon?: LucideIcon;
  external?: boolean;
};

function ProfileLink({
  href,
  label,
  active,
  compact,
  icon: IconProp,
  external = false,
}: {
  href: string;
  label: string;
  active: boolean;
  compact: boolean;
  icon?: LucideIcon;
  external?: boolean;
}) {
  const destination = href.split("/").filter(Boolean).at(-1) ?? "";
  const Icon = IconProp ?? destinationIcons[destination] ?? (external ? Settings : FileText);
  return (
    <Link
      href={href}
      aria-label={compact ? label : undefined}
      aria-current={active ? "page" : undefined}
      title={compact ? label : undefined}
      target={external ? "_blank" : undefined}
      rel={external ? "noreferrer" : undefined}
      className={cn(
        "relative flex min-h-10 items-center gap-3 rounded-md px-3 py-2 text-[13px] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 motion-reduce:transition-none",
        compact && "justify-center px-2",
        active
          ? "bg-sidebar-accent font-semibold text-sidebar-accent-foreground before:absolute before:inset-y-2 before:left-0 before:w-0.5 before:rounded-full before:bg-primary"
          : "text-sidebar-foreground hover:bg-sidebar-muted hover:text-foreground"
      )}
    >
      <Icon aria-hidden="true" className="h-4 w-4 flex-shrink-0" />
      {!compact && <span className="truncate">{label}</span>}
    </Link>
  );
}

/* ─── NavigationSection ──────────────────────────────────────────── */

function NavigationSection({
  label, icon: Icon, compact, active = false, initiallyOpen = false, children,
}: {
  label: string;
  icon: LucideIcon;
  compact: boolean;
  active?: boolean;
  initiallyOpen?: boolean;
  children: ReactNode;
}) {
  const [expanded, setExpanded] = useState(initiallyOpen || active);
  const contentId = useId();
  return (
    <section aria-label={label} className="space-y-1">
      {!compact && (
        <h2>
          <button
            type="button"
            aria-label={`${expanded ? "Collapse" : "Expand"} ${label}`}
            aria-expanded={expanded}
            aria-controls={contentId}
            onClick={() => setExpanded((open) => !open)}
            className={cn(
              "flex min-h-11 w-full items-center gap-3 rounded-md px-3 text-left text-[13px] font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
              active ? "bg-sidebar-accent text-sidebar-accent-foreground" : "text-sidebar-foreground hover:bg-sidebar-muted"
            )}
          >
            <Icon aria-hidden="true" className="size-[18px] shrink-0" />
            {label}
            <ChevronDown aria-hidden="true" className={cn("ml-auto size-3.5", !expanded && "-rotate-90")} />
          </button>
        </h2>
      )}
      <div id={contentId} hidden={!compact && !expanded} className={cn("space-y-0.5", !compact && "ml-4 border-l border-sidebar-border pl-2")}>
        {children}
      </div>
    </section>
  );
}

/* ─── SystemSubsection ───────────────────────────────────────────── */

function SystemSubsection({
  label,
  items,
  pathname,
  compact,
}: {
  label: string | null;
  items: NavItem[];
  pathname: string;
  compact: boolean;
}) {
  if (items.length === 0) return null;
  return (
    <div className="space-y-1 pt-1">
      {!compact && label && (
        <h3 className="px-3 py-2 text-xs font-medium text-muted-foreground">
          {label}
        </h3>
      )}
      {items.map((item) => (
        <ProfileLink
          key={item.id}
          href={item.href}
          label={item.label}
          icon={item.icon}
          active={pathname === item.href}
          compact={compact}
          external={item.external ?? false}
        />
      ))}
    </div>
  );
}

/* ─── Main sidebar ───────────────────────────────────────────────── */

export function IASidebar({ compact = false, className }: { compact?: boolean; className?: string }) {
  const pathname = usePathname();
  const { department, profile, isDepartmentResolved } = useDepartment();

  return (
    <div
      data-testid="ia-sidebar"
      className={cn(
        "flex h-full flex-col overflow-y-auto border-r border-sidebar-border bg-sidebar",
        compact ? "w-16" : "w-60",
        className
      )}
    >
      {/* Logo */}
      <div className={cn("flex items-center gap-2.5 px-5 py-5", compact && "justify-center px-2")}>
        <img src="/spineworkspace-logomark-woven.svg" alt="SpineWorkspace" className="size-7 shrink-0 rounded" />
        {!compact && (
          <div>
            <p className="text-[15px] font-bold tracking-tight text-foreground">SpineWorkspace</p>
            <p className="text-[11px] text-muted-foreground">by SpineWorkspace</p>
          </div>
        )}
      </div>

      <div className="flex-1 space-y-5 px-3 pb-5">
        {/* Department context */}
        {!compact && department && (
          <div className="flex items-center gap-3 rounded-lg border border-sidebar-border px-3 py-3">
            <Layers3 aria-hidden="true" className="size-5 text-primary" />
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold">{department.name}</p>
              <p className="text-xs text-muted-foreground">Work projection</p>
            </div>
          </div>
        )}

        {!isDepartmentResolved || !profile ? (
          !compact && <p className="px-3 py-2 text-xs text-muted-foreground">Resolving workspace…</p>
        ) : (
          <nav aria-label="Workspace sections" className="space-y-3">

            {/* ─── Common groups (frozen) ─────────────────────── */}
            {commonGroups.map((group) => {
              const items = profile.navigation.common.filter((item) => item.group === group.id);
              if (items.length === 0) return null;
              const links = items.map((item) => (
                <ProfileLink
                  key={item.id}
                  href={item.href}
                  label={item.label}
                  active={pathname === item.href}
                  compact={compact}
                />
              ));
              return group.label ? (
                <NavigationSection
                  key={`${group.id}:${pathname}`}
                  label={group.label}
                  icon={group.icon}
                  compact={compact}
                  active={items.some((item) => item.href === pathname)}
                  initiallyOpen={group.id === "my-work"}
                >
                  {links}
                </NavigationSection>
              ) : (
                <section key={group.id} aria-label="Home">{links}</section>
              );
            })}

            {/* ─── Work (dynamic, role × department × industry) ── */}
            <NavigationSection
              key={`work:${pathname}`}
              label="Work"
              icon={BriefcaseBusiness}
              compact={compact}
              active={pathname.startsWith("/workspace/work/")}
              initiallyOpen
            >
              {profile.navigation.work.map((view) => {
                const href = profile.projectionId
                  ? `/workspace/work/${profile.projectionId}/${view.path}`
                  : `/workspace/work/${view.path}`;
                return (
                  <ProfileLink
                    key={view.id}
                    href={href}
                    label={view.label}
                    active={pathname === href}
                    compact={compact}
                  />
                );
              })}
            </NavigationSection>

            {/* ─── Platform (frozen) ──────────────────────────── */}
            <NavigationSection
              key={`platform:${pathname}`}
              label="Platform"
              icon={Network}
              compact={compact}
              active={PLATFORM_ITEMS.some((item) => pathname === item.href)}
            >
              <SystemSubsection
                label={null}
                items={PLATFORM_ITEMS}
                pathname={pathname}
                compact={compact}
              />
            </NavigationSection>

            {/* ─── Administration (frozen) ─────────────────────── */}
            <NavigationSection
              key={`admin:${pathname}`}
              label="Administration"
              icon={Settings}
              compact={compact}
              active={ADMIN_ITEMS.some((item) => pathname === item.href)}
            >
              <SystemSubsection
                label={null}
                items={ADMIN_ITEMS}
                pathname={pathname}
                compact={compact}
              />
            </NavigationSection>

          </nav>
        )}
      </div>

      {/* Footer */}
      {!compact && (
        <p className="mx-5 border-t border-sidebar-border py-4 text-xs text-muted-foreground">
          Context you own. AI you rent.
        </p>
      )}
    </div>
  );
}
