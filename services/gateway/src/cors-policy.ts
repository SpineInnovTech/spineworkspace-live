export const DEFAULT_CORS_METHODS = "GET, POST, PUT, PATCH, DELETE, OPTIONS";
export const DEFAULT_CORS_HEADERS =
  "Authorization, X-MCP-Key, Content-Type, x-tenant-id, x-user-id, x-idempotency-key, x-correlation-id, x-view-context, x-approval-token";

export function parseAllowedOrigins(value?: string): string[] {
  return (value ?? "")
    .split(",")
    .map((origin) => origin.trim().replace(/\/$/, ""))
    .filter(Boolean);
}

export function resolveCorsOrigin(request: Request, allowedOrigins: readonly string[]): string {
  const requestOrigin = request.headers.get("Origin")?.trim().replace(/\/$/, "") ?? "";
  return requestOrigin && allowedOrigins.includes(requestOrigin) ? requestOrigin : "";
}

export function applyCorsHeaders(
  response: Response,
  request: Request,
  allowedOrigins: readonly string[],
  options: { credentials?: boolean } = {}
): Response {
  const corsOrigin = resolveCorsOrigin(request, allowedOrigins);
  if (!corsOrigin) return response;

  response.headers.set("Access-Control-Allow-Origin", corsOrigin);
  response.headers.set("Vary", "Origin");
  if (options.credentials) response.headers.set("Access-Control-Allow-Credentials", "true");
  return response;
}

export function corsPreflight(
  request: Request,
  allowedOrigins: readonly string[],
  options: { credentials?: boolean } = {}
): Response {
  const response = new Response(null, { status: 200 });
  applyCorsHeaders(response, request, allowedOrigins, options);
  response.headers.set("Access-Control-Allow-Methods", DEFAULT_CORS_METHODS);
  response.headers.set("Access-Control-Allow-Headers", DEFAULT_CORS_HEADERS);
  response.headers.set("Access-Control-Max-Age", "86400");
  return response;
}

/**
 * Normalize credentialed CORS on a finished response.
 *
 * Browser clients call the Gateway with `credentials: "include"`; the
 * preflight already advertises `Access-Control-Allow-Credentials: true`, but
 * many route handlers set only `Access-Control-Allow-Origin`, so the actual
 * response was rejected by the browser. This adds the credentials flag (and
 * `Vary: Origin`) ONLY when the response echoes the exact request Origin AND
 * that origin is explicitly allowlisted — it never admits a new origin, and
 * wildcard (`*`) responses are left untouched. An empty ACAO (no origin
 * resolved) is removed together with any stray credentials grant.
 */
export function ensureCredentialedCors(
  response: Response,
  request: Request,
  allowedOrigins: readonly string[]
): Response {
  const allowOrigin = response.headers.get("Access-Control-Allow-Origin");
  if (!allowOrigin) {
    // Handlers that resolved no allowed origin set ACAO to "" — drop it, and
    // never leave a credentials grant without an origin grant.
    response.headers.delete("Access-Control-Allow-Origin");
    response.headers.delete("Access-Control-Allow-Credentials");
    return response;
  }
  if (allowOrigin === "*") return response;
  const requestOrigin = request.headers.get("Origin")?.trim().replace(/\/$/, "") ?? "";
  if (!requestOrigin || allowOrigin !== requestOrigin) return response;
  if (!allowedOrigins.includes(requestOrigin)) return response;
  response.headers.set("Access-Control-Allow-Credentials", "true");
  const vary = response.headers.get("Vary");
  if (!vary || !/(^|,)\s*origin\s*(,|$)/i.test(vary)) {
    response.headers.set("Vary", vary ? `${vary}, Origin` : "Origin");
  }
  return response;
}

/**
 * Replace any CORS grant on a (possibly upstream) response with the lane's
 * allowlist decision: an exact allowlisted Origin gets ACAO + credentials;
 * anything else (foreign origin, no origin) gets NO ACAO and NO credentials.
 * Never reflects an arbitrary Origin and never pairs credentials with `*`.
 */
export function withAllowlistedCors(
  response: Response,
  request: Request,
  allowedOrigins: readonly string[]
): Response {
  const out = new Response(response.body, response);
  out.headers.delete("Access-Control-Allow-Origin");
  out.headers.delete("Access-Control-Allow-Credentials");
  applyCorsHeaders(out, request, allowedOrigins, { credentials: true });
  out.headers.set("Vary", "Origin");
  return out;
}
