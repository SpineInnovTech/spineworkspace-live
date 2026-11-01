"use client";

// IA App Shell — the top-level shell for all workspace routes.
// Renders sidebar + content area + teleport (⌘K) for navigation.
// System path (Platform owns) vs User path (Product owns) — this shell is User path.
//
// Shell composition:
//   [Sidebar] [Common workbench content]
//
// Twin remains available through the provider for contextual projection
// surfaces; it is intentionally not rendered as a global destination.

import { useState, useEffect, useCallback } from "react";
import { usePathname, useRouter } from "next/navigation";
import { IASidebar } from "./ia-sidebar";
import { AccountMenu } from "./account-menu";
import { TwinProvider } from "@/lib/twin-context";
import { useDepartment } from "@/components/providers/department-provider";
import {
  AuthenticatedUserProvider,
  useAuthenticatedUser,
} from "@/lib/hooks/use-authenticated-user";
import { WorkbenchNavSummaryProvider, useWorkbenchNavSummary } from "@/lib/hooks/use-nav-summary";
import { Button } from "@/components/ui/button";
import { Menu, X, Search, ChevronRight, ChevronDown, PanelLeftClose, PanelLeftOpen, Bell } from "lucide-react";
import { cn } from "@/lib/utils";
import { TeleportSwitcher } from "./teleport-switcher";
import { OpenTeleportContext } from "./teleport-context";
import { openAIWorkbench } from "@/lib/twin-handoff";
import { COMMON_NAV_ITEMS, WORKBENCH_SHELL, resolveOperationalProjection } from "@spineworkspace/workbench-config";
import { getProjectionOrNull } from "@/lib/projection-registry/registry";
import { resolveProjectionLabel, workspaceViewHref } from "./teleport-navigation";
import { HostConnectionIndicator } from "@/components/platform/host-connection-indicator";

interface IAAppShellProps {
  children: React.ReactNode;
  collapsedByDefault?: boolean;
}

function domainLabel(slug: string): string {
  return getProjectionOrNull(slug)?.name ?? slug.replace(/_/g, "-").split("-").map((part) => part.charAt(0).toUpperCase() + part.slice(1).toLowerCase()).join(" ");
}

/**
 * Top-bar workspace/domain selector (blueprint). Options come from the
 * authenticated session's `accessibleDomains` — every target re-authorizes
 * server-side on the next canvas load, so switching is navigation, never a
 * client-trusted grant. With one or zero domains it renders the static chip.
 */
function WorkspaceSelector() {
  const { user } = useAuthenticatedUser();
  const { department, profile } = useDepartment();
  const router = useRouter();
  const canonical = (raw: string) => resolveOperationalProjection(raw) ?? resolveProjectionLabel(raw);
  const domains = [...new Set((user?.accessibleDomains ?? []).flatMap(raw => { const id = canonical(raw); return id ? [id] : []; }))];
  const rawCurrent = profile?.projectionId ?? department?.slug;
  const current = rawCurrent ? canonical(rawCurrent) : null;

  if (domains.length <= 1) {
    return (
      <span className="hidden items-center gap-1.5 rounded-md border border-border bg-background px-3 py-1.5 text-[13px] font-medium md:flex">
        <span aria-hidden="true" className="flex size-5 items-center justify-center rounded-full bg-primary/15 text-[9px] font-bold text-primary">
          {(department?.name ?? "W").slice(0, 1).toUpperCase()}
        </span>
        <span className="max-w-32 truncate">{department?.name ?? "Workspace"}</span>
      </span>
    );
  }

  return (
    <label className="hidden items-center gap-1.5 rounded-md border border-border bg-background px-3 py-1.5 text-[13px] font-medium md:flex">
      <span aria-hidden="true" className="flex size-5 items-center justify-center rounded-full bg-primary/15 text-[9px] font-bold text-primary">
        {(department?.name ?? current ?? "W").slice(0, 1).toUpperCase()}
      </span>
      <span className="sr-only">Switch workspace domain</span>
      <select
        aria-label="Switch workspace domain"
        className="max-w-36 cursor-pointer appearance-none bg-transparent text-[13px] font-medium focus-visible:outline-none"
        value={current && domains.includes(current) ? current : ""}
        onChange={(event) => {
          const domain = event.target.value;
          const href = domain ? workspaceViewHref(domain) : null;
          if (href && domain !== current) router.push(href);
        }}
      >
        {current && !domains.includes(current) ? (
          <option value={current}>{domainLabel(current)}</option>
        ) : null}
        {domains.map((domain) => (
          <option key={domain} value={domain}>
            {domainLabel(domain)}
          </option>
        ))}
      </select>
      <ChevronDown aria-hidden="true" className="size-3.5 text-muted-foreground" />
    </label>
  );
}

