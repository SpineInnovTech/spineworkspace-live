import {
  DomainRoleCommandSchema,
  parseDomainRoleAck,
  parseDomainRoles,
  readMcpCommand,
} from "@spineworkspace/contracts";
import { BOARD_SCOPE_HEADER, boardScopeKey } from "@/lib/board-scope";
import { gatewayBase } from "@/lib/server/board/upstream";
import { correlationIdFor, platformReply } from "@/lib/server/platform-api";
import { isSameOriginMutation } from "@/lib/server/request-origin";
import { getGatewaySessionCredential, resolveActor } from "@/lib/server/session";
export const dynamic = "force-dynamic";
function reply(request: Request, body: unknown, status = 200) {
  return platformReply(request, body, status);
}
type Route = { params: Promise<{ segments?: string[] }> };
async function forward(request: Request, route: Route) {
  const { segments = [] } = await route.params,
    [id] = segments,
    mutating = request.method === "PUT";
  if (new URL(request.url).search || segments.length > 1 || (id && !/^[\w:-]{1,240}$/.test(id)))
    return reply(request, { error: "route_not_found" }, 404);
  if (request.method !== "GET" && !(mutating && id))
    return reply(request, { error: "method_not_allowed" }, 405);
  if (mutating && !isSameOriginMutation(request))
    return reply(request, { error: "origin_rejected" }, 403);
  try {
    const actor = await resolveActor(request);
    if (!actor) return reply(request, { error: "authentication_required" }, 401);
    if (actor.via !== "session" || !actor.workspaceId || actor.profile === "guest")
      return reply(request, { error: "forbidden" }, 403);
    const scope = boardScopeKey({ ...actor, workspaceId: actor.workspaceId });
    if (request.headers.get(BOARD_SCOPE_HEADER) !== scope)
      return reply(request, { error: "workspace_changed" }, 409);
    const credential = await getGatewaySessionCredential(request),
      base = gatewayBase() || process.env.GATEWAY_URL?.trim().replace(/\/+$/, "");
    if (!credential) return reply(request, { error: "authentication_required" }, 401);
    if (!base) return reply(request, { error: "domain_roles_unavailable" }, 503);
    let body: string | undefined;
    let command: import("@spineworkspace/contracts").DomainRoleCommand | undefined;
    if (mutating) {
      if (
        request.headers.get("content-type")?.split(";")[0].trim().toLowerCase() !==
        "application/json"
      )
        return reply(request, { error: "json_required" }, 415);
      let value: unknown;
      try {
        value = await readMcpCommand(request);
      } catch {
        return reply(request, { error: "invalid_domain_role" }, 400);
      }
      const parsed = DomainRoleCommandSchema.safeParse(value);
      if (!parsed.success) return reply(request, { error: "invalid_domain_role" }, 400);
      command = parsed.data;
      body = JSON.stringify(command);
    }
    const suffix = segments.length ? `/${encodeURIComponent(id)}` : "";
    const response = await fetch(`${base}/api/v1/access/domain-roles${suffix}`, {
      method: request.method,
      body,
      headers: {
        "content-type": "application/json",
        authorization: `Bearer ${credential}`,
        "x-tenant-id": actor.tenantId,
        "x-expected-workspace-id": actor.workspaceId,
        "x-correlation-id": correlationIdFor(request),
      },
      cache: "no-store",
      redirect: "manual",
      signal: AbortSignal.any([request.signal, AbortSignal.timeout(15_000)]),
    });
    if (!response.ok)
      return reply(
        request,
        { error: response.status === 409 ? "domain_role_changed" : "domain_roles_unavailable" },
        [400, 401, 403, 404, 409, 413].includes(response.status) ? response.status : 503
      );
    const expected = {
        tenantId: actor.tenantId,
        workspaceId: actor.workspaceId,
        principalId: actor.userId,
      },
      value: unknown = await response.json();
    if (mutating) {
      const ack = command && parseDomainRoleAck(value, expected, id, command);
      return ack
        ? reply(request, { scope, acknowledgement: ack })
        : reply(request, { error: "domain_roles_invalid_response" }, 503);
    }
    const data = parseDomainRoles(value, expected, id);
    return data
      ? reply(request, { scope, data })
      : reply(request, { error: "domain_roles_invalid_response" }, 503);
  } catch {
    return reply(request, { error: "domain_roles_unavailable" }, 503);
  }
}
export const GET = forward;
export const PUT = forward;
