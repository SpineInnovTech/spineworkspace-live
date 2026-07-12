import type { ConnectionPath } from "@/lib/data/types";

/**
 * MCP = use a tool protocol. AI Connector = use intelligence.
 * API Connector = connect a system. API Wrapper = turn an endpoint into a
 * governed capability. Four distinct contracts, one Capability Fabric.
 */
export const connectionPathMeta: Record<ConnectionPath, { label: string; description: string }> = {
  mcp: {
    label: "MCP",
    description: "Tool and resource protocol — discovered and invoked through a governed MCP execution path.",
  },
  ai_connector: {
    label: "AI Connector",
    description: "Intelligence provider contract — models, embeddings, and reasoning for Twin, agents, and synthesis.",
  },
  api_connector: {
    label: "API Connector",
    description: "Provider integration contract — owns auth, schema, objects, events, and sync with an external system.",
  },
  api_wrapper: {
    label: "API Wrapper",
    description: "Capability abstraction contract — an existing callable turned into a governed IW capability.",
  },
};
