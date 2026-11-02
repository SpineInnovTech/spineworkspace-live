import { normalizeEntryHostname, parseEntryHostname, type EntryHost } from "./entry-hosts";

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

/**
 * Unknown hosts fail closed by default. Only runtimes that explicitly declare
 * themselves as non-production Vercel runtimes (`vercel dev` sets
 * VERCEL_ENV=development; v0 previews and Vercel preview deployments set
 * VERCEL_ENV=preview) take the preview lane for hosts that cannot be
 * enumerated up front — sandbox proxies forward internal names and preview
 * hostnames the grammar has never seen. Production runtimes (Cloudflare never
 * enables Vercel services; Vercel production sets VERCEL_ENV=production; any
 * runtime omitting VERCEL_ENV) stay strict.
 */
export function shouldLenientlyClassifyUnknownHosts(env: DeploymentEnvironment): boolean {
  if (!isVercelServicesEnabled(env)) return false;
  return env.VERCEL_ENV === "development" || env.VERCEL_ENV === "preview";
}

/**
 * Entry-host classification shared by the web proxy and origin validation:
 * deployment-owned hosts and (in non-production Vercel runtimes) unknown
 * hosts take the preview lane; everything else follows the shared grammar.
 */
export function parseEntryHostnameLeniently(input: string, env: DeploymentEnvironment): EntryHost {
  if (isVercelDeploymentHostname(input, env)) {
    return { kind: "preview", hostname: input.toLowerCase(), projectionHint: null, tenantSlugHint: null, lane: "prod" };
  }
  const shared = parseEntryHostname(input);
  if (shared.kind === "invalid" && shouldLenientlyClassifyUnknownHosts(env)) {
    return { kind: "preview", hostname: input.toLowerCase(), projectionHint: null, tenantSlugHint: null, lane: "prod" };
  }
  return shared;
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
