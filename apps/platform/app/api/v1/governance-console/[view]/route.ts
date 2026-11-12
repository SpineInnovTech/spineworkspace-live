import { isGovernanceConsoleView, parseGovernanceConsoleEvidence } from "@spineworkspace/contracts";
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
type Route = { params: Promise<{ view: string }> };

async function forward(request: Request, route: Route) {
  const { view } = await route.params;
  if (!isGovernanceConsoleView(view) || new URL(request.url).search) return codeFailure(request, 404, "route_not_found");
  if (request.method !== "GET" && !(request.method === "PUT" && view === "policies")) return codeFailure(request, 405, "method_not_allowed");
  if (request.method === "PUT" && !isSameOriginMutation(request)) return codeFailure(request, 403, "origin_rejected");
  try {
    const opened = await openCodeStyleCall(
      request,
      { ...CONSOLE_CODES, unavailable: "governance_console_unavailable" },
      (scope) => view === "activity" || scope.profile === "admin"
    );
    if (!opened.ok) return codeFailure(request, opened.failure.status, opened.failure.code);
    const { scope, scopeKey, connection } = opened.value;
    const body = request.method === "PUT" ? await request.text() : undefined;
    if (body && body.length > 24_000) return codeFailure(request, 400, "invalid_policy_change");
    const response = await callPlatform(request, scope, connection, {
      method: request.method === "PUT" ? "PUT" : "GET",
      path: `/api/v1/governance-console/${view}`,
      timeoutMs: 15_000,
      ...(body !== undefined ? { body } : {}),
    });
    if (!response.ok)
      return codeFailure(request, [400, 401, 403, 404, 409].includes(response.status) ? response.status : 503,
        response.status === 409 ? "policy_revision_conflict" : response.status === 400 ? "invalid_policy_change"
          : response.status === 401 || response.status === 403 ? "forbidden" : "governance_console_unavailable");
    const value: unknown = await response.json();
    if (request.method === "PUT") {
      if (!value || typeof value !== "object" || !("accepted" in value) || value.accepted !== true ||
        !("policyId" in value) || typeof value.policyId !== "string" || !/^pol_[\w-]{1,200}$/.test(value.policyId) ||
        !("version" in value) || typeof value.version !== "string" || !/^console-[1-9][0-9]*$/.test(value.version))
        return codeFailure(request, 503, "governance_console_invalid_response");
      return platformReply(request, { scope: scopeKey, accepted: true, policyId: value.policyId, version: value.version });
    }
    const data = parseGovernanceConsoleEvidence(value, evidenceScope(scope), view);
    return data ? platformReply(request, { scope: scopeKey, data }) : codeFailure(request, 503, "governance_console_invalid_response");
  } catch {
    return codeFailure(request, 503, "governance_console_unavailable");
  }
}
export const GET = forward;
export const PUT = forward;
