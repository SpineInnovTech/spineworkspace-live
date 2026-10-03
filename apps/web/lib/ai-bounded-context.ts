import type { ActiveContextBundle } from "@spineworkspace/context-contracts";
import { bearerFromRequestHeaders } from "@/lib/session";
import { GATEWAY_URL, GatewayError } from "@/lib/gateway/proxy";
import { parseActiveContextBundle } from "@/lib/projection-runtime-contract";

export type AiBoundedContextResult =
  | { status: "available"; bundle: ActiveContextBundle; summary: string }
  | { status: "unauthenticated" }
  | { status: "unavailable"; code: string };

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
    const response = await fetch(url, {
      method: "POST",
      headers: {
        Authorization: bearer,
        "Content-Type": "application/json",
      },
      cache: "no-store",
      body: JSON.stringify({
        requestedScopes: ["knowledge", "evidence", "capabilities"],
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
