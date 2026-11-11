import { parseIntelligenceConsoleEvidence } from "@spineworkspace/contracts";
import { BOARD_SCOPE_HEADER, boardScopeKey } from "@/lib/board-scope";
import { gatewayBase } from "@/lib/server/board/upstream";
import { isSameOriginMutation } from "@/lib/server/request-origin";
import { getGatewaySessionCredential, resolveActor } from "@/lib/server/session";
export const dynamic = "force-dynamic";
const reply = (body: unknown, status = 200) => Response.json(body, { status, headers: { "Cache-Control": "private, no-store", Vary: "Cookie, Authorization" } });
type Route = { params: Promise<{ segments?: string[] }> };
async function forward(request: Request, route: Route) {
  const { segments = [] } = await route.params, suffix = segments.length ? `/${segments.join("/")}` : "";
  if (new URL(request.url).search || !["", "/policy", "/previews"].includes(suffix)) return reply({ error: "route_not_found" }, 404);
  if (request.method !== "GET" && !(request.method === "PUT" && suffix === "/policy") && !(request.method === "POST" && suffix === "/previews")) return reply({ error: "method_not_allowed" }, 405);
  if (request.method !== "GET" && !isSameOriginMutation(request)) return reply({ error: "origin_rejected" }, 403);
  try {
    const actor = await resolveActor(request);
    if (!actor) return reply({ error: "authentication_required" }, 401);
    if (actor.via !== "session" || !actor.workspaceId || actor.profile === "guest" || request.method === "PUT" && actor.profile !== "admin") return reply({ error: "forbidden" }, 403);
    const scope = boardScopeKey({ ...actor, workspaceId: actor.workspaceId });
    if (request.headers.get(BOARD_SCOPE_HEADER) !== scope) return reply({ error: "workspace_changed" }, 409);
    const credential = await getGatewaySessionCredential(request), base = gatewayBase() || process.env.GATEWAY_URL?.trim().replace(/\/+$/, "");
    if (!credential) return reply({ error: "authentication_required" }, 401);
    if (!base) return reply({ error: "intelligence_console_unavailable" }, 503);
    const body = request.method === "GET" ? undefined : await request.text(); if (body && body.length > 32_000) return reply({ error: "invalid_intelligence_request" }, 400);
    const response = await fetch(`${base}/api/v1/intelligence-console${suffix}`, { method: request.method, body, headers: { "content-type": "application/json", authorization: `Bearer ${credential}`, "x-tenant-id": actor.tenantId, "x-expected-workspace-id": actor.workspaceId }, cache: "no-store", redirect: "error", signal: AbortSignal.timeout(15_000) });
    if (!response.ok) return reply({ error: response.status === 409 ? "intelligence_revision_or_setup_conflict" : "intelligence_console_unavailable" }, [400, 401, 403, 409].includes(response.status) ? response.status : 503);
    const value: unknown = await response.json();
    if (request.method === "GET") { const data = parseIntelligenceConsoleEvidence(value, { tenantId: actor.tenantId, workspaceId: actor.workspaceId, principalId: actor.userId }); return data ? reply({ scope, data }) : reply({ error: "intelligence_console_invalid_response" }, 503); }
    if (!value || typeof value !== "object" || !("accepted" in value) || value.accepted !== true) return reply({ error: "intelligence_console_invalid_response" }, 503);
    if (request.method === "PUT" && "revision" in value && typeof value.revision === "number" && Number.isSafeInteger(value.revision) && value.revision > 0) return reply({ scope, accepted: true, revision: value.revision });
    if (request.method === "POST" && "id" in value && typeof value.id === "string" && /^ipr_[a-f0-9]{64}$/.test(value.id)) return reply({ scope, accepted: true, id: value.id });
    return reply({ error: "intelligence_console_invalid_response" }, 503);
  } catch { return reply({ error: "intelligence_console_unavailable" }, 503); }
}
export const GET = forward; export const PUT = forward; export const POST = forward;
