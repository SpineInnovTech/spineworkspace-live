/**
 * MCP Streamable HTTP Transport for Cloudflare Workers
 *
 * Uses WebStandardStreamableHTTPServerTransport from @modelcontextprotocol/sdk.
 * Compatible with Hono.js via c.req.raw.
 */

import { Server } from "@modelcontextprotocol/sdk/server";
import { WebStandardStreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/webStandardStreamableHttp.js";

export async function handleMcpRequest(request: Request, server: Server): Promise<Response> {
  const transport = new WebStandardStreamableHTTPServerTransport({
    sessionIdGenerator: () => crypto.randomUUID(),
  });

  await server.connect(transport);

  return transport.handleRequest(request);
}
