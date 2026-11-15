import type { ResolvedProjectionProfile } from "@spineworkspace/workbench-config";

export function isServerComposedWorkPath(pathname: string): boolean {
  return pathname === "/workspace/my-work" || pathname.startsWith("/workspace/work/");
}

/** True when a server-composed profile already matches the current Work route. */
export function routedProfileMatchesPath(
  profile: ResolvedProjectionProfile,
  pathname: string
): boolean {
  if (profile.status !== "configured" || !profile.projectionId || !profile.selectedView) {
    return false;
  }
  if (pathname === "/workspace/my-work") return true;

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
