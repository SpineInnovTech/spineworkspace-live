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
 * wildcard (`*`) responses are left untouched.
 */
export function ensureCredentialedCors(
  response: Response,
  request: Request,
  allowedOrigins: readonly string[]
): Response {
  const allowOrigin = response.headers.get("Access-Control-Allow-Origin");
  if (!allowOrigin || allowOrigin === "*") return response;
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
