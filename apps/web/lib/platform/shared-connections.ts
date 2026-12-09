import { getControlPlaneUrl } from "./control-plane-origin";

/** Workbench fallback. Never the marketplace `view=mine` catalog filter. */
export const WORKBENCH_MY_CONNECTIONS_HREF = "/platform/integration-manager";

/** Control-plane My Connections (PLT-INT-001). */
export const CONTROL_PLANE_MY_CONNECTIONS_PATH = "/integrate?view=connections";

export type SharedConnectionsTarget = {
  href: string;
  external: boolean;
};

/**
 * My Connections opens the configured control plane when one exists.
 * Otherwise it stays on the Workbench Integration Manager.
 */
export function resolveSharedConnectionsHref(): SharedConnectionsTarget {
  const href = getControlPlaneUrl(CONTROL_PLANE_MY_CONNECTIONS_PATH);
  if (href) return { href, external: true };
  return { href: WORKBENCH_MY_CONNECTIONS_HREF, external: false };
}
