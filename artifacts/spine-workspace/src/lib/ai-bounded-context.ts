import { resolveGatewayFetcher } from "@/lib/server/gateway-transport";
import { canvasRequestOrigin } from "@/lib/public-request-origin";
import type { ActiveContextBundle, MemoryItem } from "@spineworkspace/context-contracts";
import { bearerFromRequestHeaders } from "@/lib/session";
import { GATEWAY_URL, GatewayError } from "@/lib/gateway/proxy";
import { parseActiveContextBundle } from "@/lib/projection-runtime-contract";
import type { SpineContextAnchor } from "@spineworkspace/contracts";

export type AiBoundedContextResult =
  | { status: "available"; bundle: ActiveContextBundle; summary: string }
  | { status: "unauthenticated" }
  | { status: "unavailable"; code: string };

function contextHeaders(incoming: Headers, bearer: string): Headers {
  const headers = new Headers({ Authorization: bearer, "Content-Type": "application/json" });
  const origin = canvasRequestOrigin(incoming);
  if (origin) headers.set("x-request-origin", origin);
  const cookie = incoming.get("cookie");
  if (cookie) headers.set("cookie", cookie);
  return headers;
}

function summarizeBundle(bundle: ActiveContextBundle): string {
  const entity = bundle.selection?.entityId
    ? `entity ${bundle.selection.entityType ?? "record"}:${bundle.selection.entityId}`
    : "workspace scope";
  const evidenceCount = bundle.evidence?.items?.length ?? 0;
  const capabilityCount = bundle.capabilities?.length ?? 0;
  const knowledgeCount = bundle.knowledge?.items?.length ?? 0;
  return [
    `Authorized context (${entity})`,
    `evidence items: ${evidenceCount}`,
    `knowledge items: ${knowledgeCount}`,
    `permitted capabilities: ${capabilityCount}`,
  ].join("; ");
}

/**
 * Fetch tenant-scoped bounded context via Gateway context:fetch.
 * Fails closed when identity or context assembly is unavailable.
 */
export async function fetchAiBoundedContext(
  incoming: Headers,
  message: string
): Promise<AiBoundedContextResult> {
  const bearer = bearerFromRequestHeaders(incoming);
  if (!bearer) {
    return { status: "unauthenticated" };
  }

  const url = new URL("/api/v1/context:fetch", GATEWAY_URL);
  try {
    const response = await (await resolveGatewayFetcher())(url, {
      method: "POST",
      headers: contextHeaders(incoming, bearer),
      cache: "no-store",
      body: JSON.stringify({
        requestedScopes: ["knowledge", "evidence", "capabilities", "memory"],
        returnState: {
          route: "/api/ai/chat",
          purpose: "ai_reasoning",
          queryHint: message.slice(0, 240),
        },
      }),
    });

    if (response.status === 401 || response.status === 403) {
      return { status: "unauthenticated" };
    }
    if (!response.ok) {
      return { status: "unavailable", code: `CONTEXT_FETCH_${response.status}` };
    }

    const bundle = parseActiveContextBundle(await response.json());
    if (!bundle) {
      return { status: "unavailable", code: "CONTEXT_MALFORMED" };
    }

    return { status: "available", bundle, summary: summarizeBundle(bundle) };
  } catch (error) {
    if (error instanceof GatewayError) {
      return { status: "unavailable", code: `GATEWAY_${error.status}` };
    }
    return { status: "unavailable", code: "CONTEXT_FETCH_FAILED" };
  }
}

function compactMemoryItem(item: MemoryItem) {
  return {
    memoryId: item.memoryId,
    summary: item.summary,
    sourceRefs: item.sourceRefs,
    role: item.role,
    governanceState: item.governanceState,
    observedAt: item.observedAt,
  };
}

/** Approved + staged memory from an ActiveContextBundle for Twin Orient payloads. */
export function orientMemoryFromBundle(bundle: ActiveContextBundle): {
  approved_memory: ReturnType<typeof compactMemoryItem>[];
  memory_candidates: ReturnType<typeof compactMemoryItem>[];
} {
  const scopes = bundle.memory;
  const all: MemoryItem[] = scopes
    ? [
        ...scopes.session,
        ...scopes.user,
        ...scopes.work,
        ...scopes.entity,
        ...scopes.organization,
      ]
    : [];
  const approved_memory = all
    .filter((m) => m.role === "approved_memory" || m.governanceState === "approved")
    .map(compactMemoryItem);
  const memory_candidates = all
    .filter((m) => m.role === "memory_candidate" || m.governanceState === "staging")
    .map(compactMemoryItem);
  return { approved_memory, memory_candidates };
}

/**
 * Twin OODA Orient: Gateway context:fetch with memory scope and entity selection.
 */
export async function fetchTwinOrientContext(
  incoming: Headers,
  anchor: SpineContextAnchor,
  queryHint?: string
): Promise<AiBoundedContextResult> {
  const bearer = bearerFromRequestHeaders(incoming);
  if (!bearer) {
    return { status: "unauthenticated" };
  }

  const url = new URL("/api/v1/context:fetch", GATEWAY_URL);
  const body: Record<string, unknown> = {
    requestedScopes: ["memory", "entity", "evidence", "knowledge", "capabilities"],
    returnState: {
      route: "/api/twin",
      purpose: "twin_orient",
      queryHint: queryHint?.slice(0, 240),
    },
  };
  if (anchor.entityId) {
    body.selection = {
      entityId: anchor.entityId,
      entityType: anchor.entityType ?? "entity",
    };
  }

  try {
    const response = await (await resolveGatewayFetcher())(url, {
      method: "POST",
      headers: contextHeaders(incoming, bearer),
      cache: "no-store",
      body: JSON.stringify(body),
    });

    if (response.status === 401 || response.status === 403) {
      return { status: "unauthenticated" };
    }
    if (!response.ok) {
      return { status: "unavailable", code: `CONTEXT_FETCH_${response.status}` };
    }

    const bundle = parseActiveContextBundle(await response.json());
    if (!bundle) {
      return { status: "unavailable", code: "CONTEXT_MALFORMED" };
    }

    const memorySummary = orientMemoryFromBundle(bundle);
    const summary = [
      summarizeBundle(bundle),
      `approved memory: ${memorySummary.approved_memory.length}`,
      `memory candidates: ${memorySummary.memory_candidates.length}`,
    ].join("; ");

    return { status: "available", bundle, summary };
  } catch (error) {
    if (error instanceof GatewayError) {
      return { status: "unavailable", code: `GATEWAY_${error.status}` };
    }
    return { status: "unavailable", code: "CONTEXT_FETCH_FAILED" };
  }
}
