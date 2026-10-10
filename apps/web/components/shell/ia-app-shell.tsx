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

import { useState, useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { IASidebar } from "./ia-sidebar";
import { TwinProvider } from "@/lib/twin-context";
import { useDepartment } from "@/components/providers/department-provider";
import {
  AuthenticatedUserProvider,
  useAuthenticatedUser,
  userInitials,
} from "@/lib/hooks/use-authenticated-user";
import { WorkbenchNavSummaryProvider } from "@/lib/hooks/use-nav-summary";
import { Button } from "@/components/ui/button";
import { Menu, X, Search, ChevronRight, ChevronDown, PanelLeftClose, PanelLeftOpen, Bell } from "lucide-react";
import { cn } from "@/lib/utils";
import { TeleportSwitcher } from "./teleport-switcher";
import { WorkspaceOODABar } from "./workspace-ooda-bar";
import { openAIWorkbench } from "@/lib/twin-handoff";
import { COMMON_NAV_ITEMS } from "@spineworkspace/workbench-config";

interface IAAppShellProps {
  children: React.ReactNode;
  collapsedByDefault?: boolean;
}

function TopBarAvatar() {
  const { user, status } = useAuthenticatedUser();
  return (
    <span
      aria-hidden="true"
      title={user?.name ?? user?.email ?? (status === "unavailable" ? "Identity unavailable" : undefined)}
      className="flex size-8 items-center justify-center rounded-full bg-navy text-[11px] font-semibold text-white"
      style={{ backgroundColor: "var(--iw-navy, #0A2540)" }}
    >
      {status === "loading" ? "…" : userInitials(user, "·")}
    </span>
  );
}

export function IAAppShell({ children, collapsedByDefault = false }: IAAppShellProps) {
  const [isCollapsed, setIsCollapsed] = useState(collapsedByDefault);
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const [isTeleportOpen, setIsTeleportOpen] = useState(false);
  const { department, profile } = useDepartment();
  const pathname = usePathname();
  const router = useRouter();

  const interactionPolicy = profile?.interactionPolicy;
  const twinState = interactionPolicy?.twinState ?? "silent";
  const placement = interactionPolicy?.placement ?? "contextual";
  const controls = interactionPolicy?.controls ?? [];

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
    <TwinProvider
      twinState={twinState}
      placement={placement}
      controls={controls}
      onOpen={handleTwinOpen}
    >
      <div className="flex h-dvh overflow-hidden bg-card">
        <a href="#workspace-content" className="sr-only z-50 rounded-md bg-primary px-4 py-3 text-primary-foreground focus:not-sr-only focus:fixed focus:left-4 focus:top-4">Skip to work</a>
        {/* Desktop Sidebar */}
        <nav
          aria-label="Workspace"
          className={cn(
            "hidden shrink-0 md:flex flex-col transition-[width] duration-200 motion-reduce:transition-none",
            isCollapsed ? "w-16" : "w-60"
          )}
        >
          <IASidebar compact={isCollapsed} />
        </nav>

        {/* Mobile Sidebar */}
        <div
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
            className="absolute left-0 top-0 bottom-0 w-60 bg-background"
          >
            <IASidebar />
          </nav>
        </div>

        {/* Shared work canvas */}
        <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
          {/* Top Bar */}
          <header className="flex h-14 shrink-0 items-center gap-3 border-b border-border bg-card px-4 md:px-6">
            <Button
              variant="ghost"
              size="icon"
              data-testid="mobile-nav-toggle"
              className="md:hidden h-8 w-8"
              aria-label={isMobileOpen ? "Close navigation" : "Open navigation"}
              onClick={() => setIsMobileOpen(!isMobileOpen)}
            >
              {isMobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </Button>

            <Button
              variant="ghost"
              size="icon"
              className="hidden md:inline-flex h-8 w-8"
              onClick={() => setIsCollapsed(!isCollapsed)}
              aria-label={isCollapsed ? "Expand sidebar" : "Collapse sidebar"}
              title={isCollapsed ? "Expand sidebar" : "Collapse sidebar"}
            >
              {isCollapsed ? <PanelLeftOpen aria-hidden="true" className="size-4" /> : <PanelLeftClose aria-hidden="true" className="size-4" />}
            </Button>

            <nav aria-label="Breadcrumb" className="flex min-w-0 items-center gap-2 text-sm">
              <span className="text-muted-foreground">{pathname.startsWith("/workspace/work/") ? "Work" : "Workspace"}</span>
              {profile && <>
                <ChevronRight aria-hidden="true" className="size-3.5 shrink-0 text-muted-foreground" />
                <span aria-current="page" className="truncate font-medium">
                  {COMMON_NAV_ITEMS.find((item) => item.href === pathname)?.label ?? profile.navigation.common.find((item) => item.href === pathname)?.label ?? profile.selectedView?.label ?? department?.name}
                </span>
              </>}
            </nav>

            <div className="flex-1" />

            {/* Teleport Quick-Jump Trigger */}
            <div className="flex items-center gap-2">
              <button
                type="button"
                aria-label="Find a work view"
                onClick={() => setIsTeleportOpen(true)}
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

            {/* Workspace selector + notifications + avatar (blueprint top bar) */}
            <div className="flex items-center gap-2.5">
              <span className="hidden items-center gap-1.5 rounded-md border border-border bg-background px-3 py-1.5 text-[13px] font-medium md:flex">
                <span aria-hidden="true" className="flex size-5 items-center justify-center rounded-full bg-primary/15 text-[9px] font-bold text-primary">
                  {(department?.name ?? "W").slice(0, 1).toUpperCase()}
                </span>
                <span className="max-w-32 truncate">{department?.name ?? "Workspace"}</span>
                <ChevronDown aria-hidden="true" className="size-3.5 text-muted-foreground" />
              </span>
              <Button
                variant="ghost"
                size="icon"
                aria-label="Notifications"
                className="relative h-8 w-8"
                onClick={() => router.push("/workspace/notifications")}
              >
                <Bell aria-hidden="true" className="size-4" />
                <span aria-hidden="true" className="absolute right-1 top-1 size-2 rounded-full bg-primary" />
              </Button>
              <TopBarAvatar />
            </div>
          </header>

          {/* Content Area */}
          <div className="flex-1 flex flex-col overflow-hidden">
            <main id="workspace-content" tabIndex={-1} className="min-w-0 flex-1 overflow-auto outline-none">{children}</main>
            {controls.length > 0 ? <WorkspaceOODABar /> : null}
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
    </WorkbenchNavSummaryProvider>
    </AuthenticatedUserProvider>
  );
}
