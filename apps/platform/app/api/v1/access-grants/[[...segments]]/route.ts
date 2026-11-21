import {
  AccessGrantRevokeSchema,
  parseAccessGrantRevokeAck,
  parseAccessGrants,
  readMcpCommand,
} from "@spineworkspace/contracts";
import { BOARD_SCOPE_HEADER, boardScopeKey } from "@/lib/board-scope";
import { gatewayBase } from "@/lib/server/board/upstream";
import { isSameOriginMutation } from "@/lib/server/request-origin";
import { getGatewaySessionCredential, resolveActor } from "@/lib/server/session";
export const dynamic = "force-dynamic";
const reply = (body: unknown, status = 200) =>
  Response.json(body, {
    status,
    headers: { "Cache-Control": "private, no-store", Vary: "Cookie, Authorization" },
  });
type Route = { params: Promise<{ segments?: string[] }> };
async function forward(request: Request, route: Route) {
  const { segments = [] } = await route.params,
    [id, operation] = segments;
  if (
    new URL(request.url).search ||
    segments.length > 2 ||
    (id && !/^[\w-]{1,240}$/.test(id)) ||
    (operation && operation !== "revoke")
  )
    return reply({ error: "route_not_found" }, 404);
  if (request.method !== (operation ? "POST" : "GET"))
    return reply({ error: "method_not_allowed" }, 405);
  if (operation && !isSameOriginMutation(request)) return reply({ error: "origin_rejected" }, 403);
  try {
    const actor = await resolveActor(request);
    if (!actor) return reply({ error: "authentication_required" }, 401);
    if (actor.via !== "session" || !actor.workspaceId || actor.profile === "guest")
      return reply({ error: "forbidden" }, 403);
    const scope = boardScopeKey({ ...actor, workspaceId: actor.workspaceId });
    if (request.headers.get(BOARD_SCOPE_HEADER) !== scope)
      return reply({ error: "workspace_changed" }, 409);
    const credential = await getGatewaySessionCredential(request),
      base = gatewayBase() || process.env.GATEWAY_URL?.trim().replace(/\/+$/, "");
    if (!credential) return reply({ error: "authentication_required" }, 401);
    if (!base) return reply({ error: "access_grants_unavailable" }, 503);
    let body: string | undefined;
    if (operation) {
      if (
        request.headers.get("content-type")?.split(";")[0].trim().toLowerCase() !==
        "application/json"
      )
        return reply({ error: "json_required" }, 415);
      let value: unknown;
      try {
        value = await readMcpCommand(request);
      } catch {
        return reply({ error: "invalid_revoke" }, 400);
      }
      const parsed = AccessGrantRevokeSchema.safeParse(value);
      if (!parsed.success) return reply({ error: "invalid_revoke" }, 400);
      body = JSON.stringify(parsed.data);
    }
    const suffix = segments.length ? `/${segments.join("/")}` : "";
    const response = await fetch(`${base}/api/v1/access/grants${suffix}`, {
      method: request.method,
      body,
      headers: {
        "content-type": "application/json",
        authorization: `Bearer ${credential}`,
        "x-tenant-id": actor.tenantId,
        "x-expected-workspace-id": actor.workspaceId,
      },
      cache: "no-store",
      redirect: "manual",
      signal: AbortSignal.any([request.signal, AbortSignal.timeout(15_000)]),
    });
    if (!response.ok)
      return reply(
        { error: response.status === 409 ? "grant_changed" : "access_grants_unavailable" },
        [400, 401, 403, 404, 409, 413].includes(response.status) ? response.status : 503
      );
    const expected = {
        tenantId: actor.tenantId,
        workspaceId: actor.workspaceId,
        principalId: actor.userId,
      },
      value: unknown = await response.json();
    if (operation) {
      const ack = parseAccessGrantRevokeAck(value, expected, id);
      return ack
        ? reply({ scope, acknowledgement: ack })
        : reply({ error: "access_grants_invalid_response" }, 503);
    }
    const data = parseAccessGrants(value, expected);
    return data && (!id || (data.records.length === 1 && data.records[0].id === id))
      ? reply({ scope, data })
      : reply({ error: "access_grants_invalid_response" }, 503);
  } catch {
    return reply({ error: "access_grants_unavailable" }, 503);
  }
}
export const GET = forward;
export const POST = forward;
