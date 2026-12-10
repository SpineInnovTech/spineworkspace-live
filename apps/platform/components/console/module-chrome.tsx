"use client";

import Link from "next/link";
import { createContext, useContext, type ReactNode } from "react";
import { cn } from "@spineworkspace/design-system/primitives";
import { useBoardSurface } from "@/lib/board-client";
import { useBoardScope } from "@/lib/board-scope-context";
import type { NavGroup } from "@/lib/navigation-catalog";
import { MODULE_SUMMARY_READS, countTile, moduleLanding, moduleSummaryTiles, moduleTabs, primaryTileLimit, type ModuleSummaryTile } from "@/lib/platform-module-summary";
import { formatStamp, stateLabel } from "@/components/board/board-states";

/**
 * The navigation the server permitted for this viewer, shared with page chrome so module tabs
 * offer exactly the destinations the sidebar does. Presentation only; it grants nothing.
 */
const ConsoleNavigationContext = createContext<NavGroup[] | null>(null);

export function ConsoleNavigationProvider({ groups, children }: { groups: NavGroup[]; children: ReactNode }) {
  return <ConsoleNavigationContext.Provider value={groups}>{children}</ConsoleNavigationContext.Provider>;
}

/** The module a page belongs to: the group holding it as a destination, else the group whose index it is (e.g. /admin). */
function useModuleFor(route: string): NavGroup | null {
  const groups = useContext(ConsoleNavigationContext)?.filter((group) => group.id !== "home");
  return groups?.find((group) => group.destinations.some((destination) => destination.route === route))
    ?? groups?.find((group) => group.route === route)
    ?? null;
}

/** The design's tab row (designs 15–22): the module's main views, with the current page selected. */
export function ModuleTabs({ route }: { route: string }) {
  const group = useModuleFor(route);
  if (!group || group.destinations.length < 2) return null;
  const tabs = moduleTabs(group, route);
  return (
    <div className="border-b border-border">
    <nav aria-label={`${group.label} views`} className="-mb-px flex gap-1 overflow-x-auto">
      {tabs.map((tab) => {
        const current = tab.route === route;
        return (
          <Link key={tab.id} href={tab.route} aria-current={current ? "page" : undefined}
            className={cn(
              "shrink-0 whitespace-nowrap border-b-2 px-3 pb-2.5 pt-1 text-[13px] font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none",
              current ? "border-primary text-link" : "border-transparent text-muted-foreground hover:border-border hover:text-foreground",
            )}>
            {tab.label}
          </Link>
        );
      })}
    </nav>
    </div>
  );
}

function SummaryTile({ tile, source }: { tile: ModuleSummaryTile; source?: string }) {
  return (
    <div className="min-w-0 rounded-lg border border-border bg-card px-4 py-3 shadow-sm" title={source}>
      <p className="truncate text-xs font-medium text-muted-foreground">{tile.label}</p>
      <p className={cn("mt-1 truncate text-xl font-semibold tracking-tight",
        tile.tone === "success" ? "text-success-muted-foreground" : tile.tone === "warning" ? "text-warning-muted-foreground" : "text-foreground")} title={tile.value}>{tile.value}</p>
      {tile.detail ? <p className="mt-0.5 truncate text-xs text-muted-foreground">{tile.detail}</p> : null}
    </div>
  );
}

/** One of the design's other KPI tiles: one more Board read, counted as returned. */
function CountTile({ surfaceId, label }: { surfaceId: string; label: string }) {
  const scope = useBoardScope();
  const { data, error, isLoading } = useBoardSurface(surfaceId, scope);
  if (!data && isLoading) return <div aria-hidden="true" className="h-[74px] animate-pulse rounded-lg bg-muted" />;
  return <SummaryTile tile={countTile(data, label, Boolean(error))} source={data ? `${data.source} · as of ${formatStamp(data.asOf)}` : undefined} />;
}

/**
 * The module's summary strip on its landing page, as the KPI row in designs 15–22: the module's
 * own Board read (one Gateway read per module) counted as returned, then one tile per other read
 * the design's row needs. A read that is denied, not configured or unavailable says so instead.
 */
export function ModuleSummary({ route }: { route: string }) {
  const group = useModuleFor(route);
  const read = group ? MODULE_SUMMARY_READS[group.id] : undefined;
  const isLanding = Boolean(group && read && (moduleLanding(group)?.route === route || group.route === route));
  const scope = useBoardScope();
  const { data: surface, error, isLoading } = useBoardSurface(isLanding && read ? read.surface : null, scope);
  if (!isLanding || !read || !group) return null;

  if (!surface && isLoading) {
    return <div aria-hidden="true" className="grid gap-3 sm:grid-cols-3 lg:grid-cols-6">{[0, 1, 2].map((index) => <div key={index} className="h-[74px] animate-pulse rounded-lg bg-muted" />)}</div>;
  }
  const readable = Boolean(surface && !error && (surface.state === "ready" || surface.state === "partial" || surface.state === "empty"));
  const tiles = readable && surface ? moduleSummaryTiles(surface, read.records, primaryTileLimit(read)) : [countTile(surface, read.records, Boolean(error))];
  return (
    <section aria-label={`${group.label} summary`} className="space-y-1.5">
      <div className="grid gap-3 sm:grid-cols-3 lg:grid-cols-6">
        {tiles.map((tile) => <SummaryTile key={tile.label} tile={tile} />)}
        {(read.counts ?? []).map((count) => <CountTile key={count.surface} surfaceId={count.surface} label={count.label} />)}
      </div>
      {readable && surface ? (
        <p className="font-mono text-[11px] text-muted-foreground">as of {formatStamp(surface.asOf)} · {surface.source}</p>
      ) : (
        <p role="status" className="text-xs text-muted-foreground">
          <span className="font-medium text-foreground">{read.records}: {surface ? stateLabel(surface.state) : "could not be read"}.</span>{" "}
          {error instanceof Error ? error.message : surface?.reason ?? "This read cannot be evidenced right now."}
        </p>
      )}
    </section>
  );
}
