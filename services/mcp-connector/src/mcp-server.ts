/**
 * IntegrateWise Standard MCP Server
 *
 * Uses @modelcontextprotocol/sdk to expose tools via official MCP protocol.
 * Tool implementations are imported from the existing tool layer.
 */

import { Server } from "@modelcontextprotocol/sdk/server";
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
  type Tool,
} from "@modelcontextprotocol/sdk/types.js";
import {
  WriteSessionSummaryInputSchema,
  WriteArticleInputSchema,
  GetArtifactInputSchema,
  ListRecentInputSchema,
  SearchInputSchema,
  TopicUpsertInputSchema,
  TopicListInputSchema,
  WriteConversationalInputSchema,
  ReadConversationalInputSchema,
  UpsertOrgInputSchema,
  SearchOrgInputSchema,
  FigmaGetFileInputSchema,
  FigmaGetComponentsInputSchema,
  FigmaGetNodeInputSchema,
  FigmaExportImageInputSchema,
  FigmaGetCommentsInputSchema,
  writeSessionSummary,
  writeArticle,
  getArtifact,
  listRecent,
  search,
  topicUpsert,
  topicList,
  writeConversational,
  readConversational,
  upsertOrg,
  searchOrg,
  handleFigmaInvoke,
  type Bindings,
  type Log,
  checkPermission,
} from "./handlers/tools";

// ---------------------------------------------------------------------------
// MCP Tool Definitions (official schema format)
// ---------------------------------------------------------------------------

