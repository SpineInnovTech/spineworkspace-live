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
import { Fragment, useEffect, useId, useState, type ReactNode } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import {
  Activity, BarChart3, Bell, BookOpen, Bot, Boxes, BriefcaseBusiness, Building2, Cable,
  CalendarDays, CheckSquare2, ChevronDown, CircleDollarSign, CircleUser, Cpu, CreditCard, Database,
  FileText, GitMerge, Globe, HelpCircle, History, Home, Inbox, Key, Layers, Layers3,
  ListTodo, Lock, LogOut, Mail, MessageCircle, MessageSquare, Network, NotebookPen, Phone,
  Play, Puzzle, Radio, RefreshCw, Rocket, Send, Settings, ShieldCheck, SlidersHorizontal, Sparkles, Star, Target, UserCog, UserRound,
  UsersRound, Workflow, Zap, type LucideIcon,
} from "lucide-react";
import {
  WORKBENCH_SHELL,
  composeWorkMenu,
  orgSpineNav,
  resolveOperationalProjection,
  defaultViewForProjection,
  domainShellWorkMenu,
  domainWorkRoute,
  domainTeamRoute,
  domainOrganizationRoute,
  type DomainShellWorkMenu,
  type ResolvedProjectionProfile,
  type ShellGroup,
  type ShellGroupId,
  type ShellItem,
} from "@spineworkspace/workbench-config";
import { SpineLogo } from "@/components/brand/spine-logo";
import { AccountMenu } from "./account-menu";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { endSession } from "@/lib/spineworkspace/auth";
import { navigateToSignIn } from "@/lib/auth/navigate-to-sign-in";
import { useDescopeSessionLogout } from "@/components/providers/descope-auth-provider";
import { useDepartment } from "@/components/providers/department-provider";
import { useAuthenticatedUser } from "@/lib/hooks/use-authenticated-user";
import { useWorkbenchNavSummary } from "@/lib/hooks/use-nav-summary";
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
    href: item.href,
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
    const base = { id: item.id, label: item.label, href: item.href };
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
          active={pathname === item.href}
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
      href={href}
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
        href={href}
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
          href={href}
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
  badge,
}: {
  href: string;
  label: string;
  icon?: LucideIcon;
  active: boolean;
  badge?: number;
}) {
  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className={cn(
        "flex items-center gap-2.5 rounded-md px-2.5 py-1.5 text-[13px] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/70",
        active
          ? "bg-white/10 font-medium text-white"
          : "text-[#9eb0c4] hover:bg-white/[0.05] hover:text-white"
      )}
    >
      {Icon ? <Icon className="size-3.5 shrink-0 text-slate-400" /> : <span className="size-1 rounded-full bg-slate-400 shrink-0 ml-0.5 mr-1" />}
      <span className="truncate">{label}</span>
      {typeof badge === "number" && badge > 0 && (
        <span className="ml-auto flex h-4 min-w-4 items-center justify-center rounded-full bg-white/20 px-1 text-[10px] font-semibold text-white">
          {badge}
        </span>
      )}
    </Link>
  );
}

const CANONICAL_WORKBOOK_ORDER: Record<string, number> = {
  sales: 1,
  revops: 2,
  marketing: 3,
  content: 4,
  "account-success": 5,
  "technical-account-success": 6,
  service: 7,
  support: 8,
  "product-engineering": 9,
  productengineering: 9,
  engineering: 9,
  product: 9,
  finance: 10,
  hr: 11,
  humanresources: 11,
  legal: 12,
  "founder-ops": 13,
  founderops: 13,
  founder: 13,
  operations: 14,
  businessops: 14,
  ops: 14,
};

const DOMAIN_ALIAS_MAP: Record<string, string> = {
  cs: "account-success",
  "customer-success": "account-success",
  tas: "technical-account-success",
  tam: "technical-account-success",
  "technical-success": "technical-account-success",
  "technical-account-success": "technical-account-success",
  revenue: "revops",
  revops: "revops",
  engineering: "productengineering",
  "product-engineering": "productengineering",
  eng: "productengineering",
  productengineering: "productengineering",
  product: "product",
  service: "service",
  support: "support",
  businessops: "operations",
  bizops: "operations",
  operations: "operations",
  ops: "ops",
  founder: "founderops",
  "founder-ops": "founderops",
  founderops: "founderops",
  hr: "humanresources",
  humanresources: "humanresources",
  people: "humanresources",
  contracts: "legal",
  compliance: "legal",
  counsel: "legal",
  legal: "legal",
};

