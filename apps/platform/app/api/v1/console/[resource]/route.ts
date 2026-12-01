import { object, readEcosystem, readMcpRegistration, readMcpServers } from "@/lib/console-evidence";
import { readContextEvidence } from "@/lib/context-snapshot";
import { readRouteCatalogue, readWorkspaceSchema } from "@/lib/configure-evidence";
import { readKnowledgeSearch } from "@/lib/knowledge-evidence";
import {
  callPlatform,
  codeFailure,
  CONSOLE_CODES,
  openCodeStyleCall,
  platformReply,
} from "@/lib/server/platform-api";
import { isSameOriginMutation } from "@/lib/server/request-origin";
import { resolveConsoleResourceCapability } from "@/lib/capability-registry/platform-capability-client";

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
const codes = { ...CONSOLE_CODES, unavailable: "gateway_unavailable" };

async function forward(request: Request, route: Route) {
  const { resource } = await route.params;
  let path = Object.hasOwn(paths, resource) ? paths[resource] : undefined;
  const mutation = request.method === "POST";
  const capabilityId = resolveConsoleResourceCapability(resource, mutation ? "POST" : "GET");
  const url = new URL(request.url);
  if (
    !path ||
    !capabilityId ||
    (mutation && resource !== "mcp-servers") ||
    (resource !== "knowledge-search" && url.search)
  )
    return codeFailure(request, 404, "route_not_found");
  let searchQuery = "";
  if (resource === "knowledge-search") {
    searchQuery = url.searchParams.get("q")?.trim() ?? "";
    if (
      !searchQuery ||
      searchQuery.length > 1000 ||
      url.searchParams.getAll("q").length !== 1 ||
      [...url.searchParams.keys()].some((key) => key !== "q")
    )
      return codeFailure(request, 422, "search_invalid");
    path += `?${new URLSearchParams({ q: searchQuery, limit: "20" })}`;
  }
  if (mutation && !isSameOriginMutation(request)) return codeFailure(request, 403, "origin_rejected");
  const opened = await openCodeStyleCall(request, codes);
  if (!opened.ok) return codeFailure(request, opened.failure.status, opened.failure.code);
  const { scope, scopeKey, connection } = opened.value;
  if (mutation && scope.profile !== "admin") return codeFailure(request, 403, "forbidden");
  try {
    let registration: { name: string; url: string } | null = null;
    if (mutation) {
      const raw = await request.text();
      if (raw.length > 4096) return codeFailure(request, 422, "registration_invalid");
      registration = readMcpRegistration(JSON.parse(raw));
      if (!registration) return codeFailure(request, 422, "registration_invalid");
    }
    const response = await callPlatform(request, scope, connection, {
      method: mutation ? "POST" : "GET",
      path,
      timeoutMs: 15_000,
      ...(registration ? { body: JSON.stringify(registration) } : {}),
    });
    if (resource === "workspace-schema" && response.status === 404) {
      const absent = object(await response.json().catch(() => null));
      if (absent?.error === "schema_not_applied")
        return platformReply(request, { scope: scopeKey, data: { state: "absent" } });
      return codeFailure(request, 502, "owner_unavailable");
    }
    if (!response.ok)
      return codeFailure(
        request,
        response.status >= 400 && response.status < 500 ? response.status : 502,
        response.status === 401
          ? "authentication_required"
          : response.status === 403
            ? "forbidden"
            : response.status === 409
              ? "workspace_changed"
              : "owner_unavailable"
      );
    const payload: unknown = await response.json().catch(() => null);
    if (mutation) {
      const row = object(payload);
      if (!row || typeof row.id !== "string" || typeof row.status !== "string")
        return codeFailure(request, 502, "owner_invalid_response");
      return platformReply(
        request,
        { id: row.id, status: row.status, reuse: row.reuse === true, scope: scopeKey },
        response.status
      );
    }
    const data =
      resource === "knowledge-search"
        ? readKnowledgeSearch(payload, searchQuery)
        : resource === "workspace-schema"
          ? readWorkspaceSchema(payload, {
              tenantId: scope.tenantId,
              workspaceId: scope.workspaceId,
            })
          : resource === "route-catalogue"
            ? readRouteCatalogue(payload)
            : resource === "context"
              ? readContextEvidence(payload, {
                  tenantId: scope.tenantId,
                  workspaceId: scope.workspaceId,
                })
              : resource === "ecosystem"
                ? readEcosystem(payload)
                : readMcpServers(payload);
    if (data === null) return codeFailure(request, 502, "owner_invalid_response");
    return platformReply(request, { scope: scopeKey, data });
  } catch (error) {
    if (error instanceof SyntaxError && mutation) return codeFailure(request, 422, "registration_invalid");
    return codeFailure(request, 503, "gateway_unavailable");
  }
}
export const GET = forward;
export const POST = forward;
