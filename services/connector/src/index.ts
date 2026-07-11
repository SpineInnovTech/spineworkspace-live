/**
 * Consolidated Connector Worker (v3.6 Architecture)
 * Routes to standalone Loader, MCP-Connector, and Store service bindings.
 *
 * NOTE: This file intentionally no longer imports sibling service source code.
 * During Wave 1 decoupling the in-process loader/mcp/store modules were replaced
 * with service bindings. The final topology (Wave 3/4) will either collapse this
 * router or keep it as a thin compatibility entry point.
 */
import internalRoutes from "./routes/internal";

export interface Env {
  [key: string]: unknown;
  DATABASE_URL: string;
  SUPABASE_URL?: string;
  SUPABASE_SERVICE_ROLE_KEY?: string;
  PIPELINE_QUEUE: Queue;
  KNOWLEDGE_QUEUE: Queue;
  MCP_IDEMPOTENCY: KVNamespace;
  CONNECTOR_STATUS: KVNamespace;
  EDGE_DB: D1Database;
  FILES: R2Bucket;
  KNOWLEDGE: Fetcher;
  LOADER: Fetcher;
  MCP: Fetcher;
  STORE: Fetcher;
  ENVIRONMENT?: string;
  /** Optional: MCP API key for /tools and /invoke (Bearer or X-MCP-Key). */
  MCP_CONNECTOR_API_KEY?: string;
  /** Nango secret key — used for Connect session creation and token retrieval */
  NANGO_SECRET_KEY?: string;
  /** Nango webhook secret — used to verify webhook signatures */
  NANGO_WEBHOOK_SECRET?: string;
  NANGO_BASE_URL?: string; // for nango dev: local nango server url
}

const CONNECTOR_INFO = {
  status: "ok",
  service: "connector",
  components: ["loader", "mcp-connector", "store"],
  routes: [
    "/health",
    "/api/v1/connector/*",
    "/nango/webhook",
    "/tools",
    "/invoke",
    "/v1/mcp/*",
    "/files/*",
    "/upload/*",
  ],
};

function createForwardRequest(url: string, request: Request): Request {
  return new Request(url, {
    method: request.method,
    headers: request.headers,
    body: request.method !== "GET" && request.method !== "HEAD" ? request.body : undefined,
  });
}

function makeLoaderUrl(stubHost: string, path: string): string {
  const url = new URL(`http://${stubHost}`);
  url.pathname = path;
  return url.toString();
}

export default {
  async fetch(request: Request, env: Env, _ctx: ExecutionContext): Promise<Response> {
    const url = new URL(request.url);
    const pathname = url.pathname;

    // Root and health: always return 200 so probes and direct hits never get 404
    if (pathname === "/" || pathname === "/health") {
      return new Response(
        JSON.stringify({
          ...CONNECTOR_INFO,
          ts: Date.now(),
        }),
        { headers: { "Content-Type": "application/json" } }
      );
    }
    if (pathname === "/api/v1/connector" && request.method === "GET") {
      return new Response(JSON.stringify({ ...CONNECTOR_INFO, ts: Date.now() }), {
        headers: { "Content-Type": "application/json" },
      });
    }

    if (pathname.startsWith("/internal/")) {
      return internalRoutes.fetch(request, env as any, _ctx);
    }

    // Nango Connect — public path the frontend calls; delegate to the internal handler.
    if (
      pathname === "/api/v1/connector/nango/session" ||
      pathname === "/api/v1/connector/nango/disconnect"
    ) {
      const internalUrl = new URL(request.url);
      internalUrl.pathname = pathname.replace("/api/v1/connector", "/internal");
      const internalReq = createForwardRequest(internalUrl.toString(), request);
      return internalRoutes.fetch(internalReq, env as any, _ctx);
    }

    // Loader routes: /api/v1/loader/* → /internal/*
    if (pathname === "/api/v1/loader" || pathname.startsWith("/api/v1/loader/")) {
      const loaderPath = pathname.replace(/^\/api\/v1\/loader/, "/internal") || "/internal";
      const loaderUrl = makeLoaderUrl("loader", loaderPath);
      return env.LOADER.fetch(createForwardRequest(loaderUrl, request));
    }

    // MCP routes: strip optional /api/v1/connector prefix and forward.
    const mcpPath = pathname.startsWith("/api/v1/connector/")
      ? pathname.slice("/api/v1/connector".length) || "/"
      : pathname;
    const isMcpRoute =
      mcpPath === "/config/mcp-server" ||
      mcpPath.startsWith("/config/") ||
      mcpPath === "/mcp" ||
      mcpPath.startsWith("/mcp/") ||
      mcpPath === "/tools" ||
      mcpPath.startsWith("/tools/") ||
      mcpPath === "/sessions" ||
      mcpPath.startsWith("/sessions/") ||
      mcpPath === "/invoke" ||
      mcpPath.startsWith("/invoke") ||
      mcpPath.startsWith("/v1/mcp/");

    if (isMcpRoute) {
      const mcpUrl = new URL(mcpPath, "http://mcp-connector").toString();
      return env.MCP.fetch(createForwardRequest(mcpUrl, request));
    }

    // Store routes: /files/*, /upload/*
    if (
      pathname === "/files" ||
      pathname.startsWith("/files/") ||
      pathname === "/upload" ||
      pathname.startsWith("/upload/")
    ) {
      return env.STORE.fetch(createForwardRequest(request.url, request));
    }

    // Execute route: called by Act service to write back to external tools
    if (
      (pathname === "/api/v1/connector/execute" || mcpPath === "/execute") &&
      request.method === "POST"
    ) {
      try {
        const body = (await request.json()) as {
          tool: string;
          operation: string;
          parameters: Record<string, any>;
          tenant_id: string;
        };
        const tenantId = request.headers.get("x-tenant-id") || body.tenant_id;

        const execUrl = makeLoaderUrl(
          "loader",
          `/api/v1/connector/sync/${body.tool}/${body.operation}`
        );
        const execReq = new Request(execUrl, {
          method: "POST",
          headers: request.headers,
          body: JSON.stringify({ ...body.parameters, tenant_id: tenantId }),
        });

        const result = await env.LOADER.fetch(execReq);
        const resultData = await result.json().catch(() => ({ status: "executed" }));

        // Re-ingest the result into the pipeline so Spine is updated
        if (env.PIPELINE_QUEUE) {
          const traceId = request.headers.get("x-correlation-id") || crypto.randomUUID();
          await env.PIPELINE_QUEUE.send({
            stage: "analyze",
            tenant_id: tenantId,
            source: body.tool,
            source_type: "action",
            payload: {
              ...body.parameters,
              _operation: body.operation,
              _execution_result: resultData,
            },
            metadata: {
              trace_id: traceId,
              attempt: 0,
              received_at: new Date().toISOString(),
            },
          });
        }

        return new Response(
          JSON.stringify({
            status: "executed",
            tool: body.tool,
            operation: body.operation,
            result: resultData,
          }),
          { headers: { "Content-Type": "application/json" } }
        );
      } catch (err: any) {
        return new Response(JSON.stringify({ error: "Execution failed", message: err?.message }), {
          status: 500,
          headers: { "Content-Type": "application/json" },
        });
      }
    }

    // Nango webhook — Nango POSTs here after every connection event
    if (pathname === "/nango/webhook" && request.method === "POST") {
      return env.LOADER.fetch(createForwardRequest(request.url, request));
    }

    // Default: loader handles webhooks, connectors, OAuth, manual uploads
    return env.LOADER.fetch(createForwardRequest(request.url, request));
  },
};
