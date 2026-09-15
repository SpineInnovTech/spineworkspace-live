import type { ResolvedProjectionProfile } from "@integratewise/workbench-config";

export interface ProjectionProfileClient {
  getProfile(requestedView: string): Promise<ResolvedProjectionProfile>;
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
  gatewayUrl = process.env.NEXT_PUBLIC_GATEWAY_URL ?? "https://gateway.dev.integratewise.ai",
  fetcher: typeof fetch = fetch
): ProjectionProfileClient {
  return {
    async getProfile(requestedView) {
      const url = new URL("/api/v1/projections/profile", gatewayUrl);
      if (requestedView) url.searchParams.set("view", requestedView);

      const response = await fetcher(url, { credentials: "include" });
      const payload: unknown = await response.json();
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
