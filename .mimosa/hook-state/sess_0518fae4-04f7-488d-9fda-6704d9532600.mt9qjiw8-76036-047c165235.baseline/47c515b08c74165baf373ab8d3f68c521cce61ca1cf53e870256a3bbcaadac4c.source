/**
 * @integratewise/service-capability
 *
 * Read-only view over the canonical Capability Fabric registry.
 *
 * Resolution that binds an intent to a tenant connection, and every decision
 * about whether it may run, belongs to Governance — this service never issues
 * an execution plan, a decision or an approval, so it cannot become a second
 * authority path.
 */

import {
  createCanonicalRegistry,
  type SemanticCapability,
  type ToolCapability,
} from "@integratewise/capability";

const registry = createCanonicalRegistry();

export function listSemanticCapabilities(): readonly SemanticCapability[] {
  return registry.listSemantic();
}

export function listToolCapabilities(capabilityId?: string): readonly ToolCapability[] {
  return registry.listTools(capabilityId);
}

export function describeCapability(capabilityId: string): {
  semantic: SemanticCapability;
  tools: readonly ToolCapability[];
} | null {
  const semantic = registry.getSemantic(capabilityId);
  if (!semantic) return null;
  return { semantic, tools: registry.listTools(capabilityId) };
}

export default {
  async fetch(request: Request): Promise<Response> {
    const url = new URL(request.url);

    if (url.pathname === "/health") {
      return json({ service: "capability", status: "healthy", registry: "capability-fabric/1" });
    }

    if (url.pathname === "/v1/capabilities" && request.method === "GET") {
      // The catalogue is descriptive only. It carries no tenant connection and
      // no policy state, so it can never be mistaken for permission to act.
      return json({
        capabilities: listSemanticCapabilities(),
        message:
          "Descriptive catalogue only. Resolution, governance and approval happen in the Governance service.",
      });
    }

    const detail = url.pathname.match(/^\/v1\/capabilities\/(.+)$/);
    if (detail && request.method === "GET") {
      const described = describeCapability(decodeURIComponent(detail[1]));
      return described ? json(described) : json({ error: "unknown_capability" }, 404);
    }

    return json({ error: "not_found" }, 404);
  },
};

function json(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json" },
  });
}
