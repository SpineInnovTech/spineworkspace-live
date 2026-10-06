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

export function createProjectionProfileClient(
  gatewayUrl = process.env.NEXT_PUBLIC_GATEWAY_URL ?? "https://gateway.spineworkspace.com",
  fetcher: typeof fetch = fetch
): ProjectionProfileClient {
  return {
    async getProfile(requestedView, projectionId) {
      const url = new URL("/api/v1/projections/profile", gatewayUrl);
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
