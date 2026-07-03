import { Hono } from 'hono';

const router = new Hono();

router.post('/propose', async (c) => {
  const tenantId = c.req.header('x-tenant-id')!;
  const body = await c.req.json();
  return c.json({
    id: 'prop-' + Math.floor(Math.random() * 10000),
    tenantId,
    action: body.action,
    confidence: 88,
    status: 'pending'
  });
});

export default router;
