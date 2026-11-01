import { Hono } from "hono";

// This service transports requests; the Cloudflare Gateway remains responsible
// for verifying the user's identity, membership and requested action.
const REQUEST_HEADERS = [
  "accept", "accept-language", "authorization", "content-type", "origin",
  "x-request-origin", "x-correlation-id", "x-tenant-id", "x-idempotency-key",
  "idempotency-key", "traceparent", "tracestate",
];
const HOP_HEADERS = [
  "connection", "keep-alive", "proxy-authenticate", "proxy-authorization",
  "te", "trailer", "transfer-encoding", "upgrade",
];

export function gatewayOrigin(value: string | undefined, development: boolean): URL | null {
  try {
    const url = new URL(value ?? "");
    const loopback = ["localhost", "127.0.0.1", "[::1]"].includes(url.hostname);
    if (url.protocol !== "https:" && !(development && loopback && url.protocol === "http:")) return null;
    if (url.username || url.password || url.search || url.hash || url.pathname !== "/") return null;
    return url;
  } catch {
    return null;
  }
}

type RuntimeEnv = Partial<Record<"VERCEL_ENV" | "NODE_ENV", string | undefined>>;

// The write guard is lifted only for an identified Vercel deployment: VERCEL_ENV
// names a deployed environment AND the build runs in production mode. Local
// `vercel dev` (the v0 sandbox) reports development, and anything unidentified
// keeps the guard on so an unknown runtime can never write.
export function previewWritesBlocked(env: RuntimeEnv): boolean {
  const deployed = env.VERCEL_ENV === "production" || env.VERCEL_ENV === "preview";
  return !(deployed && env.NODE_ENV === "production");
}

const SAFE_METHODS = new Set(["GET", "HEAD", "OPTIONS"]);
// Session establishment only (OAuth start/callback are GETs). Signup, profile
// updates, onboarding, provider writes and governed execution stay blocked.
const PREVIEW_WRITE_ALLOWLIST: Array<{ method: string; path: RegExp }> = [
  { method: "POST", path: /^\/api\/v1\/auth\/login\/?$/ },
];

export function previewWriteAllowed(method: string, pathname: string): boolean {
  if (SAFE_METHODS.has(method)) return true;
  return PREVIEW_WRITE_ALLOWLIST.some((rule) => rule.method === method && rule.path.test(pathname));
}

export function createGatewayBridge(options: {
  origin?: () => string | undefined;
  development?: () => boolean;
  runtimeEnv?: () => RuntimeEnv;
  fetch?: typeof fetch;
} = {}) {
  const app = new Hono();
  app.all("/api/*", async (c) => {
    const runtimeEnv = (options.runtimeEnv ?? (() => ({
      VERCEL_ENV: process.env.VERCEL_ENV,
      NODE_ENV: process.env.NODE_ENV,
    })))();
    const origin = gatewayOrigin(
      (options.origin ?? (() => process.env.CLOUDFLARE_GATEWAY_URL))(),
      (options.development ?? (() => process.env.NODE_ENV !== "production"))(),
    );
    if (!origin) return c.json({ error: "gateway_not_configured" }, 503);
    if (!["GET", "HEAD", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"].includes(c.req.method)) {
      return c.json({ error: "method_not_allowed" }, 405);
    }
    if (previewWritesBlocked(runtimeEnv) && !previewWriteAllowed(c.req.method, new URL(c.req.url).pathname)) {
      return c.json({ error: "PREVIEW_WRITE_DISABLED" }, 403, { "cache-control": "no-store" });
    }

    const incoming = new URL(c.req.url);
    // Assign components instead of resolving a user-controlled path as a URL:
    // a leading // must never change the configured upstream authority.
    const target = new URL(origin);
    target.pathname = incoming.pathname;
    target.search = incoming.search;
    const headers = new Headers();
    for (const name of REQUEST_HEADERS) {
      const value = c.req.header(name);
      if (value !== undefined) headers.set(name, value);
    }
    headers.set("accept-encoding", "identity");
    const connection = new AbortController();
    const connectionTimeout = setTimeout(() => connection.abort(), 25_000);
    try {
      const request = new Request(target, c.req.raw);
      for (const name of [...request.headers.keys()]) request.headers.delete(name);
      headers.forEach((value, name) => request.headers.set(name, value));
      const response = await (options.fetch ?? fetch)(request, {
        redirect: "manual",
        signal: AbortSignal.any([c.req.raw.signal, connection.signal]),
      });
      // Bound the connection wait, not an established event stream. The
      // incoming request signal still cancels a disconnected caller's stream.
      clearTimeout(connectionTimeout);
      const responseHeaders = new Headers(response.headers);
      const connectionHeaders = responseHeaders.get("connection")?.split(",") ?? [];
      for (const name of [...HOP_HEADERS, ...connectionHeaders]) responseHeaders.delete(name.trim());
      // Node fetch decodes upstream compression. Its original wire length and
      // encoding cannot describe the body forwarded by this service.
      responseHeaders.delete("content-encoding");
      responseHeaders.delete("content-length");
      // User-scoped responses must never become a shared transport cache entry.
      responseHeaders.set("cache-control", "private, no-store");
      return new Response(response.body, { status: response.status, headers: responseHeaders });
    } catch {
      return c.json({ error: "gateway_unavailable" }, 502, { "cache-control": "no-store" });
    } finally {
      clearTimeout(connectionTimeout);
    }
  });
  return app;
}

export default createGatewayBridge();
