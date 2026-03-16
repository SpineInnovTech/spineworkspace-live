/**
 * Consolidated Connector Worker (v3.6 Architecture)
 * Merges: loader + mcp-connector + store
 *
 * Handles all data ingestion responsibilities:
 * - Webhook reception and connector polling (loader)
 * - MCP tool server and session capture (mcp-connector)
 * - File storage and management (store)
 *
 * Cron trigger: every 5 minutes (connector polling via loader)
 */
import loaderWorker from '../../loader/src/index';
import mcpApp from '../../mcp-connector/src/index';
import storeApp from '../../store/src/index';

export interface Env {
  SUPABASE_URL: string;
  SUPABASE_SERVICE_ROLE_KEY: string;
  PIPELINE_QUEUE: Queue;
  KNOWLEDGE_QUEUE: Queue;
  MCP_IDEMPOTENCY: KVNamespace;
  EDGE_DB: D1Database;
  FILES: R2Bucket;
  KNOWLEDGE: Fetcher;
}

export default {
  async fetch(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
    const url = new URL(request.url);

    // Health check for consolidated worker
    if (url.pathname === '/health') {
      return new Response(JSON.stringify({
        status: 'ok',
        service: 'connector',
        components: ['loader', 'mcp-connector', 'store'],
        ts: Date.now()
      }), { headers: { 'Content-Type': 'application/json' } });
    }

    // MCP routes: /mcp/*, /tools/*, /sessions/*, /config/*, /invoke, /v1/mcp/*
    // When reached via Gateway, path is /api/v1/connector/... — strip prefix so MCP app sees /config/mcp-server, /mcp/*, etc.
    const pathname = url.pathname;
    const mcpPath = pathname.startsWith('/api/v1/connector/')
      ? pathname.slice('/api/v1/connector'.length) || '/'
      : pathname;
    const isMcpRoute =
      mcpPath === '/config/mcp-server' || mcpPath.startsWith('/config/') ||
      mcpPath === '/mcp' || mcpPath.startsWith('/mcp/') ||
      mcpPath === '/tools' || mcpPath.startsWith('/tools/') ||
      mcpPath === '/sessions' || mcpPath.startsWith('/sessions/') ||
      mcpPath === '/invoke' || mcpPath.startsWith('/invoke') ||
      mcpPath.startsWith('/v1/mcp/');
    if (isMcpRoute) {
      const mcpUrl = new URL(mcpPath, request.url);
      const mcpRequest = new Request(mcpUrl.toString(), {
        method: request.method,
        headers: request.headers,
        body: request.method !== 'GET' && request.body ? request.body : undefined,
      });
      return mcpApp.fetch(mcpRequest, env, ctx);
    }

    // Store routes: /files/*, /upload/*
    if (url.pathname === '/files' || url.pathname.startsWith('/files/') ||
        url.pathname === '/upload' || url.pathname.startsWith('/upload/')) {
      return storeApp.fetch(request, env, ctx);
    }

    // Execute route: called by Act service to write back to external tools
    if ((pathname === '/api/v1/connector/execute' || mcpPath === '/execute') && request.method === 'POST') {
      try {
        const body = await request.json() as {
          tool: string;
          operation: string;
          parameters: Record<string, any>;
          tenant_id: string;
        };
        const tenantId = request.headers.get('x-tenant-id') || body.tenant_id;

        // Dynamically import the connector adapter and call the operation
        // For now, route through the loader's sync handler which has adapter access
        const execUrl = new URL(`/api/v1/connector/sync/${body.tool}/${body.operation}`, request.url);
        const execReq = new Request(execUrl.toString(), {
          method: 'POST',
          headers: request.headers,
          body: JSON.stringify({ ...body.parameters, tenant_id: tenantId }),
        });

        const result = await loaderWorker.fetch(execReq, env);
        const resultData = await result.json().catch(() => ({ status: 'executed' }));

        // Re-ingest the result into the pipeline so Spine is updated
        if (env.PIPELINE_QUEUE) {
          await env.PIPELINE_QUEUE.send({
            tenant_id: tenantId,
            source: body.tool,
            entity_type: body.operation,
            stage: 'analyze',
            data: { ...body.parameters, _execution_result: resultData },
            metadata: { correlation_id: request.headers.get('x-correlation-id') || crypto.randomUUID() },
          });
        }

        return new Response(JSON.stringify({ status: 'executed', tool: body.tool, operation: body.operation, result: resultData }), {
          headers: { 'Content-Type': 'application/json' },
        });
      } catch (err: any) {
        return new Response(JSON.stringify({ error: 'Execution failed', message: err?.message }), {
          status: 500,
          headers: { 'Content-Type': 'application/json' },
        });
      }
    }

    // Default: loader handles webhooks, connectors, OAuth, manual uploads
    return loaderWorker.fetch(request, env);
  },

  async scheduled(event: ScheduledEvent, env: Env, ctx: ExecutionContext): Promise<void> {
    // Loader: cron-based connector polling (every 5 minutes)
    return loaderWorker.scheduled(event, env, ctx);
  }
};
