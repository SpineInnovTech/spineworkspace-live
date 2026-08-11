"use client";

import { useEffect, useMemo, useCallback } from "react";
import { useRouter } from "next/navigation";
import { getConfig, isRouteEnabled, type UserProfile } from "../env";

/**
 * Hook for profile-aware routing.
 * Restricts navigation and route access based on user profile and permissions.
 */

export interface UseProfileRoutingOptions {
  /** Current user profile */
  userProfile?: UserProfile;
  /** Redirect destination if access is denied (default: '/') */
  deniedRedirect?: string;
  /** Log route access decisions */
  debug?: boolean;
}

export function useProfileRouting(options: UseProfileRoutingOptions = {}) {
  const { userProfile, deniedRedirect = "/", debug = getConfig().observability.debug } = options;

  const router = useRouter();
  const config = useMemo(() => getConfig(), []);

  // Get available routes for the user profile
  const availableRoutes = useMemo(() => {
    if (!userProfile) return [];
    const routes = Object.keys(config.routing.routes).filter((route) =>
      isRouteEnabled(route, userProfile)
    );
    if (debug) {
      console.log("[ProfileRouting]", `Available routes for ${userProfile}:`, routes);
    }
    return routes;
  }, [userProfile, debug, config]);

  // Check if a route is accessible for the user
  const canAccessRoute = useCallback(
    (route: string): boolean => {
      const routeConfig = config.routing.routes[route];
      if (!routeConfig) return false;
      if (!routeConfig.enabled) return false;
      if (!userProfile) return routeConfig.requiresAuth === false;
      return routeConfig.requiresProfile.includes(userProfile);
    },
    [userProfile, config]
  );

  // Navigate safely (with permission check)
  const navigateTo = useCallback(
    (route: string) => {
      if (canAccessRoute(route)) {
        if (debug) {
          console.log("[ProfileRouting]", `Navigating to ${route}`);
        }
        router.push(route);
        return true;
      } else {
        console.warn("[ProfileRouting]", `Access denied to ${route} for profile ${userProfile}`);
        if (debug) {
          console.log("[ProfileRouting]", `Redirecting to ${deniedRedirect}`);
        }
        router.push(deniedRedirect);
        return false;
      }
    },
    [canAccessRoute, userProfile, router, deniedRedirect, debug]
  );

  // Get default route for profile
  const getDefaultRoute = useCallback((): string => {
    if (!userProfile) return deniedRedirect;
    return config.routing.defaultRoutes[userProfile] || deniedRedirect;
  }, [userProfile, deniedRedirect, config]);

  // Get navigation items filtered by profile
  const getFilteredNavigation = useCallback(() => {
    return config.auth.profiles[userProfile || "guest"]
      ? config.app.debug
        ? console.log("[ProfileRouting] Filtered navigation")
        : null
      : [];
  }, [userProfile, config]);

  return {
    userProfile,
    availableRoutes,
    canAccessRoute,
    navigateTo,
    getDefaultRoute,
    getFilteredNavigation,
    config,
  };
}

/**
 * Hook to ensure user has permission to access current route.
 * Redirects to default route if access is denied.
 */
export function useRouteGuard(userProfile?: UserProfile) {
  const router = useRouter();
  const config = useMemo(() => getConfig(), []);
  const debug = config.observability.debug;

  useEffect(() => {
    if (!userProfile) return;

    // Get current route from window.location
    if (typeof window === "undefined") return;

    const currentPath = window.location.pathname;
    const routeConfig = config.routing.routes[currentPath];

    if (!routeConfig?.enabled) {
      if (debug) console.log("[RouteGuard]", `Route ${currentPath} is disabled`);
      const defaultRoute = config.routing.defaultRoutes[userProfile] || "/";
      router.push(defaultRoute);
      return;
    }

    if (!routeConfig.requiresProfile.includes(userProfile)) {
      if (debug) {
        console.log("[RouteGuard]", `Access denied to ${currentPath} for profile ${userProfile}`);
      }
      const defaultRoute = config.routing.defaultRoutes[userProfile] || "/";
      router.push(defaultRoute);
      return;
    }

    if (debug) {
      console.log("[RouteGuard]", `Access granted to ${currentPath} for profile ${userProfile}`);
    }
  }, [userProfile, router, config, debug]);
}
