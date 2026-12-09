import type { NavGroup } from "./navigation-catalog";
import { WORKSPACE_APP_ORIGIN } from "./runtime-url-bindings";

/**
 * The Twin home lives in the Workbench (ADR-2026-11-26-04): Platform links there instead of hosting AI experiences.
 */
export const TWIN_HOME_ROUTE = `${WORKSPACE_APP_ORIGIN}/workspace/twin`;

/**
 * A link to the Workbench Twin home. The Work identifiers travel on the URL, but
 * the Workbench Twin does not open a saved Work item from them yet, so link
 * text must not promise that it does (ADR-2026-11-26-04, recorded gaps).
 */
export function twinHomeHref(params: Record<string, string | null | undefined> = {}): string {
  const query = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) if (value) query.set(key, value);
  const search = query.toString();
  return search ? `${TWIN_HOME_ROUTE}?${search}` : TWIN_HOME_ROUTE;
}

/** Presentation only: operates on already server-filtered navigation. */
export function withTwinHomeShortcut(groups: readonly NavGroup[]): NavGroup[] {
  if (groups.some((group) => group.id === "twin-home")) return [...groups];
  const twin = groups.flatMap((group) => group.destinations).find((item) => item.route === TWIN_HOME_ROUTE);
  if (!twin) return [...groups];
  const result = groups.map((group) => ({ ...group, destinations: group.destinations.filter((item) => item.route !== TWIN_HOME_ROUTE) }));
  const homeIndex = result.findIndex((group) => group.id === "home");
  result.splice(homeIndex + 1, 0, {
    surface: "customer-platform",
    module: "twin-ai-home",
    id: "twin-home", label: "Twin Home", route: TWIN_HOME_ROUTE,
    icon: "sparkles", defaultOpen: false,
    destinations: [{ ...twin, label: "Twin Home", description: "Objectives, your Twin runs and continuity" }],
  });
  return result;
}

export function matchesConsoleRoute(pathname: string, route: string): boolean {
  return route === "/" ? pathname === "/" : pathname === route || pathname.startsWith(`${route}/`);
}

export function activeConsoleGroup(pathname: string, groups: readonly NavGroup[]): string | null {
  let winner: string | null = null;
  let specificity = -1;
  for (const group of groups) {
    for (const route of [group.route, ...group.destinations.map((item) => item.route)]) {
      if (matchesConsoleRoute(pathname, route) && route.length > specificity) {
        winner = group.id;
        specificity = route.length;
      }
    }
  }
  return winner;
}