function resolveAuthorizedDomainViews(accessibleDomains: readonly string[]): { id: string; label: string; href: string }[] {
  const normalizedDomains = accessibleDomains.flatMap((d) => {
    const norm = d.trim().toLowerCase().replaceAll("_", "-");
    const alias = Object.prototype.hasOwnProperty.call(DOMAIN_ALIAS_MAP, norm)
      ? DOMAIN_ALIAS_MAP[norm]
      : resolveOperationalProjection(norm);
    return alias ? [alias] : [norm];
  });
  const granted = new Set(normalizedDomains);
  const base = orgSpineNav(normalizedDomains);
  const list = [...base];
  if (
    (granted.has("technical-account-success") || granted.has("tas")) &&
    !list.some((d) => d.id === "technical-account-success")
  ) {
    list.push({
      id: "technical-account-success",
      label: "Technical Account Success",
      href: `/workspace/work/technical-account-success/${defaultViewForProjection("technical-account-success")}`,
    });
  }

  const seenIds = new Set<string>();
  const seenLabels = new Set<string>();
  const deduplicated: { id: string; label: string; href: string }[] = [];
  for (const entry of list) {
    const key = entry.id.toLowerCase();
    const labelKey = entry.label.toLowerCase();
    if (!seenIds.has(key) && !seenLabels.has(labelKey)) {
      seenIds.add(key);
      seenLabels.add(labelKey);
      deduplicated.push(entry);
    }
  }

  return deduplicated.sort((a, b) => {
    const orderA = CANONICAL_WORKBOOK_ORDER[a.id.toLowerCase()] ?? 99;
    const orderB = CANONICAL_WORKBOOK_ORDER[b.id.toLowerCase()] ?? 99;
    if (orderA !== orderB) return orderA - orderB;
    return a.label.localeCompare(b.label);
  });
}

const SHELL_DOMAIN_OVERRIDE_MAP: Record<string, string> = {
  product: "productengineering",
};

function resolveShellDomainId(raw?: string | null): string | null {
  if (!raw || typeof raw !== "string") return null;
  const norm = raw.trim().toLowerCase().replaceAll("_", "-");
  if (!norm || norm === "team" || norm === "organization") return null;
  const aliased = Object.prototype.hasOwnProperty.call(DOMAIN_ALIAS_MAP, norm)
    ? DOMAIN_ALIAS_MAP[norm]
    : resolveOperationalProjection(norm);
  if (!aliased) return null;
  return SHELL_DOMAIN_OVERRIDE_MAP[aliased] ?? aliased;
}

function resolveActiveDomainShellMenu(
  domainFromPath: string | null,
  projectionId?: string | null,
  departmentSlug?: string | null,
  accessibleDomains?: readonly string[]
): DomainShellWorkMenu | null {
  // An explicit workbench without a full menu keeps its own native navigation.
  // Never borrow another granted domain's menu for the current workbench.
  for (const selected of [domainFromPath, projectionId, departmentSlug]) {
    const resolved = resolveShellDomainId(selected);
    if (resolved) return domainShellWorkMenu(resolved);
  }
  const candidates = accessibleDomains ?? [];
  for (const candidate of candidates) {
    const resolved = resolveShellDomainId(candidate);
    if (resolved) {
      const menu = domainShellWorkMenu(resolved);
      if (menu) return menu;
    }
  }
  return null;
}

