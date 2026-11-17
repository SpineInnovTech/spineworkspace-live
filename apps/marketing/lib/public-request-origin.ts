import { forwardedProtocol, isSandboxPreviewHostname, isVercelDeploymentHostname, isVercelServicesEnabled } from "@spineworkspace/workbench-config";
import { isDoorHostLabel } from "./workspace-lenses";

/** Vercel-hosted dev environment; serves the apex experience like a deployment preview. */
export const DEV_PREVIEW_HOST = "dev.spineworkspace.com";

type HeaderReader = Pick<Headers, "get">;
type Environment = Record<string, string | undefined>;

/** Only owned product hosts, this deployment's exact hosts, or local development. */
export function marketingPublicRequestOrigin(
  headers: HeaderReader,
  env: Environment = process.env,
  requestUrl?: string,
): string | null {
  const direct = requestUrl ? new URL(requestUrl) : null;
  if (!isVercelServicesEnabled(env)) return direct?.origin ?? null;
  const forwardedHost = headers.get("x-forwarded-host");
  const host = forwardedHost ?? headers.get("host") ?? direct?.host;
  const allowChain = forwardedHost !== null && isSandboxPreviewHostname(forwardedHost, env);
  const protocol = forwardedHost !== null
    ? forwardedProtocol(headers.get("x-forwarded-proto"), { allowChain })
    : direct?.protocol.slice(0, -1) ?? forwardedProtocol(headers.get("x-forwarded-proto")) ?? "https";
  if (!host || !["http", "https"].includes(protocol ?? "")) return null;
  let origin: URL;
  try { origin = new URL(`${protocol}://${host}`); } catch { return null; }
  if (origin.host.toLowerCase() !== host.toLowerCase() || origin.username || origin.password
    || origin.pathname !== "/" || origin.search || origin.hash) return null;
  const canonical = origin.hostname === "spineworkspace.com" || origin.hostname === "www.spineworkspace.com"
    || (origin.hostname.endsWith(".spineworkspace.com")
      && isDoorHostLabel(origin.hostname.slice(0, -".spineworkspace.com".length)));
  const preview = isVercelDeploymentHostname(origin.hostname, env) || origin.hostname === DEV_PREVIEW_HOST;
  const local = ["development", "test"].includes(env.NODE_ENV ?? "")
    && ["localhost", "127.0.0.1", "[::1]"].includes(origin.hostname);
  return (origin.protocol === "https:" && !origin.port && (canonical || preview)) || local ? origin.origin : null;
}

/** Cloudflare retains its existing Host behavior; Services resolves the public ingress. */
export function marketingRequestHost(headers: HeaderReader, env: Environment = process.env): string {
  if (!isVercelServicesEnabled(env)) return headers.get("host") ?? "";
  const origin = marketingPublicRequestOrigin(headers, env);
  return origin ? new URL(origin).host : "";
}
