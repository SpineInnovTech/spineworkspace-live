"use client";

import { useEffect, useMemo, useState, type ReactNode } from "react";
import { Banner } from "@spineworkspace/design-system/primitives";
import type { NavGroup } from "@/lib/navigation-catalog";
import { withTwinHomeShortcut } from "@/lib/console-navigation";
import { BoardScopeProvider } from "@/lib/board-scope-context";
import { ConsoleNavigationProvider } from "@/components/console/module-chrome";
import { ConsoleSidebar } from "./console-sidebar";
import { ConsoleHeader } from "./console-header";
import { TwinRail } from "./twin-rail";
import { PlatformSessionRenewal } from "./session-renewal";

/** Serialisable facts resolved on the server. These are not client-editable grants. */
export interface ViewerFacts {
  userId: string;
  tenantId: string;
  workspaceId: string;
  profile: string;
  platformOwner: boolean;
  environment: "development" | "production";
  via: "session";
  /** Canonical navigational surface ownership. */
  surface:
    | "customer-platform"
    | "platform-administration"
    | "internal-control"
    | "human-workbench"
    | "twin-workbench";
}

export function ConsoleShell({ viewer, groups, controlGroup, surface, session, children }: {
  viewer: ViewerFacts;
  groups: NavGroup[];
  controlGroup: NavGroup | null;
  surface: ViewerFacts["surface"];
  session?: { authUrl: string | null };
  children: ReactNode;
}) {
  const [twinOpen, setTwinOpen] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  // Presentation only: this moves an existing server-permitted destination.
  const navigation = useMemo(() => withTwinHomeShortcut(groups), [groups]);
  const closeSidebar = () => {
    setSidebarOpen(false);
    document.getElementById("console-navigation-toggle")?.focus();
  };

  useEffect(() => {
    if (!sidebarOpen) return;
    const dismiss = (event: KeyboardEvent) => { if (event.key === "Escape") closeSidebar(); };
    document.addEventListener("keydown", dismiss);
    return () => document.removeEventListener("keydown", dismiss);
  }, [sidebarOpen]);

  // Layout of the UX Pilot Platform Console shell (design 14): the navigation runs the full height
  // on the left; the top bar, session notices and the page share the column beside it. The page
  // scrolls inside <main>.
  return (
    <BoardScopeProvider scope={viewer}>
    <ConsoleNavigationProvider groups={navigation}>
    <div className="flex h-dvh overflow-hidden bg-muted/40 text-foreground">
      <a href="#console-main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-2 focus:z-[60] focus:rounded focus:bg-background focus:p-3">Skip to content</a>
      {sidebarOpen ? <button type="button" className="fixed inset-0 z-40 bg-foreground/20 backdrop-blur-sm md:hidden" aria-label="Dismiss navigation" onClick={closeSidebar} /> : null}
      <ConsoleSidebar viewer={viewer} groups={navigation} controlGroup={controlGroup} surface={surface}
        isOpen={sidebarOpen} collapsed={collapsed} onToggleCollapsed={() => setCollapsed((value) => !value)} onClose={closeSidebar} />
      <div className="flex min-w-0 flex-1 flex-col">
        <ConsoleHeader viewer={viewer} groups={navigation} controlGroup={controlGroup} surface={surface}
          navigationOpen={sidebarOpen} twinOpen={twinOpen} onMenuClick={() => setSidebarOpen((value) => !value)} onTwinClick={() => setTwinOpen((value) => !value)} />
        {session && <PlatformSessionRenewal authUrl={session.authUrl} />}
        <div className="flex min-h-0 flex-1">
          <main id="console-main" tabIndex={-1} className="min-w-0 flex-1 overflow-y-auto">{children}</main>
          {surface !== "internal-control" && twinOpen ? <TwinRail viewer={viewer} onClose={() => setTwinOpen(false)} /> : null}
        </div>
      </div>
    </div>
    </ConsoleNavigationProvider>
    </BoardScopeProvider>
  );
}

export function ControlBoundaryNotice({ consoleUrl }: { consoleUrl?: string | null }) {
  return <Banner variant="policy" title="Legacy Platform Control Board" className="mx-4 mt-4 lg:mx-6">This compatibility surface retains existing operator functions and grants no access to customer business data.{consoleUrl ? <> <a href={consoleUrl} referrerPolicy="no-referrer" rel="noreferrer" className="underline">Open Platform Console</a> for the dedicated operations application.</> : null}</Banner>;
}
