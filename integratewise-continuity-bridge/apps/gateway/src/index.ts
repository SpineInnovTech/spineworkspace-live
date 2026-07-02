import { Hono } from 'hono';
import { Env } from './bindings.js';
import { verifyGatewayJwt } from './middleware/auth.js';
import { tenantIsolationGate } from './middleware/tenant.js';
import { gatewayRateLimiter } from './middleware/rate-limit.js';

import healthRouter from './routes/health.js';
import discoveryRouter from './routes/discovery.js';
import entityRouter from './routes/entity.js';
import memoryRouter from './routes/memory.js';
import twinRouter from './routes/twin.js';
import signalsRouter from './routes/signals.js';

const app = new Hono<{ Bindings: Env }>();

// Rate limit
app.use('*', gatewayRateLimiter);

// Strip spoofed tenant headers & verify auth
app.use('*', async (c, next) => {
  c.req.raw.headers.delete('x-tenant-id');
  
  if (c.req.path === '/api/v1/health') {
    return await next();
  }

  const authHeader = c.req.header('Authorization');
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return c.json({ error: 'Unauthorized' }, 401);
  }
  const token = authHeader.split(' ')[1];
  const { verified, tenantId } = await verifyGatewayJwt(token, c.env);
  if (!verified || !tenantId) {
    return c.json({ error: 'Forbidden' }, 403);
  }

  c.req.raw.headers.set('x-tenant-id', tenantId);
  await next();
});

// Tenant isolation check
app.use('/api/v1/*', tenantIsolationGate);

// Route endpoints
app.route('/api/v1/health', healthRouter);
app.route('/api/v1/discovery', discoveryRouter);
app.route('/api/v1/entity', entityRouter);
app.route('/api/v1/memory', memoryRouter);
app.route('/api/v1/twin', twinRouter);
app.route('/api/v1/signals', signalsRouter);

export default app;
