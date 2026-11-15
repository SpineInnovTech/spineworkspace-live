import { parseOperatorReconciliation } from "@spineworkspace/contracts";
import { BOARD_SCOPE_HEADER, boardScopeKey } from "@/lib/board-scope";
import { gatewayBase } from "@/lib/server/board/upstream";
import { getGatewaySessionCredential, resolveActor } from "@/lib/server/session";
export const dynamic = "force-dynamic";
const reply = (body: unknown, status = 200) => Response.json(body, { status, headers: { "Cache-Control": "private, no-store", Vary: "Cookie, Authorization" } });
export async function GET(request: Request) {
  if (new URL(request.url).search) return reply({ error: "invalid_operator_request" }, 400);
  try {
    const actor = await resolveActor(request);
    if (!actor) return reply({ error: "authentication_required" }, 401);
    if (actor.via !== "session" || !actor.workspaceId || actor.profile !== "admin") return reply({ error: "forbidden" }, 403);
    const scope = boardScopeKey({ ...actor, workspaceId: actor.workspaceId });
    if (request.headers.get(BOARD_SCOPE_HEADER) !== scope) return reply({ error: "workspace_changed" }, 409);
    const credential = await getGatewaySessionCredential(request), base = gatewayBase() || process.env.GATEWAY_URL?.trim().replace(/\/+$/, "");
    if (!credential) return reply({ error: "authentication_required" }, 401);
    if (!base) return reply({ error: "operator_reconciliation_unavailable" }, 503);
    const response = await fetch(`${base}/api/v1/control-reconciliation`, { headers: { authorization: `Bearer ${credential}`, "x-tenant-id": actor.tenantId, "x-expected-workspace-id": actor.workspaceId }, cache: "no-store", redirect: "error", signal: AbortSignal.timeout(25_000) });
    if (!response.ok) return reply({ error: "operator_reconciliation_unavailable" }, [401, 403, 409].includes(response.status) ? response.status : 503);
    const data = parseOperatorReconciliation(await response.json(), { tenantId: actor.tenantId, workspaceId: actor.workspaceId, principalId: actor.userId });
    return data ? reply({ scope, data }) : reply({ error: "operator_reconciliation_invalid_evidence" }, 503);
  } catch { return reply({ error: "operator_reconciliation_unavailable" }, 503); }
}
