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
import {
  WORKBENCH_SHELL,
  composeWorkMenu,
  type ResolvedProjectionProfile,
  type ShellGroup,
  type ShellGroupId,
  type ShellItem,
} from "@spineworkspace/workbench-config";
import { SpineLogo } from "@/components/brand/spine-logo";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { clearSession } from "@/lib/spineworkspace/auth";
import { ChevronsUpDown, CircleHelp, LayoutDashboard, LogOut, Moon, Monitor, SlidersHorizontal, Sun } from "lucide-react";
import { useRouter } from "next/navigation";
import { useDepartment } from "@/components/providers/department-provider";
import { useAuthenticatedUser, userInitials } from "@/lib/hooks/use-authenticated-user";
import { useWorkbenchNavSummary } from "@/lib/hooks/use-nav-summary";
import { hasRuntimeDomainView } from "@/components/l1/domain-view-runtime-index";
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
      (viewId && hasRuntimeDomainView(projectionId, viewId)) ||
      hasRuntimeDomainView(projectionId, path)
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

/* ─── Main sidebar ───────────────────────────────────────────────── */

type ThemeChoice = "light" | "dark" | "system";

function applyTheme(choice: ThemeChoice) {
  const root = document.documentElement;
  const dark =
    choice === "dark" || (choice === "system" && window.matchMedia("(prefers-color-scheme: dark)").matches);
  root.classList.toggle("dark", dark);
  try {
    localStorage.setItem("iw-theme", choice);
  } catch {
    /* storage unavailable */
  }
}

export function IASidebar({ compact = false, className }: { compact?: boolean; className?: string }) {
  const pathname = usePathname();
  const { department, profile, profileState } = useDepartment();
  const { user: authUser, status: authStatus } = useAuthenticatedUser();
  const router = useRouter();
  const navSummary = useWorkbenchNavSummary();
  const badgeFor = (id: string): number | undefined => {
    if (!navSummary) return undefined;
    if (id === "approvals") return navSummary.pendingApprovals;
    if (id === "notifications") return navSummary.unreadNotifications;
    if (id === "queue") return navSummary.openWork;
    return undefined;
  };
  const actorName = authUser?.name ?? authUser?.email ?? null;
  const actorLabel =
    actorName ??
    (authStatus === "loading"
      ? "…"
      : authStatus === "unavailable"
        ? "Identity unavailable"
        : "Signed-out session");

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

        <nav aria-label="Workspace sections" className="space-y-3">
          {WORKBENCH_SHELL.map((group) => {
            if (group.id === "home") {
              return (
                <section key={group.id} aria-label="Home">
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
              );
            }

            if (group.id === "work") {
              // Adaptive group: Base Work is always present (universal entry);
              // the domain package (resolver-composed workMenu) follows it.
              const workItems = workNavItems(profile);
              return (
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
              );
            }

            if (group.sections) {
              const items = group.id === "platform" ? PLATFORM_ITEMS : ADMIN_ITEMS;
              return (
                <NavigationSection
                  key={`${group.id}:${pathname}`}
                  label={group.label}
                  icon={GROUP_ICONS[group.id]}
                  compact={compact}
                  active={items.some((item) => pathname === item.href)}
                >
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
              );
            }

            return (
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
            );
          })}
          </nav>
      </div>

      {/* Footer — signed-in identity card with profile menu */}
      <div className={cn("border-t border-sidebar-border", compact ? "px-2 py-3" : "mx-3 mb-3 mt-auto")}>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            {compact ? (
              <button
                type="button"
                aria-label={`Account menu — ${actorLabel}`}
                title={actorLabel}
                className="mx-auto flex size-8 items-center justify-center rounded-full bg-sidebar-accent text-[11px] font-semibold text-sidebar-accent-foreground transition-colors hover:bg-sidebar-accent/80"
              >
                {userInitials(authUser, "·")}
              </button>
            ) : (
              <button
                type="button"
                aria-label={`Account menu — ${actorLabel}`}
                className="flex w-full items-center gap-3 rounded-lg px-2 py-3 text-left transition-colors hover:bg-sidebar-accent/40"
              >
                <span
                  aria-hidden="true"
                  className="flex size-9 shrink-0 items-center justify-center rounded-full bg-sidebar-accent text-[12px] font-semibold text-sidebar-accent-foreground"
                >
                  {userInitials(authUser, "·")}
                </span>
                <span className="min-w-0 flex-1">
                  <p className="truncate text-[13px] font-semibold text-sidebar-accent-foreground">
                    {actorLabel}
                  </p>
                  <p className="truncate text-[11px] text-sidebar-foreground/70">
                    {department?.name ?? (profile?.projectionId ? `${profile.projectionId} projection` : "Personal workspace")}
                  </p>
                </span>
                <ChevronsUpDown className="size-3.5 shrink-0 text-sidebar-foreground/50" aria-hidden="true" />
              </button>
            )}
          </DropdownMenuTrigger>
          <DropdownMenuContent
            side={compact ? "right" : "top"}
            align={compact ? "start" : "start"}
            sideOffset={8}
            className="w-60"
          >
            <DropdownMenuLabel className="flex flex-col gap-0.5">
              <span className="truncate text-sm font-semibold">{actorLabel}</span>
              {authUser?.email ? (
                <span className="truncate text-xs font-normal text-muted-foreground">{authUser.email}</span>
              ) : null}
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem onSelect={() => router.push("/workspace/home")}>
              <LayoutDashboard className="mr-2 size-4" aria-hidden="true" />
              Dashboard
            </DropdownMenuItem>
            <DropdownMenuItem onSelect={() => router.push("/workspace/settings")}>
              <SlidersHorizontal className="mr-2 size-4" aria-hidden="true" />
              My Settings
            </DropdownMenuItem>
            <DropdownMenuSub>
              <DropdownMenuSubTrigger>
                <Sun className="mr-2 size-4" aria-hidden="true" />
                Appearance
              </DropdownMenuSubTrigger>
              <DropdownMenuSubContent>
                <DropdownMenuItem onSelect={() => applyTheme("light")}>
                  <Sun className="mr-2 size-4" aria-hidden="true" />
                  Light
                </DropdownMenuItem>
                <DropdownMenuItem onSelect={() => applyTheme("dark")}>
                  <Moon className="mr-2 size-4" aria-hidden="true" />
                  Dark
                </DropdownMenuItem>
                <DropdownMenuItem onSelect={() => applyTheme("system")}>
                  <Monitor className="mr-2 size-4" aria-hidden="true" />
                  System
                </DropdownMenuItem>
              </DropdownMenuSubContent>
            </DropdownMenuSub>
            <DropdownMenuItem onSelect={() => router.push("/workspace/personal")}>
              <CircleHelp className="mr-2 size-4" aria-hidden="true" />
              Help
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              variant="destructive"
              onSelect={() => {
                clearSession();
                router.push("/login");
              }}
            >
              <LogOut className="mr-2 size-4" aria-hidden="true" />
              Log Out
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </div>
  );
}
