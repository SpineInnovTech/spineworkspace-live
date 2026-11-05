"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import {
  Activity,
  Boxes,
  Building2,
  ChevronDown,
  Code2,
  Cpu,
  CreditCard,
  Database,
  Gauge,
  GitBranch,
  HardDrive,
  KeyRound,
  Layers,
  LayoutDashboard,
  Network,
  PlayCircle,
  Puzzle,
  RefreshCw,
  ScrollText,
  Server,
  Settings,
  ShieldAlert,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  Store,
  Users,
  X,
  Zap,
} from "lucide-react";
import { LogoPrimary, cn } from "@spineworkspace/design-system";

import { CUSTOMER_NAV_GROUPS, visibleGroupsForRole } from "@/lib/navigation-catalog";
import { useBoardActor, type BoardApiError } from "@/lib/board-client";

const iconMap: Record<string, React.ComponentType<{ className?: string }>> = {
  overview: LayoutDashboard,
  connections: Network,
  marketplace: Store,
  hosts: Server,
  activation: Sparkles,
  configuration: SlidersHorizontal,
  capabilities: Cpu,
  extensions: Puzzle,
  context: Layers,
  "context-sources": Database,
  "context-mappings": GitBranch,
  "context-quality": Gauge,
  knowledge: Database,
  memory: HardDrive,
  automations: Zap,
  pipelines: GitBranch,
  runs: PlayCircle,
  governance: ShieldCheck,
  audit: ScrollText,
  organization: Building2,
  workspaces: Boxes,
  members: Users,
  roles: KeyRound,
  security: ShieldAlert,
  settings: Settings,
  developer: Code2,
  usage: Gauge,
  billing: CreditCard,
  adaptation: RefreshCw,
  health: Activity,
};

interface AuthorizedSidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

function SidebarSkeleton() {
  return (
    <div className="flex flex-col gap-3 p-3" aria-hidden>
      {[1, 2, 3].map((group) => (
        <div key={group} className="space-y-2">
          <div className="h-3 w-20 animate-pulse rounded bg-muted" />
          <div className="h-7 animate-pulse rounded bg-muted/60" />
          <div className="h-7 animate-pulse rounded bg-muted/60" />
        </div>
      ))}
    </div>
  );
}

function SidebarMessage({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-2 p-4 text-center">
      {children}
    </div>
  );
}

