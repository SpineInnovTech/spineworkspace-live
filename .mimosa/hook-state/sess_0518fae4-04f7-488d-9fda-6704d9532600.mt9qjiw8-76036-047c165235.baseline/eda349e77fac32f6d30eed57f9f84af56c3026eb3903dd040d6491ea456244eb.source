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
