import { configuredGatewayOrigin, resolveGatewayFetcher } from "@/lib/server/gateway-transport";

export interface RenewalScope { userId: string; tenantId: string; workspaceId: string }

/** Continuity hints only: Gateway independently verifies current identity and membership. */
export async function verifyRenewalScope(credential: string, expected: RenewalScope): Promise<
  { ok: true } | { ok: false; status: 401 | 403 | 503 }
> {
  try {
    const origin = configuredGatewayOrigin();
    if (!origin) return { ok: false, status: 503 };
    const fetcher = await resolveGatewayFetcher(undefined, { tenantSelection: false });
    const response = await fetcher(`${origin}/api/v1/workbench/actor`, {
      headers: { Authorization: `Bearer ${credential}`, "x-tenant-id": expected.tenantId, "x-expected-workspace-id": expected.workspaceId },
      cache: "no-store", signal: AbortSignal.timeout(8_000),
    });
    if (!response.ok) return { ok: false, status: response.status === 401 || response.status === 403 ? response.status : 503 };
    const actor: unknown = await response.json();
    if (!actor || typeof actor !== "object" || Array.isArray(actor)) return { ok: false, status: 503 };
    const current = actor as Record<string, unknown>;
    return current.actor_type === "human" && current.actor_id === expected.userId && current.tenant_id === expected.tenantId
      && current.workspace_id === expected.workspaceId ? { ok: true } : { ok: false, status: 403 };
  } catch { return { ok: false, status: 503 }; }
}
