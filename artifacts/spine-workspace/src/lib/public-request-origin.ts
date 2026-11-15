import {
  forwardedProtocol,
  isSandboxPreviewHostname,
  isVercelDeploymentHostname,
  isVercelServicesEnabled,
  parseEntryHostnameLeniently,
} from "@spineworkspace/workbench-config";

type Environment = Record<string, string | undefined>;
type RequestHeaders = Pick<Headers, "get">;

function originFromUrl(value: string | URL): URL | null {
  try {
    const url = new URL(value);
    return ["http:", "https:"].includes(url.protocol) && !url.username && !url.password ? url : null;
  } catch { return null; }
}

function allowedVercelOrigin(url: URL, env: Environment): boolean {
  if (url.hostname.endsWith(".")) return false;
  const local = env.NODE_ENV === "development" || env.NODE_ENV === "test";
  if (local && ["localhost", "127.0.0.1", "[::1]"].includes(url.hostname)) return true;
  if (url.protocol !== "https:" || url.port) return false;
  if (isVercelDeploymentHostname(url.hostname, env)) return true;
  const entry = parseEntryHostnameLeniently(url.hostname, env);
  return entry.lane === "prod" && ["canonical", "projection", "tenant-projection", "preview"].includes(entry.kind);
}

/**
 * Public request origin, never service-binding configuration or identity.
 * Vercel overwrites this forwarded pair at its proxy; restrict it to known
 * product/deployment hosts before using it for CSRF checks or redirects.
 * Origin itself is deliberately excluded from the expected-origin calculation.
 */
export function publicRequestOrigin(headers: RequestHeaders, requestUrl?: string | URL, env: Environment = process.env): string | null {
  if (isVercelServicesEnabled(env)) {
    const host = headers.get("x-forwarded-host");
    const rawProtocol = headers.get("x-forwarded-proto");
    if (host !== null || rawProtocol !== null) {
      if (!host || /[\s,/@\\?#%]/.test(host)) return null;
      const protocol = forwardedProtocol(rawProtocol, { allowChain: isSandboxPreviewHostname(host, env) });
      if (!protocol) return null;
      const url = originFromUrl(`${protocol}://${host}`);
      if (!url || url.host !== host.toLowerCase() || !allowedVercelOrigin(url, env)) return null;
      return url.origin;
    }
    // Direct requests are useful for local tests, but may not select arbitrary
    // public hosts or internal service names when forwarding metadata is absent.
    const url = requestUrl ? originFromUrl(requestUrl) : headers.get("host") ? originFromUrl(`https://${headers.get("host")}`) : null;
    return url && allowedVercelOrigin(url, env) ? url.origin : null;
  }
  // Cloudflare receives the public URL directly; do not trust Vercel headers
  // there or replace its existing direct-origin behavior.
  const url = requestUrl ? originFromUrl(requestUrl) : headers.get("host") ? originFromUrl(`https://${headers.get("host")}`) : null;
  return url?.origin ?? null;
}

/** Preserve Cloudflare's caller audience; on Vercel it must match the public proxy origin. */
export function canvasRequestOrigin(headers: RequestHeaders, requestUrl?: string | URL, env: Environment = process.env): string | null {
  const supplied = headers.get("origin");
  const expected = publicRequestOrigin(headers, requestUrl, env);
  if (isVercelServicesEnabled(env)) return supplied !== null && supplied !== expected ? null : expected;
  return supplied ?? expected;
}