/**
 * Bottom status strip (blueprint "optional status bar"). Shows only governed
 * state that actually exists — context freshness from the canvas summary,
 * without exposing internal workspace identifiers or fabricating sync state.
 */
function WorkbenchStatusBar() {
  const navSummary = useWorkbenchNavSummary();
  const { status } = useAuthenticatedUser();
  const parts: { label: string; live?: boolean }[] = [];
  if (navSummary?.asOf) {
    const composed = new Date(navSummary.asOf);
    parts.push({
      label: Number.isNaN(composed.getTime())
        ? "Context assembled"
        : `Context assembled ${composed.toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" })}`,
      live: true,
    });
  }

  if (status === "unavailable") parts.push({ label: "Identity lookup unavailable" });

  if (parts.length === 0) return null;
  return (
    <footer
      aria-label="Workbench status"
      className="flex h-7 shrink-0 items-center gap-4 border-t border-border bg-card px-4 text-[11px] text-muted-foreground md:px-6"
    >
      {parts.map((part) => (
        <span key={part.label} className="inline-flex items-center truncate">
          {part.live ? (
            <span
              aria-hidden="true"
              className="mr-1.5 inline-block size-1.5 shrink-0 rounded-full bg-emerald-500 animate-pulse"
            />
          ) : null}
          {part.label}
        </span>
      ))}
    </footer>
  );
}

