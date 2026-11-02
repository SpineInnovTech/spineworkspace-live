import { normalizeEntryHostname } from "./entry-hosts";

type DeploymentEnvironment = Record<string, string | undefined>;

export function isVercelServicesEnabled(env: DeploymentEnvironment): boolean {
  return env.SPINE_VERCEL_SERVICES === "1" || env.VERCEL === "1";
}

/**
 * v0 preview harnesses serve deployments under *.vusercontent.net without
 * injecting VERCEL_URL into the dev-server environment, so exact-match
 * classification never fires there. Entry hints only — never a wildcard
 * CORS/authority grant.
 */
const V0_PREVIEW_HOST_SUFFIXES = [".vusercontent.net"];

export function isV0PreviewHostname(normalizedHost: string): boolean {
  return V0_PREVIEW_HOST_SUFFIXES.some((suffix) => normalizedHost.endsWith(suffix));
}

/** Deployment-owned hosts are entry hints only; never a wildcard CORS/authority grant. */
export function isVercelDeploymentHostname(host: string, env: DeploymentEnvironment): boolean {
  if (!isVercelServicesEnabled(env)) return false;
  const normalized = normalizeEntryHostname(host);
  if (!normalized) return false;
  if (isV0PreviewHostname(normalized)) return true;
  return [env.VERCEL_URL, env.VERCEL_BRANCH_URL].some((candidate) => {
    if (!candidate || candidate.includes("*") || candidate.includes(":")) return false;
    return normalizeEntryHostname(candidate) === normalized;
  });
}
