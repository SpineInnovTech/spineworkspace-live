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

export function createGatewayBridge(options: {
  origin?: () => string | undefined;
  development?: () => boolean;
  fetch?: typeof fetch;
  previewReadOnly?: () => boolean;
} = {}) {
  const app = new Hono();
  app.all("/api/*", async (c) => {
    const origin = gatewayOrigin(
      (options.origin ?? (() => process.env.CLOUDFLARE_GATEWAY_URL))(),
      (options.development ?? (() => process.env.NODE_ENV !== "production"))(),
    );
    if (!origin) return c.json({ error: "gateway_not_configured" }, 503);
    if (!["GET", "HEAD", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"].includes(c.req.method)) {
      return c.json({ error: "method_not_allowed" }, 405);
    }

    const incoming = new URL(c.req.url);
    const localPreview = process.env.V0_LOCAL_PREVIEW_READ_ONLY === "1";
    const verifiedLocal = process.env.NODE_ENV === "development" &&
      !process.env.VERCEL && !process.env.VERCEL_ENV;
    if (localPreview && !verifiedLocal && !options.previewReadOnly) {
      return c.json({ error: "preview_environment_unverified" }, 503);
    }
    const readOnly = (options.previewReadOnly ?? (() => localPreview && verifiedLocal))();
    if (readOnly && !["GET", "HEAD", "OPTIONS"].includes(c.req.method)) {
      return c.json({ error: "PREVIEW_WRITE_DISABLED" }, 403);
    }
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
