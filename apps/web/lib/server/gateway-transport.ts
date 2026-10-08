/**
 * Gateway access for OpenNext / RSC server code on Cloudflare Workers.
 *
 * Prefer the GATEWAY service binding (same pattern as services/workbench) over
 * public HTTPS to gateway.*. Falls back to loopback/public fetch for local dev.
 */

/** Hostname used only for binding subrequests — not resolved on the public internet. */
export const GATEWAY_BINDING_ORIGIN = "https://gateway.internal";

export type GatewayFetcher = (input: RequestInfo | URL, init?: RequestInit) => Promise<Response>;

export function configuredGatewayOrigin(explicit?: string): string | null {
  const configured =
    explicit ??
    process.env.IW_GATEWAY_URL ??
    process.env.GATEWAY_URL ??
    process.env.NEXT_PUBLIC_IW_API_URL ??
    "";
  try {
    const url = new URL(configured);
    if (url.username || url.password || url.search || url.hash) return null;
    if (url.protocol !== "https:" && url.hostname !== "localhost" && url.hostname !== "127.0.0.1") {
      return null;
    }
    return url.origin;
  } catch {
    return null;
  }
}

function requestUrl(input: RequestInfo | URL): URL {
  if (input instanceof URL) return input;
  if (typeof input === "string") return new URL(input);
  return new URL(input.url);
}

/**
 * Fetcher that forwards to env.GATEWAY with an internal hostname (no public TLS hop).
 */
export function createGatewayBindingFetcher(gateway: Fetcher): GatewayFetcher {
  return (input, init) => {
    const source = requestUrl(input);
    const target = new URL(`${source.pathname}${source.search}`, GATEWAY_BINDING_ORIGIN);
    return gateway.fetch(new Request(target, init));
  };
}

async function readGatewayBindingFromCloudflareContext(): Promise<Fetcher | null> {
  try {
    const { getCloudflareContext } = await import("@opennextjs/cloudflare");
    const { env } = await getCloudflareContext({ async: true });
    return env.GATEWAY ?? null;
  } catch {
    return null;
  }
}

/** @deprecated No-op; kept for test compatibility. */
export function resetGatewayBindingProbeForTests(): void {}

/**
 * Default server-side gateway fetch: binding when deployed on Workers, else global fetch.
 */
export async function resolveGatewayFetcher(explicit?: GatewayFetcher): Promise<GatewayFetcher> {
  if (explicit) return explicit;
  const gateway = await readGatewayBindingFromCloudflareContext();
  if (gateway) return createGatewayBindingFetcher(gateway);
  return fetch;
}
