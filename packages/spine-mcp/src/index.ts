/**
 * @integratewise/spine-mcp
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
    name: "spine_query_entities",
    description:
      "Query entities from the IntegrateWise Spine — accounts, contacts, deals, tickets, deployments, or any connected data. Returns structured entity data from all connected applications.",
    inputSchema: {
      type: "object",
      properties: {
        entity_type: {
          type: "string",
          description:
            "Entity type to query (e.g., 'Account', 'Contact', 'Deal', 'Ticket', 'Deployment')",
        },
        filters: {
          type: "object",
          description: "Optional filters (key-value pairs)",
        },
        limit: {
          type: "number",
          description: "Max results (default 50)",
          minimum: 1,
          maximum: 200,
        },
      },
      required: ["entity_type"],
    },
  },
  {
    name: "spine_get_entity",
    description:
      "Get a single entity by ID from the Spine. Returns full entity data including relationships and metadata.",
    inputSchema: {
      type: "object",
      properties: {
        entity_type: { type: "string", description: "Entity type" },
        entity_id: { type: "string", description: "Entity ID" },
      },
      required: ["entity_type", "entity_id"],
    },
  },
  {
    name: "spine_list_connectors",
    description:
      "List all active connectors for the current tenant. Shows which applications are connected and their health status.",
    inputSchema: {
      type: "object",
      properties: {},
    },
  },
  {
    name: "spine_get_account_intelligence",
    description:
      "Get comprehensive intelligence for a specific account — health score, strategic objectives, recent activity, and recommended actions.",
    inputSchema: {
      type: "object",
      properties: {
        account_name: {
          type: "string",
          description: "Account name to look up",
        },
      },
      required: ["account_name"],
    },
  },
  {
    name: "spine_list_situations",
    description:
      "List active situations requiring attention — detected anomalies, opportunities, risks, and action proposals across all connected data.",
    inputSchema: {
      type: "object",
      properties: {
        severity: {
          type: "string",
          enum: ["critical", "high", "medium", "low"],
          description: "Filter by minimum severity",
        },
        limit: { type: "number", description: "Max results (default 20)" },
      },
    },
  },
  {
    name: "spine_propose_action",
    description:
      "Propose a governed action through the Spine. Actions go through governance review before execution — never executed directly.",
    inputSchema: {
      type: "object",
      properties: {
        action_type: {
          type: "string",
          description: "Type of action (e.g., 'create_record', 'update_field', 'send_notification')",
        },
        target_entity: {
          type: "string",
          description: "Target entity type",
        },
        target_id: {
          type: "string",
          description: "Target entity ID",
        },
        payload: {
          type: "object",
          description: "Action payload",
        },
        reason: {
          type: "string",
          description: "Human-readable reason for this action",
        },
      },
      required: ["action_type", "target_entity", "reason"],
    },
  },
  {
    name: "spine_search_knowledge",
    description:
      "Search the organizational knowledge layer — documents, notes, meeting summaries, and institutional memory across all connected sources.",
    inputSchema: {
      type: "object",
      properties: {
        query: { type: "string", description: "Search query" },
        source: {
          type: "string",
          description: "Optional source filter (e.g., 'notion', 'confluence', 'google_drive')",
        },
        limit: { type: "number", description: "Max results (default 10)" },
      },
      required: ["query"],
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
      name: "integratewise-spine",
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
