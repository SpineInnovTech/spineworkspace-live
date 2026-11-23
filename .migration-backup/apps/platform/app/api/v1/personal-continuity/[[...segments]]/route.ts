import {
  PERSONAL_MEMORY_ID,
  PersonalContextSelectSchema,
  PersonalContextEvidenceSchema,
  PersonalMemorySaveSchema,
  PersonalMemoryDeleteSchema,
  PersonalContinuityAckSchema,
  personalMemoryRecordId,
  parsePersonalContinuity,
  samePersonalScope,
  readTwinCommand,
} from "@spineworkspace/contracts";
import { BOARD_SCOPE_HEADER, boardScopeKey } from "@/lib/board-scope";
import { gatewayBase } from "@/lib/server/board/upstream";
import { isSameOriginMutation } from "@/lib/server/request-origin";
import { getGatewaySessionCredential, resolveActor } from "@/lib/server/session";
export const dynamic = "force-dynamic";
const reply = (body: unknown, status = 200) =>
  Response.json(body, {
    status,
    headers: {
      "cache-control": "private, no-store",
      Vary: "Cookie, Authorization",
    },
  });
type Route = { params: Promise<{ segments?: string[] }> };
async function forward(request: Request, route: Route) {
  const { segments = [] } = await route.params,
    id = segments[0],
    context = id === "context",
    read = request.method === "GET";
  if (
    segments.length > 1 ||
    (id && !context && !PERSONAL_MEMORY_ID.test(id)) ||
    new URL(request.url).search
  )
    return reply({ error: "route_not_found" }, 404);
  if (
    !(context
      ? request.method === "POST"
      : read || (request.method === "POST" && !id) || (request.method === "DELETE" && id))
  )
    return reply({ error: "method_not_allowed" }, 405);
  if (!read && !isSameOriginMutation(request)) return reply({ error: "origin_rejected" }, 403);
  try {
    const actor = await resolveActor(request);
    if (!actor) return reply({ error: "authentication_required" }, 401);
    if (actor.via !== "session" || !actor.workspaceId || actor.profile === "guest")
      return reply({ error: "forbidden" }, 403);
    const scope = boardScopeKey({ ...actor, workspaceId: actor.workspaceId }),
      owner = {
        tenantId: actor.tenantId,
        workspaceId: actor.workspaceId,
        principalId: actor.userId,
      };
    if (request.headers.get(BOARD_SCOPE_HEADER) !== scope)
      return reply({ error: "workspace_changed" }, 409);
    let body: string | undefined;
    if (!read) {
      if (
        request.headers.get("content-type")?.split(";")[0].trim().toLowerCase() !==
        "application/json"
      )
        return reply({ error: "json_required" }, 415);
      let input: unknown;
      try {
        input = await readTwinCommand(request);
      } catch {
        return reply({ error: "invalid_personal_command" }, 400);
      }
      const parsed = (
        context
          ? PersonalContextSelectSchema
          : request.method === "POST"
            ? PersonalMemorySaveSchema
            : PersonalMemoryDeleteSchema
      ).safeParse(input);
      if (!parsed.success) return reply({ error: "invalid_personal_command" }, 400);
      body = JSON.stringify(parsed.data);
    }
    const credential = await getGatewaySessionCredential(request),
      base = gatewayBase() || process.env.GATEWAY_URL?.trim().replace(/\/+$/, "");
    if (!credential) return reply({ error: "authentication_required" }, 401);
    if (!base) return reply({ error: "personal_continuity_unavailable" }, 503);
    const response = await fetch(`${base}/api/v1/personal-continuity${id ? `/${id}` : ""}`, {
      method: request.method,
      body,
      headers: {
        authorization: `Bearer ${credential}`,
        "content-type": "application/json",
        "x-tenant-id": actor.tenantId,
        "x-expected-workspace-id": actor.workspaceId,
      },
      cache: "no-store",
      redirect: "manual",
      signal: AbortSignal.any([request.signal, AbortSignal.timeout(15_000)]),
    });
    if (!response.ok)
      return reply(
        {
          error:
            response.status === 409
              ? "personal_context_changed"
              : "personal_continuity_unavailable",
        },
        [400, 401, 403, 404, 409].includes(response.status) ? response.status : 503
      );
    const value: unknown = await response.json();
    if (context) {
      const parsed = PersonalContextEvidenceSchema.safeParse(value);
      return parsed.success && samePersonalScope(parsed.data.scope, owner)
        ? reply({ scope, data: parsed.data })
        : reply({ error: "personal_continuity_invalid_response" }, 503);
    }
    if (read) {
      const data = parsePersonalContinuity(value, owner);
      return data && (!id || (data.records.length === 1 && data.records[0].id === id))
        ? reply({ scope, data })
        : reply({ error: "personal_continuity_invalid_response" }, 503);
    }
    const ack = PersonalContinuityAckSchema.safeParse(value);
    return ack.success &&
      samePersonalScope(ack.data.scope, owner) &&
      ack.data.operation === (request.method === "POST" ? "save" : "delete") &&
      ack.data.recordId ===
        (id ?? (await personalMemoryRecordId(owner, JSON.parse(body!).requestKey)))
      ? reply({ scope, data: ack.data })
      : reply({ error: "personal_continuity_invalid_response" }, 503);
  } catch {
    return reply({ error: "personal_continuity_unavailable" }, 503);
  }
}
export const GET = forward;
export const POST = forward;
export const DELETE = forward;
