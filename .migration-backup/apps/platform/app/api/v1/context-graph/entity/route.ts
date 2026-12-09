import { parseWorkspaceCanonicalEntity } from "@spineworkspace/contracts";
import {
  CONSOLE_CODES,
  callPlatform,
  codeFailure,
  evidenceScope,
  openCodeStyleCall,
  platformReply,
} from "@/lib/server/platform-api";

export const dynamic = "force-dynamic";

/**
 * Open one admitted record by reference (the graph's canonical id or its source record id).
 *
 * The evidence is one exact current entity with workspace admission; the scope stays
 * server-derived and the reference is always bounded before it reaches the owner.
 */
export async function GET(request: Request) {
  const url = new URL(request.url);
  const ref = url.searchParams.get("ref") ?? "";
  if ([...url.searchParams.keys()].length !== 1 || !ref || ref.length > 240) {
    return codeFailure(request, 400, "invalid_entity_request");
  }
  try {
    const opened = await openCodeStyleCall(request, { ...CONSOLE_CODES, unavailable: "context_graph_unavailable" });
    if (!opened.ok) return codeFailure(request, opened.failure.status, opened.failure.code);
    const { scope, scopeKey, connection } = opened.value;
    const response = await callPlatform(request, scope, connection, {
      method: "GET",
      path: `/api/v1/context-graph?entity_ref=${encodeURIComponent(ref)}`,
      timeoutMs: 15_000,
      json: false,
    });
    if (!response.ok) {
      if (response.status === 404) return codeFailure(request, 404, "workspace_entity_not_admitted");
      return codeFailure(request, [401, 403, 409].includes(response.status) ? response.status : 503, "context_graph_unavailable");
    }
    const data = parseWorkspaceCanonicalEntity(await response.json(), evidenceScope(scope), ref);
    return data ? platformReply(request, { scope: scopeKey, data }) : codeFailure(request, 503, "context_graph_invalid_evidence");
  } catch {
    return codeFailure(request, 503, "context_graph_unavailable");
  }
}
