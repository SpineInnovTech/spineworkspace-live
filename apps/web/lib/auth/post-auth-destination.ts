/**
 * Where to send a person immediately after session exchange.
 * Onboarding is not a gate. The destination is the requested workspace path
 * (default `/workspace/my-work`). Tenant creation is a separate gateway call.
 */

import { safeReturnTo as contractSafeReturnTo } from "@spineworkspace/contracts";
import { workspaceEntryPath } from "@/lib/auth/session-identity";
import { ensureGatewayTenant, gatewayOrigin } from "@/lib/marketplace/gateway-bff";

export function safeReturnTo(value: string | undefined | null): string {
  return contractSafeReturnTo(value, "/workspace");
}

export async function resolvePostAuthReturnTo(
  bearer: string,
  requested?: string | null
): Promise<string> {
  const next = workspaceEntryPath(safeReturnTo(requested));
  try {
    const response = await fetch(`${gatewayOrigin()}/api/v1/auth/me`, {
      headers: { Authorization: bearer },
      cache: "no-store",
      signal: AbortSignal.timeout(8000),
    });
    if (!response.ok) return next;
    const me = (await response.json()) as {
      tenant_id?: string;
      profile?: { tenant_id?: string };
      tenant?: { id?: string };
    };
    // Canon: onboarding is optional, never a gate. Whatever tenancy the
    // session resolves (or doesn't), the person lands on the workspace entry —
    // the canvas answer is authoritative for what they may see, and activation
    // stays reachable as a surface, not an entry wall.
    void me;
    return next;
  } catch {
    return next;
  }
}

export interface SessionWorkspaceResult {
  ok: boolean;
  tenantId: string | null;
  created: boolean;
  error?: string;
}

/**
 * Land on the workspace path and ask the gateway to provision a tenant from
 * the verified principal. A provision failure does not change the destination.
 */
export async function settleAuthenticatedEntry(
  bearer: string,
  requested?: string | null
): Promise<{ returnTo: string; workspace: SessionWorkspaceResult }> {
  const [returnTo, workspace] = await Promise.all([
    resolvePostAuthReturnTo(bearer, requested),
    ensureGatewayTenant(bearer).catch(() => ({
      ok: false as const,
      status: 503,
      error: "workspace_unavailable",
    })),
  ]);
  if (!workspace.ok) {
    return {
      returnTo,
      workspace: { ok: false, tenantId: null, created: false, error: workspace.error },
    };
  }
  return {
    returnTo,
    workspace: { ok: true, tenantId: workspace.tenantId, created: workspace.created },
  };
}
