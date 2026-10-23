"use client";

/**
 * IA Sidebar — renders the canonical stable shell (`WORKBENCH_SHELL` from
 * `@spineworkspace/workbench-config`, product topology 2026-10-06):
 *
 *   Home
 *   My Work         Inbox · Tasks · My Queue · Approvals · Notifications · Recent Work · Favorites
 *   Communications  Activity Feed · Email · Calendar · Meetings · Chat · Calls · Shared Documents
 *   Personal        Notes · Knowledge Base · Brainstorming Sessions · Activity
 *   Work            adaptive: Base Work + domain package (profile.workMenu, composed
 *                   by the projection resolver) — only views this client can render
 *   Platform        Ecosystem · Spine · Runtime
 *   Administration  Organization · Controls
 *
 * Every group except Work is identical on every domain host. Items marked
 * `planned` render as inactive entries, never as links to an error.
 * The sidebar does not list Goals, KPIs, agents, or the Spine fabric.
 */

import Link from "next/link";
import { Fragment, useId, useState, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import {
  Activity, BarChart3, Bell, Bookmark, BookOpen, BriefcaseBusiness, Building2,
  CalendarDays, CheckSquare2, ChevronDown, CircleDollarSign, CircleUser, CreditCard, Database,
  FileText, GitMerge, Globe, History, Home, Inbox, Key, Layers3,
  ListTodo, Lock, Mail, MessageCircle, MessageSquare, Network, NotebookPen, Phone,
  Radio, Rocket, Settings, ShieldCheck, Sparkles, Star, Target, UserCog, UserRound,
  UsersRound, Workflow, Zap, type LucideIcon,
} from "lucide-react";
import {
  canonicalProductPath,
  WORKBENCH_SHELL,
  composeWorkMenu,
  type ResolvedProjectionProfile,
  type ShellGroup,
  type ShellGroupId,
  type ShellItem,
} from "@spineworkspace/workbench-config";
import { SpineLogo } from "@/components/brand/spine-logo";
import { AccountMenu } from "./account-menu";
import { useDepartment } from "@/components/providers/department-provider";
import { useAuthenticatedUser } from "@/lib/hooks/use-authenticated-user";
import { useWorkbenchNavSummary, useWorkbenchScope } from "@/lib/hooks/use-nav-summary";
import type { WorkScopeAccess } from "@/lib/projection-route-loader";
import { hasRuntimeDomainView } from "@/components/l1/domain-view-runtime-index";
import { hasWorkbookRuntimeView } from "@/lib/projection-registry/workbook-runtime-views";
import { cn } from "@/lib/utils";
import { resolvePlatformSurface } from "@/lib/platform/resolve-platform-nav";

/* ─── Shell groups (SSOT: WORKBENCH_SHELL) ───────────────────────── */

const GROUP_ICONS: Record<ShellGroupId, LucideIcon> = {
  home: Home,
  "my-work": UserRound,
  communications: MessageCircle,
  personal: NotebookPen,
  work: BriefcaseBusiness,
  platform: Network,
  administration: Settings,
};

const SHELL_GROUP = Object.fromEntries(WORKBENCH_SHELL.map((group) => [group.id, group])) as Record<
  ShellGroupId,
  ShellGroup
>;

const PLATFORM_ICONS: Record<string, LucideIcon> = {
  "integration-manager": GitMerge,
  "connector-marketplace": Globe,
  "activation-hub": Zap,
  "capability-manager": Layers3,
  "mcp-pool": Database,
  "ai-models": Radio,
  knowledge: BookOpen,
  "memory-continuity": History,
  automation: Workflow,
  pipelines: GitMerge,
  governance: ShieldCheck,
  observability: BarChart3,
};

const ADMIN_ICONS: Record<string, LucideIcon> = {
  organizations: Building2,
  users: UserRound,
  roles: UserCog,
  permissions: ShieldCheck,
  audit: FileText,
  billing: CreditCard,
  deployments: Rocket,
  "api-keys": Key,
  security: Lock,
  "admin-console": Settings,
  paywall: CircleDollarSign,
};

function toNavItem(item: ShellItem, icons?: Record<string, LucideIcon>): NavItem {
  return {
    id: item.id,
    label: item.label,
    href: canonicalProductPath(item.href) ?? item.href,
    planned: item.status === "planned",
    icon: icons?.[item.id] ?? (icons ? Settings : undefined),
  };
}

function toPlatformNavItem(item: ShellItem): NavItem {
  const surface = item.surface;
  if (!surface) return toNavItem(item, PLATFORM_ICONS);
  const resolved = resolvePlatformSurface(surface);
  return {
    id: item.id,
    label: item.label,
    href: resolved.href,
    planned: resolved.planned,
    external: resolved.external,
    inactiveBadge: resolved.inactiveBadge,
    icon: PLATFORM_ICONS[item.id] ?? Settings,
  };
}

const PLATFORM_ITEMS: NavItem[] = SHELL_GROUP.platform.items.map((item) => toPlatformNavItem(item));
const ADMIN_ITEMS: NavItem[] = SHELL_GROUP.administration.items.map((item) => toNavItem(item, ADMIN_ICONS));
const BASE_WORK_NAV: NavItem[] = SHELL_GROUP.work.items.map((item) => toNavItem(item));

/* ─── Destination icons ──────────────────────────────────────────── */

const destinationIcons: Record<string, LucideIcon> = {
  home: Home, "my-work": UserRound, inbox: Inbox, tasks: CheckSquare2,
  queue: ListTodo, approvals: ShieldCheck, notifications: Bell,
  "recent-work": History, favorites: Star, activity: Activity, "all-work": BriefcaseBusiness,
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
  /** Not built yet: rendered inactive (valid empty state), never a dead link. */
  planned?: boolean;
  /** Badge for inactive items ("Planned" | "Connect"). */
  inactiveBadge?: string;
};

/**
 * Work group items: Base Work + the composed domain package. The resolver's
 * `workMenu` is authoritative for what is permitted; this client only
 * downgrades package items it cannot render to "planned" and drops
 * unrenderable non-package projection views (previous behaviour).
 */
export function workNavItems(profile: ResolvedProjectionProfile | null | undefined): NavItem[] {
  if (!profile) return BASE_WORK_NAV;
  const projectionId = profile.projectionId ?? "";
  const menu =
    profile.workMenu ??
    composeWorkMenu({
      domain: profile.projectionId,
      roleIds: profile.dimensions?.roleIds ?? [],
      departmentIds: profile.dimensions?.departmentIds ?? [],
      permittedViews: profile.navigation.work,
    });
  const renders = (viewId: string | undefined, href: string) => {
    const path = href.split("/").filter(Boolean).at(-1) ?? "";
    return Boolean(
      (viewId && (hasRuntimeDomainView(projectionId, viewId) || hasWorkbookRuntimeView(projectionId, viewId))) ||
      hasRuntimeDomainView(projectionId, path) ||
      hasWorkbookRuntimeView(projectionId, path)
    );
  };
  return menu.items.flatMap((item): NavItem[] => {
    const base = { id: item.id, label: item.label, href: canonicalProductPath(item.href) ?? item.href };
    if (item.source === "base") return [base];
    if (item.status === "planned") return [{ ...base, planned: true, inactiveBadge: "Planned" }];
    if (!renders(item.viewId, item.href)) {
      return item.source === "projection" ? [] : [{ ...base, planned: true, inactiveBadge: "Planned" }];
    }
    if (item.status === "needs_connector") return [{ ...base, planned: true, inactiveBadge: "Connect" }];
    return [base];
  });
}

function ProfileLink({
  href,
  label,
  active,
  compact,
  icon: IconProp,
  external = false,
  planned = false,
  inactiveBadge = "Planned",
  badge,
}: {
  href: string;
  label: string;
  active: boolean;
  compact: boolean;
  icon?: LucideIcon;
  external?: boolean;
  planned?: boolean;
  inactiveBadge?: string;
  /** Governed count from WorkbenchNavigationSummary — hidden when absent/0. */
  badge?: number;
}) {
  const destination = href.split("/").filter(Boolean).at(-1) ?? "";
  const Icon = IconProp ?? destinationIcons[destination] ?? (external ? Settings : FileText);
  if (planned) {
    return (
      <span
        aria-disabled="true"
        data-status="planned"
        title={
          compact
            ? `${label} (${inactiveBadge.toLowerCase()})`
            : inactiveBadge === "Connect"
              ? "Connect a source to enable this view"
              : "Planned — not available yet"
        }
        className={cn(
          "flex min-h-10 cursor-default items-center gap-3 rounded-md px-3 py-2 text-[13px] text-muted-foreground/70",
          compact && "justify-center px-2"
        )}
      >
        <Icon aria-hidden="true" className="h-4 w-4 flex-shrink-0" />
        {!compact && (
          <>
            <span className="truncate">{label}</span>
            <span className="ml-auto text-[10px] uppercase tracking-wide">{inactiveBadge}</span>
          </>
        )}
      </span>
    );
  }
  return (
    <Link
      href={canonicalProductPath(href) ?? href}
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
      {badge !== undefined && badge > 0 && (
        <span
          aria-label={`${badge} pending`}
          className={cn(
            "ml-auto inline-flex min-w-5 items-center justify-center rounded-full bg-primary px-1.5 py-0.5 text-[10px] font-semibold leading-none text-primary-foreground",
            compact && "absolute right-1 top-1 ml-0"
          )}
        >
          {badge > 99 ? "99+" : badge}
        </span>
      )}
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
          active={pathname === (canonicalProductPath(item.href)?.split("?")[0] ?? item.href)}
          compact={compact}
          external={item.external ?? false}
          planned={item.planned ?? false}
        />
      ))}
    </div>
  );
}

