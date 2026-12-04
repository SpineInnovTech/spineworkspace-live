import { FABRIC_ACTOR_ENDPOINT, fabricGatewayOrigin } from "./fabric-runtime";

/**
 * The identity seam.
 *
 * Spine Fabric trusts nothing it can read from a browser. A session exists only after the Gateway answers
 * `GET /api/v1/workbench/actor` for the caller's bearer, exactly as Agentic Home does it. The claims this
 * returns are the ones the Gateway verified; the loader forwards them, it never invents them.
 *
 * One Auth will deliver that bearer as an httpOnly session cookie. The cookie name is fixed in step 11, so
 * today only an explicit `Authorization: Bearer …` is accepted (developer and server-to-server use). There is
 * deliberately no fallback identity, no demo tenant and no environment-derived tenant.
 */

export interface FabricSession {
  bearer: string;
  tenantId: string;
  workspaceId: string;
  userId: string;
  roles: string[];
}

export type FabricSessionResult =
  | { status: "signed_out" }
  | { status: "denied" }
  | { status: "unavailable"; endpoint: string; detail: string }
  | { status: "verified"; session: FabricSession };

export interface FabricSessionOptions {
  origin?: string;
  fetchImpl?: typeof fetch;
}

function bearerFrom(headers: Headers): string | null {
  const raw = headers.get("authorization");
  if (!raw?.toLowerCase().startsWith("bearer ")) return null;
  const token = raw.slice(7).trim();
  return token || null;
}

const text = (value: unknown): string | null => (typeof value === "string" && value.trim() ? value : null);

export async function readFabricSession(headers: Headers, options: FabricSessionOptions = {}): Promise<FabricSessionResult> {
  const bearer = bearerFrom(headers);
  if (!bearer) return { status: "signed_out" };

  const origin = (options.origin ?? fabricGatewayOrigin()).replace(/\/+$/, "");
  const fetchImpl = options.fetchImpl ?? fetch;
  const endpoint = `${origin}${FABRIC_ACTOR_ENDPOINT}`;

  const response = await fetchImpl(endpoint, {
    headers: { accept: "application/json", authorization: `Bearer ${bearer}` },
    cache: "no-store",
    signal: AbortSignal.timeout(5000),
  }).catch(() => null);

  if (!response) return { status: "unavailable", endpoint: FABRIC_ACTOR_ENDPOINT, detail: "gateway_unreachable" };
  if (response.status === 401) return { status: "signed_out" };
  if (response.status === 403) return { status: "denied" };
  if (!response.ok) return { status: "unavailable", endpoint: FABRIC_ACTOR_ENDPOINT, detail: `gateway_${response.status}` };

  const actor = (await response.json().catch(() => null)) as Record<string, unknown> | null;
  const tenantId = text(actor?.tenant_id);
  const workspaceId = text(actor?.workspace_id);
  const userId = text(actor?.actor_id);
  if (!tenantId || !workspaceId || !userId) {
    return { status: "unavailable", endpoint: FABRIC_ACTOR_ENDPOINT, detail: "actor_incomplete" };
  }

  return {
    status: "verified",
    session: {
      bearer,
      tenantId,
      workspaceId,
      userId,
      roles: Array.isArray(actor?.roles) ? (actor.roles as unknown[]).filter((role): role is string => typeof role === "string") : [],
    },
  };
}
