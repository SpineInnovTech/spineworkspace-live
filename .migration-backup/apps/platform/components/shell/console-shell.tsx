"use client";

import { useEffect, useMemo, useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronRight } from "lucide-react";
import { Banner, PlatformBadge } from "@spineworkspace/design-system/primitives";
import type { NavGroup } from "@/lib/navigation-catalog";
import { activeConsoleGroup, matchesConsoleRoute, withTwinHomeShortcut } from "@/lib/console-navigation";
import { BoardScopeProvider } from "@/lib/board-scope-context";
import { ConsoleSidebar } from "./console-sidebar";
import { ConsoleHeader } from "./console-header";
import { TwinRail } from "./twin-rail";
import { PlatformSessionRenewal } from "./session-renewal";
import { RuntimeSyncPill } from "./runtime-sync-pill";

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

  // Layout of the scratch-built Figma Make shell: a full-width shell bar, the navigation
  // below it, and a context bar above the page. The page scrolls inside <main>.
  return (
    <BoardScopeProvider scope={viewer}>
    <div className="flex h-dvh flex-col overflow-hidden bg-background text-foreground">
      <a href="#console-main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-2 focus:z-[60] focus:rounded focus:bg-background focus:p-3">Skip to content</a>
      <ConsoleHeader viewer={viewer} groups={navigation} controlGroup={controlGroup} surface={surface}
        navigationOpen={sidebarOpen} twinOpen={twinOpen} onMenuClick={() => setSidebarOpen((value) => !value)} onTwinClick={() => setTwinOpen((value) => !value)} />
      <div className="relative flex min-h-0 flex-1">
        {sidebarOpen ? <button type="button" className="fixed inset-x-0 bottom-0 top-12 z-40 bg-foreground/20 backdrop-blur-sm md:hidden" aria-label="Dismiss navigation" onClick={closeSidebar} /> : null}
        <ConsoleSidebar viewer={viewer} groups={navigation} controlGroup={controlGroup} surface={surface}
          isOpen={sidebarOpen} collapsed={collapsed} onToggleCollapsed={() => setCollapsed((value) => !value)} onClose={closeSidebar} />
        <div className="flex min-w-0 flex-1 flex-col">
          <ConsoleContextBar groups={navigation} controlGroup={controlGroup} surface={surface} environment={viewer.environment} />
          {session && <PlatformSessionRenewal authUrl={session.authUrl} />}
          <div className="flex min-h-0 flex-1">
            <main id="console-main" tabIndex={-1} className="min-w-0 flex-1 overflow-y-auto">{children}</main>
            {surface !== "internal-control" && twinOpen ? <TwinRail viewer={viewer} onClose={() => setTwinOpen(false)} /> : null}
          </div>
        </div>
      </div>
    </div>
    </BoardScopeProvider>
  );
}

/** Where the viewer is, from the same server-filtered navigation, and which environment answers. */
export function ConsoleContextBar({ groups, controlGroup, surface, environment }: {
  groups: NavGroup[];
  controlGroup: NavGroup | null;
  surface: ViewerFacts["surface"];
  environment: ViewerFacts["environment"];
}) {
  const pathname = usePathname() ?? "/";
  const isControl = surface === "internal-control";
  const pool = isControl && controlGroup ? [controlGroup] : groups;
  const groupId = activeConsoleGroup(pathname, pool);
  const group = pool.find((entry) => entry.id === groupId) ?? null;
  const page = group?.destinations
    .filter((destination) => matchesConsoleRoute(pathname, destination.route))
    .sort((a, b) => b.route.length - a.route.length)[0] ?? null;
  const area = isControl ? "Legacy Control Board" : "Platform";
  const parent = !isControl && group?.destinations.find((destination) => destination.route === group.route);
  const nested = page && pathname !== page.route;
  const production = environment === "production";
  return (
    <div className="relative z-10 flex min-h-12 shrink-0 items-center gap-2 border-b border-border bg-card/95 px-4 py-2 shadow-sm backdrop-blur-md">
      <nav aria-label="Current location" className="min-w-0">
        <ol className="flex min-w-0 items-center gap-2 text-sm">
          <li className="truncate text-muted-foreground">
            {parent && parent !== page ? <Link href={parent.route} className="rounded hover:underline focus-visible:outline-2 focus-visible:outline-ring">{group?.label}</Link> : group && !isControl ? group.label : area}
          </li>
          {page ? <>
            <li aria-hidden="true"><ChevronRight className="size-3.5 shrink-0 text-muted-foreground" /></li>
            <li aria-current={nested ? undefined : "page"} className="truncate font-semibold">{nested ? <Link href={page.route} className="rounded hover:underline focus-visible:outline-2 focus-visible:outline-ring">{page.label}</Link> : page.label}</li>
            {nested ? <>
              <li aria-hidden="true"><ChevronRight className="size-3.5 shrink-0 text-muted-foreground" /></li>
              <li aria-current="page" className="truncate">Details</li>
            </> : null}
          </> : null}
        </ol>
      </nav>
      <div className="ml-auto flex items-center gap-2">
        <RuntimeSyncPill />
        <PlatformBadge variant={production ? "success" : "warning"} className="capitalize">
          <span className={`size-1.5 rounded-full ${production ? "bg-success" : "bg-warning"}`} aria-hidden="true" />
          {environment}
        </PlatformBadge>
      </div>
    </div>
  );
}

export function ControlBoundaryNotice({ consoleUrl }: { consoleUrl?: string | null }) {
  return <Banner variant="policy" title="Legacy Platform Control Board" className="mx-4 mt-4 lg:mx-6">This compatibility surface retains existing operator functions and grants no access to customer business data.{consoleUrl ? <> <a href={consoleUrl} referrerPolicy="no-referrer" rel="noreferrer" className="underline">Open Platform Console</a> for the dedicated operations application.</> : null}</Banner>;
}
