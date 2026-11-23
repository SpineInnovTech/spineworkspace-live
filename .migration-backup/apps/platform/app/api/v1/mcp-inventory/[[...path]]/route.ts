import { parseMcpInventorySnapshot, readMcpCommand } from "@spineworkspace/contracts";
import { BOARD_SCOPE_HEADER, boardScopeKey } from "@/lib/board-scope";
import { gatewayBase } from "@/lib/server/board/upstream";
import { isSameOriginMutation } from "@/lib/server/request-origin";
import { getGatewaySessionCredential, resolveActor } from "@/lib/server/session";
export const dynamic = "force-dynamic";
type Route = { params: Promise<{ path?: string[] }> };
const reply = (body: unknown, status = 200) =>
  Response.json(body, {
    status,
    headers: { "cache-control": "private, no-store", vary: "Cookie, Authorization" },
  });
async function forward(request: Request, route: Route) {
  const suffix = (await route.params).path?.join("/") ?? "";
  if (
    new URL(request.url).search ||
    !(
      (suffix === "" && request.method === "GET") ||
      (/^[a-zA-Z0-9_-]{1,128}\/(discover|activate|pause|revoke)$/.test(suffix) &&
        request.method === "POST")
    )
  )
    return reply({ error: "invalid_mcp_request" }, 400);
  if (request.method === "POST" && !isSameOriginMutation(request))
    return reply({ error: "origin_rejected" }, 403);
  try {
    const actor = await resolveActor(request);
    if (!actor) return reply({ error: "authentication_required" }, 401);
    if (
      actor.via !== "session" ||
      !actor.workspaceId ||
      (request.method === "POST" && actor.profile !== "admin")
    )
      return reply({ error: "mcp_admin_required" }, 403);
    const scope = boardScopeKey({ ...actor, workspaceId: actor.workspaceId });
    if (request.headers.get(BOARD_SCOPE_HEADER) !== scope)
      return reply({ error: "workspace_scope_changed" }, 409);
    const credential = await getGatewaySessionCredential(request),
      base = gatewayBase();
    if (!credential) return reply({ error: "authentication_required" }, 401);
    if (!base) return reply({ error: "mcp_owner_unavailable" }, 503);
    const body =
      request.method === "POST" ? JSON.stringify(await readMcpCommand(request)) : undefined;
    const response = await fetch(`${base}/api/v1/mcp-inventory${suffix ? `/${suffix}` : ""}`, {
      method: request.method,
      headers: {
        authorization: `Bearer ${credential}`,
        "content-type": "application/json",
        "x-tenant-id": actor.tenantId,
        "x-expected-workspace-id": actor.workspaceId,
      },
      body,
      cache: "no-store",
      redirect: "manual",
      signal: AbortSignal.timeout(20000),
    });
    const raw: unknown = await response.json();
    if (!response.ok) {
      const code =
        raw &&
        typeof raw === "object" &&
        "error" in raw &&
        typeof raw.error === "string" &&
        /^[a-z_]{1,80}$/.test(raw.error)
          ? raw.error
          : "mcp_operation_unconfirmed";
      return reply(
        { error: code },
        [400, 401, 403, 404, 409].includes(response.status) ? response.status : 503
      );
    }
    if (request.method === "GET") {
      const data = parseMcpInventorySnapshot(raw);
      if (
        !data ||
        data.scope.tenantId !== actor.tenantId ||
        data.scope.workspaceId !== actor.workspaceId
      )
        return reply({ error: "mcp_response_invalid" }, 502);
      return reply({ scope, data });
    }
    if (
      !raw ||
      typeof raw !== "object" ||
      !("scope" in raw) ||
      !raw.scope ||
      typeof raw.scope !== "object" ||
      !("tenantId" in raw.scope) ||
      !("workspaceId" in raw.scope) ||
      raw.scope.tenantId !== actor.tenantId ||
      raw.scope.workspaceId !== actor.workspaceId ||
      !("readbackRequired" in raw) ||
      raw.readbackRequired !== true
    )
      return reply({ error: "mcp_response_invalid" }, 502);
    return reply({ scope, readbackRequired: true }, 202);
  } catch (error) {
    return reply(
      { error: error instanceof SyntaxError ? "invalid_mcp_request" : "mcp_operation_unconfirmed" },
      error instanceof SyntaxError ? 400 : 503
    );
  }
}
export const GET = forward;
export const POST = forward;
