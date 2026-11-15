import { ENTRY_ROOT_DOMAIN, SURFACE_CATALOG } from "@spineworkspace/workbench-config";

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

/** Accept a validated public origin, never an identity, role or projection hint. */
export function webRootDestination(publicOrigin: string | null): string {
  return (publicOrigin && FRONTEND_ROOT_DESTINATIONS[publicOrigin]) || "/workspace/my-work";
}
