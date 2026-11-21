import { BOARD_SCOPE_HEADER, boardScopeKey } from "@/lib/board-scope";
import { object, readEcosystem, readMcpRegistration, readMcpServers } from "@/lib/console-evidence";
import { readContextEvidence } from "@/lib/context-snapshot";
import { readRouteCatalogue, readWorkspaceSchema } from "@/lib/configure-evidence";
import { readKnowledgeSearch } from "@/lib/knowledge-evidence";
import { gatewayBase } from "@/lib/server/board/upstream";
import { isSameOriginMutation } from "@/lib/server/request-origin";
import { getGatewaySessionCredential, resolveActor } from "@/lib/server/session";

export const dynamic = "force-dynamic";
type Route = { params: Promise<{ resource: string }> };
const paths: Record<string, string> = {
  context: "/api/v1/workspace/discovery",
  ecosystem: "/api/v1/workbench/connected-ecosystem",
  "mcp-servers": "/api/v1/integrations/mcp/servers",
  "workspace-schema": "/api/v1/onboarding/schema",
  "route-catalogue": "/api/v1/platform/endpoints",
  "knowledge-search": "/api/v1/knowledge/search",
};
const headers = { "cache-control": "private, no-store", vary: "Cookie, Authorization" };
const reply = (body: unknown, status = 200) => Response.json(body, { status, headers });

async function forward(request: Request, route: Route) {
  const { resource } = await route.params;
  let path = Object.hasOwn(paths, resource) ? paths[resource] : undefined;
  const mutation = request.method === "POST";
  const url = new URL(request.url);
  if (
    !path ||
    (mutation && resource !== "mcp-servers") ||
    (resource !== "knowledge-search" && url.search)
  )
    return reply({ error: "route_not_found" }, 404);
  let searchQuery = "";
  if (resource === "knowledge-search") {
    searchQuery = url.searchParams.get("q")?.trim() ?? "";
    if (
      !searchQuery ||
      searchQuery.length > 1000 ||
      url.searchParams.getAll("q").length !== 1 ||
      [...url.searchParams.keys()].some((key) => key !== "q")
    )
      return reply({ error: "search_invalid" }, 422);
    path += `?${new URLSearchParams({ q: searchQuery, limit: "20" })}`;
  }
  if (mutation && !isSameOriginMutation(request)) return reply({ error: "origin_rejected" }, 403);
  const actor = await resolveActor(request);
  if (!actor) return reply({ error: "authentication_required" }, 401);
  if (actor.via !== "session" || !actor.workspaceId || actor.profile === "guest")
    return reply({ error: "forbidden" }, 403);
  if (mutation && actor.profile !== "admin") return reply({ error: "forbidden" }, 403);
  const scope = boardScopeKey({ ...actor, workspaceId: actor.workspaceId });
  if (request.headers.get(BOARD_SCOPE_HEADER) !== scope)
    return reply({ error: "workspace_changed" }, 409);
  const base = gatewayBase() || process.env.GATEWAY_URL?.trim().replace(/\/+$/, "");
  if (!base) return reply({ error: "gateway_unavailable" }, 503);
  const credential = await getGatewaySessionCredential(request);
  const authorization = credential ? `Bearer ${credential}` : null;
  if (!authorization?.startsWith("Bearer "))
    return reply({ error: "authentication_required" }, 401);
  try {
    let registration: { name: string; url: string } | null = null;
    if (mutation) {
      const raw = await request.text();
      if (raw.length > 4096) return reply({ error: "registration_invalid" }, 422);
      registration = readMcpRegistration(JSON.parse(raw));
      if (!registration) return reply({ error: "registration_invalid" }, 422);
    }
    const response = await fetch(`${base}${path}`, {
      method: request.method,
      headers: {
        authorization,
        "content-type": "application/json",
        "x-tenant-id": actor.tenantId,
        "x-expected-workspace-id": actor.workspaceId,
      },
      body: registration ? JSON.stringify(registration) : undefined,
      cache: "no-store",
      redirect: "manual",
      signal: AbortSignal.timeout(15_000),
    });
    if (resource === "workspace-schema" && response.status === 404) {
      const absent = object(await response.json().catch(() => null));
      if (absent?.error === "schema_not_applied")
        return reply({ scope, data: { state: "absent" } });
      return reply({ error: "owner_unavailable" }, 502);
    }
    if (!response.ok)
      return reply(
        {
          error:
            response.status === 401
              ? "authentication_required"
              : response.status === 403
                ? "forbidden"
                : response.status === 409
                  ? "workspace_changed"
                  : "owner_unavailable",
        },
        response.status >= 400 && response.status < 500 ? response.status : 502
      );
    const payload: unknown = await response.json().catch(() => null);
    if (mutation) {
      const row = object(payload);
      if (!row || typeof row.id !== "string" || typeof row.status !== "string")
        return reply({ error: "owner_invalid_response" }, 502);
      return reply(
        { id: row.id, status: row.status, reuse: row.reuse === true, scope },
        response.status
      );
    }
    const data =
      resource === "knowledge-search"
        ? readKnowledgeSearch(payload, searchQuery)
        : resource === "workspace-schema"
          ? readWorkspaceSchema(payload, {
              tenantId: actor.tenantId,
              workspaceId: actor.workspaceId,
            })
          : resource === "route-catalogue"
            ? readRouteCatalogue(payload)
            : resource === "context"
              ? readContextEvidence(payload, {
                  tenantId: actor.tenantId,
                  workspaceId: actor.workspaceId,
                })
              : resource === "ecosystem"
                ? readEcosystem(payload)
                : readMcpServers(payload);
    if (data === null) return reply({ error: "owner_invalid_response" }, 502);
    return reply({ scope, data });
  } catch (error) {
    if (error instanceof SyntaxError && mutation)
      return reply({ error: "registration_invalid" }, 422);
    return reply({ error: "gateway_unavailable" }, 503);
  }
}
export const GET = forward;
export const POST = forward;
