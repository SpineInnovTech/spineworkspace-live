/**
 * iw-spine-network
 *
 * IntegrateWise Spine MCP Server — connects any AI tool (Cursor, Windsurf,
 * Claude, ChatGPT, MCP Directory) to the full IW ecosystem through the Spine.
 *
 * This package routes ALL requests through the Gateway — never direct DB.
 * External AI tools get read access to connected data, entity queries,
 * and governed action proposals.
 */

import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
  Tool,
} from "@modelcontextprotocol/sdk/types.js";
import { z } from "zod";

// ─── Configuration ─────────────────────────────────────────────────────────

const ConfigSchema = z.object({
  /** Gateway base URL — all Spine operations route through here */
  gatewayUrl: z.string().default("https://gateway.integratewise.ai"),
  /** API key for authenticated requests */
  apiKey: z.string().optional(),
  /** Tenant ID for multi-tenant isolation */
  tenantId: z.string().optional(),
});

type Config = z.infer<typeof ConfigSchema>;

// ─── Gateway Client ────────────────────────────────────────────────────────

async function gatewayFetch(
  config: Config,
  path: string,
  options: RequestInit = {}
): Promise<unknown> {
  const url = `${config.gatewayUrl}${path}`;
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(options.headers as Record<string, string>),
  };

  if (config.apiKey) {
    headers["Authorization"] = `Bearer ${config.apiKey}`;
  }
  if (config.tenantId) {
    headers["X-Tenant-ID"] = config.tenantId;
  }

  const response = await fetch(url, {
    ...options,
    headers,
  });

  if (!response.ok) {
    const text = await response.text();
    throw new Error(`Gateway error ${response.status}: ${text}`);
  }

  return response.json();
}

// ─── Tool Definitions ──────────────────────────────────────────────────────

const TOOLS: Tool[] = [
  {
    name: "get_my_continuity",
    description: "Get the governed continuity relevant to the authenticated actor's work.",
    inputSchema: { type: "object", properties: {}, additionalProperties: false },
  },
  {
    name: "get_active_context",
    description: "Get the authenticated actor's latest active work context.",
    inputSchema: { type: "object", properties: {}, additionalProperties: false },
  },
  {
    name: "get_my_focus",
    description: "Get the current work, entity, or view in focus for the authenticated actor.",
    inputSchema: { type: "object", properties: {}, additionalProperties: false },
  },
  {
    name: "get_context",
    description: "Get an authorized canonical context by entity reference.",
    inputSchema: {
      type: "object",
      properties: { context_type: { type: "string" }, context_id: { type: "string" } },
      required: ["context_type", "context_id"],
      additionalProperties: false,
    },
  },
  {
    name: "get_changes",
    description: "Get material changes related to the active or referenced work context.",
    inputSchema: {
      type: "object",
      properties: { context_id: { type: "string" }, limit: { type: "integer", minimum: 1, maximum: 50 } },
      additionalProperties: false,
    },
  },
  {
    name: "get_related",
    description: "Get authorized relationships for a referenced canonical context.",
    inputSchema: {
      type: "object",
      properties: { context_type: { type: "string" }, context_id: { type: "string" } },
      required: ["context_type", "context_id"],
      additionalProperties: false,
    },
  },
  {
    name: "get_history",
    description: "Get governed continuity history for the active work context.",
    inputSchema: { type: "object", properties: {}, additionalProperties: false },
  },
  {
    name: "get_commitments",
    description: "Get open commitments in the authenticated actor's permitted continuity.",
    inputSchema: { type: "object", properties: {}, additionalProperties: false },
  },
  {
    name: "get_decisions",
    description: "Get relevant prior decisions in the authenticated actor's permitted continuity.",
    inputSchema: { type: "object", properties: {}, additionalProperties: false },
  },
  {
    name: "get_permitted_memory",
    description: "Get permitted memory only; staging and private reasoning never cross this boundary.",
    inputSchema: { type: "object", properties: {}, additionalProperties: false },
  },
  {
    name: "get_relevant_knowledge",
    description: "Retrieve relevant governed knowledge for a question or active work context.",
    inputSchema: {
      type: "object",
      properties: { query: { type: "string" }, limit: { type: "integer", minimum: 1, maximum: 20 } },
      required: ["query"],
      additionalProperties: false,
    },
  },
  {
    name: "ask_twin",
    description: "Open an explicit, context-inheriting Twin inquiry. This does not grant execution authority.",
    inputSchema: {
      type: "object",
      properties: { question: { type: "string" } },
      required: ["question"],
      additionalProperties: false,
    },
  },
  {
    name: "assign_twin",
    description: "Request a reviewable preparation artifact; Twin never executes the assignment directly.",
    inputSchema: {
      type: "object",
      properties: { objective: { type: "string" } },
      required: ["objective"],
      additionalProperties: false,
    },
  },
  {
    name: "get_prepared_work",
    description: "List reviewable prepared work available to the authenticated actor.",
    inputSchema: { type: "object", properties: {}, additionalProperties: false },
  },
  {
    name: "get_available_actions",
    description: "List currently addressable, governed actions for the active context.",
    inputSchema: { type: "object", properties: {}, additionalProperties: false },
  },
  {
    name: "prepare_action",
    description: "Prepare a proposed action for governance; it does not perform the action.",
    inputSchema: {
      type: "object",
      properties: { capability_id: { type: "string" }, intent: { type: "string" } },
      required: ["capability_id", "intent"],
      additionalProperties: false,
    },
  },
  {
    name: "get_action_plan",
    description: "Get an immutable, reviewable plan or proposal by reference.",
    inputSchema: {
      type: "object",
      properties: { execution_plan_ref: { type: "string" } },
      required: ["execution_plan_ref"],
      additionalProperties: false,
    },
  },
  {
    name: "approve_action",
    description: "Approve a governed action plan when the authenticated actor has approval authority.",
    inputSchema: {
      type: "object",
      properties: { execution_plan_ref: { type: "string" }, review_notes: { type: "string" } },
      required: ["execution_plan_ref"],
      additionalProperties: false,
    },
  },
  {
    name: "store_in_spine",
    description: "Submit an observation, decision, commitment, or learning to governed Spine promotion.",
    inputSchema: {
      type: "object",
      properties: {
        content_type: { type: "string", enum: ["decision", "commitment", "insight", "risk", "solution", "preference", "relationship", "context", "pattern", "error_resolution", "skill_update", "external_signal"] },
        title: { type: "string" },
        body: { type: "string" },
        target_layer: { type: "string", enum: ["personal", "organisational", "entity"] },
        target_entity_type: { type: "string" },
        target_entity_id: { type: "string" },
        evidence_refs: { type: "array", items: { type: "string" } },
      },
      required: ["content_type", "title", "body"],
      additionalProperties: false,
    },
  },
];

