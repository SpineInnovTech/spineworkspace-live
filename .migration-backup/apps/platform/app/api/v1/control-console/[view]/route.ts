import {
  isControlView,
  parseControlCommand,
  parseControlEvidence,
} from "@spineworkspace/contracts";
import { BOARD_SCOPE_HEADER, boardScopeKey } from "@/lib/board-scope";
import { gatewayBase } from "@/lib/server/board/upstream";
import { isSameOriginMutation } from "@/lib/server/request-origin";
import { getGatewaySessionCredential, resolveActor } from "@/lib/server/session";

export const dynamic = "force-dynamic";
const reply = (body: unknown, status = 200) =>
  Response.json(body, {
    status,
    headers: { "cache-control": "private, no-store", vary: "Cookie, Authorization" },
  });
async function forward(request: Request, route: { params: Promise<{ view: string }> }) {
  const { view } = await route.params;
  if (!isControlView(view) || new URL(request.url).search)
    return reply({ error: "route_not_found" }, 404);
  if (request.method !== "GET" && !(request.method === "POST" && view !== "access"))
    return reply({ error: "method_not_allowed" }, 405);
  if (request.method === "POST" && !isSameOriginMutation(request))
    return reply({ error: "origin_rejected" }, 403);
  try {
    const actor = await resolveActor(request);
    if (!actor) return reply({ error: "authentication_required" }, 401);
    if (actor.via !== "session" || !actor.workspaceId || actor.profile !== "admin")
      return reply({ error: "platform_operator_required" }, 403);
    const scope = boardScopeKey({ ...actor, workspaceId: actor.workspaceId });
    if (request.headers.get(BOARD_SCOPE_HEADER) !== scope)
      return reply({ error: "workspace_changed" }, 409);
    const credential = await getGatewaySessionCredential(request),
      base = gatewayBase() || process.env.GATEWAY_URL?.trim().replace(/\/+$/, "");
    if (!credential) return reply({ error: "authentication_required" }, 401);
    if (!base) return reply({ error: "control_console_unavailable" }, 503);
    const raw = request.method === "POST" ? await request.text() : "";
    if (raw.length > 16_384) return reply({ error: "request_too_large" }, 413);
    const command = request.method === "POST" ? parseControlCommand(JSON.parse(raw)) : null;
    if (request.method === "POST" && !command)
      return reply({ error: "invalid_control_command" }, 400);
    const response = await fetch(`${base}/api/v1/control-console/${view}`, {
      method: request.method,
      body: command ? JSON.stringify(command) : undefined,
      headers: {
        authorization: `Bearer ${credential}`,
        "content-type": "application/json",
        "x-tenant-id": actor.tenantId,
        "x-expected-workspace-id": actor.workspaceId,
      },
      cache: "no-store",
      redirect: "error",
      signal: AbortSignal.timeout(15_000),
    });
    if (!response.ok)
      return reply(
        {
          error:
            response.status === 403
              ? "platform_operator_required"
              : response.status === 409
                ? "control_revision_conflict"
                : "control_console_unavailable",
        },
        [400, 401, 403, 404, 409, 413].includes(response.status) ? response.status : 503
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
        return reply({ error: "control_response_invalid" }, 503);
      return reply({ scope, accepted: true, eventId: value.eventId, targetId: value.targetId });
    }
    const data = parseControlEvidence(
      value,
      { tenantId: actor.tenantId, workspaceId: actor.workspaceId, principalId: actor.userId },
      view
    );
    return data ? reply({ scope, data }) : reply({ error: "control_response_invalid" }, 503);
  } catch (error) {
    return reply(
      {
        error:
          error instanceof SyntaxError ? "invalid_control_command" : "control_console_unavailable",
      },
      error instanceof SyntaxError ? 400 : 503
    );
  }
}
export const GET = forward;
export const POST = forward;
