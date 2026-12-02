"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import {
  Activity,
  Bot,
  Boxes,
  Building2,
  ChevronDown,
  Cloud,
  Cpu,
  CreditCard,
  Database,
  Gauge,
  GitBranch,
  Globe,
  HardDrive,
  Key,
  KeyRound,
  LayoutDashboard,
  ListChecks,
  Lock,
  MessageSquare,
  Network,
  PanelsTopLeft,
  PlugZap,
  Rocket,
  ScrollText,
  Settings,
  Shield,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Server,
  Users,
  Workflow,
  Wrench,
  X,
  Zap,
} from "lucide-react";
import {
  Button,
  LogoPrimaryInline,
  PlatformBadge,
} from "@spineworkspace/design-system/primitives";
import { CUSTOMER_NAV_GROUPS, visibleGroupsForRole } from "@/lib/navigation-catalog";
import { workspaceLoginHref } from "@/lib/runtime-url-bindings";
import type { WorkspaceDiscoveryProjection } from "@spineworkspace/projection-contracts";

const iconMap: Record<string, React.ComponentType<{ className?: string }>> = {
  overview: LayoutDashboard,
  "my-work": ListChecks,
  workspace: PanelsTopLeft,
  workbench: Wrench,
  communications: MessageSquare,
  agents: Workflow,
  network: Globe,
  observability: Activity,
  environment: Cloud,
  "control-board": Gauge,
  settings: Settings,
  "connector-marketplace": Network,
  "integration-manager": PlugZap,
  "activation-hub": Sparkles,
  knowledge: Database,
  "memory-continuity": HardDrive,
  "context-assembly": Boxes,
  "configuration-fabric": Boxes,
  "capability-manager": Cpu,
  "mcp-pool": Server,
  "ai-models": Bot,
  automation: Zap,
  pipelines: GitBranch,
  governance: ShieldCheck,
  approvals: ShieldCheck,
  audit: ScrollText,
  policies: Shield,
  organizations: Building2,
  users: Users,
  roles: KeyRound,
  billing: CreditCard,
  deployments: Rocket,
  "api-keys": Key,
  security: ShieldAlert,
};

interface AuthorizedSidebarProps {
  discovery: WorkspaceDiscoveryProjection | null;
  discoveryState: "loading" | "ready" | "unauthenticated" | "no-membership" | "error";
  isOpen: boolean;
  onClose: () => void;
}

function activeNavRoute(pathname: string, routes: string[]): string | null {
  const current = pathname === "/" ? "/platform" : pathname;
  let best: string | null = null;
  for (const route of routes) {
    const matches = current === route || current.startsWith(`${route}/`);
    if (matches && (best === null || route.length > best.length)) best = route;
  }
  return best;
}

function SidebarSkeleton() {
  return (
    <div className="flex flex-col gap-4 p-3" aria-label="Loading navigation">
      {[1, 2, 3].map((item) => (
        <div key={item} className="flex flex-col gap-2">
          <div className="h-3 w-20 animate-pulse rounded bg-muted" />
          <div className="h-8 animate-pulse rounded-md bg-muted/70" />
          <div className="h-8 animate-pulse rounded-md bg-muted/70" />
        </div>
      ))}
    </div>
  );
}

