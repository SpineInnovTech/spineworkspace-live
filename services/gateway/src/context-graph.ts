import { parseContextGraphEvidence } from "@spineworkspace/contracts";
import type { ApprovalReviewScope } from "./workspace-approval-review";
import type { PipelineConsoleGatewayDeps } from "./pipeline-console";
const reply = (value: unknown, status = 200) => Response.json(value, { status, headers: { "Cache-Control": "private, no-store" } });
export async function handleContextGraphGateway(request: Request, scope: ApprovalReviewScope, deps: PipelineConsoleGatewayDeps): Promise<Response> {
  if (!scope.productSessionVerified || !scope.tenantId || !scope.workspaceId || !scope.actorId) return reply({ error: "product_session_required" }, 401);
  const role = scope.membershipRole.toLowerCase();
  if (!["owner", "admin", "member", "manager", "analyst", "operator"].includes(role)) return reply({ error: "forbidden" }, 403);
  if (request.headers.get("x-expected-workspace-id") !== scope.workspaceId) return reply({ error: "workspace_scope_changed" }, 409);
  const url = new URL(request.url);
  if (url.pathname !== "/api/v1/context-graph" || url.search) return reply({ error: "route_not_found" }, 404);
  if (request.method !== "GET") return reply({ error: "method_not_allowed" }, 405);
  if (!deps.pipeline || !deps.serviceSecret) return reply({ error: "context_graph_unavailable" }, 503);
  try {
    const response = await deps.pipeline.fetch(new Request("https://pipeline/internal/console/context-graph", {
      headers: { "x-service-secret": deps.serviceSecret, "x-tenant-id": scope.tenantId, "x-workspace-id": scope.workspaceId, "x-actor-id": scope.actorId, "x-actor-role": role },
      redirect: "manual", signal: AbortSignal.timeout(12_000),
    }));
    if (!response.ok) return reply({ error: "context_graph_unavailable" }, response.status === 403 ? 403 : 503);
    const data = parseContextGraphEvidence(await response.json(), { tenantId: scope.tenantId, workspaceId: scope.workspaceId, principalId: scope.actorId });
    return data ? reply(data) : reply({ error: "context_graph_invalid_evidence" }, 503);
  } catch { return reply({ error: "context_graph_unavailable" }, 503); }
}