/* ─── Blueprint Sidebar (Specification 2026-10-15) ───────────────── */

function BlueprintNavItem({
  href,
  label,
  icon: Icon,
  active,
  compact,
}: {
  href: string;
  label: string;
  icon: LucideIcon;
  active: boolean;
  compact: boolean;
}) {
  return (
    <Link
      href={canonicalProductPath(href) ?? href}
      title={label}
      aria-label={label}
      aria-current={active ? "page" : undefined}
      className={cn(
        "flex items-center gap-3 rounded-lg text-[14px] font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/70",
        compact ? "size-10 justify-center mx-auto" : "px-3 py-2",
        active
          ? "bg-white/10 text-white"
          : "text-[#c9d4e0] hover:bg-white/[0.06] hover:text-white"
      )}
    >
      <Icon className="size-[18px] shrink-0 text-[#9eb0c4] group-hover:text-white" />
      {!compact && <span className="truncate">{label}</span>}
    </Link>
  );
}

function BlueprintCollapsibleNavItem({
  href,
  label,
  icon: Icon,
  active,
  compact,
  children,
  defaultExpanded = false,
}: {
  href: string;
  label: string;
  icon: LucideIcon;
  active: boolean;
  compact: boolean;
  children?: ReactNode;
  defaultExpanded?: boolean;
}) {
  const [expanded, setExpanded] = useState(defaultExpanded || active);

  if (compact) {
    return (
      <BlueprintNavItem
        href={canonicalProductPath(href) ?? href}
        label={label}
        icon={Icon}
        active={active}
        compact={true}
      />
    );
  }

  return (
    <div className="space-y-0.5">
      <div
        className={cn(
          "flex items-center justify-between rounded-lg transition-colors group pr-1",
          active ? "bg-white/10 text-white" : "text-[#c9d4e0] hover:bg-white/[0.06] hover:text-white"
        )}
      >
        <Link
          href={canonicalProductPath(href) ?? href}
          title={label}
          aria-label={label}
          aria-current={active ? "page" : undefined}
          className="flex flex-1 items-center gap-3 px-3 py-2 text-[14px] font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/70"
        >
          <Icon className="size-[18px] shrink-0 text-[#9eb0c4] group-hover:text-white" />
          <span className="truncate">{label}</span>
        </Link>
        {children && (
          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              setExpanded((v) => !v);
            }}
            className="p-1 rounded text-slate-400 hover:text-white hover:bg-slate-700/50 transition-colors"
            aria-label={expanded ? `Collapse ${label}` : `Expand ${label}`}
          >
            <ChevronDown className={cn("size-3.5 transition-transform", !expanded && "-rotate-90")} />
          </button>
        )}
      </div>

      {expanded && children && (
        <div className="pl-4 space-y-0.5 border-l border-slate-800/80 ml-5 my-0.5">
          {children}
        </div>
      )}
    </div>
  );
}

