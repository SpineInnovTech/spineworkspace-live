import { parseApprovalOutcome, parseApprovalWorkResumption } from "@spineworkspace/contracts";
import { BOARD_SCOPE_HEADER, boardScopeKey } from "@/lib/board-scope";
import { isApprovalPlanId } from "@/lib/approval-review";
import { parseApprovalWorkflow } from "@/lib/approval-workflow";
import { gatewayBase } from "@/lib/server/board/upstream";
import { correlationIdFor, platformReply } from "@/lib/server/platform-api";
import { isSameOriginMutation } from "@/lib/server/request-origin";
import { getGatewaySessionCredential, resolveActor } from "@/lib/server/session";

export const dynamic = "force-dynamic";
type Route = { params: Promise<{ planId: string; action: string }> };
function reply(request: Request, body: unknown, status = 200) {
  return platformReply(request, body, status);
}
async function forward(request: Request, route: Route) {
  const { planId, action } = await route.params;
  if (!isApprovalPlanId(planId) || !["workflow", "decide", "outcome", "resume"].includes(action) || new URL(request.url).search)
    return reply(request, { error: "invalid_approval_workflow_request" }, 400);
  const writing = action === "decide";
  if (request.method !== (writing ? "POST" : "GET")) return reply(request, { error: "method_not_allowed" }, 405);
  if (writing && !isSameOriginMutation(request)) return reply(request, { error: "origin_rejected" }, 403);
  try {
    const actor = await resolveActor(request);
    if (!actor) return reply(request, { error: "authentication_required" }, 401);
    if (actor.via !== "session" || !actor.workspaceId || actor.profile === "guest" || (action !== "resume" && actor.profile !== "admin"))
      return reply(request, { error: "workspace_approval_forbidden" }, 403);
    if (request.headers.get(BOARD_SCOPE_HEADER) !== boardScopeKey({ ...actor, workspaceId: actor.workspaceId }))
      return reply(request, { error: "workspace_scope_changed" }, 409);
    const base = gatewayBase() || process.env.GATEWAY_URL?.trim().replace(/\/+$/, "");
    if (!base) return reply(request, { error: "approval_workflow_unavailable" }, 503);
    const credential = await getGatewaySessionCredential(request);
    if (!credential) return reply(request, { error: "authentication_required" }, 401);
    const body = writing ? await request.text() : undefined;
    if (body !== undefined && body.length > 6_000) return reply(request, { error: "invalid_decision_request" }, 400);
    const response = await fetch(`${base}/api/v1/govern/approvals/${planId}/${action}`, {
      method: request.method,
      headers: {
        authorization: `Bearer ${credential}`,
        "content-type": "application/json",
        "x-tenant-id": actor.tenantId,
        "x-expected-workspace-id": actor.workspaceId,
        "x-correlation-id": correlationIdFor(request),
      },
      body,
      cache: "no-store",
      redirect: "manual",
      signal: AbortSignal.timeout(writing ? 45_000 : 20_000),
    });
    const raw: unknown = await response.json();
    const expected = { tenantId: actor.tenantId, workspaceId: actor.workspaceId, planId };
    if (!response.ok) {
      const code = raw && typeof raw === "object" && "error" in raw ? raw.error : null;
      const domainDenied = (response.status === 409 && code === "plan_domain_context_required") ||
        (response.status === 403 && (code === "domain_policy_invalid" || code === "domain_membership_required"));
      const error = domainDenied || code === "execution_authority_denied" || code === "execution_service_unavailable" ? code : "approval_request_unconfirmed";
      return reply(request, { error }, [400, 401, 403, 404, 409].includes(response.status) ? response.status : 503);
    }
    if (action === "workflow") {
      const workflow = parseApprovalWorkflow(raw, expected);
      return workflow ? reply(request, { workflow }) : reply(request, { error: "approval_invalid_response" }, 502);
    }
    if (action === "resume") {
      const resumption = parseApprovalWorkResumption(raw, { ...expected, actorId: actor.userId });
      return resumption ? reply(request, { resumption }) : reply(request, { error: "approval_invalid_response" }, 502);
    }
    const outcome = raw && typeof raw === "object" && "outcome" in raw ? parseApprovalOutcome(raw.outcome, expected) : null;
    return outcome ? reply(request, { outcome }, response.status) : reply(request, { error: "approval_invalid_response" }, 502);
  } catch {
    // A lost mutation response never proves the operation failed. The client must read the owner again.
    return reply(request, { error: "approval_request_unconfirmed" }, 503);
  }
}
export async function GET(request: Request, route: Route) { return forward(request, route); }
export async function POST(request: Request, route: Route) { return forward(request, route); }
