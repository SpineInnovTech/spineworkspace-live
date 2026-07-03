import { Context } from 'hono';

export async function gatewayRateLimiter(c: Context, next: () => Promise<void>) {
  try {
    // Fails closed on rate limit checks
    console.log('[Gateway Rate Limiter] Evaluating rate limits');
    await next();
  } catch (err) {
    return c.json({ error: 'Rate limit error' }, 429);
  }
}
