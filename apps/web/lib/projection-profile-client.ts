import type { ResolvedProjectionProfile } from "@spineworkspace/workbench-config";

/**
 * The Gateway denied the requested domain (One Access lacks it). The response
 * carries no context by design; callers fall back to the shell + Base Work.
 */
export class ProjectionDomainDeniedError extends Error {
  readonly code = "DOMAIN_NOT_PERMITTED";
  constructor() {
    super("Requested domain is not permitted");
    this.name = "ProjectionDomainDeniedError";
  }
}

export interface ProjectionProfileClient {
  getProfile(requestedView: string, projectionId?: string): Promise<ResolvedProjectionProfile>;
}

function isProfile(value: unknown): value is ResolvedProjectionProfile {
  if (!value || typeof value !== "object") return false;
  const candidate = value as Partial<ResolvedProjectionProfile>;
  return (
    typeof candidate.status === "string" &&
    !!candidate.navigation &&
    Array.isArray(candidate.navigation.common) &&
    Array.isArray(candidate.navigation.work) &&
    Array.isArray(candidate.navigation.ecosystem) &&
    Array.isArray(candidate.navigation.platform)
  );
}

/** Same-origin BFF that forwards the session to the Gateway (AGENTS.md §12). */
export const PROJECTION_PROFILE_BFF_PATH = "/api/projections/profile";

/**
 * `gatewayUrl` set ⇒ call the Gateway directly (server/tests, caller supplies
 * auth). Omitted ⇒ call the same-origin BFF, which promotes the host-only
 * session cookie to a Bearer — the browser path.
 */
export function createProjectionProfileClient(
  gatewayUrl?: string,
  fetcher: typeof fetch = fetch
): ProjectionProfileClient {
  return {
    async getProfile(requestedView, projectionId) {
      const url = gatewayUrl
        ? new URL("/api/v1/projections/profile", gatewayUrl)
        : new URL(
            PROJECTION_PROFILE_BFF_PATH,
            typeof window !== "undefined" ? window.location.origin : "http://localhost"
          );
      if (requestedView) url.searchParams.set("view", requestedView);
      if (projectionId) url.searchParams.set("projection", projectionId);

      const response = await fetcher(url, { credentials: "include" });
      const payload: unknown = await response.json();
      if (
        response.status === 403 &&
        payload &&
        typeof payload === "object" &&
        (payload as { error?: unknown }).error === "DOMAIN_NOT_PERMITTED"
      ) {
        throw new ProjectionDomainDeniedError();
      }
      const profile =
        payload && typeof payload === "object" && "profile" in payload
          ? (payload as { profile: unknown }).profile
          : payload;

      if (!isProfile(profile)) throw new Error("Projection profile is unavailable");
      return profile;
    },
  };
}

export const projectionProfileClient = createProjectionProfileClient();
