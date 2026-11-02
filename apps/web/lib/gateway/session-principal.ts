import { resolveGatewayFetcher } from "@/lib/server/gateway-transport";
const GATEWAY_URL =
  process.env.IW_GATEWAY_URL ||
  process.env.GATEWAY_URL ||
  process.env.NEXT_PUBLIC_IW_API_URL ||
  "https://gateway.spineworkspace.com";

export type SessionPrincipal = {
  tenantId: string;
  userId: string;
  role?: string;
};

export async function resolveSessionPrincipal(
  bearer: string,
  correlationId: string
): Promise<SessionPrincipal | null> {
  try {
    const res = await (await resolveGatewayFetcher())(`${GATEWAY_URL}/api/v1/auth/me`, {
      headers: {
        Authorization: bearer.startsWith("Bearer ") ? bearer : `Bearer ${bearer}`,
        "Content-Type": "application/json",
        "x-correlation-id": correlationId,
      },
      cache: "no-store",
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) return null;
    const body = (await res.json()) as {
      tenant?: { id?: string };
      tenant_id?: string;
      user?: { id?: string };
      user_id?: string;
      sub?: string;
      role?: string;
      user_role?: string;
    };
    const tenantId = body.tenant?.id ?? body.tenant_id;
    const userId = body.user?.id ?? body.user_id ?? body.sub;
    if (!tenantId || !userId) return null;
    const role = body.role ?? body.user_role;
    return role ? { tenantId, userId, role } : { tenantId, userId };
  } catch {
    return null;
  }
}
