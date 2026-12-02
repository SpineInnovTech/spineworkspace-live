import "server-only";
import {
  ApiKeyIssueSchema,
  ApiKeyRevokeSchema,
  ApiKeyIssueResultSchema,
  parseApiKeyInventory,
  sameApiKeyScope,
  readMcpCommand,
} from "@spineworkspace/contracts";
import { BOARD_SCOPE_HEADER, boardScopeKey } from "@/lib/board-scope";
import { gatewayBase } from "./board/upstream";
import { isSameOriginMutation } from "./request-origin";
import {
  CHANGE_AUTHORITY_MESSAGE,
  changeAuthorityRequired,
  resolveActor,
  getGatewaySessionCredential,
} from "./session";
const reply = (body: unknown, status = 200) =>
  Response.json(body, {
    status,
    headers: { "cache-control": "private, no-store", vary: "Cookie, Authorization" },
  });
export async function apiKeyManagementResponse(
  request: Request,
  keyId?: string
): Promise<Response> {
  const method = request.method;
  if (new URL(request.url).search || (keyId && !/^key_[a-f0-9]{64}$/.test(keyId)))
    return reply({ error: "not_found" }, 404);
  if (!(method === "GET" || (method === "POST" && !keyId) || (method === "DELETE" && keyId)))
    return reply({ error: "method_not_allowed" }, 405);
  if (method !== "GET" && !isSameOriginMutation(request))
    return reply({ error: "origin_rejected" }, 403);
  try {
    const actor = await resolveActor(request);
    if (!actor) {
      const blocked =
        typeof changeAuthorityRequired === "function" ? await changeAuthorityRequired(request) : false;
      if (blocked)
        return reply({ error: "change_authority_required", message: CHANGE_AUTHORITY_MESSAGE }, 403);
      return reply({ error: "authentication_required" }, 401);
    }
    if (actor.via !== "session" || !actor.workspaceId || actor.profile !== "admin")
      return reply({ error: "key_management_forbidden" }, 403);
    const requestedTenant = request.headers.get("x-tenant-id");
    if (requestedTenant !== null && requestedTenant !== actor.tenantId)
      return reply({ error: "tenant_mismatch" }, 403);
    const scope = boardScopeKey({ ...actor, workspaceId: actor.workspaceId });
    if (request.headers.get(BOARD_SCOPE_HEADER) !== scope)
      return reply({ error: "workspace_changed" }, 409);
    const credential = await getGatewaySessionCredential(request),
      base = gatewayBase() || process.env.GATEWAY_URL?.trim().replace(/\/+$/, "");
    if (!credential) return reply({ error: "authentication_required" }, 401);
    if (!base) return reply({ error: "api_keys_unavailable" }, 503);
    let body: string | undefined;
    if (method !== "GET") {
      if (
        request.headers.get("content-type")?.split(";")[0].trim().toLowerCase() !==
        "application/json"
      )
        return reply({ error: "json_required" }, 415);
      let value: unknown;
      try {
        value = await readMcpCommand(request);
      } catch {
        return reply({ error: "invalid_key_command" }, 400);
      }
      const parsed = (method === "POST" ? ApiKeyIssueSchema : ApiKeyRevokeSchema).safeParse(value);
      if (!parsed.success) return reply({ error: "invalid_key_command" }, 400);
      body = JSON.stringify(parsed.data);
    }
    const response = await fetch(`${base}/api/v1/keys${keyId ? `/${keyId}` : ""}`, {
      method,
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
        {
          error:
            response.status === 409
              ? "key_changed"
              : response.status === 403
                ? "key_management_forbidden"
                : "api_keys_unavailable",
        },
        [400, 401, 403, 404, 409, 413, 415].includes(response.status) ? response.status : 503
      );
    const value: unknown = await response.json(),
      expected = {
        tenantId: actor.tenantId,
        workspaceId: actor.workspaceId,
        principalId: actor.userId,
      };
    if (method === "POST") {
      const parsed = ApiKeyIssueResultSchema.safeParse(value);
      if (
        !parsed.success ||
        !sameApiKeyScope(parsed.data.scope, expected) ||
        parsed.data.replayed === Boolean(parsed.data.secret)
      )
        return reply({ error: "api_keys_invalid_response" }, 503);
      return reply({ scope, data: parsed.data }, parsed.data.replayed ? 200 : 201);
    }
    const data = parseApiKeyInventory(value, expected);
    if (
      !data ||
      (keyId && (data.records.length !== 1 || data.records[0].id !== keyId)) ||
      (method === "DELETE" && data.records[0]?.status !== "revoked")
    )
      return reply({ error: "api_keys_invalid_response" }, 503);
    return reply({ scope, data });
  } catch {
    return reply({ error: "api_keys_unavailable" }, 503);
  }
}
