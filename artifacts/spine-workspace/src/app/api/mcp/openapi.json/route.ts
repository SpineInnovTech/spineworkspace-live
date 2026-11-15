/**
 * OpenAPI 3.0 Spec for SpineWorkspace MCP Pool
 * GET /api/mcp/openapi.json
 *
 * Used by ChatGPT plugin, Cursor, and any OpenAPI-compatible client.
 */
import { NextResponse } from "next/server";

export async function GET(request: Request) {
  const host = request.headers.get("host") || "spineworkspace.com";
  const protocol = host.includes("localhost") ? "http" : "https";
  const baseUrl = `${protocol}://${host}`;

  const spec = {
    openapi: "3.0.0",
    info: {
      title: "SpineWorkspace MCP Pool",
      version: "1.0.0",
      description:
        "One MCP connection to all your business data. Spine-native verbs over all connected systems.",
    },
    servers: [{ url: "https://mcp.spineworkspace.com" }, { url: baseUrl }],
    paths: {
      "/api/mcp": {
        parameters: [
          {
            name: "x-tenant-id",
            in: "header",
            required: true,
            schema: { type: "string" },
            description: "Canonical Tenant identifier",
          },
          {
            name: "x-organization-id",
            in: "header",
            required: true,
            schema: { type: "string" },
            description: "Canonical Organization identifier",
          },
          {
            name: "x-client-id",
            in: "header",
            required: true,
            schema: { type: "string" },
            description: "OAuth / Client identifier",
          },
          {
            name: "x-account-id",
            in: "header",
            required: false,
            schema: { type: "string" },
            description: "Optional customer account anchor",
          },
          {
            name: "x-work-id",
            in: "header",
            required: false,
            schema: { type: "string" },
            description: "Optional active work item anchor",
          },
        ],
        get: {
          operationId: "getServerManifest",
          summary: "Get MCP server manifest and available tools",
          responses: {
            "200": {
              description: "Server manifest with tool definitions",
              content: { "application/json": { schema: { type: "object" } } },
            },
          },
        },
        post: {
          operationId: "callTool",
          summary: "Call a Spine-native tool",
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    method: {
                      type: "string",
                      enum: [
                        "tools/call",
                        "tools/list",
                        "initialize",
                        "spine.query",
                        "spine.search",
                        "entity.get",
                        "memory.read",
                        "memory.propose",
                        "inbox.list",
                        "connectors.status",
                        "twin.ask",
                      ],
                      description: "MCP method or direct tool name",
                    },
                    params: {
                      type: "object",
                      description:
                        "Tool parameters. For tools/call: { name, arguments }. For direct calls: tool arguments.",
                    },
                    id: { type: "string", description: "Request ID for JSON-RPC correlation" },
                    jsonrpc: { type: "string", enum: ["2.0"] },
                  },
                  required: ["method"],
                },
              },
            },
          },
          security: [{ bearerAuth: [] }],
          responses: {
            "200": {
              description: "Tool execution result",
              content: { "application/json": { schema: { type: "object" } } },
            },
          },
        },
      },
    },
    components: {
      securitySchemes: {
        bearerAuth: {
          type: "http",
          scheme: "bearer",
          description:
            "SpineWorkspace Bearer Token or Session Credential. Authenticate via One Access (auth.spineworkspace.com).",
        },
      },
      schemas: {
        SpineQueryParams: {
          type: "object",
          properties: {
            entity: {
              type: "string",
              description: "Entity type: accounts, deals, contacts, tasks, meetings, etc.",
            },
            filters: { type: "object", additionalProperties: true },
            limit: { type: "number", default: 25 },
            offset: { type: "number", default: 0 },
          },
          required: ["entity"],
        },
        MemoryProposeParams: {
          type: "object",
          properties: {
            scope: { type: "string", enum: ["user", "work", "org", "spine"] },
            action: {
              type: "string",
              enum: ["create", "update", "delete", "link", "tag", "promote"],
            },
            data: { type: "object", additionalProperties: true },
            rationale: {
              type: "string",
              description: "Why this write is being proposed — required for audit trail.",
            },
          },
          required: ["scope", "action", "data", "rationale"],
        },
      },
    },
  };

  return NextResponse.json(spec, {
    headers: {
      "Access-Control-Allow-Origin": "*",
      "Content-Type": "application/json",
    },
  });
}

export async function OPTIONS() {
  return new NextResponse(null, {
    status: 204,
    headers: {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "GET, OPTIONS",
      "Access-Control-Allow-Headers":
        "Content-Type, Authorization, x-tenant-id, x-organization-id, x-client-id, x-account-id, x-work-id",
    },
  });
}
