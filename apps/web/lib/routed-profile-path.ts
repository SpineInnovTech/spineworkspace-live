import type { ResolvedProjectionProfile } from "@spineworkspace/workbench-config";
import { canonicalProductPath, resolveDomainRoute } from "@spineworkspace/workbench-config";
import { parseWorkRoutePathname } from "./work-route-path";

export function isServerComposedWorkPath(pathname: string): boolean {
  return pathname === "/work" || pathname.startsWith("/work/") || pathname.startsWith("/workspace/work/");
}

/** True when a server-composed profile already matches the current Work route. */
export function routedProfileMatchesPath(
  profile: ResolvedProjectionProfile,
  pathname: string
): boolean {
  if (profile.status !== "configured" || !profile.projectionId || !profile.selectedView) {
    return false;
  }
  if (pathname === "/work") return true;
  if (pathname === "/work/team" || pathname === "/work/organization") return true;
  const canonical = canonicalProductPath(pathname)?.split("?")[0];
  const domainPath = canonical?.match(/^\/work\/domains\/([^/]+)\/(.+)$/);
  if (domainPath) {
    return Boolean(resolveDomainRoute(domainPath[1], profile.projectionId)) && profile.selectedView.path === domainPath[2];
  }
  if (pathname.startsWith("/work/")) return profile.selectedView.path === parseWorkRoutePathname(pathname);

  const canonicalPrefix = `/workspace/work/${profile.projectionId}/`;
  if (pathname.startsWith(canonicalPrefix)) {
    const viewPath = pathname.slice(canonicalPrefix.length).replace(/\/+$/, "");
    if (!viewPath || viewPath.includes("/")) return false;
    return profile.selectedView.path === viewPath;
  }

  const legacyPrefix = "/workspace/work/";
  if (pathname.startsWith(legacyPrefix)) {
    const remainder = pathname.slice(legacyPrefix.length).replace(/\/+$/, "");
    if (!remainder || remainder.includes("/")) return false;
    return profile.selectedView.path === remainder;
  }

  return false;
}
