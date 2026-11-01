import { GATEWAY_BINDING_ORIGIN, resolveGatewayFetcher } from "./gateway-transport";

/** Read one audience through the existing authenticated semantic Gateway. */
export async function readScopedMemory(
  payload: Record<string, unknown>,
  actor: { tenantId: string; actorId: string },
  bearer: string,
  correlationId: string
): Promise<Response> {
  const scope = payload.scope;
  if (scope !== "user" && scope !== "org") {
    return Response.json({ error: "memory_scope_unavailable" }, { status: 403 });
  }
  const scopeId = scope === "user" ? actor.actorId : actor.tenantId;
  if (payload.scopeId !== undefined && payload.scopeId !== scopeId) {
    return Response.json({ error: "scope_access_denied" }, { status: 403 });
  }
  if (
    payload.category !== undefined &&
    (typeof payload.category !== "string" || payload.category.length > 120)
  ) {
    return Response.json({ error: "invalid_memory_category" }, { status: 400 });
  }
  const memoryScope = scope === "user" ? "personal" : "org";
  try {
    const fetcher = await resolveGatewayFetcher(undefined, { tenantSelection: false });
    const response = await fetcher(
      `${GATEWAY_BINDING_ORIGIN}/api/v1/spine-network/tools/get_permitted_memory`,
      {
        method: "POST",
        headers: {
          authorization: bearer,
          "content-type": "application/json",
          "x-tenant-id": actor.tenantId,
          "x-correlation-id": correlationId,
        },
        body: JSON.stringify({
          arguments: {
            scope: memoryScope,
            ...(payload.category ? { category: payload.category } : {}),
          },
        }),
        cache: "no-store",
      }
    );
    if (!response.ok)
      return Response.json({ error: "memory_read_unavailable" }, { status: response.status });
    const body = (await response.json()) as { memory?: unknown };
    if (!Array.isArray(body.memory))
      return Response.json({ error: "invalid_memory_response" }, { status: 502 });
    const entries = [];
    for (const raw of body.memory) {
      if (!raw || typeof raw !== "object")
        return Response.json({ error: "invalid_memory_response" }, { status: 502 });
      const fact = raw as Record<string, unknown>;
      // A mixed response is a contract failure, never relabelled personal/org.
      if (
        fact.memoryScope !== memoryScope ||
        typeof fact.id !== "string" ||
        typeof fact.summary !== "string" ||
        (payload.category && fact.category !== payload.category)
      ) {
        return Response.json({ error: "memory_scope_mismatch" }, { status: 502 });
      }
      let value: unknown = fact.summary;
      try {
        value = JSON.parse(fact.summary);
      } catch {
        /* Plain-text memories remain plain text. */
      }
      entries.push({
        id: fact.id,
        key: `${typeof fact.category === "string" ? fact.category : "memory"}:${fact.id}`,
        value,
        category: typeof fact.category === "string" ? fact.category : undefined,
        timestamp: typeof fact.occurredAt === "string" ? fact.occurredAt : "",
        source: `continuity:${memoryScope}`,
      });
    }
    return Response.json({ memory: { scope, scopeId, entries } });
  } catch {
    return Response.json({ error: "memory_read_unavailable" }, { status: 503 });
  }
}