function BlueprintProfileMenu({ compact, pathname }: { compact: boolean; pathname: string }) {
  const { user, status, clearIdentity } = useAuthenticatedUser();
  const logoutIdentitySession = useDescopeSessionLogout();
  const [loggingOut, setLoggingOut] = useState(false);
  const [open, setOpen] = useState(false);
  // Pointer events on server-rendered Radix triggers are not replayed during
  // hydration. Advertise readiness only once this menu can handle the click.
  const [interactive, setInteractive] = useState(false);
  useEffect(() => setInteractive(true), []);

  const actorLabel =
    user?.name?.trim() ||
    user?.email ||
    (status === "loading" ? "Loading identity…" : "Account");

  async function handleSignOut() {
    if (loggingOut) return;
    setLoggingOut(true);
    try {
      await endSession();
      await logoutIdentitySession();
      clearIdentity();
      setOpen(false);
      navigateToSignIn();
    } catch (err) {
      console.error("Sign out error:", err);
      clearIdentity();
      setOpen(false);
      navigateToSignIn();
    } finally {
      setLoggingOut(false);
    }
  }

  const isProfileActive =
    pathname === "/workspace/profile" ||
    pathname === "/workspace/settings" ||
    pathname === "/profile/preferences" ||
    pathname === "/profile/security" ||
    pathname === "/personal/ai-memory" ||
    pathname === "/personal/connected-accounts";

  return (
    <DropdownMenu open={open} onOpenChange={(nextOpen) => { if (!loggingOut) setOpen(nextOpen); }}>
      <DropdownMenuTrigger asChild disabled={!interactive || loggingOut}>
        <button
          type="button"
          onClick={() => {
            if (!loggingOut) setOpen(true);
          }}
          aria-label={`Profile — ${actorLabel}`}
          className={cn(
            "flex w-full items-center gap-2.5 rounded-xl px-2.5 py-2 text-left text-white/80 transition-colors hover:bg-white/10 hover:text-white focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-white/30",
            isProfileActive && "bg-white/10 text-white font-medium",
            compact && "justify-center px-0"
          )}
        >
          <CircleUser className="size-5 shrink-0 text-slate-300" />
          {!compact && (
            <div className="min-w-0 flex-1 truncate">
              <span className="block truncate text-[13px] font-medium text-white">{actorLabel}</span>
              <span className="block truncate text-[11px] text-slate-400">{user?.email ?? "Signed in"}</span>
            </div>
          )}
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent
        side={compact ? "right" : "top"}
        align={compact ? "end" : "start"}
        sideOffset={10}
        className="w-64 border-slate-800 bg-[#0b1928] text-slate-200 shadow-2xl"
      >
        <DropdownMenuLabel className="flex flex-col gap-0.5 px-3 py-2 text-slate-400">
          <span className="truncate text-sm font-semibold text-white">{actorLabel}</span>
          {user?.email && <span className="truncate text-xs font-normal text-slate-400">{user.email}</span>}
        </DropdownMenuLabel>
        <DropdownMenuSeparator className="bg-slate-800" />

        {/* Sidebar IA v3 §3.9 — 9 Canonical Profile Entries */}
        <DropdownMenuItem asChild className="cursor-pointer focus:bg-white/10 focus:text-white">
          <Link href="/workspace/profile" onClick={() => setOpen(false)}>
            <CircleUser className="mr-2 size-4 text-slate-400" />
            <span>My Profile</span>
          </Link>
        </DropdownMenuItem>
        <DropdownMenuItem asChild className="cursor-pointer focus:bg-white/10 focus:text-white">
          <Link href="/profile/preferences" onClick={() => setOpen(false)}>
            <SlidersHorizontal className="mr-2 size-4 text-slate-400" />
            <span>Preferences</span>
          </Link>
        </DropdownMenuItem>
        <DropdownMenuItem asChild className="cursor-pointer focus:bg-white/10 focus:text-white">
          <Link href="/work/notifications" onClick={() => setOpen(false)}>
            <Bell className="mr-2 size-4 text-slate-400" />
            <span>Notifications</span>
          </Link>
        </DropdownMenuItem>
        <DropdownMenuItem asChild className="cursor-pointer focus:bg-white/10 focus:text-white">
          <Link href="/profile/security" onClick={() => setOpen(false)}>
            <Lock className="mr-2 size-4 text-slate-400" />
            <span>Security & Sessions</span>
          </Link>
        </DropdownMenuItem>
        <DropdownMenuItem asChild className="cursor-pointer focus:bg-white/10 focus:text-white">
          <Link href="/personal/ai-memory" onClick={() => setOpen(false)}>
            <Sparkles className="mr-2 size-4 text-slate-400" />
            <span>Personal AI & Memory Preferences</span>
          </Link>
        </DropdownMenuItem>
        <DropdownMenuItem asChild className="cursor-pointer focus:bg-white/10 focus:text-white">
          <Link href="/personal/connected-accounts" onClick={() => setOpen(false)}>
            <Cable className="mr-2 size-4 text-slate-400" />
            <span>Connected Accounts</span>
          </Link>
        </DropdownMenuItem>
        <DropdownMenuItem asChild className="cursor-pointer focus:bg-white/10 focus:text-white">
          <Link href="/admin/plan-usage" onClick={() => setOpen(false)}>
            <CircleDollarSign className="mr-2 size-4 text-slate-400" />
            <span>Plan & Usage</span>
          </Link>
        </DropdownMenuItem>
        <DropdownMenuItem asChild className="cursor-pointer focus:bg-white/10 focus:text-white">
          <Link href="/support" onClick={() => setOpen(false)}>
            <HelpCircle className="mr-2 size-4 text-slate-400" />
            <span>Help & Support</span>
          </Link>
        </DropdownMenuItem>
        <DropdownMenuSeparator className="bg-slate-800" />
        <DropdownMenuItem
          disabled={loggingOut}
          onSelect={(e) => {
            e.preventDefault();
            void handleSignOut();
          }}
          className="cursor-pointer text-red-400 focus:bg-red-500/20 focus:text-red-300"
        >
          <LogOut className="mr-2 size-4 text-red-400" />
          <span>{loggingOut ? "Signing out…" : "Sign Out"}</span>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

function BlueprintSidebarContent({
  compact,
  className,
  pathname,
  profile,
  profileState: _profileState,
  department,
  canAdminister: _canAdminister,
  navSummary,
  accessibleDomains,
}: {
  compact: boolean;
  className?: string;
  pathname: string;
  profile: any;
  profileState?: string;
  department: any;
  canAdminister: boolean;
  navSummary: any;
  accessibleDomains: readonly string[];
}) {
  const [workExpanded, setWorkExpanded] = useState(true);
  const [domainsExpanded, setDomainsExpanded] = useState(true);
  const [domainWorkToggle, setDomainWorkToggle] = useState<boolean | null>(null);
  const [teamToggle, setTeamToggle] = useState<boolean | null>(null);
  const [orgToggle, setOrgToggle] = useState<boolean | null>(null);
  const searchParams = useSearchParams();
  const currentTab = searchParams?.get("tab") || "agents";
  const isWorkActive = pathname.startsWith("/workspace/work") || pathname === "/workspace/my-work";
  const orgDomains = resolveAuthorizedDomainViews(accessibleDomains);

  const workPathSegments = pathname.startsWith("/workspace/work/")
    ? pathname.slice("/workspace/work/".length).split("/").filter(Boolean)
    : [];
  const domainFromPath = resolveShellDomainId(workPathSegments[0]);
  const workItems = domainFromPath && resolveShellDomainId(profile?.projectionId) !== domainFromPath
    ? [] : workNavItems(profile);
  function twinHref(tab?: string) {
    const params = new URLSearchParams();
    if (tab) params.set("tab", tab);
    return `/workspace/twin${params.size ? `?${params}` : ""}`;
  }
  const isDomainWorkRoute = Boolean(domainFromPath);
  const isTeamSubroute = isDomainWorkRoute && workPathSegments[1] === "team";
  const isOrgSubroute = isDomainWorkRoute && workPathSegments[1] === "organization";

  const activeDomainMenu = resolveActiveDomainShellMenu(
    domainFromPath,
    profile?.projectionId,
    department?.slug,
    accessibleDomains
  );

  const visibleDomainViews = (activeDomainMenu?.myWork ?? []).filter((view) => {
    const href = domainWorkRoute(activeDomainMenu!.domainId, view.id);
    const lowerLabel = view.label.toLowerCase();
    const conflictsWithOrgDomain = orgDomains.some(
      (d) => d.href === href || d.label.toLowerCase() === lowerLabel
    );
    const conflictsWithWorkItem = workItems.some(
      (w) => w.id !== "all-work" && w.id !== "inbox" && !w.planned &&
        (w.href === href || w.label.toLowerCase() === lowerLabel)
    );
    return !conflictsWithOrgDomain && !conflictsWithWorkItem;
  });

  const domainWorkViewsExpanded =
    domainWorkToggle ?? (isDomainWorkRoute && !isTeamSubroute && !isOrgSubroute);
  const teamViewsExpanded = teamToggle ?? isTeamSubroute;
  const orgViewsExpanded = orgToggle ?? isOrgSubroute;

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
        href="/workspace"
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

      <Link
        href="/platform/connector-marketplace"
        aria-label="Connect apps"
        title="Connect apps"
        className={cn("mb-2 flex min-h-10 items-center gap-2 rounded-lg border border-slate-600 px-3 py-2 text-sm font-medium text-white hover:bg-slate-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2", compact && "justify-center px-0")}
      >
        <Cable aria-hidden="true" className="size-4 shrink-0" />
        {!compact && <span>Connect apps</span>}
      </Link>

      {/* 2. Top Navigation Items: Home, Recents, Personal, Communications */}
      <nav aria-label="Primary Navigation" className="space-y-1 py-1">
        <BlueprintNavItem
          href="/workspace"
          label="Home"
          icon={Home}
          active={pathname === "/workspace" || pathname === "/workspace/home"}
          compact={compact}
        />
        <BlueprintCollapsibleNavItem
          href="/workspace/recents"
          label="Recents"
          icon={History}
          active={
            pathname === "/workspace/recents" ||
            pathname === "/workspace/inbox" ||
            pathname === "/workspace/tasks" ||
            pathname === "/workspace/queue" ||
            pathname === "/workspace/approvals" ||
            pathname === "/workspace/notifications" ||
            pathname === "/workspace/recent-work" ||
            pathname === "/workspace/favorites"
          }
          compact={compact}
          defaultExpanded={!isDomainWorkRoute}
        >
          <BlueprintSubNavItem
            href="/workspace/inbox"
            label="Inbox"
            icon={Inbox}
            active={pathname === "/workspace/inbox"}
            badge={navSummary?.unreadNotifications}
          />
          <BlueprintSubNavItem
            href="/workspace/tasks"
            label="Tasks"
            icon={ListTodo}
            active={pathname === "/workspace/tasks"}
            badge={navSummary?.openWork}
          />
          <BlueprintSubNavItem
            href="/workspace/queue"
            label="My Queue"
            icon={Target}
            active={pathname === "/workspace/queue"}
            badge={navSummary?.openWork}
          />
          <BlueprintSubNavItem
            href="/workspace/approvals"
            label="Approvals"
            icon={CheckSquare2}
            active={pathname === "/workspace/approvals"}
            badge={navSummary?.pendingApprovals}
          />
          <BlueprintSubNavItem
            href="/workspace/notifications"
            label="Notifications"
            icon={Bell}
            active={pathname === "/workspace/notifications"}
            badge={navSummary?.unreadNotifications}
          />
          <BlueprintSubNavItem
            href="/workspace/recent-work"
            label="Recent Work"
            icon={History}
            active={pathname === "/workspace/recent-work"}
          />
          <BlueprintSubNavItem
            href="/workspace/favorites"
            label="Favorites"
            icon={Star}
            active={pathname === "/workspace/favorites"}
          />
        </BlueprintCollapsibleNavItem>

        <BlueprintCollapsibleNavItem
          href="/workspace/personal"
          label="Personal"
          icon={UserRound}
          active={pathname === "/workspace/personal" || pathname.startsWith("/workspace/personal")}
          compact={compact}
          defaultExpanded={pathname.startsWith("/workspace/personal")}
        >
          <BlueprintSubNavItem
            href="/workspace/personal/notes"
            label="Notes"
            icon={NotebookPen}
            active={pathname === "/workspace/personal/notes"}
          />
          <BlueprintSubNavItem
            href="/workspace/personal/knowledge"
            label="Knowledge Base"
            icon={BookOpen}
            active={pathname === "/workspace/personal/knowledge"}
          />
          <BlueprintSubNavItem
            href="/workspace/personal/brainstorming"
            label="Brainstorming Sessions"
            icon={Layers3}
            active={pathname === "/workspace/personal/brainstorming"}
          />
          <BlueprintSubNavItem
            href="/workspace/personal/activity"
            label="Activity"
            icon={Activity}
            active={pathname === "/workspace/personal/activity"}
          />
        </BlueprintCollapsibleNavItem>

        <BlueprintCollapsibleNavItem
          href="/workspace/communications"
          label="Communications"
          icon={MessageSquare}
          active={pathname === "/workspace/communications" || pathname.startsWith("/workspace/communications")}
          compact={compact}
          defaultExpanded={pathname.startsWith("/workspace/communications")}
        >
          <BlueprintSubNavItem
            href="/workspace/communications/activity"
            label="Activity Feed"
            icon={Activity}
            active={pathname === "/workspace/communications/activity"}
          />
          <BlueprintSubNavItem
            href="/workspace/communications/email"
            label="Email"
            icon={Mail}
            active={pathname === "/workspace/communications/email"}
          />
          <BlueprintSubNavItem
            href="/workspace/communications/calendar"
            label="Calendar"
            icon={CalendarDays}
            active={pathname === "/workspace/communications/calendar"}
          />
          <BlueprintSubNavItem
            href="/workspace/communications/meetings"
            label="Meetings"
            icon={UsersRound}
            active={pathname === "/workspace/communications/meetings"}
          />
          <BlueprintSubNavItem
            href="/workspace/communications/chat"
            label="Chat"
            icon={MessageCircle}
            active={pathname === "/workspace/communications/chat"}
          />
          <BlueprintSubNavItem
            href="/workspace/communications/calls"
            label="Calls"
            icon={Phone}
            active={pathname === "/workspace/communications/calls"}
          />
          <BlueprintSubNavItem
            href="/workspace/communications/documents"
            label="Documents Shared"
            icon={FileText}
            active={pathname === "/workspace/communications/documents"}
          />
        </BlueprintCollapsibleNavItem>

        {/* 3. Active Group Card: My Work */}
        {compact ? (
          <Link
            href="/workspace/work"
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
          <div className="my-2 rounded-2xl bg-[#174ba9] p-2 text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.28),0_16px_28px_-18px_rgba(0,0,0,0.7)]">
            {/* Header: Briefcase + My Work + Chevron */}
            <div className="flex items-center justify-between px-1 py-1">
              <Link
                href="/workspace/work"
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

            {/* Subitems: My Team, Organization, Domain Work Views & Authorized Domain Views */}
            {workExpanded && (
              <div className="pt-2 pl-4 space-y-1">
                <div>
                  <div className="flex items-center justify-between">
                    <Link
                      href="/workspace/work/team"
                      className={cn(
                        "flex flex-1 items-center gap-2.5 px-2.5 py-1.5 rounded-lg text-[13px] font-medium transition-colors",
                        pathname === "/workspace/work/team" || pathname === "/workspace/my-work" || isTeamSubroute
                          ? "bg-white/20 text-white font-semibold"
                          : "text-white/85 hover:text-white hover:bg-white/10"
                      )}
                    >
                      <UsersRound className="size-4 shrink-0" />
                      <span>My Team</span>
                    </Link>
                    {activeDomainMenu && (
                      <button
                        type="button"
                        onClick={() => setTeamToggle(!teamViewsExpanded)}
                        className="p-1 rounded hover:bg-white/10 text-white/80"
                        aria-label={teamViewsExpanded ? "Collapse My Team Views" : "Expand My Team Views"}
                      >
                        <ChevronDown
                          className={cn("size-3.5 transition-transform", !teamViewsExpanded && "-rotate-90")}
                        />
                      </button>
                    )}
                  </div>
                  {teamViewsExpanded && activeDomainMenu && (
                    <div className="pl-3 mt-0.5 space-y-0.5 border-l border-white/15 ml-3" data-testid="domain-team-views-tree">
                      {activeDomainMenu.myTeam.map((view) => {
                        const href = domainTeamRoute(activeDomainMenu.domainId, view.id);
                        const isViewActive = pathname === href;
                        return (
                          <Link
                            key={view.id}
                            href={href}
                            aria-current={isViewActive ? "page" : undefined}
                            className={cn(
                              "flex items-center gap-2 px-2 py-1 rounded-lg text-[12.5px] transition-colors",
                              isViewActive
                                ? "bg-white/20 text-white font-semibold"
                                : "text-white/80 hover:text-white hover:bg-white/10"
                            )}
                          >
                            <span
                              className={cn(
                                "size-1.5 rounded-full shrink-0",
                                isViewActive ? "bg-white" : "bg-white/60"
                              )}
                            />
                            <span className="truncate">{view.label}</span>
                          </Link>
                        );
                      })}
                    </div>
                  )}
                </div>

                <div>
                  <div className="flex items-center justify-between">
                    <Link
                      href="/workspace/work/organization"
                      className={cn(
                        "flex flex-1 items-center gap-2.5 px-2.5 py-1.5 rounded-lg text-[13px] font-medium transition-colors",
                        pathname === "/workspace/work/organization" || isOrgSubroute
                          ? "bg-white/20 text-white font-semibold"
                          : "text-white/85 hover:text-white hover:bg-white/10"
                      )}
                    >
                      <Building2 className="size-4 shrink-0" />
                      <span>Organization</span>
                    </Link>
                    {activeDomainMenu && (
                      <button
                        type="button"
                        onClick={() => setOrgToggle(!orgViewsExpanded)}
                        className="p-1 rounded hover:bg-white/10 text-white/80"
                        aria-label={orgViewsExpanded ? "Collapse Organization Views" : "Expand Organization Views"}
                      >
                        <ChevronDown
                          className={cn("size-3.5 transition-transform", !orgViewsExpanded && "-rotate-90")}
                        />
                      </button>
                    )}
                  </div>
                  {orgViewsExpanded && activeDomainMenu && (
                    <div className="pl-3 mt-0.5 space-y-0.5 border-l border-white/15 ml-3" data-testid="domain-org-views-tree">
                      {activeDomainMenu.myOrganization.map((view) => {
                        const href = domainOrganizationRoute(activeDomainMenu.domainId, view.id);
                        const isViewActive = pathname === href;
                        return (
                          <Link
                            key={view.id}
                            href={href}
                            aria-current={isViewActive ? "page" : undefined}
                            className={cn(
                              "flex items-center gap-2 px-2 py-1 rounded-lg text-[12.5px] transition-colors",
                              isViewActive
                                ? "bg-white/20 text-white font-semibold"
                                : "text-white/80 hover:text-white hover:bg-white/10"
                            )}
                          >
                            <span
                              className={cn(
                                "size-1.5 rounded-full shrink-0",
                                isViewActive ? "bg-white" : "bg-white/60"
                              )}
                            />
                            <span className="truncate">{view.label}</span>
                          </Link>
                        );
                      })}
                    </div>
                  )}
                </div>

                {/* Curated Active Domain Views (Full-Parity v2: 22–25 views per domain) */}
                {activeDomainMenu && (
                  <div className="pt-1.5 mt-1 border-t border-white/10" data-testid="domain-work-views-tree">
                    <div className="flex items-center justify-between px-2.5 py-1 text-white/80 hover:text-white">
                      <span className="text-[11px] font-semibold uppercase tracking-wider text-white/75 truncate">
                        Domain Views ({visibleDomainViews.length})
                      </span>
                      <button
                        type="button"
                        onClick={() => setDomainWorkToggle(!domainWorkViewsExpanded)}
                        className="p-1 rounded hover:bg-white/10 text-white/80"
                        aria-label={domainWorkViewsExpanded ? "Collapse Domain Work Views" : "Expand Domain Work Views"}
                      >
                        <ChevronDown
                          className={cn("size-3.5 transition-transform", !domainWorkViewsExpanded && "-rotate-90")}
                        />
                      </button>
                    </div>
                    {domainWorkViewsExpanded && (
                      <div className="pl-2 space-y-0.5 mt-0.5">
                        {visibleDomainViews
                          .map((view) => {
                            const href = domainWorkRoute(activeDomainMenu.domainId, view.id);
                            const isViewActive =
                              pathname === href ||
                              (isDomainWorkRoute &&
                                !isTeamSubroute &&
                                !isOrgSubroute &&
                                workPathSegments[1]?.toLowerCase() === view.id.toLowerCase());
                            return (
                              <Link
                                key={view.id}
                                href={href}
                                aria-current={isViewActive ? "page" : undefined}
                                className={cn(
                                  "flex items-center gap-2.5 px-2 py-1 rounded-lg text-[13px] transition-colors",
                                  isViewActive
                                    ? "bg-white/20 text-white font-semibold"
                                    : "text-white/80 hover:text-white hover:bg-white/10"
                                )}
                              >
                                <span
                                  className={cn(
                                    "size-1.5 rounded-full ml-1 mr-1 shrink-0",
                                    isViewActive ? "bg-white" : "bg-white/70"
                                  )}
                                />
                                <span className="truncate">{view.label}</span>
                              </Link>
                            );
                          })}
                      </div>
                    )}
                  </div>
                )}

                {/* Collapsible Authorized Domain Views Tree (R5.2) */}
                <div className="pt-1.5 mt-1 border-t border-white/10" data-testid="authorized-domain-views-tree">
                  <div className="flex items-center justify-between px-2.5 py-1 text-white/80 hover:text-white">
                    <div className="flex items-center gap-2">
                      <Layers className="size-3.5 text-white/70 shrink-0" />
                      <span className="text-[11px] font-semibold uppercase tracking-wider text-white/70">
                        Authorized Domain Views
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setDomainsExpanded((v) => !v)}
                      className="p-1 rounded hover:bg-white/10 text-white/80"
                      aria-label={domainsExpanded ? "Collapse Authorized Domain Views" : "Expand Authorized Domain Views"}
                    >
                      <ChevronDown
                        className={cn("size-3.5 transition-transform", !domainsExpanded && "-rotate-90")}
                      />
                    </button>
                  </div>

                  {domainsExpanded && (
                    <div className="pl-2 space-y-0.5 mt-0.5">
                      {orgDomains.map((domain) => {
                        const isDomainActive =
                          pathname === domain.href ||
                          pathname.startsWith(`/workspace/work/${domain.id}`) ||
                          (domain.id === "founder" && pathname.startsWith("/workspace/work/founderops")) ||
                          (domain.id === "customer-success" && pathname.startsWith("/workspace/work/account-success"));

                        return (
                          <Link
                            key={domain.id}
                            href={domain.href}
                            className={cn(
                              "flex items-center gap-2.5 px-2 py-1 rounded-lg text-[13px] transition-colors",
                              isDomainActive
                                ? "bg-white/20 text-white font-semibold"
                                : "text-white/80 hover:text-white hover:bg-white/10"
                            )}
                          >
                            <span
                              className={cn(
                                "size-1.5 rounded-full ml-1 mr-1 shrink-0",
                                isDomainActive ? "bg-white" : "bg-white/70"
                              )}
                            />
                            <span className="truncate">{domain.label}</span>
                          </Link>
                        );
                      })}

                      {/* Role-governed Authorized Domain Views (derived from onboarding work profile) */}
                      {workItems
                        .filter(
                          (item) =>
                            item.id !== "all-work" &&
                            item.id !== "inbox" &&
                            !item.planned &&
                            !orgDomains.some(
                              (domain) =>
                                domain.id === item.id ||
                                domain.href === item.href ||
                                domain.label.toLowerCase() === item.label.toLowerCase() ||
                                (Object.prototype.hasOwnProperty.call(DOMAIN_ALIAS_MAP, item.id) &&
                                  domain.id === DOMAIN_ALIAS_MAP[item.id])
                            )
                        )
                        .map((item) => (
                          <Link
                            key={item.id}
                            href={item.href}
                            className={cn(
                              "flex items-center gap-2.5 px-2 py-1 rounded-lg text-[13px] transition-colors",
                              pathname === item.href
                                ? "bg-white/20 text-white font-semibold"
                                : "text-white/80 hover:text-white hover:bg-white/10"
                            )}
                          >
                            <span className="size-1.5 rounded-full bg-white/70 ml-1 mr-1 shrink-0" />
                            <span className="truncate">{item.label}</span>
                          </Link>
                        ))}
                    </div>
                  )}
                </div>

              </div>
            )}
          </div>
        )}

        {/* 4. Lower Navigation Items: My Twin, Platform, Admin */}
        <BlueprintCollapsibleNavItem
          href={twinHref()}
          label="My Twin"
          icon={Sparkles}
          active={pathname === "/workspace/twin" || pathname.startsWith("/workspace/twin")}
          compact={compact}
          defaultExpanded={pathname.startsWith("/workspace/twin")}
        >
          <BlueprintSubNavItem
            href={twinHref("agents")}
            label="Agents"
            icon={Bot}
            active={pathname === "/workspace/twin" && (currentTab === "agents" || currentTab === "agent-fleet")}
          />
          <BlueprintSubNavItem
            href={twinHref("ai-models")}
            label="AI Models"
            icon={Cpu}
            active={pathname === "/workspace/twin" && currentTab === "ai-models"}
          />
          <BlueprintSubNavItem
            href={twinHref("knowledge")}
            label="Knowledge"
            icon={BookOpen}
            active={pathname === "/workspace/twin" && (currentTab === "knowledge" || currentTab === "host-estate")}
          />
          <BlueprintSubNavItem
            href={twinHref("connected")}
            label="Connected Estate"
            icon={Globe}
            active={pathname === "/workspace/twin" && currentTab === "connected"}
          />
          <BlueprintSubNavItem
            href={twinHref("mcp")}
            label="MCP Tools"
            icon={Boxes}
            active={pathname === "/workspace/twin" && (currentTab === "mcp" || currentTab === "capabilities-mcp")}
          />
          <BlueprintSubNavItem
            href={twinHref("workflows")}
            label="Workflows"
            icon={Workflow}
            active={pathname === "/workspace/twin" && (currentTab === "workflows" || currentTab === "active-work")}
          />
          <BlueprintSubNavItem
            href={twinHref("automation")}
            label="Automation"
            icon={Zap}
            active={pathname === "/workspace/twin" && currentTab === "automation"}
          />
          <BlueprintSubNavItem
            href={twinHref("memory")}
            label="Memory"
            icon={Database}
            active={pathname === "/workspace/twin" && currentTab === "memory"}
          />
          <BlueprintSubNavItem
            href={twinHref("continuity")}
            label="Continuity"
            icon={RefreshCw}
            active={pathname === "/workspace/twin" && (currentTab === "continuity" || currentTab === "memory-continuity")}
          />
          <BlueprintSubNavItem
            href={twinHref("capability")}
            label="Capabilities"
            icon={Layers3}
            active={pathname === "/workspace/twin" && currentTab === "capability"}
          />
          <BlueprintSubNavItem
            href={twinHref("governance")}
            label="Governance"
            icon={Lock}
            active={pathname === "/workspace/twin" && currentTab === "governance"}
          />
          <BlueprintSubNavItem
            href={twinHref("api-keys")}
            label="API Keys"
            icon={Key}
            active={pathname === "/workspace/twin" && currentTab === "api-keys"}
          />
          <BlueprintSubNavItem
            href={twinHref("skills")}
            label="Skills"
            icon={Sparkles}
            active={pathname === "/workspace/twin" && currentTab === "skills"}
          />
          <BlueprintSubNavItem
            href={twinHref("plugins")}
            label="Plugins"
            icon={Puzzle}
            active={pathname === "/workspace/twin" && currentTab === "plugins"}
          />
          <BlueprintSubNavItem
            href={twinHref("proposals")}
            label="Proposals"
            icon={FileText}
            active={pathname === "/workspace/twin" && currentTab === "proposals"}
          />
          <BlueprintSubNavItem
            href={twinHref("executions")}
            label="Executions"
            icon={Play}
            active={pathname === "/workspace/twin" && currentTab === "executions"}
          />
          <BlueprintSubNavItem
            href={twinHref("handoff")}
            label="Handoff"
            icon={Send}
            active={pathname === "/workspace/twin" && currentTab === "handoff"}
          />
        </BlueprintCollapsibleNavItem>

        <BlueprintCollapsibleNavItem
          href="/platform"
          label="Platform"
          icon={Network}
          active={pathname === "/platform" || pathname.startsWith("/platform")}
          compact={compact}
          defaultExpanded={pathname.startsWith("/platform")}
        >
          <BlueprintSubNavItem
            href="/platform/integration-manager"
            label="Integrations Manager"
            icon={GitMerge}
            active={pathname === "/platform/integration-manager"}
          />
          <BlueprintSubNavItem
            href="/platform/connector-marketplace"
            label="Connector Marketplace"
            icon={Globe}
            active={pathname === "/platform/connector-marketplace"}
          />
          <BlueprintSubNavItem
            href="/platform/activation-hub"
            label="Activation Hub"
            icon={Zap}
            active={pathname === "/platform/activation-hub"}
          />
          <BlueprintSubNavItem
            href="/platform/capability-manager"
            label="Capability Manager"
            icon={Layers3}
            active={pathname === "/platform/capability-manager"}
          />
          <BlueprintSubNavItem
            href="/platform/pipelines"
            label="Pipelines"
            icon={GitMerge}
            active={pathname === "/platform/pipelines"}
          />
          <BlueprintSubNavItem
            href="/platform/observability"
            label="Observability"
            icon={BarChart3}
            active={pathname === "/platform/observability"}
          />
        </BlueprintCollapsibleNavItem>

        <BlueprintCollapsibleNavItem
          href="/admin"
          label="Admin"
          icon={ShieldCheck}
          active={pathname === "/admin" || pathname.startsWith("/admin")}
          compact={compact}
          defaultExpanded={pathname.startsWith("/admin")}
        >
          <BlueprintSubNavItem
            href="/admin/organizations"
            label="Organizations"
            icon={Building2}
            active={pathname === "/admin/organizations"}
          />
          <BlueprintSubNavItem
            href="/admin/users"
            label="Users"
            icon={UserRound}
            active={pathname === "/admin/users"}
          />
          <BlueprintSubNavItem
            href="/admin/roles"
            label="Roles"
            icon={UserCog}
            active={pathname === "/admin/roles"}
          />
          <BlueprintSubNavItem
            href="/admin/permissions"
            label="Permissions"
            icon={ShieldCheck}
            active={pathname === "/admin/permissions"}
          />
          <BlueprintSubNavItem
            href="/admin/audit"
            label="Audit"
            icon={FileText}
            active={pathname === "/admin/audit"}
          />
          <BlueprintSubNavItem
            href="/admin/billing"
            label="Billing"
            icon={CreditCard}
            active={pathname === "/admin/billing" || pathname === "/admin/plan-usage"}
          />
          <BlueprintSubNavItem
            href="/admin/deployments"
            label="Deployments"
            icon={Rocket}
            active={pathname === "/admin/deployments"}
          />
          <BlueprintSubNavItem
            href="/admin/security"
            label="Security"
            icon={Lock}
            active={pathname === "/admin/security"}
          />
        </BlueprintCollapsibleNavItem>
      </nav>

      {/* 5. Bottom Separator + Profile */}
      <div className="border-t border-slate-800/80 my-2 mt-auto" role="separator" />

      <BlueprintProfileMenu compact={compact} pathname={pathname} />
    </div>
  );
}

