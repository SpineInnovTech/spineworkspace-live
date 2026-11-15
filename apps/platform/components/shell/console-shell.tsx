"use client";

import { useEffect, useMemo, useState, type ReactNode } from "react";
import { Banner } from "@spineworkspace/design-system/primitives";
import type { NavGroup } from "@/lib/navigation-catalog";
import { withTwinHomeShortcut } from "@/lib/console-navigation";
import { BoardScopeProvider } from "@/lib/board-scope-context";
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
}

export function ConsoleShell({ viewer, groups, controlGroup, surface, session, children }: {
  viewer: ViewerFacts;
  groups: NavGroup[];
  controlGroup: NavGroup | null;
  surface: "console" | "control";
  session?: { ownerOrigin: string | null; loginUrl: string | null };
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

  return (
    <BoardScopeProvider scope={viewer}>
    <div className="flex h-dvh overflow-hidden bg-background text-foreground">
      <a href="#console-main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-2 focus:z-50 focus:rounded focus:bg-background focus:p-3">Skip to content</a>
      {sidebarOpen ? <button type="button" className="fixed inset-0 z-30 bg-black/30 md:hidden" aria-label="Dismiss navigation" onClick={closeSidebar} /> : null}
      <ConsoleSidebar viewer={viewer} groups={navigation} controlGroup={controlGroup} surface={surface}
        isOpen={sidebarOpen} collapsed={collapsed} onToggleCollapsed={() => setCollapsed((value) => !value)} onClose={closeSidebar} />
      <div className="flex min-w-0 flex-1 flex-col">
        <ConsoleHeader viewer={viewer} groups={navigation} controlGroup={controlGroup} surface={surface}
          navigationOpen={sidebarOpen} twinOpen={twinOpen} onMenuClick={() => setSidebarOpen((value) => !value)} onTwinClick={() => setTwinOpen((value) => !value)} />
        {session && <PlatformSessionRenewal scope={{ userId: viewer.userId, tenantId: viewer.tenantId, workspaceId: viewer.workspaceId }}
          ownerOrigin={session.ownerOrigin} loginUrl={session.loginUrl} />}
        <div className="flex min-h-0 flex-1">
          <main id="console-main" tabIndex={-1} className="min-w-0 flex-1 overflow-y-auto bg-muted/40">{children}</main>
          {surface === "console" && twinOpen ? <TwinRail viewer={viewer} onClose={() => setTwinOpen(false)} /> : null}
        </div>
      </div>
    </div>
    </BoardScopeProvider>
  );
}

export function ControlBoundaryNotice({ consoleUrl }: { consoleUrl?: string | null }) {
  return <Banner variant="policy" title="Legacy Platform Control Board" className="mx-4 mt-4 lg:mx-6">This compatibility surface retains existing operator functions and grants no access to customer business data.{consoleUrl ? <> <a href={consoleUrl} referrerPolicy="no-referrer" rel="noreferrer" className="underline">Open Platform Console</a> for the dedicated operations application.</> : null}</Banner>;
}
