import { getControlPlaneUrl } from "./control-plane-origin";

/** Preferred Platform My Connections surface (Integration Manager connections view). */
export const PLATFORM_CONNECTIONS_PATH = "/integrate?view=connections";

/** Workbench fallback when no control-plane origin is configured. */
export const WORKBENCH_INTEGRATION_MANAGER_PATH = "/platform/integration-manager";

export type SharedConnectionsHref = {
  href: string;
  /** True when the href is an absolute control-plane URL. */
  external: boolean;
};

/**
 * Shared My Connections / Integration Manager handoff.
 * Prefer Platform `/integrate?view=connections`; never marketplace?view=mine.
 */
export function resolveSharedConnectionsHref(): SharedConnectionsHref {
  const controlPlane = getControlPlaneUrl(PLATFORM_CONNECTIONS_PATH);
  if (controlPlane) {
    return { href: controlPlane, external: true };
  }
  return { href: WORKBENCH_INTEGRATION_MANAGER_PATH, external: false };
}
