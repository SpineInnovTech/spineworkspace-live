import { Hono } from 'hono';

const router = new Hono();

router.get('/', (c) => {
  return c.json({ status: 'healthy', version: '1.0.0' });
});

export default router;
