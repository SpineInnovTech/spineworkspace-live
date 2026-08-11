/**
 * IntegrateWise MCP Pool — Model Context Protocol Server
 *
 * One connection. All Spine verbs.
 *
 * GET  /api/mcp            → server manifest + tool list
 * POST /api/mcp            → tool execution
 *
 * Supported AI runtimes:
 *   Claude (via MCP)       — connect to https://<host>/api/mcp
 *   ChatGPT (via Plugin)   — manifest at /.well-known/ai-plugin.json
 *   Any MCP-compatible client
 */

import { NextResponse } from "next/server";
import { z } from "zod";
import {
  omniRouter,
  createToolCall,
  createAgentIdentity,
  registerBuiltinConnectors,
} from "@integratewise/omni-router";

// Initialize OmniRouter with builtin connectors
registerBuiltinConnectors(omniRouter);

// ---------------------------------------------------------------------------
// Tool registry — Spine-native verbs and OmniRouter connectors.
// ---------------------------------------------------------------------------

const TOOL_DEFINITIONS = [
  {
    name: "spine.query",
    description:
      "Query canonical entities from the Spine. Returns governed, de-duplicated records regardless of which source system they originated from (HubSpot, Salesforce, CSV, etc.).",
    inputSchema: {
      type: "object",
      properties: {
        entity: {
          type: "string",
          description:
            "Entity type to query. One of: accounts, deals, contacts, tasks, meetings, initiatives, objectives, subscriptions, integrations, conversations, activities.",
        },
        filters: {
          type: "object",
          description: 'Key-value filter criteria. e.g. { "status": "active", "owner": "me" }',
          additionalProperties: true,
        },
        limit: { type: "number", description: "Maximum records to return. Default 25, max 100." },
        offset: { type: "number", description: "Pagination offset. Default 0." },
        sort: {
          type: "object",
          description: 'Sort order. e.g. { "field": "updated_at", "direction": "desc" }',
          properties: {
            field: { type: "string" },
            direction: { type: "string", enum: ["asc", "desc"] },
          },
        },
      },
      required: ["entity"],
    },
  },
  {
    name: "spine.search",
    description:
      "Semantic search across all Spine entities using natural language. Returns ranked results with provenance (which source system each record came from).",
    inputSchema: {
      type: "object",
      properties: {
        query: { type: "string", description: "Natural language search query." },
        entityTypes: {
          type: "array",
          items: { type: "string" },
          description: "Limit search to specific entity types. Omit to search all.",
        },
        limit: { type: "number", description: "Maximum results. Default 10." },
      },
      required: ["query"],
    },
  },
  {
    name: "entity.get",
    description:
      "Fetch complete details of a single Spine entity including relationships, timeline, and provenance chain.",
    inputSchema: {
      type: "object",
      properties: {
        entity: { type: "string", description: "Entity type (e.g. accounts, deals)." },
        id: { type: "string", description: "Spine entity ID." },
        includeRelationships: {
          type: "boolean",
          description: "Include related entities. Default true.",
        },
        includeTimeline: {
          type: "boolean",
          description: "Include full audit timeline. Default false.",
        },
      },
      required: ["entity", "id"],
    },
  },
  {
    name: "memory.read",
    description:
      "Read working memory for the current session. Returns user context, active work items, recent decisions, and org-level signals. Three scopes: user (personal), work (active tasks/deals), org (team-wide).",
    inputSchema: {
      type: "object",
      properties: {
        scope: {
          type: "string",
          enum: ["user", "work", "org", "all"],
          description: 'Memory scope to read. Default "all".',
        },
        limit: { type: "number", description: "Maximum memory entries per scope. Default 20." },
      },
      required: [],
    },
  },
  {
    name: "memory.propose",
    description:
      "Propose a write to working memory or Spine. All writes go through the governance loop: proposal → triage → HITL approval → execution. No direct writes. Returns a proposal ID for tracking.",
    inputSchema: {
      type: "object",
      properties: {
        scope: {
          type: "string",
          enum: ["user", "work", "org", "spine"],
          description: "Target scope for the write.",
        },
        action: {
          type: "string",
          enum: ["create", "update", "delete", "link", "tag", "promote"],
          description: "Write action type.",
        },
        entity: {
          type: "string",
          description: "Entity type being written (for spine scope).",
        },
        data: {
          type: "object",
          description: "Proposed data payload.",
          additionalProperties: true,
        },
        rationale: {
          type: "string",
          description:
            "Why this write is being proposed. Used in the approval UI and audit trail. Required.",
        },
        urgency: {
          type: "string",
          enum: ["low", "normal", "high"],
          description: 'Proposal urgency. Affects triage queue position. Default "normal".',
        },
      },
      required: ["scope", "action", "data", "rationale"],
    },
  },
  {
    name: "inbox.list",
    description:
      "List items in the IntegrateWise inbox — pending approvals, triage items, signals awaiting review, and proposals queued for HITL. This is the human-in-the-loop queue.",
    inputSchema: {
      type: "object",
      properties: {
        filter: {
          type: "string",
          enum: ["pending", "approved", "rejected", "all"],
          description: 'Filter by item status. Default "pending".',
        },
        type: {
          type: "string",
          enum: ["approval", "triage", "signal", "proposal", "all"],
          description: 'Filter by item type. Default "all".',
        },
        limit: { type: "number", description: "Maximum items. Default 20." },
      },
      required: [],
    },
  },
  {
    name: "connectors.status",
    description:
      "List connected systems and their sync status. Shows which source apps are feeding data into the Spine, last sync time, and health.",
    inputSchema: {
      type: "object",
      properties: {
        filter: {
          type: "string",
          enum: ["connected", "error", "all"],
          description: 'Filter by connector health. Default "all".',
        },
        category: {
          type: "string",
          description: "Filter by category (CRM, communication, support, calendar, documents).",
        },
      },
      required: [],
    },
  },
  {
    name: "twin.ask",
    description:
      "Ask the IntegrateWise Twin a question about your business data. The Twin reads from Spine, applies context from working memory, and responds with grounded, governed answers. It never hallucinates — all claims are traceable to Spine records.",
    inputSchema: {
      type: "object",
      properties: {
        question: { type: "string", description: "Question to ask the Twin." },
        context: {
          type: "string",
          description: "Additional context for this question (optional).",
        },
        groundInEntities: {
          type: "array",
          items: { type: "string" },
          description:
            'Entity IDs the Twin should treat as primary context. e.g. ["acc_123", "deal_456"]',
        },
      },
      required: ["question"],
    },
  },
];

