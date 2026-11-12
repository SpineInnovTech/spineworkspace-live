import {
  isControlView,
  parseControlCommand,
  parseControlEvidence,
} from "@spineworkspace/contracts";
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

/**
 * Operator Control Board views. The Console shows them only to operator-tenant admins; the data
 * itself is authorized by Tenants against a separate, expiring platform_operators grant.
 */
async function forward(request: Request, route: { params: Promise<{ view: string }> }) {
  const { view } = await route.params;
  if (!isControlView(view) || new URL(request.url).search) return codeFailure(request, 404, "route_not_found");
  if (request.method !== "GET" && !(request.method === "POST" && view !== "access"))
    return codeFailure(request, 405, "method_not_allowed");
  if (request.method === "POST" && !isSameOriginMutation(request)) return codeFailure(request, 403, "origin_rejected");
  try {
    const opened = await openCodeStyleCall(
      request,
      { ...CONSOLE_CODES, forbidden: "platform_operator_required", unavailable: "control_console_unavailable" },
      (scope) => scope.profile === "admin"
    );
    if (!opened.ok) return codeFailure(request, opened.failure.status, opened.failure.code);
    const { scope, scopeKey, connection } = opened.value;
    const raw = request.method === "POST" ? await request.text() : "";
    if (raw.length > 16_384) return codeFailure(request, 413, "request_too_large");
    const command = request.method === "POST" ? parseControlCommand(JSON.parse(raw)) : null;
    if (request.method === "POST" && !command) return codeFailure(request, 400, "invalid_control_command");
    const response = await callPlatform(request, scope, connection, {
      method: request.method === "POST" ? "POST" : "GET",
      path: `/api/v1/control-console/${view}`,
      timeoutMs: 15_000,
      ...(command ? { body: JSON.stringify(command) } : {}),
    });
    if (!response.ok)
      return codeFailure(
        request,
        [400, 401, 403, 404, 409, 413].includes(response.status) ? response.status : 503,
        response.status === 403
          ? "platform_operator_required"
          : response.status === 409
            ? "control_revision_conflict"
            : "control_console_unavailable"
      );
    const value: unknown = await response.json();
    if (command) {
      if (
        !value ||
        typeof value !== "object" ||
        !("accepted" in value) ||
        value.accepted !== true ||
        !("eventId" in value) ||
        typeof value.eventId !== "string" ||
        !/^pce_[a-f0-9-]{36}$/.test(value.eventId) ||
        !("targetId" in value) ||
        typeof value.targetId !== "string" ||
        value.targetId.length > 240
      )
        return codeFailure(request, 503, "control_response_invalid");
      return platformReply(request, { scope: scopeKey, accepted: true, eventId: value.eventId, targetId: value.targetId });
    }
    const data = parseControlEvidence(value, evidenceScope(scope), view);
    return data ? platformReply(request, { scope: scopeKey, data }) : codeFailure(request, 503, "control_response_invalid");
  } catch (error) {
    return error instanceof SyntaxError
      ? codeFailure(request, 400, "invalid_control_command")
      : codeFailure(request, 503, "control_console_unavailable");
  }
}
export const GET = forward;
export const POST = forward;