// ─── Tool Handlers ─────────────────────────────────────────────────────────

async function handleToolCall(
  config: Config,
  name: string,
  args: Record<string, unknown>
): Promise<{ content: { type: string; text: string }[] }> {
  try {
    let result: unknown;

    switch (name) {
      case "spine_query_entities": {
        const { entity_type, filters, limit } = args;
        const params = new URLSearchParams({ type: entity_type as string });
        if (limit) params.set("limit", String(limit));
        if (filters) params.set("filters", JSON.stringify(filters));
        result = await gatewayFetch(
          config,
          `/api/v1/spine/entities?${params.toString()}`
        );
        break;
      }

      case "spine_get_entity": {
        const { entity_type, entity_id } = args;
        result = await gatewayFetch(
          config,
          `/api/v1/spine/entities/${entity_type}/${entity_id}`
        );
        break;
      }

      case "spine_list_connectors": {
        result = await gatewayFetch(config, "/api/v1/connectors/list");
        break;
      }

      case "spine_get_account_intelligence": {
        const { account_name } = args;
        result = await gatewayFetch(
          config,
          `/api/v1/spine/intelligence/account?name=${encodeURIComponent(account_name as string)}`
        );
        break;
      }

      case "spine_list_situations": {
        const { severity, limit } = args;
        const params = new URLSearchParams();
        if (severity) params.set("severity", severity as string);
        if (limit) params.set("limit", String(limit));
        result = await gatewayFetch(
          config,
          `/api/v1/spine/situations?${params.toString()}`
        );
        break;
      }

      case "spine_propose_action": {
        result = await gatewayFetch(config, "/api/v1/spine/actions/propose", {
          method: "POST",
          body: JSON.stringify(args),
        });
        break;
      }

      case "spine_search_knowledge": {
        const { query, source, limit } = args;
        const params = new URLSearchParams({ q: query as string });
        if (source) params.set("source", source as string);
        if (limit) params.set("limit", String(limit));
        result = await gatewayFetch(
          config,
          `/api/v1/spine/knowledge/search?${params.toString()}`
        );
        break;
      }

      default:
        throw new Error(`Unknown tool: ${name}`);
    }

    return {
      content: [
        {
          type: "text",
          text: JSON.stringify(result, null, 2),
        },
      ],
    };
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    return {
      content: [
        {
          type: "text",
          text: `Error: ${message}`,
        },
      ],
    };
  }
}

// ─── Server Factory ────────────────────────────────────────────────────────

export function createSpineMcpServer(config: Partial<Config> = {}): Server {
  const resolvedConfig = ConfigSchema.parse(config);

  const server = new Server(
    {
      name: "iw-spine-network",
      version: "1.0.0",
    },
    {
      capabilities: {
        tools: {},
      },
    }
  );

  server.setRequestHandler(ListToolsRequestSchema, () => ({
    tools: TOOLS,
  }));

  server.setRequestHandler(CallToolRequestSchema, async (request) => {
    const { name, arguments: args } = request.params;
    return handleToolCall(resolvedConfig, name, (args as Record<string, unknown>) ?? {});
  });

  return server;
}

export { TOOLS, ConfigSchema };
export type { Config };
