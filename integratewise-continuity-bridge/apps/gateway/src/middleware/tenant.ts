import { Context } from 'hono';

export async function tenantIsolationGate(c: Context, next: () => Promise<void>) {
  const tenantId = c.req.header('x-tenant-id');
  if (!tenantId) {
    return c.json({ error: 'Forbidden: Missing tenant scope context' }, 403);
  }
  await next();
}