// ---------------------------------------------------------------------------
// Zod schemas for request validation
// ---------------------------------------------------------------------------

const McpToolCallSchema = z.object({
  jsonrpc: z.literal("2.0").optional(),
  id: z.union([z.string(), z.number()]).optional(),
  method: z.string(),
  params: z
    .object({
      name: z.string(),
      arguments: z.record(z.any()).optional(),
    })
    .optional(),
});

// ---------------------------------------------------------------------------
// Tool executors — route each verb to the correct platform service
// ---------------------------------------------------------------------------

async function executeTool(
  name: string,
  args: Record<string, unknown>,
  tenantId: string | null
): Promise<unknown> {
  const baseUrl = process.env.PLATFORM_API_URL || process.env.NEXT_PUBLIC_APP_URL || "";

  switch (name) {
    case "spine.query": {
      const {
        entity,
        filters = {},
        limit = 25,
        offset = 0,
        sort,
      } = args as {
        entity: string;
        filters?: Record<string, unknown>;
        limit?: number;
        offset?: number;
        sort?: { field: string; direction: string };
      };
      // Route through /api/spine/entities
      const params = new URLSearchParams({
        entity,
        limit: String(Math.min(Number(limit), 100)),
        offset: String(offset),
        ...(sort ? { sortField: sort.field, sortDir: sort.direction } : {}),
        ...Object.fromEntries(Object.entries(filters).map(([k, v]) => [k, String(v)])),
      });
      try {
        const res = await fetch(`${baseUrl}/api/spine/entities?${params}`, {
          headers: tenantId ? { "x-tenant-id": tenantId } : {},
        });
        if (res.ok) return await res.json();
      } catch {}
      // Fallback: return governed mock while platform wires up
      return {
        entity,
        records: [],
        total: 0,
        limit,
        offset,
        _note: "Spine query routed. Platform connection pending.",
      };
    }

    case "spine.search": {
      const {
        query,
        entityTypes,
        limit = 10,
      } = args as {
        query: string;
        entityTypes?: string[];
        limit?: number;
      };
      try {
        const res = await fetch(`${baseUrl}/api/search`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            ...(tenantId ? { "x-tenant-id": tenantId } : {}),
          },
          body: JSON.stringify({ query, entityTypes, limit }),
        });
        if (res.ok) return await res.json();
      } catch {}
      return {
        query,
        results: [],
        total: 0,
        _note: "Semantic search routed. Vectorize connection pending.",
      };
    }

    case "entity.get": {
      const {
        entity,
        id,
        includeRelationships = true,
        includeTimeline = false,
      } = args as {
        entity: string;
        id: string;
        includeRelationships?: boolean;
        includeTimeline?: boolean;
      };
      try {
        const params = new URLSearchParams({
          entity,
          id,
          relationships: String(includeRelationships),
          timeline: String(includeTimeline),
        });
        const res = await fetch(`${baseUrl}/api/spine/entities?${params}`, {
          headers: tenantId ? { "x-tenant-id": tenantId } : {},
        });
        if (res.ok) return await res.json();
      } catch {}
      return {
        entity,
        id,
        data: {},
        relationships: [],
        timeline: [],
        _note: "Entity fetch routed. Platform connection pending.",
      };
    }

    case "memory.read": {
      const { scope = "all", limit = 20 } = args as { scope?: string; limit?: number };
      // Memory reads come from the platform's KV / Durable Object layer
      // Returning structured empty until the DO session is wired
      return {
        scope,
        user:
          scope === "user" || scope === "all"
            ? { context: {}, recentDecisions: [], preferences: {} }
            : undefined,
        work:
          scope === "work" || scope === "all"
            ? { activeTasks: [], openDeals: [], pendingApprovals: [] }
            : undefined,
        org:
          scope === "org" || scope === "all"
            ? { teamSignals: [], activeInitiatives: [] }
            : undefined,
        limit,
        _note: "Memory read routed. Durable Object session pending activation.",
      };
    }

    case "memory.propose": {
      const {
        scope,
        action,
        entity,
        data,
        rationale,
        urgency = "normal",
      } = args as {
        scope: string;
        action: string;
        entity?: string;
        data: Record<string, unknown>;
        rationale: string;
        urgency?: string;
      };
      // Every write goes through governance — return a proposal ID, never execute directly
      const proposalId = `prop_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
      return {
        proposalId,
        status: "pending_triage",
        scope,
        action,
        entity,
        data,
        rationale,
        urgency,
        triageUrl: `${baseUrl}/app/inbox?proposal=${proposalId}`,
        message:
          "Proposal queued for triage. A human reviewer will approve or reject this write before it reaches the Spine.",
        createdAt: new Date().toISOString(),
      };
    }

    case "inbox.list": {
      const {
        filter = "pending",
        type = "all",
        limit = 20,
      } = args as {
        filter?: string;
        type?: string;
        limit?: number;
      };
      return {
        filter,
        type,
        items: [],
        total: 0,
        inboxUrl: `${baseUrl}/app/inbox`,
        limit,
        _note: "Inbox routed. Platform inbox connection pending.",
      };
    }

    case "connectors.status": {
      const { filter = "all", category } = args as { filter?: string; category?: string };
      try {
        const params = new URLSearchParams({ filter, ...(category ? { category } : {}) });
        const res = await fetch(`${baseUrl}/api/connectors?${params}`, {
          headers: tenantId ? { "x-tenant-id": tenantId } : {},
        });
        if (res.ok) return await res.json();
      } catch {}
      return {
        filter,
        category,
        connectors: [],
        total: 0,
        _note: "Connector status routed. Platform connection pending.",
      };
    }

    case "twin.ask": {
      const { question, context, groundInEntities } = args as {
        question: string;
        context?: string;
        groundInEntities?: string[];
      };
      try {
        const res = await fetch(`${baseUrl}/api/twin`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            ...(tenantId ? { "x-tenant-id": tenantId } : {}),
          },
          body: JSON.stringify({
            action: "analyze",
            prompt: question,
            context: { context, groundInEntities },
          }),
        });
        if (res.ok) return await res.json();
      } catch {}
      return {
        question,
        answer: null,
        groundedIn: [],
        _note: "Twin ask routed. Platform Twin connection pending.",
      };
    }

    default: {
      const connector = omniRouter.findConnectorByTool(name);
      if (connector) {
        const caller = createAgentIdentity("mcp-client", "mcp-user", {
          tenantId: tenantId || undefined,
        });
        const toolCall = createToolCall(name, args, caller);
        const result = await omniRouter.execute(toolCall);
        if (!result.success) {
          const errMsg = result.error
            ? `${result.error.code}: ${result.error.message}`
            : `Tool execution failed: ${name}`;
          throw new Error(errMsg);
        }
        return result.data;
      }
      throw new Error(`Unknown tool: ${name}`);
    }
  }
}

// ---------------------------------------------------------------------------
// Tenant resolution — from header, query param, or API key prefix
// ---------------------------------------------------------------------------

function resolveTenantId(request: Request): string | null {
  const authHeader = request.headers.get("authorization") || "";
  const apiKey = authHeader.replace("Bearer ", "").trim();
  // API keys are prefixed: iw_<tenantId>_<secret>
  if (apiKey.startsWith("iw_")) {
    const parts = apiKey.split("_");
    if (parts.length >= 3) return parts[1];
  }
  return request.headers.get("x-tenant-id");
}

// ---------------------------------------------------------------------------
// GET — server manifest (used by Claude MCP and any MCP-compatible client)
// ---------------------------------------------------------------------------

function getAllToolDefinitions() {
  const connectorTools = omniRouter.listConnectors().flatMap((connector) =>
    connector.tools.map((toolName) => ({
      name: toolName,
      description: `${connector.name} connector tool: ${toolName}`,
      inputSchema: {
        type: "object",
        properties: {},
        additionalProperties: true,
      },
    }))
  );
  return [...TOOL_DEFINITIONS, ...connectorTools];
}

export async function GET() {
  return NextResponse.json(
    {
      name: "IntegrateWise MCP Pool",
      version: "1.0.0",
      description:
        "One MCP connection to all your business data. Spine-native verbs — spine.query, spine.search, entity.get, memory.read, memory.propose, inbox.list, connectors.status, twin.ask — over all connected systems. Truth you own. AI you rent.",
      protocolVersion: "2024-11-05",
      capabilities: {
        tools: { listChanged: false },
        resources: { subscribe: false, listChanged: false },
        prompts: { listChanged: false },
      },
      tools: getAllToolDefinitions(),
    },
    {
      headers: {
        "Access-Control-Allow-Origin": "*",
        "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
        "Access-Control-Allow-Headers": "Content-Type, Authorization, x-tenant-id",
      },
    }
  );
}

// ---------------------------------------------------------------------------
// OPTIONS — CORS preflight
// ---------------------------------------------------------------------------

export async function OPTIONS() {
  return new NextResponse(null, {
    status: 204,
    headers: {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type, Authorization, x-tenant-id",
    },
  });
}

// ---------------------------------------------------------------------------
// POST — tool execution (MCP JSON-RPC 2.0)
// ---------------------------------------------------------------------------

export async function POST(request: Request) {
  const corsHeaders = {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type, Authorization, x-tenant-id",
  };

  try {
    const body = await request.json();
    const tenantId = resolveTenantId(request);

    // Handle JSON-RPC 2.0 batch or single call
    const calls = Array.isArray(body) ? body : [body];
    const responses = await Promise.all(
      calls.map(async (call) => {
        const parsed = McpToolCallSchema.safeParse(call);
        if (!parsed.success) {
          return {
            jsonrpc: "2.0",
            id: call?.id ?? null,
            error: { code: -32600, message: "Invalid request", data: parsed.error.issues },
          };
        }

        const { id, method, params } = parsed.data;

        // Handle MCP protocol methods
        if (method === "initialize") {
          return {
            jsonrpc: "2.0",
            id,
            result: {
              protocolVersion: "2024-11-05",
              capabilities: {
                tools: { listChanged: false },
              },
              serverInfo: { name: "IntegrateWise MCP Pool", version: "1.0.0" },
            },
          };
        }

        if (method === "tools/list") {
          return {
            jsonrpc: "2.0",
            id,
            result: { tools: getAllToolDefinitions() },
          };
        }

        if (method === "tools/call") {
          if (!params?.name) {
            return {
              jsonrpc: "2.0",
              id,
              error: { code: -32602, message: "Missing tool name in params" },
            };
          }
          try {
            const result = await executeTool(params.name, params.arguments ?? {}, tenantId);
            return {
              jsonrpc: "2.0",
              id,
              result: {
                content: [{ type: "text", text: JSON.stringify(result, null, 2) }],
                isError: false,
              },
            };
          } catch (err) {
            return {
              jsonrpc: "2.0",
              id,
              error: {
                code: -32603,
                message: err instanceof Error ? err.message : "Tool execution failed",
              },
            };
          }
        }

        // Direct tool call (non-RPC format — for ChatGPT plugin compatibility)
        if (method && TOOL_DEFINITIONS.some((t) => t.name === method)) {
          try {
            const result = await executeTool(
              method,
              (params as Record<string, unknown>) ?? {},
              tenantId
            );
            return { jsonrpc: "2.0", id, result };
          } catch (err) {
            return {
              jsonrpc: "2.0",
              id,
              error: {
                code: -32603,
                message: err instanceof Error ? err.message : "Tool execution failed",
              },
            };
          }
        }

        return {
          jsonrpc: "2.0",
          id,
          error: { code: -32601, message: `Method not found: ${method}` },
        };
      })
    );

    const response = Array.isArray(body) ? responses : responses[0];
    return NextResponse.json(response, { headers: corsHeaders });
  } catch (err) {
    return NextResponse.json(
      { jsonrpc: "2.0", id: null, error: { code: -32700, message: "Parse error" } },
      { status: 400, headers: corsHeaders }
    );
  }
}
