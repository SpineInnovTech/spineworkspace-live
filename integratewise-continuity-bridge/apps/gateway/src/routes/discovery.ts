import { Hono } from 'hono';
import { generateDiscovery } from '../discovery.js';

const router = new Hono();

router.get('/', (c) => {
  const tenantId = c.req.header('x-tenant-id')!;
  return c.json(generateDiscovery(tenantId, 'owner'));
});

export default router;
