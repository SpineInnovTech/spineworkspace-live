import { resolveGatewayFetcher } from "@/lib/server/gateway-transport";
import type { CanonicalSignalPayload } from "./spine-signal-canonical";


export async function fetchSpineSignalRow(
  origin: string,
  signalId: string,
  authorization: string | null
): Promise<{ row: Record<string, unknown> | null; tenantId: string; status: number }> {
  const url = `${origin}/api/v1/spine/signals?limit=100`;
  const res = await (await resolveGatewayFetcher())(url, {
    method: "GET",
    cache: "no-store",
    headers: {
      "Content-Type": "application/json",
      ...(authorization ? { Authorization: authorization } : {}),
    },
    signal: AbortSignal.timeout(10_000),
  });
  if (!res.ok) {
    return { row: null, tenantId: "", status: res.status };
  }
  const body = (await res.json()) as { data?: unknown; tenant_id?: string };
  const tenantId = typeof body.tenant_id === "string" ? body.tenant_id : "";
  const rows = Array.isArray(body.data) ? (body.data as Record<string, unknown>[]) : [];
  const row =
    rows.find((r) => r.signal_id === signalId || r.id === signalId) ?? null;
  return { row, tenantId, status: 200 };
}

export async function postCanonicalSignalToPipeline(
  origin: string,
  authorization: string | null,
  tenantId: string,
  signal: CanonicalSignalPayload
): Promise<Response> {
  const url = `${origin}/api/v1/pipeline/v1/spine/signal/canonical`;
  return (await resolveGatewayFetcher())(url, {
    method: "POST",
    cache: "no-store",
    headers: {
      "Content-Type": "application/json",
      "x-tenant-id": tenantId,
      ...(authorization ? { Authorization: authorization } : {}),
    },
    body: JSON.stringify({ signal }),
    signal: AbortSignal.timeout(15_000),
  });
}