export function AuthorizedSidebar({ isOpen, onClose }: AuthorizedSidebarProps) {
  const pathname = usePathname();
  const { data: actor, error: actorError, isLoading: actorLoading } = useBoardActor();
  const [openGroups, setOpenGroups] = useState<Record<string, boolean>>(() =>
    Object.fromEntries(CUSTOMER_NAV_GROUPS.map((group) => [group.id, group.defaultOpen]))
  );
  const toggleGroup = (groupId: string) =>
    setOpenGroups((previous) => ({ ...previous, [groupId]: !previous[groupId] }));

  const actorStatus = (actorError as BoardApiError | undefined)?.status;
  const discoveryState: "loading" | "ready" | "unauthenticated" | "no-membership" | "error" =
    actorLoading
      ? "loading"
      : actor
        ? "ready"
        : actorStatus === 401
          ? "unauthenticated"
          : actorStatus === 403
            ? "no-membership"
            : "error";

  const role = actor?.role ?? "guest";
  const groups = actor ? visibleGroupsForRole(CUSTOMER_NAV_GROUPS, role) : [];

  return (
    <aside
      id="platform-navigation"
      aria-label="Primary navigation"
      className={cn(
        "fixed top-0 left-0 z-40 flex h-dvh w-72 shrink-0 flex-col border-r border-border bg-card md:relative",
        isOpen ? "flex" : "hidden md:flex"
      )}
    >
      <div className="flex h-14 shrink-0 items-center gap-2 border-b border-border px-4">
        <LogoPrimary size="sm" aria-label="SpineWorkspace" />
        <span className="rounded bg-muted px-1 py-0.5 font-mono text-[9px] uppercase tracking-wider text-muted-foreground">
          Platform
        </span>
        <button
          type="button"
          onClick={onClose}
          className="ml-auto rounded-md p-2 text-muted-foreground hover:bg-accent hover:text-foreground md:hidden"
          aria-label="Close navigation"
        >
          <X className="size-4" aria-hidden />
        </button>
      </div>

      {actor ? (
        <div className="border-b border-border px-4 py-3">
          <p className="truncate font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
            {actor.tenantId}
          </p>
          <p className="mt-0.5 truncate font-mono text-[10px] text-muted-foreground/80">
            {actor.workspaceId}
          </p>
        </div>
      ) : null}

      <nav className="flex flex-1 flex-col overflow-y-auto p-3" aria-label="Platform navigation">
        {discoveryState === "loading" ? <SidebarSkeleton /> : null}

        {discoveryState === "unauthenticated" ? (
          <SidebarMessage>
            <p className="text-sm text-muted-foreground">
              Sign in to see your workspace navigation.
            </p>
            <Link
              href="/api/auth/login"
              className="rounded-md bg-primary px-3 py-1.5 text-xs font-medium text-primary-foreground hover:bg-primary/90"
            >
              Sign in
            </Link>
          </SidebarMessage>
        ) : null}

        {discoveryState === "no-membership" ? (
          <SidebarMessage>
            <p className="text-sm text-muted-foreground">
              No workspace membership found for this account.
            </p>
            <p className="text-xs text-muted-foreground/80">
              Contact your administrator to be added to a workspace.
            </p>
          </SidebarMessage>
        ) : null}

        {discoveryState === "error" ? (
          <SidebarMessage>
            <p className="text-sm text-muted-foreground">Could not load navigation.</p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="rounded-md border border-border px-3 py-1.5 text-xs text-foreground hover:bg-accent"
            >
              Retry
            </button>
          </SidebarMessage>
        ) : null}

        {discoveryState === "ready"
          ? groups.map((group) => {
              const isOpen = openGroups[group.id] ?? group.defaultOpen;
              return (
                <div key={group.id} className="flex flex-col gap-0.5">
                  <button
                    type="button"
                    onClick={() => toggleGroup(group.id)}
                    aria-expanded={isOpen}
                    className="flex w-full items-center justify-between px-2 pb-1 pt-2 font-mono text-[10px] uppercase tracking-widest text-muted-foreground hover:text-foreground"
                  >
                    <span>{group.label}</span>
                    <ChevronDown
                      className={cn(
                        "size-3.5 shrink-0 transition-transform",
                        isOpen && "rotate-180"
                      )}
                      aria-hidden
                    />
                  </button>
                  {isOpen ? (
                    <div className="flex flex-col gap-0.5 pl-1">
                      {group.destinations.map((destination) => {
                        const Icon = iconMap[destination.id] ?? LayoutDashboard;
                        const isActive =
                          pathname === destination.route ||
                          pathname.startsWith(`${destination.route}/`);
                        return (
                          <Link
                            key={destination.id}
                            href={destination.route}
                            onClick={onClose}
                            aria-current={isActive ? "page" : undefined}
                            title={destination.description}
                            className={cn(
                              "flex items-center gap-2.5 rounded-md px-2 py-1.5 text-sm transition-colors",
                              isActive
                                ? "bg-primary/10 font-medium text-primary"
                                : "text-muted-foreground hover:bg-accent hover:text-foreground"
                            )}
                          >
                            <Icon className="size-4 shrink-0" aria-hidden />
                            <span className="flex-1 truncate">{destination.label}</span>
                          </Link>
                        );
                      })}
                    </div>
                  ) : null}
                </div>
              );
            })
          : null}
      </nav>

      {actor ? (
        <div className="border-t border-border p-3">
          <div className="flex items-center gap-2.5 rounded-md px-2 py-1.5">
            <div className="flex size-8 shrink-0 items-center justify-center rounded-full bg-primary/10 text-[11px] font-medium text-primary">
              {actor.userId.slice(0, 2).toUpperCase()}
            </div>
            <div className="min-w-0">
              <p className="truncate text-xs font-medium text-foreground">{actor.userId}</p>
              <p className="truncate font-mono text-[10px] capitalize text-muted-foreground">
                {role}
              </p>
            </div>
          </div>
        </div>
      ) : null}
    </aside>
  );
}
