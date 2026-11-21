import { readTwinCommand } from "@spineworkspace/contracts";
import { BOARD_SCOPE_HEADER, boardScopeKey } from "@/lib/board-scope";
import { parseTwinInput, parseTwinOutput, type TwinOperation } from "@/lib/workspace-twin";
import { gatewayBase } from "@/lib/server/board/upstream";
import { isSameOriginMutation } from "@/lib/server/request-origin";
import { getGatewaySessionCredential, resolveActor } from "@/lib/server/session";
export const dynamic = "force-dynamic";
const reply = (body: unknown, status = 200) =>
  Response.json(body, {
    status,
    headers: { "cache-control": "private, no-store", Vary: "Cookie, Authorization" },
  });
type Route = { params: Promise<{ segments?: string[] }> };
async function forward(request: Request, route: Route) {
  const { segments = [] } = await route.params,
    operation = segments.join("/");
  if (
    new URL(request.url).search ||
    !/^(?:ask|assign|signals|plans\/tpl_[a-f0-9]{64})$/.test(operation)
  )
    return reply({ error: "route_not_found" }, 404);
  const reads = operation === "signals" || operation.startsWith("plans/");
  if (request.method !== (reads ? "GET" : "POST"))
    return reply({ error: "method_not_allowed" }, 405);
  if (!reads && !isSameOriginMutation(request)) return reply({ error: "origin_rejected" }, 403);
  try {
    const actor = await resolveActor(request);
    if (!actor) return reply({ error: "authentication_required" }, 401);
    if (actor.via !== "session" || !actor.workspaceId || actor.profile === "guest")
      return reply({ error: "forbidden" }, 403);
    const scope = boardScopeKey({ ...actor, workspaceId: actor.workspaceId });
    if (request.headers.get(BOARD_SCOPE_HEADER) !== scope)
      return reply({ error: "workspace_changed" }, 409);
    let body: string | undefined = operation === "signals" ? "{}" : undefined;
    if (!reads) {
      if (
        request.headers.get("content-type")?.split(";")[0].trim().toLowerCase() !==
        "application/json"
      )
        return reply({ error: "json_required" }, 415);
      let value: unknown;
      try {
        value = await readTwinCommand(request);
      } catch {
        return reply({ error: "invalid_twin_request" }, 400);
      }
      const input = parseTwinInput(operation as TwinOperation, value);
      if (!input) return reply({ error: "invalid_twin_request" }, 400);
      body = JSON.stringify(input);
    }
    const credential = await getGatewaySessionCredential(request),
      base = gatewayBase() || process.env.GATEWAY_URL?.trim().replace(/\/+$/, "");
    if (!credential) return reply({ error: "authentication_required" }, 401);
    if (!base) return reply({ error: "workspace_twin_unavailable" }, 503);
    const response = await fetch(`${base}/api/v1/cognitive/twin/${operation}`, {
      method: operation.startsWith("plans/") ? "GET" : "POST",
      body,
      headers: {
        "content-type": "application/json",
        authorization: `Bearer ${credential}`,
        "x-tenant-id": actor.tenantId,
        "x-expected-workspace-id": actor.workspaceId,
      },
      cache: "no-store",
      redirect: "manual",
      signal: AbortSignal.any([request.signal, AbortSignal.timeout(reads ? 15_000 : 90_000)]),
    });
    if (!response.ok) {
      const problem: unknown = await response.json().catch(() => null);
      const unsupported =
        response.status === 409 &&
        problem &&
        typeof problem === "object" &&
        "error" in problem &&
        problem.error === "twin_domain_evidence_not_supported";
      return reply(
        {
          error: unsupported
            ? "twin_domain_evidence_not_supported"
            : response.status === 409
              ? "workspace_twin_context_or_activation_changed"
              : "workspace_twin_unavailable",
        },
        [400, 401, 403, 404, 409].includes(response.status) ? response.status : 503
      );
    }
    const data = parseTwinOutput(operation as TwinOperation, await response.json(), {
      tenantId: actor.tenantId,
      workspaceId: actor.workspaceId,
      principalId: actor.userId,
    });
    return data ? reply({ scope, data }) : reply({ error: "workspace_twin_invalid_response" }, 503);
  } catch {
    return reply({ error: "workspace_twin_unavailable" }, 503);
  }
}
export const GET = forward;
export const POST = forward;
