import { parseIntelligenceConsoleEvidence } from "@spineworkspace/contracts";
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
  const { segments = [] } = await route.params, suffix = segments.length ? `/${segments.join("/")}` : "";
  if (new URL(request.url).search || !["", "/policy", "/previews"].includes(suffix)) return codeFailure(request, 404, "route_not_found");
  if (request.method !== "GET" && !(request.method === "PUT" && suffix === "/policy") && !(request.method === "POST" && suffix === "/previews"))
    return codeFailure(request, 405, "method_not_allowed");
  if (request.method !== "GET" && !isSameOriginMutation(request)) return codeFailure(request, 403, "origin_rejected");
  try {
    const opened = await openCodeStyleCall(
      request,
      { ...CONSOLE_CODES, unavailable: "intelligence_console_unavailable" },
      (scope) => request.method !== "PUT" || scope.profile === "admin"
    );
    if (!opened.ok) return codeFailure(request, opened.failure.status, opened.failure.code);
    const { scope, scopeKey, connection } = opened.value;
    const body = request.method === "GET" ? undefined : await request.text();
    if (body && body.length > 32_000) return codeFailure(request, 400, "invalid_intelligence_request");
    const response = await callPlatform(request, scope, connection, {
      method: request.method === "PUT" ? "PUT" : request.method === "POST" ? "POST" : "GET",
      path: `/api/v1/intelligence-console${suffix}`,
      timeoutMs: 15_000,
      ...(body !== undefined ? { body } : {}),
    });
    if (!response.ok)
      return codeFailure(request, [400, 401, 403, 409].includes(response.status) ? response.status : 503,
        response.status === 409 ? "intelligence_revision_or_setup_conflict" : "intelligence_console_unavailable");
    const value: unknown = await response.json();
    if (request.method === "GET") {
      const data = parseIntelligenceConsoleEvidence(value, evidenceScope(scope));
      return data ? platformReply(request, { scope: scopeKey, data }) : codeFailure(request, 503, "intelligence_console_invalid_response");
    }
    if (!value || typeof value !== "object" || !("accepted" in value) || value.accepted !== true) return codeFailure(request, 503, "intelligence_console_invalid_response");
    if (request.method === "PUT" && "revision" in value && typeof value.revision === "number" && Number.isSafeInteger(value.revision) && value.revision > 0)
      return platformReply(request, { scope: scopeKey, accepted: true, revision: value.revision });
    if (request.method === "POST" && "id" in value && typeof value.id === "string" && /^ipr_[a-f0-9]{64}$/.test(value.id))
      return platformReply(request, { scope: scopeKey, accepted: true, id: value.id });
    return codeFailure(request, 503, "intelligence_console_invalid_response");
  } catch {
    return codeFailure(request, 503, "intelligence_console_unavailable");
  }
}
export const GET = forward; export const PUT = forward; export const POST = forward;
