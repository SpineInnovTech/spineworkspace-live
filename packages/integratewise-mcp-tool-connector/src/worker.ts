import { Server } from "@modelcontextprotocol/sdk/server/index.js";
<<<<<<< HEAD
=======
import { WebStandardStreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/webStandardStreamableHttp.js";
>>>>>>> 251ba7d588578287b0ba7df27cd33eec02cc1688
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
  Tool,
} from "@modelcontextprotocol/sdk/types.js";
import { z } from "zod";
<<<<<<< HEAD
import { neon } from "@neondatabase/serverless";

/**
 * CLOUDFLARE WORKER HANDLER
 * Exports a fetch handler that routes to the MCP Server
 */
export default {
  async fetch(request: Request, env: any) {
    const sql = neon(env.DATABASE_URL);

    const mcpServer = new Server(
      {
        name: "integratewise-gateway",
        version: "1.0.0",
      },
      {
        capabilities: { tools: {} },
      }
    );

    const TOOLS: Tool[] = [
      {
        name: "get_account_intelligence",
        description: "Retrieve comprehensive intelligence for a specific account.",
        inputSchema: {
          type: "object",
          properties: {
            account_name: { type: "string" },
          },
          required: ["account_name"],
        },
      },
      {
        name: "get_account_strategy",
        description: "Retrieve strategic objectives linked to an account.",
        inputSchema: {
          type: "object",
          properties: {
            account_name: { type: "string" },
          },
          required: ["account_name"],
        },
      },
      {
        name: "end_ai_session",
        description: "Save session summary and metadata to long-term memory.",
        inputSchema: {
          type: "object",
          properties: {
            summary: { type: "string" },
            intent: { type: "string" },
            sentiment: { type: "number" },
            topics: { type: "array", items: { type: "string" } },
            suggested_actions: { type: "array", items: { type: "string" } },
          },
          required: ["summary", "intent"],
        },
      },
      {
        name: "record_knowledge",
        description: "Store documents or snippets into the knowledge base.",
        inputSchema: {
          type: "object",
          properties: {
            content: { type: "string" },
            content_type: {
              type: "string",
              enum: ["strategy", "technical", "personal", "financial"],
            },
          },
          required: ["content", "content_type"],
        },
      },
    ];

    mcpServer.setRequestHandler(ListToolsRequestSchema, async () => ({ tools: TOOLS }));

    mcpServer.setRequestHandler(CallToolRequestSchema, async (req) => {
      const { name, arguments: args } = req.params;

      if (name === "get_account_intelligence") {
        const { account_name } = z.object({ account_name: z.string() }).parse(args);
        const results = await sql`
                    SELECT * FROM accounts_core
                    WHERE name ILIKE ${"%" + account_name + "%"}
                    LIMIT 1
                `;
        const data = results[0];

        return {
          content: [
            { type: "text", text: JSON.stringify(data || { error: "Not found" }, null, 2) },
          ],
        };
      }

      if (name === "get_account_strategy") {
        const { account_name } = z.object({ account_name: z.string() }).parse(args);

        const results = await sql`
                    SELECT 
                        a.id AS account_id,
                        a.name AS account_name,
                        a.industry,
                        s.id AS objective_id,
                        s.objective_name,
                        s.status,
                        s.target_date
                    FROM accounts_core a
                    LEFT JOIN strategic_objectives s ON a.id = s.account_id
                    WHERE a.name ILIKE ${"%" + account_name + "%"}
                `;

        return {
          content: [{ type: "text", text: JSON.stringify(results, null, 2) }],
        };
      }

      if (name === "end_ai_session") {
        const { summary, intent, sentiment, topics, suggested_actions } = z
          .object({
            summary: z.string(),
            intent: z.string(),
            sentiment: z.number().optional(),
            topics: z.array(z.string()).optional(),
            suggested_actions: z.array(z.string()).optional(),
          })
          .parse(args);

        const results = await sql`
                    INSERT INTO ai_sessions_core 
                    (provider, summary, intent, sentiment, topics, metadata)
                    VALUES (
                        'external_agent', ${summary}, ${intent}, ${sentiment || 0}, ${topics || []}, 
                        ${JSON.stringify({ suggested_actions })}
                    )
                    RETURNING *
                `;
        const data = results[0];

        return { content: [{ type: "text", text: `Session ${data?.id} saved.` }] };
      }

      if (name === "record_knowledge") {
        const { content, content_type } = z
          .object({
            content: z.string(),
            content_type: z.string(),
          })
          .parse(args);

        const results = await sql`
                    INSERT INTO knowledge_records (source_system, content_type, raw_content)
                    VALUES ('mcp_gateway', ${content_type}, ${content})
                    RETURNING *
                `;
        const data = results[0];

        return { content: [{ type: "text", text: `Knowledge recorded: ${data?.id}` }] };
      }

      throw new Error("Tool not found");
    });

    // Handle MCP-over-HTTP (SSE or JSON-RPC)
    // Simplified routing: accept POST with JSON-RPC-like body and dispatch to tool handlers
    if (request.method === "POST") {
      const jsonRpcRequest = (await request.json()) as {
        method?: string;
        params?: { name?: string; arguments?: Record<string, unknown> };
      };
      const params = jsonRpcRequest?.params;
      const name = params?.name;
      const args = params?.arguments ?? {};
      if (name && (jsonRpcRequest?.method === "tools/call" || !jsonRpcRequest?.method)) {
        const handler = (
          mcpServer as unknown as {
            _handlers?: Map<unknown, (req: unknown, env: unknown) => Promise<unknown>>;
          }
        )._handlers;
        const callToolHandler = handler?.get?.("tools/call");
        const result = callToolHandler
          ? await (
              callToolHandler as (
                req: { params: { name: string; arguments?: Record<string, unknown> } },
                env: unknown
              ) => Promise<unknown>
            )({ params: { name, arguments: args } }, env)
          : {
              content: [{ type: "text" as const, text: "Tool dispatch not available" }],
              isError: true,
            };
        return new Response(JSON.stringify(result), {
          headers: { "Content-Type": "application/json" },
        });
      }
      return new Response(JSON.stringify({ error: "Missing method or params.name" }), {
        status: 400,
        headers: { "Content-Type": "application/json" },
      });
    }

    return new Response("IntegrateWise MCP Gateway Active", { status: 200 });
=======

/**
 * Cloudflare Worker entrypoint for the IntegrateWise MCP connector.
 *
 * Exposes IntegrateWise tools over the MCP Streamable HTTP transport using
 * Web Standard APIs. Each request builds a fresh MCP Server instance bound to
 * the Worker's env so tool handlers can query the D1 Operational Spine.
 */

interface Env {
  DB: D1Database;
}

const TOOLS: Tool[] = [
  {
    name: "get_account_intelligence",
    description: "Retrieve comprehensive intelligence for a specific account.",
    inputSchema: {
      type: "object",
      properties: { account_name: { type: "string" } },
      required: ["account_name"],
    },
  },
  {
    name: "get_account_strategy",
    description: "Retrieve strategic objectives linked to an account.",
    inputSchema: {
      type: "object",
      properties: { account_name: { type: "string" } },
      required: ["account_name"],
    },
  },
  {
    name: "list_active_situations",
    description: "List currently detected situations that require intervention or review.",
    inputSchema: {
      type: "object",
      properties: {
        min_confidence: { type: "number", minimum: 0, maximum: 100 },
      },
    },
  },
  {
    name: "end_ai_session",
    description: "Save session summary and metadata to long-term memory.",
    inputSchema: {
      type: "object",
      properties: {
        summary: { type: "string" },
        intent: { type: "string" },
        sentiment: { type: "number" },
        topics: { type: "array", items: { type: "string" } },
        suggested_actions: { type: "array", items: { type: "string" } },
      },
      required: ["summary", "intent"],
    },
  },
  {
    name: "record_knowledge",
    description: "Store documents or snippets into the knowledge base.",
    inputSchema: {
      type: "object",
      properties: {
        content: { type: "string" },
        content_type: {
          type: "string",
          enum: ["strategy", "technical", "personal", "financial"],
        },
        metadata: { type: "object" },
      },
      required: ["content", "content_type"],
    },
  },
  {
    name: "search_knowledge",
    description: "Search the knowledge base using text matching.",
    inputSchema: {
      type: "object",
      properties: {
        query: { type: "string" },
        limit: { type: "number", default: 5 },
      },
      required: ["query"],
    },
  },
  {
    name: "get_session_context",
    description: "Retrieve the most recent session history and context.",
    inputSchema: {
      type: "object",
      properties: {
        account_id: { type: "string" },
        pillar: { type: "string" },
      },
    },
  },
];

function createServer(env: Env): Server {
  const server = new Server(
    { name: "integratewise-gateway", version: "1.0.0" },
    { capabilities: { tools: {} } }
  );

  server.setRequestHandler(ListToolsRequestSchema, async () => ({ tools: TOOLS }));

  server.setRequestHandler(CallToolRequestSchema, async (req) => {
    const { name, arguments: args } = req.params;

    if (name === "get_account_intelligence") {
      const { account_name } = z.object({ account_name: z.string() }).parse(args);
      const stmt = env.DB.prepare("SELECT * FROM accounts_core WHERE name LIKE ? LIMIT 1");
      const { results } = await stmt.bind(`%${account_name}%`).all();
      const account = results[0];

      if (!account) {
        return {
          content: [{ type: "text" as const, text: `Account '${account_name}' not found.` }],
          isError: true,
        };
      }

      return {
        content: [{ type: "text" as const, text: JSON.stringify(account, null, 2) }],
      };
    }

    if (name === "get_account_strategy") {
      const { account_name } = z.object({ account_name: z.string() }).parse(args);
      const stmt = env.DB.prepare(`
        SELECT
          a.id AS account_id,
          a.name AS account_name,
          a.industry,
          s.id AS objective_id,
          s.objective_name,
          s.status,
          s.target_date
        FROM accounts_core a
        LEFT JOIN strategic_objectives s ON a.id = s.account_id
        WHERE a.name LIKE ?
      `);
      const { results } = await stmt.bind(`%${account_name}%`).all();

      return {
        content: [{ type: "text" as const, text: JSON.stringify(results, null, 2) }],
      };
    }

    if (name === "list_active_situations") {
      const { min_confidence = 50 } = z
        .object({ min_confidence: z.number().optional() })
        .parse(args);

      const stmt = env.DB.prepare(
        "SELECT * FROM situation_log WHERE confidence >= ? AND status = 'active'"
      );
      const { results: situations } = await stmt.bind(min_confidence).all();

      return {
        content: [{ type: "text" as const, text: JSON.stringify(situations, null, 2) }],
      };
    }

    if (name === "end_ai_session") {
      const schema = z.object({
        summary: z.string(),
        intent: z.string(),
        sentiment: z.number().optional(),
        topics: z.array(z.string()).optional(),
        suggested_actions: z.array(z.string()).optional(),
      });
      const data = schema.parse(args);

      await env.DB
        .prepare(
          `INSERT INTO ai_sessions_core
           (provider, summary, intent, sentiment, topics, metadata)
           VALUES (?, ?, ?, ?, ?, ?)`
        )
        .bind(
          "external_agent",
          data.summary,
          data.intent,
          data.sentiment ?? 0,
          JSON.stringify(data.topics ?? []),
          JSON.stringify({ suggested_actions: data.suggested_actions })
        )
        .run();

      const { results } = await env.DB
        .prepare("SELECT * FROM ai_sessions_core WHERE id = last_insert_rowid()")
        .all();
      const session = results[0];

      return {
        content: [{ type: "text" as const, text: `Session saved successfully with ID: ${session.id}` }],
      };
    }

    if (name === "record_knowledge") {
      const schema = z.object({
        content: z.string(),
        content_type: z.string(),
        metadata: z.any().optional(),
      });
      const data = schema.parse(args);

      await env.DB
        .prepare(
          `INSERT INTO knowledge_records
           (source_system, content_type, raw_content, metadata)
           VALUES (?, ?, ?, ?)`
        )
        .bind(
          "mcp_gateway",
          data.content_type,
          data.content,
          JSON.stringify(data.metadata ?? {})
        )
        .run();

      const { results } = await env.DB
        .prepare("SELECT * FROM knowledge_records WHERE id = last_insert_rowid()")
        .all();
      const record = results[0];

      return {
        content: [{ type: "text" as const, text: `Knowledge recorded: ${record.id}` }],
      };
    }

    if (name === "search_knowledge") {
      const { query, limit = 5 } = z
        .object({ query: z.string(), limit: z.number().optional() })
        .parse(args);

      const stmt = env.DB.prepare(
        "SELECT * FROM knowledge_records WHERE raw_content LIKE ? LIMIT ?"
      );
      const { results } = await stmt.bind(`%${query}%`, limit).all();

      return {
        content: [{ type: "text" as const, text: JSON.stringify(results, null, 2) }],
      };
    }

    if (name === "get_session_context") {
      z.object({ account_id: z.string().optional(), pillar: z.string().optional() }).parse(args);

      const stmt = env.DB.prepare(
        "SELECT * FROM ai_sessions_core ORDER BY created_at DESC LIMIT 3"
      );
      const { results: sessions } = await stmt.all();

      return {
        content: [{ type: "text" as const, text: JSON.stringify(sessions, null, 2) }],
      };
    }

    return {
      content: [{ type: "text" as const, text: `Tool ${name} not found.` }],
      isError: true,
    };
  });

  return server;
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);

    // Lightweight health check for load balancers / uptime monitors.
    if (url.pathname === "/health" && request.method === "GET") {
      return new Response(
        JSON.stringify({
          status: "ok",
          service: "integratewise-mcp-connector",
          version: "1.0.0",
          timestamp: new Date().toISOString(),
        }),
        {
          status: 200,
          headers: {
            "Content-Type": "application/json",
            "Access-Control-Allow-Origin": "*",
          },
        }
      );
    }

    // Handle CORS preflight so MCP clients hosted elsewhere can connect.
    if (request.method === "OPTIONS") {
      return new Response(null, {
        status: 204,
        headers: {
          "Access-Control-Allow-Origin": "*",
          "Access-Control-Allow-Methods": "GET, POST, DELETE, OPTIONS",
          "Access-Control-Allow-Headers": "Content-Type, Mcp-Session-Id",
        },
      });
    }

    try {
      const server = createServer(env);
      const transport = new WebStandardStreamableHTTPServerTransport({
        sessionIdGenerator: undefined, // stateless mode
      });

      await server.connect(transport);
      const response = await transport.handleRequest(request);

      // Add CORS headers to the MCP response.
      const corsHeaders = new Headers(response.headers);
      corsHeaders.set("Access-Control-Allow-Origin", "*");

      return new Response(response.body, {
        status: response.status,
        statusText: response.statusText,
        headers: corsHeaders,
      });
    } catch (error) {
      console.error("MCP Worker error:", error);
      const message = error instanceof Error ? error.message : String(error);
      return new Response(JSON.stringify({ error: message }), {
        status: 500,
        headers: {
          "Content-Type": "application/json",
          "Access-Control-Allow-Origin": "*",
        },
      });
    }
>>>>>>> 251ba7d588578287b0ba7df27cd33eec02cc1688
  },
};
