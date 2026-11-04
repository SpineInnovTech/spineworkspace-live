/**
 * Server-side Gateway proxy helper.
 *
 * Next.js API routes use this to forward authenticated requests to the
 * deployed Gateway Worker. The Gateway validates the JWT, resolves
 * tenant context, and returns D1-backed data.
 *
 * Architectural rule (AGENTS.md §12): No AI or agent has direct access
 * to the Neon canonical database. The browser never talks to the Gateway
 * directly for data — it goes through these BFF routes which forward
 * the user's session token.
 */
import { headers } from "next/headers";
import { bearerFromRequestHeaders } from "@/lib/session";
import { configuredGatewayOrigin, resolveGatewayFetcher } from "@/lib/server/gateway-transport";
import { defaultGatewayOrigin } from "@/lib/gateway/default-origin";

export function resolveGatewayOrigin(env: Record<string, string | undefined>): string | null {
  const urlStr = env.SPINEWORKSPACE_GATEWAY_URL;
  if (!urlStr) return null;
  try {
    const parsed = new URL(urlStr);
    if (parsed.username || parsed.password) return null;
    if (parsed.pathname !== "/" && parsed.pathname !== "") return null;
    if (parsed.protocol === "https:") {
      return parsed.origin;
    }
    if (parsed.protocol === "http:") {
      if (
        (parsed.hostname === "localhost" || parsed.hostname === "127.0.0.1") &&
        env.SPINEWORKSPACE_ALLOW_INSECURE_LOOPBACK_GATEWAY === "true"
      ) {
        return parsed.origin;
      }
      return null;
    }
    return null;
  } catch {
    return null;
  }
}

const GATEWAY_URL =
  resolveGatewayOrigin(process.env) ||
  process.env.IW_GATEWAY_URL ||
  process.env.GATEWAY_URL ||
  process.env.NEXT_PUBLIC_GATEWAY_URL ||
  process.env.NEXT_PUBLIC_IW_API_URL || defaultGatewayOrigin();

/**
 * Get the user's bearer credential from the incoming request: the
 * Gateway-validated One Access session (ADR-2026-11-03-01), either an
 * explicit `Authorization` header or the `iw_session`/`DS` cookie. Fails
 * closed (never mints a token) when neither is present.
 *
 * `incomingHeaders` is normally omitted so this reads the ambient request
 * via `next/headers` — route handlers never need to pass it. Tests pass an
 * explicit `Headers` object since `next/headers` only resolves inside a
 * live Next.js request scope.
 */
export async function getAuthToken(incomingHeaders?: Headers): Promise<string> {
  const incoming = incomingHeaders ?? (await headers());
  const bearer = bearerFromRequestHeaders(incoming);
  if (!bearer) {
    throw new GatewayError("No session credential for Gateway request", 401, "/auth/token");
  }
  return bearer.replace(/^Bearer\s+/i, "");
}

/**
 * Read tenant membership from the access token. Never mint `tenant_${userId}`.
 * One tenant has many users; user id is not a tenant id.
 */
export async function getTenantId(incomingHeaders?: Headers): Promise<string> {
  const token = await getAuthToken(incomingHeaders).catch(() => "");
  const claims = decodeAccessTokenClaims(token);
  const tenantId = claims?.tenant_id || claims?.tenantId || claims?.org_id;
  if (!tenantId) {
    throw new GatewayError("No tenant context", 403, "/auth/tenant");
  }
  return tenantId;
}

function decodeAccessTokenClaims(token: string): {
  tenant_id?: string;
  tenantId?: string;
  org_id?: string;
  sub?: string;
} | null {
  const parts = token.split(".");
  if (parts.length < 2) return null;
  try {
    const json = Buffer.from(parts[1], "base64url").toString("utf8");
    return JSON.parse(json) as {
      tenant_id?: string;
      tenantId?: string;
      org_id?: string;
      sub?: string;
    };
  } catch {
    return null;
  }
}

/**
 * Proxy a request to the Gateway, forwarding the auth token.
 */
export async function gatewayFetch<T = unknown>(
  path: string,
  options: {
    method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
    body?: Record<string, unknown>;
    query?: Record<string, string | number | undefined>;
    headers?: Record<string, string>;
  } = {}
): Promise<T> {
  const origin = configuredGatewayOrigin(GATEWAY_URL);
  if (!origin) throw new GatewayError("Gateway is not configured", 503, path);
  const url = new URL(`${origin}${path}`);

  if (options.query) {
    for (const [key, value] of Object.entries(options.query)) {
      if (value !== undefined) {
        url.searchParams.set(key, String(value));
      }
    }
  }

  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...options.headers,
  };

  try {
    const token = await getAuthToken();
    if (token) {
      headers["Authorization"] = `Bearer ${token}`;
    }
  } catch { /* noop */ }

  const response = await (await resolveGatewayFetcher())(url.toString(), {
    method: options.method || "GET",
    headers,
    body: options.body ? JSON.stringify(options.body) : undefined,
  });

  if (!response.ok) {
    const text = await response.text().catch(() => response.statusText);
    throw new GatewayError(`Gateway ${response.status}: ${text}`, response.status, path);
  }

  return response.json();
}

/**
 * Gateway error with status code and path for upstream error handling.
 */
export class GatewayError extends Error {
  constructor(
    message: string,
    public status: number,
    public path: string
  ) {
    super(message);
    this.name = "GatewayError";
  }
}

/**
 * Export the Gateway URL for routes that need raw fetch control.
 */
export { GATEWAY_URL };