export function AuthorizedSidebar({
  discovery,
  discoveryState,
  isOpen,
  onClose,
}: AuthorizedSidebarProps) {
  const pathname = usePathname();
  const [openGroups, setOpenGroups] = useState<Record<string, boolean>>(() =>
    Object.fromEntries(CUSTOMER_NAV_GROUPS.map((group) => [group.id, group.defaultOpen]))
  );
  const role = discovery?.role?.toLowerCase() ?? "member";
  const groups = discovery ? visibleGroupsForRole(CUSTOMER_NAV_GROUPS, role) : [];
  const activeRoute = activeNavRoute(
    pathname,
    groups.flatMap((group) => group.destinations.map((destination) => destination.route))
  );

  const toggleGroup = (groupId: string) => {
    setOpenGroups((previous) => ({ ...previous, [groupId]: !previous[groupId] }));
  };

  return (
    <aside
      id="platform-navigation"
      aria-label="Primary navigation"
      className={`fixed left-0 top-0 z-40 flex h-dvh w-60 shrink-0 flex-col border-r border-border bg-card md:relative ${
        isOpen ? "flex" : "hidden md:flex"
      }`}
    >
      <div className="flex h-14 shrink-0 items-center gap-2 border-b border-border px-4">
        <Link href="/platform" aria-label="SpineWorkspace Platform overview" onClick={onClose}>
          <LogoPrimaryInline
            variant="mono"
            size="sm"
            className="shrink-0 text-primary"
            aria-label="Spine InnovTech"
          />
        </Link>
        <PlatformBadge variant="primary" className="px-1.5 text-[9px] uppercase tracking-wider">
          Platform
        </PlatformBadge>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          onClick={onClose}
          className="ml-auto size-8 md:hidden"
          aria-label="Close navigation"
        >
          <X className="size-4" />
        </Button>
      </div>

      {discovery ? (
        <div className="border-b border-border px-4 py-3">
          <p className="truncate font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
            {discovery.tenantId}
          </p>
          <p className="mt-1 font-mono text-[10px] text-muted-foreground/70">
            spn·{discovery.workspaceId?.slice(-6) ?? "—"}
          </p>
        </div>
      ) : null}

      <nav className="flex flex-1 flex-col overflow-y-auto p-3" aria-label="Platform navigation">
        {discoveryState === "loading" ? (
          <SidebarSkeleton />
        ) : discoveryState === "unauthenticated" ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-3 p-4 text-center">
            <p className="text-sm leading-6 text-muted-foreground">
              Sign in to see your workspace navigation.
            </p>
            <Button asChild size="sm">
              <a href={workspaceLoginHref()}>Sign in</a>
            </Button>
          </div>
        ) : discoveryState === "no-membership" ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-2 p-4 text-center">
            <p className="text-sm text-muted-foreground">No workspace membership found.</p>
            <p className="text-xs leading-5 text-muted-foreground">
              Contact your administrator to be added to a workspace.
            </p>
          </div>
        ) : discoveryState === "error" ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-3 p-4 text-center">
            <p className="text-sm text-muted-foreground">Could not load navigation.</p>
            <Button type="button" variant="outline" size="sm" onClick={() => window.location.reload()}>
              Retry
            </Button>
          </div>
        ) : (
          groups.map((group) => {
            const isOpen = openGroups[group.id] ?? group.defaultOpen;
            return (
              <div key={group.id} className="flex flex-col gap-0.5">
                <button
                  type="button"
                  onClick={() => toggleGroup(group.id)}
                  aria-expanded={isOpen}
                  className="flex w-full items-center justify-between px-2 pb-1 pt-3 font-mono text-[10px] uppercase tracking-widest text-muted-foreground transition-colors hover:text-foreground"
                >
                  <span className="flex items-center gap-1.5">
                    {group.label}
                    {role !== "admin" && group.destinations.every((destination) => destination.adminOnly) ? (
                      <Lock className="size-3 shrink-0" aria-hidden />
                    ) : null}
                  </span>
                  <ChevronDown
                    className={`size-3.5 shrink-0 transition-transform ${isOpen ? "rotate-180" : ""}`}
                    aria-hidden
                  />
                </button>
                {isOpen ? (
                  <div className="flex flex-col gap-0.5 pl-1">
                    {group.destinations.map((destination) => {
                      const Icon = iconMap[destination.id] ?? LayoutDashboard;
                      const isActive = destination.route === activeRoute;
                      return (
                        <Link
                          key={destination.id}
                          href={destination.route}
                          onClick={onClose}
                          aria-current={isActive ? "page" : undefined}
                          title={destination.description}
                          className={`flex items-center gap-2.5 rounded-md px-2 py-2 text-sm transition-colors ${
                            isActive
                              ? "bg-accent font-medium text-accent-foreground"
                              : "text-muted-foreground hover:bg-accent/60 hover:text-foreground"
                          }`}
                        >
                          <Icon className="size-4 shrink-0" aria-hidden />
                          <span className="flex-1 truncate">{destination.label}</span>
                          {role !== "admin" && destination.adminOnly ? (
                            <>
                              <Lock className="size-3.5 shrink-0 text-muted-foreground" aria-hidden />
                              <span className="sr-only">Organization owners and admins only</span>
                            </>
                          ) : null}
                          {destination.binding !== "bound" ? (
                            <>
                              <span
                                className="size-1.5 shrink-0 rounded-full border border-muted-foreground/60"
                                aria-hidden
                              />
                              <span className="sr-only">Not connected yet</span>
                            </>
                          ) : null}
                        </Link>
                      );
                    })}
                  </div>
                ) : null}
              </div>
            );
          })
        )}
      </nav>

      {discovery ? (
        <div className="border-t border-border p-3">
          <div className="flex items-center gap-2.5 rounded-md px-2 py-1.5">
            <div className="flex size-8 shrink-0 items-center justify-center rounded-full bg-primary/10 text-[11px] font-medium text-primary">
              {discovery.userId.slice(0, 2).toUpperCase()}
            </div>
            <div className="min-w-0">
              <p className="truncate text-xs font-medium text-foreground">{discovery.userId}</p>
              <p className="truncate font-mono text-[10px] capitalize text-muted-foreground">{role}</p>
            </div>
          </div>
        </div>
      ) : null}
    </aside>
  );
}
