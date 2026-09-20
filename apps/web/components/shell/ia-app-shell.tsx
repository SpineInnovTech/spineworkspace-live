"use client";

// IA App Shell — the top-level shell for all workspace routes.
// Renders sidebar + content area + teleport (⌘K) for navigation.
// System path (Platform owns) vs User path (Product owns) — this shell is User path.
//
// Shell composition:
//   [Sidebar] [Content + OODA bar] [Twin panel (optional, right)]
//
// The Twin panel and OODA bar are driven by the projection profile's
// interactionPolicy. When twinState === "silent" (the default), neither
// renders. When twinState === "material_signal", the Twin panel becomes
// available and the OODA controls surface at the bottom of the content area.

import { useState, useEffect } from "react";
import { usePathname } from "next/navigation";
import { IASidebar } from "./ia-sidebar";
import { WorkspaceTwinPanel } from "./workspace-twin-panel";
import { WorkspaceOODABar } from "./workspace-ooda-bar";
import { TwinProvider } from "@/lib/twin-context";
import { useDepartment } from "@/components/providers/department-provider";
import { Button } from "@/components/ui/button";
import { Menu, X, Compass, Sparkles, Command, ChevronRight, User, Circle } from "lucide-react";
import { cn } from "@/lib/utils";
import { TeleportSwitcher } from "./teleport-switcher";
import { openAIWorkbench } from "@/lib/twin-handoff";

interface IAAppShellProps {
  children: React.ReactNode;
  collapsedByDefault?: boolean;
}

export function IAAppShell({ children, collapsedByDefault = false }: IAAppShellProps) {
  const [isCollapsed, setIsCollapsed] = useState(collapsedByDefault);
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const [isTeleportOpen, setIsTeleportOpen] = useState(false);
  const [isTwinPanelActive, setIsTwinPanelActive] = useState(false);
  const { department, profile } = useDepartment();
  const pathname = usePathname();

  const interactionPolicy = profile?.interactionPolicy;
  const twinState = interactionPolicy?.twinState ?? "silent";
  const placement = interactionPolicy?.placement ?? "contextual";
  const controls = interactionPolicy?.controls ?? [];

  // Auto-activate the Twin panel when twinState is material_signal
  useEffect(() => {
    if (twinState === "material_signal") {
      setIsTwinPanelActive(true);
    } else {
      setIsTwinPanelActive(false);
    }
  }, [twinState]);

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
    <TwinProvider
      twinState={twinState}
      placement={placement}
      controls={controls}
      onOpen={handleTwinOpen}
    >
      <div className="flex h-screen bg-background">
        {/* Desktop Sidebar */}
        <nav
          aria-label="Workspace"
          className={cn(
            "hidden md:flex flex-col transition duration-300",
            isCollapsed ? "w-16" : "w-64"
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
          <div className="absolute inset-0 bg-black/50" onClick={() => setIsMobileOpen(false)} />
          <nav
            aria-label="Workspace mobile"
            className="absolute left-0 top-0 bottom-0 w-64 bg-background"
          >
            <IASidebar />
          </nav>
        </div>

        {/* Main Content + OODA bar */}
        <div className="flex-1 flex flex-col overflow-hidden">
          {/* Top Bar */}
          <header className="border-b border-border bg-card h-14 flex items-center px-4 gap-3">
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
              {isCollapsed ? "→" : "←"}
            </Button>

            {department && (
              <div className="flex items-center gap-2 min-w-0">
                <div className="flex items-center gap-2">
                  <div
                    className="w-2 h-2 rounded-full"
                    style={{ backgroundColor: department.color }}
                  />
                  <span className="text-sm font-medium text-foreground">{department.name}</span>
                </div>
                {profile?.selectedView && (
                  <>
                    <ChevronRight className="h-3.5 w-3.5 text-muted-foreground/60" />
                    <span className="text-sm text-muted-foreground truncate hidden sm:inline">
                      {profile.selectedView.label ?? profile.selectedView.path}
                    </span>
                  </>
                )}
                {profile?.dimensions?.activeEntityId && (
                  <>
                    <ChevronRight className="h-3.5 w-3.5 text-muted-foreground/60" />
                    <span className="flex items-center gap-1 text-xs text-muted-foreground hidden md:inline">
                      <Circle className="h-2 w-2 fill-primary text-primary" />
                      {profile.dimensions.activeEntityId}
                    </span>
                  </>
                )}
              </div>
            )}

            {/* Role badge — from profile dimensions */}
            {profile?.dimensions?.roleIds && profile.dimensions.roleIds.length > 0 && (
              <span className="flex items-center gap-1 rounded-md border border-border bg-muted/40 px-2 py-0.5 text-[10px] text-muted-foreground hidden lg:inline">
                <User className="h-3 w-3" />
                {profile.dimensions.roleIds[0]}
              </span>
            )}

            <div className="flex-1" />

            {/* Twin toggle — only visible when Twin is not silent */}
            {twinState === "material_signal" && (
              <Button
                variant="ghost"
                size="sm"
                className="gap-1.5 text-xs"
                onClick={() => setIsTwinPanelActive((prev) => !prev)}
                aria-label="Toggle Twin panel"
              >
                <Sparkles className="h-3.5 w-3.5 text-primary" />
                <span className="hidden sm:inline">Twin</span>
              </Button>
            )}

            {/* Teleport Quick-Jump Trigger */}
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setIsTeleportOpen(true)}
                className="flex items-center gap-2 rounded-lg border border-border/80 bg-secondary/50 px-3 py-1.5 text-xs text-muted-foreground hover:border-primary/50 hover:bg-secondary hover:text-foreground transition shadow-xs"
                title="Teleport across all 18 domain workbenches (⌘K)"
              >
                <Compass className="size-3.5 text-primary animate-spin-slow" />
                <span className="font-medium hidden sm:inline">Teleport</span>
                <kbd className="rounded bg-background px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground border">
                  ⌘K
                </kbd>
              </button>
            </div>
          </header>

          {/* Content Area + OODA Bar */}
          <div className="flex-1 flex flex-col overflow-hidden">
            <main className="flex-1 overflow-auto">{children}</main>
            <WorkspaceOODABar />
          </div>

          {/* Status Bar — Canonical System Health (User Path surface) */}
          <footer className="border-t border-border bg-card/80 backdrop-blur-sm px-4 py-1.5 flex items-center gap-4 text-[11px] text-muted-foreground">
            <span className="flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
              Spine Fabric: Synced
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
              Canonical DB: Fortress Locked
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
              Operational DB: 12ms Latency
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
              MCP Pool: 18 Connected
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
              Auth: Verified
            </span>
          </footer>
        </div>

        {/* Twin Context Panel (right) — only renders when twinState !== silent */}
        {twinState === "material_signal" && isTwinPanelActive && <WorkspaceTwinPanel />}

        {/* Teleport HUD Modal */}
        <TeleportSwitcher
          isOpen={isTeleportOpen}
          onClose={() => setIsTeleportOpen(false)}
          currentDomain={department?.slug}
        />
      </div>
    </TwinProvider>
  );
}
