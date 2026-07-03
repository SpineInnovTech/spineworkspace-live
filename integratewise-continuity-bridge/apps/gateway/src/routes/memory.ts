import { Hono } from 'hono';

const router = new Hono();

router.post('/query', async (c) => {
  const tenantId = c.req.header('x-tenant-id')!;
  const body = await c.req.json();
  return c.json({
    tenantId,
    query: body.query,
    matches: [
      { id: 'mem-1', content: 'Customer support escalations must ping tier-0.', rank: 95 }
    ]
  });
});

export default router;
