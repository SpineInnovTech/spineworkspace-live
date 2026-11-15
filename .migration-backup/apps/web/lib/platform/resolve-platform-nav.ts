import type { PlatformSurfaceBinding } from "@spineworkspace/contracts";
import { getControlPlaneUrl } from "./control-plane-origin";

export type ResolvedPlatformNavItem = {
  href: string;
  external: boolean;
  planned: boolean;
  inactiveBadge?: string;
  plannedReason?: string;
};

export function resolvePlatformSurface(binding: PlatformSurfaceBinding): ResolvedPlatformNavItem {
  if (binding.mode === "planned") {
    return {
      href: "#",
      external: false,
      planned: true,
      inactiveBadge: "Planned",
      plannedReason: binding.reason,
    };
  }

  if (binding.mode === "control_plane") {
    const url = getControlPlaneUrl(binding.controlPlanePath);
    if (!url) {
      return {
        href: "#",
        external: false,
        planned: true,
        inactiveBadge: "Planned",
        plannedReason: "Control plane origin is not configured for this environment.",
      };
    }
    return { href: url, external: true, planned: false };
  }

  return {
    href: binding.href,
    external: false,
    planned: false,
  };
}
