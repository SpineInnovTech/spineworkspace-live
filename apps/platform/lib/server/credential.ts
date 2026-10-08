/**
 * Platform credential check.
 *
 * Identity authority is the Gateway session. This module does not decode a
 * JWT, fall back to Clerk, or accept a credential because it is non-empty.
 */

export type VerifyCredentialResult =
  | { ok: true; userId: string; tenantId: string; profile: "operator" }
  | { ok: false; error: string; status?: number };

function gatewayOrigin(): string {
  return (
    process.env.IW_GATEWAY_URL ||
    process.env.GATEWAY_URL ||
    process.env.NEXT_PUBLIC_IW_API_URL ||
    ""
  ).replace(/\/$/, "");
}

export async function verifyCredential(credential: string): Promise<VerifyCredentialResult> {
  const gateway = gatewayOrigin();
  if (!gateway) {
    return { ok: false, error: "Identity authority is not configured", status: 503 };
  }
  const authorization = credential.startsWith("Bearer ") ? credential : `Bearer ${credential}`;
  let response: Response;
  try {
    response = await fetch(`${gateway}/api/v1/workbench/actor`, {
      headers: { authorization },
      cache: "no-store",
    });
  } catch {
    return { ok: false, error: "Identity authority is unreachable", status: 503 };
  }
  if (!response.ok) {
    return { ok: false, error: "Invalid or expired credential.", status: 401 };
  }
  const actor = (await response.json().catch(() => null)) as {
    actor_id?: unknown;
    tenant_id?: unknown;
  } | null;
  if (!actor || typeof actor.actor_id !== "string" || !actor.actor_id) {
    return { ok: false, error: "Invalid or expired credential.", status: 401 };
  }
  if (typeof actor.tenant_id !== "string" || !actor.tenant_id) {
    return { ok: false, error: "No tenant context", status: 403 };
  }
  return {
    ok: true,
    userId: actor.actor_id,
    tenantId: actor.tenant_id,
    profile: "operator",
  };
}
