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

const GATEWAY_URL =
  process.env.GATEWAY_URL ||
  process.env.NEXT_PUBLIC_GATEWAY_URL ||
  "https://gateway.dev.integratewise.ai";

/**
 * Get the user's auth token from Clerk (when available) or return null
 * in dev mode without Clerk.
 */
export async function getAuthToken(): Promise<string | null> {
  const clerkKey = process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY;

  if (clerkKey) {
    const { auth } = await import("@clerk/nextjs/server");
    const { getToken } = await auth();
    const token = await getToken();
    return token;
  }

  // Dev mode without Clerk — Gateway will use Customer Zero demo tenant
  return null;
}

/**
 * Resolve the tenant ID for the current request.
 * In dev mode without Clerk, returns 'tenant_demo'.
 */
export async function getTenantId(): Promise<string> {
  const clerkKey = process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY;

  if (clerkKey) {
    const { auth } = await import("@clerk/nextjs/server");
    const { userId } = await auth();
    if (!userId) throw new Error("Unauthorized");
    return `tenant_${userId}`;
  }

  return "tenant_demo";
}

/**
 * Proxy a request to the Gateway, forwarding the auth token.
 *
 * @param path - Gateway path (e.g. "/api/v1/pipeline/entities")
 * @param options - Request options
 * @returns Gateway response as parsed JSON, or throws on error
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

  const token = await getAuthToken();
  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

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
