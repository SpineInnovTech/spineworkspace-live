/**
 * The only place a credential becomes an actor.
 *
 * One Auth does not verify JWTs itself. The Gateway already verifies Clerk tokens against the instance JWKS
 * (`services/gateway/src/clerk-auth.ts`) and resolves the trusted actor, so this app asks it and nothing more. A second
 * verifier in the identity app would be a second authority, which is exactly what the architecture forbids.
 */

/**
 * The Gateway's actor response as it is actually issued by GET /api/v1/workbench/actor:
 * `actor_id`, `actor_type`, `tenant_id`, `workspace_id`, `roles`. Declared once, in
 * `@spineworkspace/workbench-config`; this alias exists only so the client is typed without importing the package at
 * runtime.
 */
export type { GatewayActor } from "@spineworkspace/workbench-config";
import type { GatewayActor } from "@spineworkspace/workbench-config";

export class GatewayError extends Error {
  constructor(readonly status: number, message: string) {
    super(message);
    this.name = "GatewayError";
  }
}

export interface ResolveActorOptions {
  gatewayOrigin?: string;
  fetchImpl?: typeof fetch;
  timeoutMs?: number;
}

/** Ask the Gateway who this credential belongs to. Never logs or echoes the credential. */
export async function resolveActor(token: string, options: ResolveActorOptions = {}): Promise<GatewayActor> {
  const origin = (options.gatewayOrigin ?? process.env.IW_GATEWAY_URL ?? "https://gateway.spineworkspace.com").replace(/\/$/, "");
  const doFetch = options.fetchImpl ?? fetch;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), options.timeoutMs ?? 8000);
  try {
    const response = await doFetch(`${origin}/api/v1/workbench/actor`, {
      method: "GET",
      headers: { Authorization: `Bearer ${token}`, Accept: "application/json" },
      signal: controller.signal,
      cache: "no-store",
    });
    if (response.status === 401 || response.status === 403) throw new GatewayError(response.status, "credential not accepted");
    if (!response.ok) throw new GatewayError(response.status, `gateway returned ${response.status}`);
    const body = (await response.json()) as Record<string, unknown> & { actor?: Record<string, unknown> };
    const actor = (body.actor ?? body) as Record<string, unknown>;
    if (typeof actor?.actor_id !== "string" || !actor.actor_id) throw new GatewayError(502, "gateway returned no actor");
    return actor as never;
  } finally {
    clearTimeout(timer);
  }
}
