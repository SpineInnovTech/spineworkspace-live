import { Hono } from 'hono';

const router = new Hono();

router.get('/', (c) => {
  const tenantId = c.req.header('x-tenant-id')!;
  return c.json({
    tenantId,
    signals: [
      { id: 'sig-1', type: 'slack.message.escalation', text: 'Critical lockouts in #acme-cs' }
    ]
  });
});

export default router;
