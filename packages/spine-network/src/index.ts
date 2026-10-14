/**
 * iw-spine-network
 *
 * SpineWorkspace Spine MCP Server — connects any AI tool (Cursor, Windsurf,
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
  gatewayUrl: z.string().default("https://gateway.spineworkspace.com"),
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

const TOOL_DEFINITIONS: Tool[] = [
  {
    name: "get_my_continuity",
    description:
      "Get the governed continuity and permitted business context relevant to the authenticated actor's work.",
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
      properties: {
        context_id: { type: "string" },
        limit: { type: "integer", minimum: 1, maximum: 50 },
      },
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
    description:
      "Get permitted memory only; staging and private reasoning never cross this boundary.",
    inputSchema: { type: "object", properties: {}, additionalProperties: false },
  },
  {
    name: "get_relevant_knowledge",
    description: "Retrieve relevant governed knowledge for a question or active work context.",
    inputSchema: {
      type: "object",
      properties: {
        query: { type: "string" },
        limit: { type: "integer", minimum: 1, maximum: 20 },
      },
      required: ["query"],
      additionalProperties: false,
    },
  },
  {
    name: "ask_twin",
    description:
      "Open an explicit Twin inquiry that inherits permitted work and business context. This does not grant execution authority.",
    inputSchema: {
      type: "object",
      properties: { question: { type: "string" } },
      required: ["question"],
      additionalProperties: false,
    },
  },
  {
    name: "assign_twin",
    description:
      "Request a reviewable preparation artifact grounded in permitted work and business context; Twin never executes the assignment directly.",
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
    description:
      "Approve a governed action plan when the authenticated actor has approval authority.",
    inputSchema: {
      type: "object",
      properties: { execution_plan_ref: { type: "string" }, review_notes: { type: "string" } },
      required: ["execution_plan_ref"],
      additionalProperties: false,
    },
  },
  {
    name: "store_in_spine",
    description:
      "Submit an observation, decision, commitment, or learning to governed Spine promotion.",
    inputSchema: {
      type: "object",
      properties: {
        content_type: {
          type: "string",
          enum: [
            "decision",
            "commitment",
            "insight",
            "risk",
            "solution",
            "preference",
            "relationship",
            "context",
            "pattern",
            "error_resolution",
            "skill_update",
            "external_signal",
          ],
        },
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
  {
    name: "get_goals",
    description:
      "Get the organization's current goals, objectives, and priorities from the Business Context Spine.",
    inputSchema: {
      type: "object",
      properties: { limit: { type: "integer", minimum: 1, maximum: 50 } },
      additionalProperties: false,
    },
  },
  {
    name: "get_kpis",
    description:
      "Get current KPIs, targets, and business impact metrics from the Business Context Spine.",
    inputSchema: {
      type: "object",
      properties: { limit: { type: "integer", minimum: 1, maximum: 50 } },
      additionalProperties: false,
    },
  },
  {
    name: "get_signals",
    description:
      "Get active signals, risks, and deviations requiring attention from the Business Context Spine.",
    inputSchema: {
      type: "object",
      properties: {
        status: { type: "string", enum: ["all", "active", "resolved", "acknowledged"] },
        limit: { type: "integer", minimum: 1, maximum: 50 },
      },
      additionalProperties: false,
    },
  },
  {
    name: "get_work",
    description:
      "Get Work items — the primary coordination unit — from the Business Context Spine.",
    inputSchema: {
      type: "object",
      properties: {
        status: { type: "string", enum: ["all", "active", "blocked", "resolved"] },
        limit: { type: "integer", minimum: 1, maximum: 50 },
      },
      additionalProperties: false,
    },
  },
  {
    name: "get_evidence",
    description:
      "Get evidence and verification records supporting the current Business Context.",
    inputSchema: {
      type: "object",
      properties: {
        entity_id: { type: "string" },
        limit: { type: "integer", minimum: 1, maximum: 50 },
      },
      additionalProperties: false,
    },
  },
  {
    name: "get_business_context",
    description:
      "Get the full Business Context bundle — org profile, goals, KPIs, priorities, departments, products, active work, and live signals — in one governed read.",
    inputSchema: {
      type: "object",
      properties: { limit_per_class: { type: "integer", minimum: 1, maximum: 50 } },
      additionalProperties: false,
    },
  },
  {
    name: "get_context_continuity",
    description:
      "Get context continuity for the actor's work context: the original context snapshot, materialized changes since, and what matters most right now — the baseline → delta → salience triad.",
    inputSchema: {
      type: "object",
      properties: {
        since: {
          type: "string",
          description: "ISO timestamp; changes after this are reported (default: last 24h)",
        },
        limit: { type: "integer", minimum: 1, maximum: 50 },
      },
      additionalProperties: false,
    },
  },
  {
    name: "get_entity_detail",
    description:
      "Get the full attribute/property map for a canonical entity plus its relationship edges and provenance — deeper than get_related.",
    inputSchema: {
      type: "object",
      properties: { entity_id: { type: "string" } },
      required: ["entity_id"],
      additionalProperties: false,
    },
  },
  {
    name: "get_change_impact",
    description:
      "Get the governed impact assessment for a change or entity: the key effect, affected entities/KPIs/work, direction (positive | negative | neutral), magnitude when assessed, and evidence references.",
    inputSchema: {
      type: "object",
      properties: {
        entity_id: { type: "string", description: "Entity or change id to assess" },
        change_id: { type: "string" },
      },
      additionalProperties: false,
    },
  },
  {
    name: "get_impact_summary",
    description:
      "Get ranked impact analysis across the active window: what changed that actually matters, which direction each change is moving, and severity — ordered by effect on goals, KPIs, and work.",
    inputSchema: {
      type: "object",
      properties: {
        window_hours: { type: "integer", minimum: 1, maximum: 720 },
        limit: { type: "integer", minimum: 1, maximum: 50 },
      },
      additionalProperties: false,
    },
  },
];

const READ_ONLY_TOOLS = new Set([
  "get_my_continuity",
  "get_active_context",
  "get_my_focus",
  "get_context",
  "get_changes",
  "get_related",
  "get_history",
  "get_commitments",
  "get_decisions",
  "get_permitted_memory",
  "get_relevant_knowledge",
  "get_prepared_work",
  "get_available_actions",
  "get_action_plan",
  "get_goals",
  "get_kpis",
  "get_signals",
  "get_work",
  "get_evidence",
  "get_business_context",
  "get_context_continuity",
  "get_entity_detail",
  "get_change_impact",
  "get_impact_summary",
]);

const DESTRUCTIVE_TOOLS = new Set(["prepare_action", "approve_action", "store_in_spine"]);

const TOOLS: Tool[] = TOOL_DEFINITIONS.map((tool) => ({
  ...tool,
  annotations: {
    title: tool.name
      .split("_")
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
      .join(" "),
    readOnlyHint: READ_ONLY_TOOLS.has(tool.name),
    destructiveHint: DESTRUCTIVE_TOOLS.has(tool.name),
    idempotentHint: READ_ONLY_TOOLS.has(tool.name),
    openWorldHint: false,
  },
}));

// ─── Tool Handlers ─────────────────────────────────────────────────────────

async function handleToolCall(
  config: Config,
  name: string,
  args: Record<string, unknown>
): Promise<{ content: { type: "text"; text: string }[]; isError?: boolean }> {
  try {
    if (!TOOLS.some((tool) => tool.name === name)) {
      throw new Error(`Unknown tool: ${name}`);
    }

    const result = await gatewayFetch(
      config,
      `/api/v1/spine-network/tools/${encodeURIComponent(name)}`,
      {
        method: "POST",
        body: JSON.stringify({ arguments: args }),
      }
    );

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
      isError: true,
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
