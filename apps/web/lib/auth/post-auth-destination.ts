/**
 * Where to send a person immediately after session exchange.
 * Returning customers with a tenant → workspace; tenant-less first entries →
 * auto-provisioned via the backend (marketplace/federated entry model), then
 * landed on the workspace. Onboarding remains optional, never a gate.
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
    const tenantId = me.tenant_id ?? me.profile?.tenant_id ?? me.tenant?.id;
    if (!tenantId) {
      // Marketplace/federated entry: tenant-less sessions get the tenant +
      // workspace auto-provisioned in the backend before they land — the user
      // never sees an onboarding wall. The endpoint is idempotent (INSERT OR
      // IGNORE + single-membership check). Failure degrades to the honest
      // empty state, never blocks entry.
      try {
        await fetch(`${gatewayOrigin()}/api/v1/onboarding/workspace`, {
          method: "POST",
          headers: { Authorization: bearer, "Content-Type": "application/json" },
          body: "{}",
          cache: "no-store",
          signal: AbortSignal.timeout(10000),
        });
      } catch {
        // provisioning unavailable — land anyway, canvas answers authoritatively
      }
    }
    return next;
  } catch {
    return next;
  }
}
