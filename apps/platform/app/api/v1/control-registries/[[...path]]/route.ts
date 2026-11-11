import {
  parseRegistryConsole,
  parseRegistryReviewRead,
  registryReviewCommandSchema,
  readRegistryCommand,
  RegistryCommandReadError,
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
async function forward(request: Request, route: { params: Promise<{ path?: string[] }> }) {
  const { path = [] } = await route.params;
  if (
    new URL(request.url).search ||
    !(
      path.length === 0 ||
      (path.length === 2 && path[0] === "reviews" && /^[a-f0-9-]{36}$/.test(path[1]))
    )
  )
    return reply({ error: "route_not_found" }, 404);
  if (request.method !== "GET" && !(request.method === "POST" && path.length === 0))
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
    if (!base) return reply({ error: "registry_console_unavailable" }, 503);
    let command;
    if (request.method === "POST") {
      const parsed = registryReviewCommandSchema.safeParse(await readRegistryCommand(request));
      if (!parsed.success) return reply({ error: "invalid_registry_review" }, 400);
      command = parsed.data;
    }
    const response = await fetch(
      `${base}/api/v1/control-registries${path.length ? `/${path.join("/")}` : ""}`,
      {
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
      }
    );
    if (!response.ok)
      return reply(
        {
          error:
            response.status === 409
              ? "registry_snapshot_changed"
              : response.status === 403
                ? "platform_operator_required"
                : "registry_console_unavailable",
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
        !("reviewId" in value) ||
        typeof value.reviewId !== "string" ||
        !/^pcr_[a-f0-9-]{36}$/.test(value.reviewId) ||
        !("requestKey" in value) ||
        value.requestKey !== command.requestKey
      )
        return reply({ error: "registry_response_invalid" }, 503);
      return reply({
        scope,
        accepted: true,
        reviewId: value.reviewId,
        requestKey: value.requestKey,
      });
    }
    const expected = {
      tenantId: actor.tenantId,
      workspaceId: actor.workspaceId,
      principalId: actor.userId,
    };
    const data = path.length
      ? parseRegistryReviewRead(value, expected)
      : parseRegistryConsole(value, expected);
    if (
      path.length &&
      data &&
      "records" in data &&
      (data.records.length !== 1 ||
        data.records[0].requestKey !== path[1] ||
        data.records[0].actorId !== actor.userId)
    )
      return reply({ error: "registry_response_invalid" }, 503);
    return data ? reply({ scope, data }) : reply({ error: "registry_response_invalid" }, 503);
  } catch (error) {
    return reply(
      {
        error:
          error instanceof SyntaxError ? "invalid_registry_review" : "registry_console_unavailable",
      },
      error instanceof RegistryCommandReadError
        ? error.status
        : error instanceof SyntaxError
          ? 400
          : 503
    );
  }
}
export const GET = forward;
export const POST = forward;