function BlueprintSubNavItem({
  href,
  label,
  icon: Icon,
  active,
}: {
  href: string;
  label: string;
  icon?: LucideIcon;
  active: boolean;
}) {
  return (
    <Link
      href={canonicalProductPath(href) ?? href}
      className={cn(
        "flex items-center gap-2.5 rounded-md px-2.5 py-1.5 text-[13px] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/70",
        active
          ? "bg-white/10 font-medium text-white"
          : "text-[#9eb0c4] hover:bg-white/[0.05] hover:text-white"
      )}
    >
      {Icon ? <Icon className="size-3.5 shrink-0 text-slate-400" /> : <span className="size-1 rounded-full bg-slate-400 shrink-0 ml-0.5 mr-1" />}
      <span className="truncate">{label}</span>
    </Link>
  );
}

function BlueprintSidebarContent({
  compact,
  className,
  pathname,
  profile: _profile,
  canAdminister,
  accessibleDomains: _accessibleDomains,
  scopeAvailable,
}: {
  compact: boolean;
  className?: string;
  pathname: string;
  profile: ResolvedProjectionProfile | null | undefined;
  canAdminister: boolean;
  accessibleDomains: readonly string[];
  scopeAvailable: WorkScopeAccess | null;
}) {
  const [workExpanded, setWorkExpanded] = useState(true);
  const isWorkActive = pathname === "/work" || pathname.startsWith("/work/");

  return (
    <div
      data-testid="ia-sidebar-blueprint"
      className={cn(
        "flex h-full flex-col overflow-y-auto border-r border-white/5 bg-[#071422] text-[#d5dee8] scrollbar-none",
        compact ? "w-16 px-2 py-4" : "w-[17rem] px-3.5 py-4",
        className
      )}
    >
      {/* 1. Header with SpineWorkspace Logo & Name */}
      <Link
        href="/home"
        aria-label="SpineWorkspace home"
        className={cn("flex items-center gap-2.5 pb-3 pt-1", compact && "justify-center")}
      >
        <SpineLogo variant="on-dark" className="h-6 w-auto shrink-0" />
        {!compact && (
          <span className="text-[15px] font-semibold tracking-[-0.02em] text-white">
            SpineWorkspace
          </span>
        )}
      </Link>

      <div className="border-t border-slate-800/80 my-2" role="separator" />

      {/* 2. Top Navigation Items: Home, Recents, Personal, Communications */}
      <nav aria-label="Primary Navigation" className="space-y-1 py-1">
        <BlueprintNavItem
          href="/home"
          label="Home"
          icon={Home}
          active={pathname === "/home" || pathname === "/home"}
          compact={compact}
        />
        <BlueprintCollapsibleNavItem
          href="/recents"
          label="Recents"
          icon={History}
          active={
            pathname === "/recents" ||
            pathname === "/recents" ||
            pathname === "/work/favorites"
          }
          compact={compact}
          defaultExpanded={
            pathname === "/recents" ||
            pathname === "/recents" ||
            pathname === "/work/favorites"
          }
        >
          <BlueprintSubNavItem
            href="/recents"
            label="Recent Work"
            icon={History}
            active={pathname === "/recents"}
          />
          <BlueprintSubNavItem
            href="/work/favorites"
            label="Pinned"
            icon={Star}
            active={pathname === "/work/favorites"}
          />
        </BlueprintCollapsibleNavItem>

        <BlueprintCollapsibleNavItem
          href="/personal"
          label="Personal"
          icon={UserRound}
          active={pathname === "/personal" || pathname.startsWith("/personal")}
          compact={compact}
          defaultExpanded={pathname.startsWith("/personal")}
        >
          <BlueprintSubNavItem
            href="/personal/notes"
            label="Notes"
            icon={NotebookPen}
            active={pathname === "/personal/notes"}
          />
          <BlueprintSubNavItem
            href="/personal/knowledge"
            label="Knowledge Base"
            icon={BookOpen}
            active={pathname === "/personal/knowledge"}
          />
          <BlueprintSubNavItem
            href="/personal/brainstorming"
            label="Brainstorming"
            icon={Layers3}
            active={pathname === "/personal/brainstorming"}
          />
          <BlueprintSubNavItem
            href="/personal/bookmarks"
            label="Bookmarks"
            icon={Bookmark}
            active={pathname === "/personal/bookmarks"}
          />
          <BlueprintSubNavItem
            href="/personal/activity"
            label="Activity"
            icon={Activity}
            active={pathname === "/personal/activity"}
          />
        </BlueprintCollapsibleNavItem>

        <BlueprintCollapsibleNavItem
          href="/communications"
          label="Communications"
          icon={MessageSquare}
          active={pathname === "/communications" || pathname.startsWith("/communications")}
          compact={compact}
          defaultExpanded={pathname.startsWith("/communications")}
        >
          <BlueprintSubNavItem
            href="/communications/activity"
            label="Activity Feed"
            icon={Activity}
            active={pathname === "/communications/activity"}
          />
          <BlueprintSubNavItem
            href="/communications/email"
            label="Email"
            icon={Mail}
            active={pathname === "/communications/email"}
          />
          <BlueprintSubNavItem
            href="/communications/calendar"
            label="Calendar"
            icon={CalendarDays}
            active={pathname === "/communications/calendar"}
          />
          <BlueprintSubNavItem
            href="/communications/meetings"
            label="Meetings"
            icon={UsersRound}
            active={pathname === "/communications/meetings"}
          />
          <BlueprintSubNavItem
            href="/communications/chat"
            label="Chat"
            icon={MessageCircle}
            active={pathname === "/communications/chat"}
          />
          <BlueprintSubNavItem
            href="/communications/calls"
            label="Calls"
            icon={Phone}
            active={pathname === "/communications/calls"}
          />
          <BlueprintSubNavItem
            href="/communications/documents"
            label="Shared Documents"
            icon={FileText}
            active={pathname === "/communications/documents"}
          />
        </BlueprintCollapsibleNavItem>

        {/* 3. Active Group Card: My Work */}
        {compact ? (
          <Link
            href="/work"
            title="My Work"
            aria-current={isWorkActive ? "page" : undefined}
            className={cn(
              "flex size-10 items-center justify-center rounded-xl mx-auto my-1.5 transition-colors",
              isWorkActive
                ? "bg-[#1961c8] text-white shadow-md shadow-blue-900/30"
                : "text-slate-300 hover:text-white hover:bg-slate-800/60"
            )}
          >
            <BriefcaseBusiness className="size-[18px]" />
          </Link>
        ) : (
          <div className="my-2 rounded-2xl bg-[#1a56c4] p-2 text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.28),0_16px_28px_-18px_rgba(0,0,0,0.7)]">
            {/* Header: Briefcase + My Work + Chevron */}
            <div className="flex items-center justify-between px-1 py-1">
              <Link
                href="/work"
                className="flex items-center gap-2.5 text-white font-semibold text-[14px] hover:underline"
              >
                <BriefcaseBusiness className="size-[18px] text-white shrink-0" />
                <span>My Work</span>
              </Link>
              <button
                type="button"
                onClick={() => setWorkExpanded((v) => !v)}
                className="p-1 rounded hover:bg-white/10 text-white/90"
                aria-label={workExpanded ? "Collapse My Work" : "Expand My Work"}
              >
                <ChevronDown className={cn("size-4 transition-transform", !workExpanded && "-rotate-90")} />
              </button>
            </div>

            {/* Subitems: My Team, Organization, Authorized Domain Views & In-Page Personal Execution Lists */}
            {workExpanded && (
              <div className="pt-2 pl-4 space-y-1">
                {scopeAvailable?.teamIds.length ? (<Link
                  href="/work/team"
                  className={cn(
                    "flex items-center gap-2.5 px-2.5 py-1.5 rounded-lg text-[13px] font-medium transition-colors",
                    pathname === "/work/team"
                      ? "bg-white/20 text-white font-semibold"
                      : "text-white/85 hover:text-white hover:bg-white/10"
                  )}
                >
                  <UsersRound className="size-4 shrink-0" />
                  <span>My Team</span>
                </Link>) : null}
                {scopeAvailable?.organization ? (<Link
                  href="/work/organization"
                  className={cn(
                    "flex items-center gap-2.5 px-2.5 py-1.5 rounded-lg text-[13px] font-medium transition-colors",
                    pathname === "/work/organization"
                      ? "bg-white/20 text-white font-semibold"
                      : "text-white/85 hover:text-white hover:bg-white/10"
                  )}
                >
                  <Building2 className="size-4 shrink-0" />
                  <span>Organization</span>
                </Link>) : null}

                <Link href="/work" className="block px-2.5 py-1.5 text-[13px] text-white/85 hover:underline">Views and execution lists</Link>
              </div>
            )}
          </div>
        )}

        {/* 4. Lower Navigation Items: My Twin, Platform, Admin */}
        <BlueprintNavItem
          href="/twin"
          label="My Twin"
          icon={Sparkles}
          active={pathname === "/twin" || pathname.startsWith("/twin/")}
          compact={compact}
        />

        <BlueprintCollapsibleNavItem
          href="/platform"
          label="Platform"
          icon={Network}
          active={pathname === "/platform" || pathname.startsWith("/platform") || pathname === "/platform"}
          compact={compact}
          defaultExpanded={pathname.startsWith("/platform") || pathname === "/platform"}
        >
          <BlueprintSubNavItem
            href="/platform"
            label="Platform Hub"
            icon={Network}
            active={pathname === "/platform"}
          />
          <div className="px-2.5 pt-1.5 pb-0.5 text-[10px] font-semibold uppercase tracking-wider text-slate-500">
            Connected Ecosystem
          </div>
          <BlueprintSubNavItem
            href="/platform/connected-ecosystem/connections"
            label="Integration Manager"
            icon={GitMerge}
            active={pathname === "/platform/connected-ecosystem/connections"}
          />
          <BlueprintSubNavItem
            href="/platform/connected-ecosystem/marketplace"
            label="Connector Marketplace"
            icon={Globe}
            active={pathname === "/platform/connected-ecosystem/marketplace"}
          />
          <BlueprintSubNavItem
            href="/platform/activation"
            label="Activation Hub"
            icon={Zap}
            active={pathname === "/platform/activation"}
          />
          <div className="px-2.5 pt-1.5 pb-0.5 text-[10px] font-semibold uppercase tracking-wider text-slate-500">
            Capability & AI Infrastructure
          </div>
          <BlueprintSubNavItem
            href="/platform/capability-manager"
            label="Capability Manager"
            icon={Layers3}
            active={pathname === "/platform/capability-manager"}
          />
          <BlueprintSubNavItem
            href="/platform/mcp"
            label="MCP Pool"
            icon={Database}
            active={pathname === "/platform/mcp"}
          />
          <BlueprintSubNavItem
            href="/platform/ai-models"
            label="AI Models"
            icon={Radio}
            active={pathname === "/platform/ai-models"}
          />
          <div className="px-2.5 pt-1.5 pb-0.5 text-[10px] font-semibold uppercase tracking-wider text-slate-500">
            Spine Intelligence
          </div>
          <BlueprintSubNavItem
            href="/platform/knowledge"
            label="Knowledge"
            icon={BookOpen}
            active={pathname === "/platform/knowledge"}
          />
          <BlueprintSubNavItem
            href="/platform/memory-continuity"
            label="Memory & Continuity"
            icon={History}
            active={pathname === "/platform/memory-continuity"}
          />
          <div className="px-2.5 pt-1.5 pb-0.5 text-[10px] font-semibold uppercase tracking-wider text-slate-500">
            Automation & Data
          </div>
          <BlueprintSubNavItem
            href="/platform/automation"
            label="Automation"
            icon={Workflow}
            active={pathname === "/platform/automation"}
          />
          <BlueprintSubNavItem
            href="/platform/pipelines"
            label="Pipelines"
            icon={GitMerge}
            active={pathname === "/platform/pipelines"}
          />
          <div className="px-2.5 pt-1.5 pb-0.5 text-[10px] font-semibold uppercase tracking-wider text-slate-500">
            Trust & Operations
          </div>
          <BlueprintSubNavItem
            href="/platform/governance"
            label="Governance"
            icon={ShieldCheck}
            active={pathname === "/platform/governance"}
          />
          <BlueprintSubNavItem
            href="/platform/observability"
            label="Observability"
            icon={BarChart3}
            active={pathname === "/platform/observability"}
          />
        </BlueprintCollapsibleNavItem>

        {canAdminister ? (
          <BlueprintCollapsibleNavItem
            href="/admin"
            label="Admin"
            icon={ShieldCheck}
            active={pathname === "/admin" || pathname.startsWith("/admin") || pathname === "/admin"}
            compact={compact}
            defaultExpanded={pathname.startsWith("/admin") || pathname === "/admin"}
          >
            <BlueprintSubNavItem
              href="/admin"
              label="Admin Hub"
              icon={Settings}
              active={pathname === "/admin"}
            />
            <div className="px-2.5 pt-1.5 pb-0.5 text-[10px] font-semibold uppercase tracking-wider text-slate-500">
              Organization & People
            </div>
            <BlueprintSubNavItem
              href="/admin/organizations"
              label="Organizations"
              icon={Building2}
              active={pathname === "/admin/organizations"}
            />
            <BlueprintSubNavItem
              href="/admin/workspaces"
              label="Workspaces"
              icon={Layers3}
              active={pathname === "/admin/workspaces"}
            />
            <BlueprintSubNavItem
              href="/admin/users"
              label="Users & Teams"
              icon={UserRound}
              active={pathname === "/admin/users"}
            />
            <div className="px-2.5 pt-1.5 pb-0.5 text-[10px] font-semibold uppercase tracking-wider text-slate-500">
              Access & Security
            </div>
            <BlueprintSubNavItem
              href="/admin/roles"
              label="Roles & Permissions"
              icon={UserCog}
              active={pathname === "/admin/roles" || pathname === "/admin/permissions"}
            />
            <BlueprintSubNavItem
              href="/admin/security"
              label="Identity & Security"
              icon={Lock}
              active={pathname === "/admin/security"}
            />
            <BlueprintSubNavItem
              href="/admin/policies"
              label="Policies & Compliance"
              icon={ShieldCheck}
              active={pathname === "/admin/policies"}
            />
            <BlueprintSubNavItem
              href="/admin/audit"
              label="Audit"
              icon={FileText}
              active={pathname === "/admin/audit"}
            />
            <div className="px-2.5 pt-1.5 pb-0.5 text-[10px] font-semibold uppercase tracking-wider text-slate-500">
              Billing & Operations
            </div>
            <BlueprintSubNavItem
              href="/admin/billing"
              label="Billing & Licensing"
              icon={CreditCard}
              active={pathname === "/admin/billing" || pathname === "/admin/plan-usage"}
            />
            <BlueprintSubNavItem
              href="/admin/api-keys"
              label="API Access"
              icon={Key}
              active={pathname === "/admin/api-keys"}
            />
            <BlueprintSubNavItem
              href="/admin/deployments"
              label="Deployments"
              icon={Rocket}
              active={pathname === "/admin/deployments"}
            />
            <BlueprintSubNavItem
              href="/admin/settings"
              label="Settings"
              icon={Settings}
              active={pathname === "/admin/settings"}
            />
          </BlueprintCollapsibleNavItem>
        ) : null}
      </nav>

      {/* 5. Bottom Separator + Profile */}
      <div className="border-t border-slate-800/80 my-2 mt-auto" role="separator" />

      <BlueprintNavItem
        href="/profile"
        label="Profile"
        icon={CircleUser}
        active={pathname === "/profile" || pathname === "/profile"}
        compact={compact}
      />
    </div>
  );
}

