import type { RoutePath } from "./types";
import { STATIC_PAGES } from "./pages";
import { SOLUTIONS } from "./solutions";

export const STATIC_ROUTE_PATHS: RoutePath[] = STATIC_PAGES.map((page) => page.path);
export const SOLUTION_ROUTE_PATHS: RoutePath[] = SOLUTIONS.map((page) => page.path);

export const ALL_MARKETING_ROUTES: RoutePath[] = [...STATIC_ROUTE_PATHS, ...SOLUTION_ROUTE_PATHS];

export const CANONICAL_ROUTE_MAP = {
  home: "/",
  platform: "/platform",
  pricing: "/pricing",
  login: "/login",
  signup: "/signup",
  solutions: "/solutions",
  about: "/about",
  contact: "/contact",
  "book-demo": "/book-demo",
  security: "/security",
  integrations: "/integrations",
  docs: "/docs",
} as const;

export function isSolutionRoute(path: string): boolean {
  return path.startsWith("/solutions/") && path !== "/solutions";
}

export function isKnownMarketingRoute(path: string): path is RoutePath {
  return ALL_MARKETING_ROUTES.includes(path as RoutePath);
}