export function IAAppShell({ children, collapsedByDefault = false }: IAAppShellProps) {
  const [isCollapsed, setIsCollapsed] = useState(collapsedByDefault);
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const [isTeleportOpen, setIsTeleportOpen] = useState(false);
  const openTeleport = useCallback(() => setIsTeleportOpen(true), []);
  const { department, profile } = useDepartment();
  const pathname = usePathname();
  const router = useRouter();

  const interactionPolicy = profile?.interactionPolicy;
  const twinState = interactionPolicy?.twinState ?? "silent";
  const placement = interactionPolicy?.placement ?? "contextual";
  const controls = interactionPolicy?.controls ?? [];

  const isWorkRoute = pathname.startsWith("/workspace/work/");
  const currentViewLabel =
    ({ "/workspace/my-work": "My Work", "/workspace/twin": "My Twin" } as Record<string, string>)[pathname] ??
    COMMON_NAV_ITEMS.find((item) => item.href === pathname)?.label ??
    profile?.navigation.common.find((item) => item.href === pathname)?.label ??
    WORKBENCH_SHELL.flatMap((group) => group.items).find((item) => item.href === pathname)?.label ??
    profile?.selectedView?.label ??
    department?.name;

  // Global shortcut: ⌘K or Ctrl+K opens Teleport
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setIsTeleportOpen((prev) => !prev);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  const handleTwinOpen = () => openAIWorkbench({ surface: pathname ?? "unknown" });

  return (
    <AuthenticatedUserProvider>
    <WorkbenchNavSummaryProvider>
    <OpenTeleportContext.Provider value={openTeleport}>
    <TwinProvider
      twinState={twinState}
      placement={placement}
      controls={controls}
      onOpen={handleTwinOpen}
    >
      <div data-testid="ia-app-shell" className="flex h-dvh flex-col overflow-hidden bg-[#F4F8FA] dark:bg-background">
        {/* Window Chrome Top Bar */}
        <div className="flex h-8 shrink-0 items-center justify-between border-b border-[#1e293b]/50 bg-[#071422] px-4 text-xs select-none">
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1.5" aria-hidden="true">
              <span className="size-2.5 rounded-full bg-[#FF5F56]" />
              <span className="size-2.5 rounded-full bg-[#FFBD2E]" />
              <span className="size-2.5 rounded-full bg-[#27C93F]" />
            </div>
            <span className="font-mono text-[11px] font-medium tracking-wider text-slate-400">
              SpineWorkspace
            </span>
          </div>
        </div>

        {/* Workspace Shell Body */}
        <div className="flex flex-1 min-h-0 overflow-hidden">
          <a href="#workspace-content" className="sr-only z-50 rounded-md bg-primary px-4 py-3 text-primary-foreground focus:not-sr-only focus:fixed focus:left-4 focus:top-4">Skip to work</a>
          {/* Desktop Sidebar */}
          <nav
            aria-label="Workspace"
            className={cn(
              "hidden shrink-0 flex-col transition-[width] duration-200 motion-reduce:transition-none md:flex",
              isCollapsed ? "w-16" : "w-[17rem]"
            )}
          >
          <IASidebar compact={isCollapsed} variant="blueprint" />
        </nav>

        {/* Mobile Sidebar */}
        <div
          inert={!isMobileOpen}
          aria-hidden={!isMobileOpen}
          className={cn(
            "fixed inset-0 z-40 md:hidden transition-transform duration-300 transform",
            isMobileOpen ? "translate-x-0" : "-translate-x-full"
          )}
        >
          <button
            type="button"
            aria-label="Close navigation overlay"
            className="absolute inset-0 bg-black/50"
            onClick={() => setIsMobileOpen(false)}
          />
          <nav
            aria-label="Workspace mobile"
            className="absolute left-0 top-0 bottom-0 w-64 bg-background"
          >
            <IASidebar variant="blueprint" />
          </nav>
        </div>

        {/* Shared work canvas */}
        <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
          {/* Top Bar */}
          <header className="flex h-14 shrink-0 items-center gap-3 border-b border-[#d5dbe3] bg-white px-4 md:px-6 dark:border-border dark:bg-card">
            <Button
              variant="ghost"
              size="icon"
              data-testid="mobile-nav-toggle"
              className="md:hidden size-9"
              aria-label={isMobileOpen ? "Close navigation" : "Open navigation"}
              onClick={() => setIsMobileOpen(!isMobileOpen)}
            >
              {isMobileOpen ? <X className="size-4" /> : <Menu className="size-4" />}
            </Button>

            <Button
              variant="ghost"
              size="icon"
              className="hidden md:inline-flex size-9"
              onClick={() => setIsCollapsed(!isCollapsed)}
              aria-label={isCollapsed ? "Expand sidebar" : "Collapse sidebar"}
              title={isCollapsed ? "Expand sidebar" : "Collapse sidebar"}
            >
              {isCollapsed ? <PanelLeftOpen aria-hidden="true" className="size-4" /> : <PanelLeftClose aria-hidden="true" className="size-4" />}
            </Button>

            <nav aria-label="Breadcrumb" className="flex min-w-0 items-center gap-2 text-sm">
              <span className="text-muted-foreground">{isWorkRoute ? "Work" : "Workspace"}</span>
              {currentViewLabel && currentViewLabel.toLowerCase() !== (isWorkRoute ? "work" : "workspace") ? (
                <>
                  <ChevronRight aria-hidden="true" className="size-3.5 shrink-0 text-muted-foreground" />
                  <span aria-current="page" className="truncate font-medium text-foreground">
                    {currentViewLabel}
                  </span>
                </>
              ) : null}
            </nav>

            <div className="flex-1" />

            {/* Teleport Quick-Jump Trigger */}
            <div className="flex items-center gap-2">
              <button
                type="button"
                aria-label="Find a work view"
                onClick={openTeleport}
                className="flex min-h-10 items-center gap-2 rounded-md border border-border bg-background px-3 text-sm text-muted-foreground hover:border-primary/50 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring lg:w-72"
                title="Find a work view (⌘K)"
              >
                <Search aria-hidden="true" className="size-4 shrink-0" />
                <span className="hidden text-left sm:inline lg:flex-1">Find a work view…</span>
                <kbd aria-hidden="true" className="hidden rounded border bg-card px-1.5 py-0.5 text-xs text-muted-foreground sm:inline">
                  ⌘K
                </kbd>
              </button>
            </div>

            {/* Workspace selector + host connection + notifications + avatar (blueprint top bar) */}
            <div className="flex items-center gap-2.5">
              <HostConnectionIndicator />
              <WorkspaceSelector />
              <Button
                variant="ghost"
                size="icon"
                aria-label="Notifications"
                className="relative size-9"
                onClick={() => router.push("/workspace/notifications")}
              >
                <Bell aria-hidden="true" className="size-4" />
                <span aria-hidden="true" className="absolute right-1.5 top-1.5 size-2 rounded-full bg-primary" />
              </Button>
              <AccountMenu variant="avatar" />
            </div>
          </header>

          {/* Content Area */}
          <div className="flex-1 flex flex-col overflow-hidden">
            <main id="workspace-content" tabIndex={-1} className="min-w-0 flex-1 overflow-auto bg-[#F4F8FA] outline-none dark:bg-background">{children}</main>
            <WorkbenchStatusBar />
          </div>
        </div>
      </div>

      {/* Teleport HUD Modal */}
      <TeleportSwitcher
        isOpen={isTeleportOpen}
        onClose={() => setIsTeleportOpen(false)}
        currentDomain={department?.slug}
      />
    </div>
    </TwinProvider>
    </OpenTeleportContext.Provider>
    </WorkbenchNavSummaryProvider>
    </AuthenticatedUserProvider>
  );
}
