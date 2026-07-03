import { Hono } from 'hono';

const router = new Hono();

router.get('/:type/:id', (c) => {
  const tenantId = c.req.header('x-tenant-id')!;
  const { type, id } = c.req.param();
  return c.json({
    id,
    tenantId,
    entityType: type,
    name: 'Acme customer projection',
    source: 'salesforce',
    data: { arr: 1200000, healthScore: 62 }
  });
});

export default router;
