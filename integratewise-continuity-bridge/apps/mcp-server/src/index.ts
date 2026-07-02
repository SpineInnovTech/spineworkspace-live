import { Hono } from 'hono';
import { verifyMcpToken } from './guard.js';
import { SessionStore } from './sessions.js';
import { getTenantToolCatalog } from './tools.js';
import { getEntity, searchEntities } from './tools/spine.js';
import { searchOrgMemory } from './tools/memory.js';
import { searchKnowledge } from './tools/knowledge.js';
import { proposeTwinAction } from './tools/twin.js';
import { listSignals } from './tools/signals.js';

interface Env {
  SESSIONS_PROD: KVNamespace;
}

const app = new Hono<{ Bindings: Env }>();

app.use('*', async (c, next) => {
  const authHeader = c.req.header('Authorization');
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return c.json({ error: 'Unauthorized' }, 401);
  }
  const token = authHeader.split(' ')[1];
  const { verified, tenantId } = await verifyMcpToken(token);
  if (!verified || !tenantId) {
    return c.json({ error: 'Forbidden' }, 403);
  }
  c.req.raw.headers.set('x-tenant-id', tenantId);
  await next();
});

app.post('/v1/mcp/sessions', async (c) => {
  const tenantId = c.req.header('x-tenant-id')!;
  const store = new SessionStore(c.env.SESSIONS_PROD);
  const sessionId = crypto.randomUUID();
  await store.createSession(sessionId, tenantId);
  return c.json({ sessionId, tenantId, status: 'connected' });
});

app.post('/v1/mcp/tools', (c) => {
  const tenantId = c.req.header('x-tenant-id')!;
  return c.json({ tools: getTenantToolCatalog(tenantId) });
});

app.post('/v1/mcp/invoke', async (c) => {
  const tenantId = c.req.header('x-tenant-id')!;
  const { name, arguments: args } = await c.req.json();
  let result;
  
  if (name === 'spine.entity.get') {
    result = await getEntity(args.id, tenantId);
  } else if (name === 'spine.entity.search') {
    result = await searchEntities(args.query, tenantId);
  } else if (name === 'memory.search_org') {
    result = await searchOrgMemory(args.query, tenantId);
  } else if (name === 'knowledge.search') {
    result = await searchKnowledge(args.query, tenantId);
  } else if (name === 'twin.propose') {
    result = await proposeTwinAction(args.action, args.confidence, tenantId);
  } else if (name === 'signal.list') {
    result = await listSignals(tenantId);
  } else {
    return c.json({ error: 'Tool not supported' }, 404);
  }

  return c.json({ result });
});

export default app;
