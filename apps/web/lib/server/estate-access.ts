import { bearerFromRequestHeaders } from "@/lib/session";
import { configuredGatewayOrigin, resolveGatewayFetcher } from "./gateway-transport";

export interface EstateAccess { status: number; message: string; authorization?: string; canDecide?: boolean }

/** Tenant membership roles do not confer authority over the platform estate. */
export async function readEstateAccess(incoming: Headers, fetcher?: typeof fetch, origin = configuredGatewayOrigin()): Promise<EstateAccess> {
  const authorization = bearerFromRequestHeaders(incoming);
  if (!authorization) return { status: 401, message: "Sign in to open the platform console." };
  if (!origin) return { status: 503, message: "Platform operator verification is unavailable." };
  try {
    const response = await (fetcher ?? await resolveGatewayFetcher())(`${origin}/api/v1/workbench/actor`, {
      headers: { authorization }, cache: "no-store", signal: AbortSignal.timeout(8000),
    });
    if (!response.ok) return { status: response.status === 401 || response.status === 403 ? response.status : 503, message: "Platform operator verification was not confirmed." };
    const actor = await response.json() as { actor_id?: unknown; authorization_scope?: unknown; permissions?: unknown };
    const permissions = Array.isArray(actor.permissions) ? actor.permissions : [];
    // Current Gateway membership responses omit these fields and are denied.
    // No environment flag, work role, tenant-admin role or browser header bypasses this boundary.
    if (typeof actor.actor_id !== "string" || !actor.actor_id || actor.authorization_scope !== "platform" || !permissions.includes("platform:estate:read")) {
      return { status: 403, message: "Verified platform operator access is required. Organization administrator access does not grant estate access." };
    }
    return { status: 200, message: "Verified platform operator", authorization, canDecide: permissions.includes("platform:estate:decide") };
  } catch { return { status: 503, message: "Platform operator verification is unavailable." }; }
}

export function estateUpstreamPath(target: string, parts: string[], method: string): string | null {
  if (parts.some((part) => !/^[a-zA-Z0-9_-]+$/.test(part))) return null;
  const path = parts.join("/");
  if (method === "GET" && target === "platform" && ["workspace/discovery", "auth/session", "connections", "connectors/mcp-pool"].includes(path)) return `/api/v1/${path}`;
  if (method === "GET" && target === "gateway" && ["health", "health/ready", "api/v1/intelligence/proposals"].includes(path)) return `/${path}`;
  if (method === "POST" && target === "gateway" && /^api\/v1\/intelligence\/proposals\/[a-zA-Z0-9_-]+\/(approve|reject)$/.test(path)) return `/${path}`;
  return null;
}
