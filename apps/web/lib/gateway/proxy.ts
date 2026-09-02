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

export function resolveGatewayOrigin(env: Record<string, string | undefined>): string | null {
  const urlStr = env.INTEGRATEWISE_GATEWAY_URL;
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
        env.INTEGRATEWISE_ALLOW_INSECURE_LOOPBACK_GATEWAY === "true"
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
  process.env.GATEWAY_URL ||
  process.env.NEXT_PUBLIC_GATEWAY_URL ||
  "https://gateway.dev.integratewise.ai";

/**
 * Get the user's auth token from Clerk (when available) or fail closed.
 */
export async function getAuthToken(): Promise<string> {
  const clerkKey = process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY;

  if (!clerkKey) {
    throw new GatewayError("One Access is not configured", 503, "/auth/token");
  }

  const { auth } = await import("@clerk/nextjs/server");
  const { getToken } = await auth();
  const token = await getToken();
  return token || "";
}

/**
 * Resolve the tenant ID for the current request.
 */
export async function getTenantId(): Promise<string> {
  const clerkKey = process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY;

  if (clerkKey) {
    try {
      const { auth } = await import("@clerk/nextjs/server");
      const { userId } = await auth();
      if (userId) return `tenant_${userId}`;
    } catch {}
  }

  return "tenant_demo";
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
  const url = new URL(`${GATEWAY_URL}${path}`);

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
  } catch {}

  const response = await fetch(url.toString(), {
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

/**
 * Queries the workspace discovery endpoint, composing tenant-scoped state
 * from principal resolution, connector catalog, onboarding hydration,
 * Spine entity summaries, governance, signals, and pending proposals.
 *
 * This is the canonical projection that the Workbench consumes on first render.
 * It must not be replaced by local in-memory placeholder data.
 */
export async function getWorkspaceDiscovery(
  init?: RequestInit
): Promise<WorkspaceDiscoveryResponse> {
  const token = await getAuthToken();
  const base = new URL(`${GATEWAY_URL}/api/platform/v1/workspace`, GATEWAY_URL);

  // Forward the authenticated session; the apps/web route derives principal/tenant
  // from the session and fails closed if the cookie/metadata is missing or tampered.
  const url = new URL(base.toString());
  if (token) {
    url.searchParams.set("authorization", token);
  }
  if (init?.headers) {
    for (const [key, value] of Object.entries(init.headers)) {
      url.searchParams.set(key, String(value));
    }
  }

  const response = await fetch(url.toString(), {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
      ...init?.headers,
    },
    credentials: "include",
  });

  if (!response.ok) {
    const text = await response.text().catch(() => response.statusText);
    throw new GatewayError(
      `Workspace discovery ${response.status}: ${text}`,
      response.status,
      "/api/platform/v1/workspace"
    );
  }

  return response.json() as Promise<WorkspaceDiscoveryResponse>;
}