export const MCP_TOOL_DEFINITIONS: Tool[] = [
  {
    name: "kb.write_session_summary",
    description:
      "Write a session-end summary artifact into the Knowledge Bank. Idempotent by session_id.",
    inputSchema: {
      type: "object",
      required: ["tenant_id", "user_id", "provider", "session_id", "started_at", "ended_at", "summary_md"],
      properties: {
        tenant_id: { type: "string", minLength: 1 },
        user_id: { type: "string", minLength: 1 },
        provider: { type: "string", enum: ["chatgpt", "claude", "grok", "gemini", "other"] },
        session_id: { type: "string", minLength: 1 },
        started_at: { type: "string", format: "date-time" },
        ended_at: { type: "string", format: "date-time" },
        summary_md: { type: "string", minLength: 1 },
        topics: { type: "array", items: { type: "string", minLength: 1 }, default: [] },
        project: { type: "string" },
      },
    },
  },
  {
    name: "kb.write_article",
    description: "Create or update a Knowledge Bank article and return references.",
    inputSchema: {
      type: "object",
      required: ["tenant_id", "title", "content_md"],
      properties: {
        tenant_id: { type: "string", minLength: 1 },
        article_id: { type: "string", description: "If omitted, server generates." },
        title: { type: "string", minLength: 1, maxLength: 200 },
        content_md: { type: "string", minLength: 1 },
        topics: { type: "array", items: { type: "string", minLength: 1 }, default: [] },
        visibility: { type: "string", enum: ["private", "team", "org"], default: "team" },
        tags: { type: "array", items: { type: "string", minLength: 1 }, default: [] },
      },
    },
  },
  {
    name: "kb.get_artifact",
    description: "Fetch artifact metadata and access pointers.",
    inputSchema: {
      type: "object",
      required: ["tenant_id", "artifact_id"],
      properties: {
        tenant_id: { type: "string", minLength: 1 },
        artifact_id: { type: "string", minLength: 1 },
      },
    },
  },
  {
    name: "kb.list_recent",
    description: "List recent Knowledge Bank artifacts, optionally filtered by topic or type.",
    inputSchema: {
      type: "object",
      required: ["tenant_id"],
      properties: {
        tenant_id: { type: "string", minLength: 1 },
        limit: { type: "integer", minimum: 1, maximum: 100, default: 20 },
        topic: { type: "string" },
        type: { type: "string", enum: ["session_summary", "kb_article", "thread_rollup", "project_rollup"] },
      },
    },
  },
  {
    name: "kb.search",
    description: "Search Knowledge Bank with tenant/topic/date filters.",
    inputSchema: {
      type: "object",
      required: ["tenant_id", "q"],
      properties: {
        tenant_id: { type: "string", minLength: 1 },
        q: { type: "string", minLength: 1 },
        topic: { type: "string" },
        from: { type: "string", format: "date-time" },
        to: { type: "string", format: "date-time" },
        limit: { type: "integer", minimum: 1, maximum: 50, default: 10 },
      },
    },
  },
  {
    name: "kb.topic_upsert",
    description: "Create or update a topic sync policy.",
    inputSchema: {
      type: "object",
      required: ["tenant_id", "topic_name", "cadence"],
      properties: {
        tenant_id: { type: "string", minLength: 1 },
        topic_name: { type: "string", minLength: 1, maxLength: 120 },
        cadence: { type: "string", enum: ["weekly", "biweekly"] },
        hourly_opt_in: { type: "boolean", default: false },
      },
    },
  },
  {
    name: "kb.topic_list",
    description: "List topics and sync policies for a tenant.",
    inputSchema: {
      type: "object",
      required: ["tenant_id"],
      properties: {
        tenant_id: { type: "string", minLength: 1 },
      },
    },
  },
  {
    name: "memory.write_conversational",
    description: "Write a conversational memory event to the Supabase memory layer.",
    inputSchema: {
      type: "object",
      required: ["tenant_id", "session_id", "user_id", "role", "content"],
      properties: {
        tenant_id: { type: "string", minLength: 1 },
        session_id: { type: "string", minLength: 1 },
        user_id: { type: "string", minLength: 1 },
        role: { type: "string", enum: ["user", "assistant", "system"] },
        content: { type: "string", minLength: 1 },
        model: { type: "string" },
        metadata: { type: "object", additionalProperties: true, default: {} },
      },
    },
  },
  {
    name: "memory.read_conversational",
    description: "Read conversational memory events by session_id or tenant_id.",
    inputSchema: {
      type: "object",
      required: ["tenant_id"],
      properties: {
        tenant_id: { type: "string", minLength: 1 },
        session_id: { type: "string" },
        user_id: { type: "string" },
        limit: { type: "integer", default: 50, maximum: 200 },
        offset: { type: "integer", default: 0 },
      },
    },
  },
  {
    name: "memory.upsert_org",
    description: "Upsert an organizational memory entry into org_memory.",
    inputSchema: {
      type: "object",
      required: ["tenant_id", "category", "key", "content"],
      properties: {
        tenant_id: { type: "string", minLength: 1 },
        category: { type: "string", minLength: 1 },
        key: { type: "string", minLength: 1 },
        content: { type: "string", minLength: 1 },
        source: { type: "string" },
        confidence: { type: "number", minimum: 0, maximum: 1 },
        governance_state: { type: "string", enum: ["draft", "pending", "approved", "rejected"], default: "draft" },
        metadata: { type: "object", additionalProperties: true, default: {} },
      },
    },
  },
  {
    name: "memory.search_org",
    description: "Search organizational memory entries by category, key, or content.",
    inputSchema: {
      type: "object",
      required: ["tenant_id"],
      properties: {
        tenant_id: { type: "string", minLength: 1 },
        category: { type: "string" },
        key: { type: "string" },
        content: { type: "string" },
        governance_state: { type: "string", enum: ["draft", "pending", "approved", "rejected"] },
        limit: { type: "integer", default: 20, maximum: 100 },
        offset: { type: "integer", default: 0 },
      },
    },
  },
  {
    name: "figma.get_file",
    description: "Fetch a Figma file's document tree, pages, and components.",
    inputSchema: {
      type: "object",
      required: ["file_key"],
      properties: {
        file_key: { type: "string", description: "Figma file key from the URL" },
        depth: { type: "integer", default: 2, description: "Node tree depth" },
      },
    },
  },
  {
    name: "figma.get_components",
    description: "List all published components in a Figma file.",
    inputSchema: {
      type: "object",
      required: ["file_key"],
      properties: { file_key: { type: "string" } },
    },
  },
  {
    name: "figma.get_node",
    description: "Get a specific node from a Figma file.",
    inputSchema: {
      type: "object",
      required: ["file_key", "node_id"],
      properties: {
        file_key: { type: "string" },
        node_id: { type: "string", description: "Node ID from Figma" },
      },
    },
  },
  {
    name: "figma.export_image",
    description: "Export a Figma node as an image. Returns image URLs.",
    inputSchema: {
      type: "object",
      required: ["file_key", "node_id"],
      properties: {
        file_key: { type: "string" },
        node_id: { type: "string" },
        format: { type: "string", enum: ["png", "svg", "pdf", "jpg"], default: "png" },
        scale: { type: "number", default: 1 },
      },
    },
  },
  {
    name: "figma.get_comments",
    description: "Fetch all comments on a Figma file.",
    inputSchema: {
      type: "object",
      required: ["file_key"],
      properties: { file_key: { type: "string" } },
    },
  },
];

// ---------------------------------------------------------------------------
// Tool dispatch
// ---------------------------------------------------------------------------

