/**
 * Stateless MCP Streamable HTTP transport on Cloudflare Workers.
 *
 * A fresh SDK Server and WebStandardStreamableHTTPServerTransport are created
 * for EVERY request. Never share SDK sessions, listeners, or a mutable server
 * across callers. The public route verifies Clerk before reaching this file.
 */
import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { WebStandardStreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/webStandardStreamableHttp.js";
import { JsonAdmissionError, jsonAdmissionError, readBoundedJsonObject } from "./json-admission";
import { JSONRPCMessageSchema } from "@modelcontextprotocol/sdk/types.js";

export async function handleMcpRequest(request: Request, server: Server): Promise<Response> {
  const transport = new WebStandardStreamableHTTPServerTransport({
    sessionIdGenerator: undefined,
    enableJsonResponse: true,
  });

  // Keep the pre-existing bounded JSON admission before the SDK transport.
  // For GET/DELETE the SDK owns method negotiation and 405 responses.
  let admittedRequest = request;
  if (request.method === "POST") {
    let payload: Record<string, unknown>;
    try {
      payload = await readBoundedJsonObject(request);
      if (!JSONRPCMessageSchema.safeParse(payload).success) {
        throw new JsonAdmissionError("invalid_request", "Send a valid JSON-RPC 2.0 message.", 400);
      }
    } catch (error) {
      const issue = jsonAdmissionError(error);
      return new Response(
        JSON.stringify({
          jsonrpc: "2.0",
          id: null,
          error: {
            code: issue.code === "invalid_json" ? -32700 : -32600,
            message: issue.message,
          },
        }),
        { status: issue.status, headers: { "Content-Type": "application/json" } }
      );
    }
    const headers = new Headers(request.headers);
    headers.delete("content-length");
    headers.set("content-type", "application/json");
    // Existing clients may omit Accept; advertise both SDK response types.
    if (!headers.has("accept")) headers.set("accept", "application/json, text/event-stream");
    admittedRequest = new Request(request.url, {
      method: "POST",
      headers,
      body: JSON.stringify(payload),
      signal: request.signal,
    });
  }

  try {
    await server.connect(transport);
    return await transport.handleRequest(admittedRequest);
  } finally {
    // Protocol.close closes its attached transport; do this only once.
    await server.close();
  }
}
