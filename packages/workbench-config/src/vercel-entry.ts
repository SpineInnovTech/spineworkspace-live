import { normalizeEntryHostname } from "./entry-hosts";

type DeploymentEnvironment = Record<string, string | undefined>;

export function isVercelServicesEnabled(env: DeploymentEnvironment): boolean {
  return env.SPINE_VERCEL_SERVICES === "1" || env.VERCEL === "1";
}

/**
 * Vercel Sandbox / v0 preview hosts (`<id>.vercel.run`) front `vercel dev`
 * through a forwarding proxy, so the only public host the app ever sees is
 * the sandbox one. Treat it like loopback for development builds only; a
 * production build never accepts it, so no deployed surface widens.
 */
const SANDBOX_PREVIEW_SUFFIX = ".vercel.run";

export function isSandboxPreviewHostname(host: string, env: DeploymentEnvironment): boolean {
  if (env.NODE_ENV === "production") return false;
  const normalized = normalizeEntryHostname(host);
  if (!normalized || !normalized.endsWith(SANDBOX_PREVIEW_SUFFIX)) return false;
  const label = normalized.slice(0, -SANDBOX_PREVIEW_SUFFIX.length);
  return /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/.test(label);
}

/**
 * Scheme from an `X-Forwarded-Proto` header. Vercel's edge writes a single
 * value in deployments, so a comma-joined chain is ambiguous and refused by
 * default. `vercel dev` behind the sandbox TLS proxy appends its own hop
 * (`https,http`); callers opt into the client-most value only for that host.
 */
export function forwardedProtocol(
  value: string | null | undefined,
  options: { allowChain?: boolean } = {}
): "http" | "https" | null {
  if (value === null || value === undefined) return null;
  const parts = value.split(",").map((part) => part.trim().toLowerCase());
  if (parts.length > 1 && !options.allowChain) return null;
  const first = parts[0];
  return first === "http" || first === "https" ? first : null;
}

/** Deployment-owned hosts are entry hints only; never a wildcard CORS/authority grant. */
export function isVercelDeploymentHostname(host: string, env: DeploymentEnvironment): boolean {
  if (!isVercelServicesEnabled(env)) return false;
  const normalized = normalizeEntryHostname(host);
  if (!normalized) return false;
  if (isSandboxPreviewHostname(normalized, env)) return true;
  return [env.VERCEL_URL, env.VERCEL_BRANCH_URL].some((candidate) => {
    if (!candidate || candidate.includes("*") || candidate.includes(":")) return false;
    return normalizeEntryHostname(candidate) === normalized;
  });
}
