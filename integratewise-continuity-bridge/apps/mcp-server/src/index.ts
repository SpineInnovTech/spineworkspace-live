import { Hono } from 'hono';
import { verifyMcpToken } from './guard.js';
import { SessionStore } from './sessions.js';
import { getTenantToolCatalog } from './tools.js';
import { executeMcpTool } from './invoke.js';

interface Env {
  SESSIONS_PROD: KVNamespace;
}

const app = new Hono<{ Bindings: Env }>();

app.post('/v1/mcp/sessions', async (c) => {
  const authHeader = c.req.header('Authorization');
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return c.json({ error: 'Unauthorized' }, 401);
  }
  const token = authHeader.split(' ')[1];
  const { verified, tenantId } = await verifyMcpToken(token);
  if (!verified || !tenantId) {
    return c.json({ error: 'Forbidden' }, 403);
  }

  const store = new SessionStore(c.env.SESSIONS_PROD);
  const sessionId = crypto.randomUUID();
  await store.createSession(sessionId, tenantId);

  return c.json({ sessionId, tenantId, transport: 'sse' });
});

app.post('/v1/mcp/tools', async (c) => {
  const authHeader = c.req.header('Authorization');
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return c.json({ error: 'Unauthorized' }, 401);
  }
  const token = authHeader.split(' ')[1];
  const { verified, tenantId } = await verifyMcpToken(token);
  if (!verified || !tenantId) {
    return c.json({ error: 'Forbidden' }, 403);
  }

  return c.json({ tools: getTenantToolCatalog(tenantId) });
});

app.post('/v1/mcp/invoke', async (c) => {
  const authHeader = c.req.header('Authorization');
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return c.json({ error: 'Unauthorized' }, 401);
  }
  const token = authHeader.split(' ')[1];
  const { verified, tenantId } = await verifyMcpToken(token);
  if (!verified || !tenantId) {
    return c.json({ error: 'Forbidden' }, 403);
  }

  const body = await c.req.json();
  try {
    const result = await executeMcpTool(body.name, body.arguments || {}, tenantId);
    return c.json({ result });
  } catch (err: any) {
    return c.json({ error: err.message }, 500);
  }
});

export default app;
