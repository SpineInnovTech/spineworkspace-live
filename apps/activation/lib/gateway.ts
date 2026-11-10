/**
 * Server-side Gateway client for the activation app.
 *
 * The browser never talks to the Gateway directly and never holds a service
 * credential: every read and write goes through this module, which promotes the
 * caller's session to a Bearer token. The Gateway — not this app — resolves
 * tenant, actor, workspace, membership and role.
 */

import { bearerFromRequestHeaders } from "./session";

/**
 * Environment-aware default Gateway origin. Contract-parity rule: the API path,
 * schema and authorization contract are identical in every environment; only
 * the origin changes. Explicit env configuration always wins. This mirrors
 * apps/web/lib/gateway/default-origin.ts so the app family cannot drift.
 */
function defaultGatewayOrigin(): string {
  const env = process.env.NEXT_PUBLIC_VERCEL_ENV ?? process.env.VERCEL_ENV;
  if (env === "production" || env === "preview") return "https://gateway.spineworkspace.com";
  return "http://localhost:8786";
}

export function gatewayBaseUrl(): string {
  const configured =
    process.env.IW_GATEWAY_URL ||
    process.env.GATEWAY_URL ||
    process.env.NEXT_PUBLIC_IW_API_URL;
  return (configured || defaultGatewayOrigin()).replace(/\/+$/, "");
}

export type GatewayResult<T> =
  | { ok: true; status: number; data: T }
  | { ok: false; status: number; error: string; retryable: boolean };

function failure(status: number, error: string, retryable = false): GatewayResult<never> {
  return { ok: false, status, error, retryable };
}

/**
 * Call the Gateway with the caller's credential. A missing credential is a
 * 401, never a silent anonymous read; an unreachable Gateway is a 503 with
 * `retryable`, never an empty success.
 */
export async function gatewayFetch<T>(
  path: string,
  init: { method?: string; body?: unknown; incoming?: Headers } = {}
): Promise<GatewayResult<T>> {
  const incoming = init.incoming ?? (await import("next/headers")).headers();
  const resolved = await incoming;
  const bearer = bearerFromRequestHeaders(resolved);
  if (!bearer) return failure(401, "authentication_required");

  const correlationId = resolved.get("x-correlation-id") ?? crypto.randomUUID();

  try {
    const response = await fetch(`${gatewayBaseUrl()}${path}`, {
      method: init.method ?? "GET",
      headers: {
        Authorization: bearer,
        "Content-Type": "application/json",
        "x-correlation-id": correlationId,
      },
      ...(init.body !== undefined ? { body: JSON.stringify(init.body) } : {}),
      cache: "no-store",
      signal: AbortSignal.timeout(10_000),
    });

    const payload = (await response.json().catch(() => null)) as
      | (T & { error?: string; retryable?: boolean })
      | null;

    if (!response.ok) {
      return failure(
        response.status,
        payload?.error ?? `gateway_${response.status}`,
        payload?.retryable === true
      );
    }
    if (payload === null) return failure(502, "gateway_invalid_response", true);
    return { ok: true, status: response.status, data: payload as T };
  } catch {
    return failure(503, "gateway_unreachable", true);
  }
}
