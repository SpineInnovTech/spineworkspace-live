/**
 * Where to send a person immediately after session exchange.
 * Returning customers with a tenant → workspace; new external users → onboarding.
 */

import { safeReturnTo as contractSafeReturnTo } from "@spineworkspace/contracts";
import { workspaceEntryPath } from "@/lib/auth/session-identity";
import { gatewayOrigin } from "@/lib/marketplace/gateway-bff";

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