async function dispatchTool(
  name: string,
  args: Record<string, unknown>,
  env: Bindings,
  log: Log
): Promise<unknown> {
  switch (name) {
    case "kb.write_session_summary": {
      const input = WriteSessionSummaryInputSchema.parse(args);
      return writeSessionSummary(input, env, log);
    }
    case "kb.write_article": {
      const input = WriteArticleInputSchema.parse(args);
      return writeArticle(input, env, log);
    }
    case "kb.get_artifact": {
      const input = GetArtifactInputSchema.parse(args);
      return getArtifact(input, env, log);
    }
    case "kb.list_recent": {
      const input = ListRecentInputSchema.parse(args);
      return listRecent(input, env, log);
    }
    case "kb.search": {
      const input = SearchInputSchema.parse(args);
      return search(input, env, log);
    }
    case "kb.topic_upsert": {
      const input = TopicUpsertInputSchema.parse(args);
      return topicUpsert(input, env, log);
    }
    case "kb.topic_list": {
      const input = TopicListInputSchema.parse(args);
      return topicList(input, env, log);
    }
    case "memory.write_conversational": {
      const input = WriteConversationalInputSchema.parse(args);
      return writeConversational(input, env, log);
    }
    case "memory.read_conversational": {
      const input = ReadConversationalInputSchema.parse(args);
      return readConversational(input, env, log);
    }
    case "memory.upsert_org": {
      const input = UpsertOrgInputSchema.parse(args);
      return upsertOrg(input, env, log);
    }
    case "memory.search_org": {
      const input = SearchOrgInputSchema.parse(args);
      return searchOrg(input, env, log);
    }
    case "figma.get_file":
    case "figma.get_components":
    case "figma.get_node":
    case "figma.export_image":
    case "figma.get_comments": {
      const token = env.FIGMA_ACCESS_TOKEN;
      if (!token) {
        throw new Error("Figma integration not configured. Set FIGMA_ACCESS_TOKEN on the Worker.");
      }
      // Parse with the appropriate schema based on tool name
      let parsedArgs: Record<string, unknown>;
      switch (name) {
        case "figma.get_file":
          parsedArgs = FigmaGetFileInputSchema.parse(args);
          break;
        case "figma.get_components":
          parsedArgs = FigmaGetComponentsInputSchema.parse(args);
          break;
        case "figma.get_node":
          parsedArgs = FigmaGetNodeInputSchema.parse(args);
          break;
        case "figma.export_image":
          parsedArgs = FigmaExportImageInputSchema.parse(args);
          break;
        case "figma.get_comments":
          parsedArgs = FigmaGetCommentsInputSchema.parse(args);
          break;
        default:
          parsedArgs = args;
      }
      return handleFigmaInvoke(name, parsedArgs, token, log);
    }
    default:
      throw new Error(`Unknown tool: ${name}`);
  }
}

// ---------------------------------------------------------------------------
// Per-request MCP Server factory
// ---------------------------------------------------------------------------

export interface McpActor {
  tenant_id: string;
  user_id: string;
  roles: string[];
}

export function createMcpServer(actor: McpActor, env: Bindings, log: Log): Server {
  const server = new Server(
    {
      name: "integratewise-mcp",
      version: "1.0.0",
    },
    {
      capabilities: {
        tools: {},
      },
    }
  );

  server.setRequestHandler(ListToolsRequestSchema, async () => {
    return { tools: MCP_TOOL_DEFINITIONS };
  });

  server.setRequestHandler(CallToolRequestSchema, async (req: any) => {
    const { name, arguments: args } = req.params;

    // Permission check
    if (!checkPermission(name, actor.roles)) {
      return {
        content: [
          { type: "text", text: JSON.stringify({ error: "Forbidden: insufficient permissions" }) },
        ],
        isError: true,
      };
    }

    // Tenant isolation
    const requestTenantId = (args as Record<string, unknown>).tenant_id;
    if (requestTenantId && requestTenantId !== actor.tenant_id) {
      return {
        content: [
          { type: "text", text: JSON.stringify({ error: "Forbidden: tenant ID mismatch" }) },
        ],
        isError: true,
      };
    }

    try {
      const result = await dispatchTool(name, args as Record<string, unknown>, env, log);
      return {
        content: [{ type: "text", text: JSON.stringify(result) }],
      };
    } catch (error) {
      const message = error instanceof Error ? error.message : "Unknown error";
      log.error("MCP tool invocation error", { tool: name, error: message });
      return {
        content: [{ type: "text", text: JSON.stringify({ error: message }) }],
        isError: true,
      };
    }
  });

  return server;
}
