import {
  developerScopeMatches,
  parseDeveloperCheck,
  parseDeveloperConsoleSnapshot,
  parseDeveloperWebhook,
} from "@spineworkspace/contracts";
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
function safeResult(value: unknown, depth = 0): unknown {
  if (depth > 10) return null;
  if (Array.isArray(value)) return value.slice(0, 100).map((item) => safeResult(item, depth + 1));
  if (value && typeof value === "object")
    return Object.fromEntries(
      Object.entries(value)
        .filter(
          ([key]) =>
            !/(token|secret|credential|authorization|cookie|password|private.?key)/i.test(key)
        )
        .slice(0, 100)
        .map(([key, item]) => [key, safeResult(item, depth + 1)])
    );
  return typeof value === "string"
    ? value.slice(0, 4000)
    : value === null || typeof value === "boolean" || typeof value === "number"
      ? value
      : null;
}
async function forward(request: Request, route: Route) {
  const suffix = (await route.params).path?.join("/") ?? "";
  const allowed =
    (suffix === "" && request.method === "GET") ||
    (suffix === "checks" && request.method === "POST") ||
    (suffix === "webhooks" && request.method === "POST") ||
    (/^webhooks\/dwh_[a-f0-9-]{36}$/.test(suffix) && request.method === "PATCH") ||
    (/^deliveries\/ddl_[a-z0-9_-]{1,150}\/retry$/.test(suffix) && request.method === "POST");
  if (!allowed || new URL(request.url).search)
    return reply({ error: "invalid_developer_request" }, 400);
  if (request.method !== "GET" && !isSameOriginMutation(request))
    return reply({ error: "origin_rejected" }, 403);
  try {
    const actor = await resolveActor(request);
    if (!actor) return reply({ error: "authentication_required" }, 401);
    if (actor.via !== "session" || actor.profile !== "admin" || !actor.workspaceId)
      return reply({ error: "developer_admin_required" }, 403);
    if (
      request.headers.get(BOARD_SCOPE_HEADER) !==
      boardScopeKey({ ...actor, workspaceId: actor.workspaceId })
    )
      return reply({ error: "workspace_scope_changed" }, 409);
    const base = gatewayBase(),
      credential = await getGatewaySessionCredential(request);
    if (!credential) return reply({ error: "authentication_required" }, 401);
    if (!base) return reply({ error: "developer_owner_unavailable" }, 503);
    const body = request.method === "GET" ? undefined : await request.text();
    if (body && body.length > 8192) return reply({ error: "invalid_developer_request" }, 400);
    const response = await fetch(`${base}/api/v1/developers${suffix ? `/${suffix}` : ""}`, {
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
      signal: AbortSignal.timeout(20_000),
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
          : "developer_operation_unconfirmed";
      return reply(
        { error: code },
        [400, 401, 403, 404, 409].includes(response.status) ? response.status : 503
      );
    }
    const scope = { tenantId: actor.tenantId, workspaceId: actor.workspaceId };
    if (!developerScopeMatches(raw, scope)) return reply({ error: "developer_scope_invalid" }, 502);
    if (!suffix) {
      const snapshot = parseDeveloperConsoleSnapshot(raw, scope);
      return snapshot ? reply(snapshot) : reply({ error: "developer_response_invalid" }, 502);
    }
    if (!raw || typeof raw !== "object") return reply({ error: "developer_response_invalid" }, 502);
    if (suffix === "checks" && "check" in raw && "result" in raw) {
      const check = parseDeveloperCheck(raw.check);
      return check
        ? reply({
            scope,
            check,
            result: safeResult(raw.result),
            replayed: "replayed" in raw && raw.replayed === true,
          })
        : reply({ error: "developer_response_invalid" }, 502);
    }
    if (suffix.startsWith("webhooks") && "webhook" in raw) {
      const webhook = parseDeveloperWebhook(raw.webhook);
      return webhook
        ? reply({ scope, webhook }, response.status)
        : reply({ error: "developer_response_invalid" }, 502);
    }
    if (suffix.startsWith("deliveries/")) return reply({ scope, readbackRequired: true });
    return reply({ error: "developer_response_invalid" }, 502);
  } catch {
    return reply({ error: "developer_operation_unconfirmed" }, 503);
  }
}
export const GET = forward;
export const POST = forward;
export const PATCH = forward;
