import { ENTRY_ROOT_DOMAIN, SURFACE_CATALOG } from "@spineworkspace/workbench-config";
import { resolveProjectionFromHost } from "@spineworkspace/workbench-config/projection-registry/hosts";

/**
 * Shared doors (auth, onboarding/activation, connector, platform, mcp,
 * marketplace, admin) are common to every frontend. Their landing routes come
 * from SURFACE_CATALOG so the host list and the destinations cannot drift.
 * Each destination still enforces its own session and authorization checks.
 */
const SHARED_DOOR_CLASSES = new Set(["identity", "activation", "platform"]);

const FRONTEND_ROOT_DESTINATIONS: Readonly<Record<string, string>> = Object.fromEntries(
  Object.values(SURFACE_CATALOG)
    .filter((surface) => SHARED_DOOR_CLASSES.has(surface.class) && surface.destination)
    .map((surface) => [`https://${surface.slug}.${ENTRY_ROOT_DOMAIN}`, surface.destination as string])
);

/** A single-label product host, `<domain>.spineworkspace.com` — never a deeper or lookalike host. */
function domainWorkbenchHost(origin: string): string | null {
  let hostname: string;
  try {
    hostname = new URL(origin).hostname.toLowerCase();
  } catch {
    return null;
  }
  const suffix = `.${ENTRY_ROOT_DOMAIN}`;
  if (!hostname.endsWith(suffix)) return null;
  const label = hostname.slice(0, -suffix.length);
  return label && !label.includes(".") ? hostname : null;
}

/** Accept a validated public origin, never an identity, role or projection hint. */
export function webRootDestination(publicOrigin: string | null): string {
  if (publicOrigin) {
    const shared = FRONTEND_ROOT_DESTINATIONS[publicOrigin];
    if (shared) return shared;

    // The final build is domain-based: a domain host opens its own Workbench,
    // not the generic My Work surface. Authorization still runs on the work route.
    const hostname = domainWorkbenchHost(publicOrigin);
    const projection = hostname ? resolveProjectionFromHost(hostname) : null;
    if (projection) return `/workspace/work/${projection}/dashboard`;
  }
  return "/workspace/my-work";
}