/* ─── Main sidebar ───────────────────────────────────────────────── */

export function IASidebar({
  compact = false,
  className,
  variant = "legacy",
}: {
  compact?: boolean;
  className?: string;
  variant?: "blueprint" | "legacy";
}) {
  const browserPath = usePathname();
  const pathname = canonicalProductPath(browserPath)?.split("?")[0] ?? browserPath;
  const { department, profile, profileState } = useDepartment();
  const { user: authUser, status: authStatus } = useAuthenticatedUser();
  const canAdminister = authStatus === "authenticated" && (authUser?.membershipRole === "owner" || authUser?.membershipRole === "admin");
  const navSummary = useWorkbenchNavSummary();
  const scopeAvailable = useWorkbenchScope();

  if (variant === "blueprint") {
    return (
      <BlueprintSidebarContent
        compact={compact}
        className={className}
        pathname={pathname}
        profile={profile}
        canAdminister={canAdminister}
        accessibleDomains={authUser?.accessibleDomains ?? []}
        scopeAvailable={scopeAvailable}
      />
    );
  }
  const badgeFor = (id: string): number | undefined => {
    if (!navSummary) return undefined;
    if (id === "approvals") return navSummary.pendingApprovals;
    if (id === "notifications") return navSummary.unreadNotifications;
    if (id === "queue") return navSummary.openWork;
    return undefined;
  };

  return (
    <div
      data-testid="ia-sidebar"
      className={cn(
        "flex h-full flex-col overflow-y-auto border-r border-sidebar-border bg-sidebar scrollbar-thin scrollbar-thumb-sidebar-border/40 scrollbar-track-transparent",
        compact ? "w-16" : "w-60",
        className
      )}
    >
      {/* Logo */}
      <div className={cn("flex items-center gap-2.5 px-5 py-5", compact && "justify-center px-2")}>
        <SpineLogo variant="on-dark" className="size-8 shrink-0 text-white" />
        {!compact && (
          <div>
            <p className="font-display text-[15px] font-semibold tracking-tight text-white">SpineWorkspace</p>
            <p className="text-[11px] text-white/60">by Spine InnovLabs</p>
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

        <nav aria-label="Workspace sections" className={cn("space-y-3", compact && "space-y-2")}>
          {WORKBENCH_SHELL.map((group, groupIndex) => {
            const separator = compact && groupIndex > 0 ? (
              <div
                key={`sep-${group.id}`}
                role="separator"
                aria-hidden="true"
                className="my-1.5 border-t border-sidebar-border/30"
              />
            ) : null;

            if (group.id === "home") {
              return (
                <Fragment key={group.id}>
                  {separator}
                  <section aria-label="Home">
                    {group.items.map((item) => (
                      <ProfileLink
                        key={item.id}
                        href={item.href}
                        label={item.label}
                        active={pathname === (canonicalProductPath(item.href)?.split("?")[0] ?? item.href)}
                        compact={compact}
                        planned={item.status === "planned"}
                      />
                    ))}
                  </section>
                </Fragment>
              );
            }

            if (group.id === "work") {
              // Adaptive group: Base Work is always present (universal entry);
              // the domain package (resolver-composed workMenu) follows it.
              const workItems = workNavItems(profile);
              return (
                <Fragment key={group.id}>
                  {separator}
                  <NavigationSection
                    key={`work:${pathname}`}
                    label={group.label}
                    icon={GROUP_ICONS.work}
                    compact={compact}
                    active={pathname === "/work" || pathname.startsWith("/workspace/work/")}
                    initiallyOpen
                  >
                    {workItems.map((item) => (
                      <ProfileLink
                        key={item.id}
                        href={item.href}
                        label={item.label}
                        active={pathname === (canonicalProductPath(item.href)?.split("?")[0] ?? item.href)}
                        compact={compact}
                        planned={item.planned ?? false}
                        inactiveBadge={item.inactiveBadge}
                      />
                    ))}
                    {!profile && !compact && (
                      <p
                        className="px-3 py-2 text-xs text-muted-foreground"
                        role={profileState === "denied" ? "status" : undefined}
                      >
                        {profileState === "denied"
                          ? "This domain isn't granted to your account — domain work views are not available here."
                          : profileState === "unavailable"
                            ? "Domain work views are unavailable right now."
                            : "Resolving work views…"}
                      </p>
                    )}
                  </NavigationSection>
                </Fragment>
              );
            }

            if (group.sections) {
              const items = group.id === "platform" ? PLATFORM_ITEMS : canAdminister ? ADMIN_ITEMS : [];
              return (
                <Fragment key={group.id}>
                  {separator}
                  <NavigationSection
                    key={`${group.id}:${pathname}`}
                    label={group.label}
                    icon={GROUP_ICONS[group.id]}
                    compact={compact}
                    active={items.some((item) => pathname === (canonicalProductPath(item.href)?.split("?")[0] ?? item.href))}
                  >
                    {group.id === "administration" && !canAdminister && !compact ? (
                      <p className="px-3 py-2 text-xs text-muted-foreground">Organization administrator access required.</p>
                    ) : null}
                    {group.sections.map((section) => (
                      <SystemSubsection
                        key={section.id}
                        label={section.label}
                        items={items.filter((item) => section.itemIds.includes(item.id))}
                        pathname={pathname}
                        compact={compact}
                      />
                    ))}
                  </NavigationSection>
                </Fragment>
              );
            }

            return (
              <Fragment key={group.id}>
                {separator}
                <NavigationSection
                  key={`${group.id}:${pathname}`}
                  label={group.label}
                  icon={GROUP_ICONS[group.id]}
                  compact={compact}
                  active={group.items.some((item) => (canonicalProductPath(item.href)?.split("?")[0] ?? item.href) === pathname)}
                  initiallyOpen={group.id === "my-work"}
                >
                  {group.items.map((item) => (
                    <ProfileLink
                      key={item.id}
                      href={item.href}
                      label={item.label}
                      active={pathname === (canonicalProductPath(item.href)?.split("?")[0] ?? item.href)}
                      compact={compact}
                      planned={item.status === "planned"}
                      badge={group.id === "my-work" ? badgeFor(item.id) : undefined}
                    />
                  ))}
                </NavigationSection>
              </Fragment>
            );
          })}
          </nav>
      </div>

      {/* Footer — signed-in identity card with profile menu */}
      <div className={cn("border-t border-sidebar-border", compact ? "px-2 py-3" : "mx-3 mb-3 mt-auto")}>
        <AccountMenu compact={compact} />
      </div>
    </div>
  );
}
