import { Hono } from 'hono';
import { Env } from './bindings.js';
import { verifyGatewayJwt } from './auth.js';
import { generateDiscovery } from './discovery.js';

const app = new Hono<{ Bindings: Env }>();

app.use('*', async (c, next) => {
  c.req.raw.headers.delete('x-tenant-id');
  await next();
});

app.get('/api/v1/discovery', async (c) => {
  const authHeader = c.req.header('Authorization');
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return c.json({ error: 'Unauthorized' }, 401);
  }
  const token = authHeader.split(' ')[1];
  const { verified, tenantId } = await verifyGatewayJwt(token, c.env);
  if (!verified || !tenantId) {
    return c.json({ error: 'Forbidden' }, 403);
  }
  
  c.header('x-tenant-id', tenantId);
  return c.json(generateDiscovery(tenantId, 'owner'));
});

export default app;
