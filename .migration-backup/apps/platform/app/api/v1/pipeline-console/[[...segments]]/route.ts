import { isPipelineRunId, parsePipelineConsoleEvidence } from "@spineworkspace/contracts";
import { BOARD_SCOPE_HEADER, boardScopeKey } from "@/lib/board-scope";
import { gatewayBase } from "@/lib/server/board/upstream";
import { isSameOriginMutation } from "@/lib/server/request-origin";
import { getGatewaySessionCredential, resolveActor } from "@/lib/server/session";
export const dynamic = "force-dynamic";
type Route = { params: Promise<{ segments?: string[] }> };
const reply = (body: unknown, status = 200) => Response.json(body, { status, headers: { "Cache-Control": "private, no-store", Vary: "Cookie, Authorization" } });
async function forward(request: Request, route: Route) {
  const { segments = [] } = await route.params;
  const suffix = segments.length ? `/${segments.join("/")}` : "";
  if (new URL(request.url).search || !["", "/runs", "/workflow"].includes(suffix) && !(segments.length === 2 && segments[0] === "runs" && isPipelineRunId(segments[1])))
    return reply({ error: "route_not_found" }, 404);
  if (request.method !== "GET" && !(request.method === "PUT" && suffix === "/workflow")) return reply({ error: "method_not_allowed" }, 405);
  if (request.method === "PUT" && !isSameOriginMutation(request)) return reply({ error: "origin_rejected" }, 403);
  try {
    const actor = await resolveActor(request);
    if (!actor) return reply({ error: "authentication_required" }, 401);
    if (actor.via !== "session" || !actor.workspaceId || actor.profile === "guest" || request.method === "PUT" && actor.profile !== "admin") return reply({ error: "forbidden" }, 403);
    const scope = boardScopeKey({ ...actor, workspaceId: actor.workspaceId });
    if (request.headers.get(BOARD_SCOPE_HEADER) !== scope) return reply({ error: "workspace_changed" }, 409);
    const base = gatewayBase() || process.env.GATEWAY_URL?.trim().replace(/\/+$/, "");
    if (!base) return reply({ error: "pipeline_console_unavailable" }, 503);
    const credential = await getGatewaySessionCredential(request);
    if (!credential) return reply({ error: "authentication_required" }, 401);
    const body = request.method === "PUT" ? await request.text() : undefined;
    if (body && body.length > 1500) return reply({ error: "invalid_workflow_change" }, 400);
    const response = await fetch(`${base}/api/v1/pipeline-console${suffix}`, {
      method: request.method, body, headers: { "content-type": "application/json", authorization: `Bearer ${credential}`,
        "x-tenant-id": actor.tenantId, "x-expected-workspace-id": actor.workspaceId },
      cache: "no-store", redirect: "error", signal: AbortSignal.timeout(15_000),
    });
    if (!response.ok) return reply({ error: response.status === 409 ? "workflow_revision_conflict" : response.status === 401 || response.status === 403 ? "forbidden" : "pipeline_console_unavailable" },
      [400, 401, 403, 404, 409].includes(response.status) ? response.status : 503);
    const value: unknown = await response.json();
    if (request.method === "PUT") {
      if (!value || typeof value !== "object" || !("accepted" in value) || value.accepted !== true || !("revision" in value) ||
          typeof value.revision !== "number" || !Number.isSafeInteger(value.revision) || value.revision < 1) return reply({ error: "pipeline_console_invalid_response" }, 503);
      return reply({ scope, accepted: true, revision: value.revision });
    }
    const data = parsePipelineConsoleEvidence(value, { tenantId: actor.tenantId, workspaceId: actor.workspaceId, principalId: actor.userId });
    const runId = suffix.startsWith("/runs/") ? suffix.slice(6) : null;
    if (runId && (!data || data.runs.length !== 1 || data.runs[0].id !== runId || data.steps.some(step => step.runId !== runId)))
      return reply({ error: "pipeline_console_invalid_response" }, 503);
    return data ? reply({ scope, data }) : reply({ error: "pipeline_console_invalid_response" }, 503);
  } catch { return reply({ error: "pipeline_console_unavailable" }, 503); }
}
export const GET = forward;
export const PUT = forward;
