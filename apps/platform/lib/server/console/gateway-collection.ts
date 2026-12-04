import "server-only";

import { gatewayBase } from "@/lib/server/board/upstream";
import { correlationIdFor } from "@/lib/server/platform-api";
import { getGatewaySessionCredential } from "@/lib/server/session";

export type GatewayCollectionResult =
  | { state: "ready"; payload: unknown }
  | { state: "denied" }
  | { state: "unbound" }
  | { state: "unavailable" };

/**
 * Reads one Gateway collection for a viewer. No probing, no defaults: an unbound Gateway, a missing session or a
 * non-OK answer each get their own state so a screen can state the truth instead of rendering an empty table.
 */
export async function readGatewayCollection(
  viewer: { tenantId: string; workspaceId?: string; profile: string; via: "session" | "api-key" },
  path: string,
  request?: Request
): Promise<GatewayCollectionResult> {
  if (viewer.via !== "session" || !viewer.workspaceId) return { state: "denied" };
  const base = gatewayBase() || process.env.GATEWAY_URL?.trim().replace(/\/+$/, "");
  if (!base) return { state: "unbound" };
  const credential = await getGatewaySessionCredential(request);
  if (!credential) return { state: "denied" };

  try {
    const response = await fetch(`${base}${path}`, {
      headers: {
        authorization: `Bearer ${credential}`,
        "x-tenant-id": viewer.tenantId,
        "x-expected-workspace-id": viewer.workspaceId,
        accept: "application/json",
        ...(request ? { "x-correlation-id": correlationIdFor(request) } : {}),
      },
      cache: "no-store",
    });
    if (response.status === 401 || response.status === 403) return { state: "denied" };
    if (!response.ok) return { state: "unavailable" };
    return { state: "ready", payload: await response.json() };
  } catch {
    return { state: "unavailable" };
  }
}