/* ─── Main sidebar ───────────────────────────────────────────────── */

export function IASidebar({
  compact = false,
  className,
  variant = "blueprint",
}: {
  compact?: boolean;
  className?: string;
  variant?: "blueprint" | "legacy";
}) {
  const pathname = usePathname();
  const { department, profile, profileState } = useDepartment();
  const { user: authUser, status: authStatus } = useAuthenticatedUser();
  const canAdminister = authStatus === "authenticated" && (authUser?.membershipRole === "owner" || authUser?.membershipRole === "admin");
  const navSummary = useWorkbenchNavSummary();

  if (variant === "blueprint") {
    return (
      <BlueprintSidebarContent
        compact={compact}
        className={className}
        pathname={pathname}
        profile={profile}
        profileState={profileState}
        department={department}
        canAdminister={canAdminister}
        navSummary={navSummary}
        accessibleDomains={authUser?.accessibleDomains ?? []}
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
            <p className="text-[11px] text-white/60">by Spine InnovTech</p>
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
                        active={pathname === item.href}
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
                    active={pathname === "/workspace/my-work" || pathname.startsWith("/workspace/work/")}
                    initiallyOpen
                  >
                    {workItems.map((item) => (
                      <ProfileLink
                        key={item.id}
                        href={item.href}
                        label={item.label}
                        active={pathname === item.href}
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
                    active={items.some((item) => pathname === item.href)}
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
                  active={group.items.some((item) => item.href === pathname)}
                  initiallyOpen={group.id === "my-work"}
                >
                  {group.items.map((item) => (
                    <ProfileLink
                      key={item.id}
                      href={item.href}
                      label={item.label}
                      active={pathname === item.href}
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
