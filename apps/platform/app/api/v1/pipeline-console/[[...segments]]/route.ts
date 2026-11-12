import { isPipelineRunId, parsePipelineConsoleEvidence } from "@spineworkspace/contracts";
import {
  CONSOLE_CODES,
  callPlatform,
  codeFailure,
  evidenceScope,
  openCodeStyleCall,
  platformReply,
} from "@/lib/server/platform-api";
import { isSameOriginMutation } from "@/lib/server/request-origin";

export const dynamic = "force-dynamic";
type Route = { params: Promise<{ segments?: string[] }> };

async function forward(request: Request, route: Route) {
  const { segments = [] } = await route.params;
  const suffix = segments.length ? `/${segments.join("/")}` : "";
  if (new URL(request.url).search || !["", "/runs", "/workflow"].includes(suffix) && !(segments.length === 2 && segments[0] === "runs" && isPipelineRunId(segments[1])))
    return codeFailure(request, 404, "route_not_found");
  if (request.method !== "GET" && !(request.method === "PUT" && suffix === "/workflow")) return codeFailure(request, 405, "method_not_allowed");
  if (request.method === "PUT" && !isSameOriginMutation(request)) return codeFailure(request, 403, "origin_rejected");
  try {
    const opened = await openCodeStyleCall(
      request,
      { ...CONSOLE_CODES, unavailable: "pipeline_console_unavailable" },
      (scope) => request.method !== "PUT" || scope.profile === "admin"
    );
    if (!opened.ok) return codeFailure(request, opened.failure.status, opened.failure.code);
    const { scope, scopeKey, connection } = opened.value;
    const body = request.method === "PUT" ? await request.text() : undefined;
    if (body && body.length > 1500) return codeFailure(request, 400, "invalid_workflow_change");
    const response = await callPlatform(request, scope, connection, {
      method: request.method === "PUT" ? "PUT" : "GET",
      path: `/api/v1/pipeline-console${suffix}`,
      timeoutMs: 15_000,
      ...(body !== undefined ? { body } : {}),
    });
    if (!response.ok)
      return codeFailure(request, [400, 401, 403, 404, 409].includes(response.status) ? response.status : 503,
        response.status === 409 ? "workflow_revision_conflict" : response.status === 401 || response.status === 403 ? "forbidden" : "pipeline_console_unavailable");
    const value: unknown = await response.json();
    if (request.method === "PUT") {
      if (!value || typeof value !== "object" || !("accepted" in value) || value.accepted !== true || !("revision" in value) ||
          typeof value.revision !== "number" || !Number.isSafeInteger(value.revision) || value.revision < 1) return codeFailure(request, 503, "pipeline_console_invalid_response");
      return platformReply(request, { scope: scopeKey, accepted: true, revision: value.revision });
    }
    const data = parsePipelineConsoleEvidence(value, evidenceScope(scope));
    const runId = suffix.startsWith("/runs/") ? suffix.slice(6) : null;
    if (runId && (!data || data.runs.length !== 1 || data.runs[0].id !== runId || data.steps.some((step) => step.runId !== runId)))
      return codeFailure(request, 503, "pipeline_console_invalid_response");
    return data ? platformReply(request, { scope: scopeKey, data }) : codeFailure(request, 503, "pipeline_console_invalid_response");
  } catch {
    return codeFailure(request, 503, "pipeline_console_unavailable");
  }
}
export const GET = forward;
export const PUT = forward;
