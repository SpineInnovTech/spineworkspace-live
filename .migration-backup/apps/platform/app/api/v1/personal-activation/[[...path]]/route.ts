import { parsePersonalActivationEvidence, readMcpCommand } from "@spineworkspace/contracts";
import { BOARD_SCOPE_HEADER, boardScopeKey } from "@/lib/board-scope";
import { gatewayBase } from "@/lib/server/board/upstream";
import { isSameOriginMutation } from "@/lib/server/request-origin";
import { resolveActor, getGatewaySessionCredential } from "@/lib/server/session";
type Route = { params: Promise<{ path?: string[] }> };
export const dynamic = "force-dynamic";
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
      (suffix === "" && ["GET", "POST"].includes(request.method)) ||
      (/^[a-f0-9-]{36}$/.test(suffix) && request.method === "GET") ||
      (/^[a-f0-9-]{36}\/intake$/.test(suffix) && request.method === "POST")
    )
  )
    return reply({ error: "invalid_personal_activation" }, 400);
  if (request.method === "POST" && !isSameOriginMutation(request))
    return reply({ error: "origin_rejected" }, 403);
  try {
    const actor = await resolveActor(request);
    if (!actor) return reply({ error: "authentication_required" }, 401);
    if (actor.via !== "session" || !actor.workspaceId || actor.profile === "guest")
      return reply({ error: "personal_activation_forbidden" }, 403);
    const scope = boardScopeKey({ ...actor, workspaceId: actor.workspaceId });
    if (request.headers.get(BOARD_SCOPE_HEADER) !== scope)
      return reply({ error: "workspace_scope_changed" }, 409);
    const credential = await getGatewaySessionCredential(request),
      base = gatewayBase();
    if (!credential) return reply({ error: "authentication_required" }, 401);
    if (!base) return reply({ error: "personal_activation_unavailable" }, 503);
    const body =
      request.method === "POST" ? JSON.stringify(await readMcpCommand(request)) : undefined;
    const response = await fetch(
      `${base}/api/v1/activation/personal/hubspot${suffix ? `/${suffix}` : ""}`,
      {
        method: request.method,
        headers: {
          authorization: `Bearer ${credential}`,
          "x-tenant-id": actor.tenantId,
          "x-expected-workspace-id": actor.workspaceId,
          "content-type": "application/json",
        },
        body,
        cache: "no-store",
        redirect: "manual",
        signal: AbortSignal.timeout(28000),
      }
    );
    const raw: unknown = await response.json();
    if (!response.ok) {
      const error =
        raw &&
        typeof raw === "object" &&
        "error" in raw &&
        typeof raw.error === "string" &&
        /^[a-z_]{1,80}$/.test(raw.error)
          ? raw.error
          : "personal_activation_unavailable";
      return reply(
        { error },
        [400, 401, 403, 404, 409].includes(response.status) ? response.status : 503
      );
    }
    const data = parsePersonalActivationEvidence(raw);
    if (
      !data ||
      data.scope.tenantId !== actor.tenantId ||
      data.scope.workspaceId !== actor.workspaceId ||
      data.scope.actorId !== actor.userId ||
      (suffix !== "" &&
        (data.activations.length !== 1 || data.activations[0].id !== suffix.split("/")[0]))
    )
      return reply({ error: "personal_activation_invalid_response" }, 502);
    return reply({ scope, data }, response.status);
  } catch (error) {
    return reply(
      {
        error:
          error instanceof SyntaxError
            ? "invalid_personal_activation"
            : "personal_activation_unavailable",
      },
      error instanceof SyntaxError ? 400 : 503
    );
  }
}
export const GET = forward;
export const POST = forward;
