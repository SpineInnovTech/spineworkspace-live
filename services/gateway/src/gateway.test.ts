/**
 * IntegrateWise Gateway - Test Suite
 *
 * Tests for CORS, JWT auth, rate limiting, tenant isolation,
 * route dispatching, and webhook signature verification.
 */

import { describe, it, expect, vi, beforeEach } from 'vitest';

// =============================================================================
// MOCKS
// =============================================================================

// Mock sub-services imported by gateway
vi.mock('../../admin/src/index', () => ({
    default: { fetch: vi.fn(() => new Response('admin ok')) },
}));
vi.mock('../../billing/src/index', () => ({
    default: { fetch: vi.fn(() => new Response('billing ok')) },
}));
vi.mock('../../tenants/src/index', () => ({
    default: { fetch: vi.fn(() => new Response('tenants ok')) },
}));

import gateway from './index';

// =============================================================================
// HELPERS
// =============================================================================

function createMockEnv(overrides: Record<string, unknown> = {}) {
    return {
        CONNECTOR: { fetch: vi.fn(() => new Response('connector ok')) },
        PIPELINE: { fetch: vi.fn(() => new Response('pipeline ok')) },
        INTELLIGENCE: { fetch: vi.fn(() => new Response('intelligence ok')) },
        KNOWLEDGE: { fetch: vi.fn(() => new Response('knowledge ok')) },
        BFF: { fetch: vi.fn(() => new Response('bff ok')) },
        L2: { fetch: vi.fn(() => new Response('l2 ok')) },
        RATE_LIMITS: {
            get: vi.fn(() => Promise.resolve('0')),
            put: vi.fn(() => Promise.resolve()),
        },
        SESSIONS: {
            get: vi.fn(() => Promise.resolve(null)),
            put: vi.fn(() => Promise.resolve()),
        },
        SUPABASE_URL: 'https://test.supabase.co',
        SUPABASE_SERVICE_ROLE_KEY: 'test-role-key',
        ALLOWED_ORIGINS: 'https://app.integratewise.ai,http://localhost:5173',
        ...overrides,
    } as any;
}

function createMockCtx(): ExecutionContext {
    return { waitUntil: vi.fn(), passThroughOnException: vi.fn() } as any;
}

// Stub global fetch so Supabase auth verification can be mocked
const originalFetch = globalThis.fetch;
function mockSupabaseAuth(user: { id: string; user_metadata?: Record<string, unknown> } | null) {
    globalThis.fetch = vi.fn(async (input: RequestInfo | URL) => {
        const url = typeof input === 'string' ? input : input instanceof URL ? input.toString() : input.url;
        if (url.includes('/auth/v1/user')) {
            if (!user) return new Response('Unauthorized', { status: 401 });
            return new Response(JSON.stringify(user), { status: 200 });
        }
        return originalFetch(input as any);
    }) as any;
}

// =============================================================================
// TESTS
// =============================================================================

describe('Gateway', () => {
    beforeEach(() => {
        vi.clearAllMocks();
        globalThis.fetch = originalFetch;
    });

    // ─── CORS ─────────────────────────────────────────────────
    describe('CORS preflight', () => {
        it('should return correct headers on OPTIONS', async () => {
            const env = createMockEnv();
            const req = new Request('https://gateway.integratewise.ai/api/v1/connector/list', {
                method: 'OPTIONS',
                headers: { Origin: 'https://app.integratewise.ai' },
            });

            const res = await gateway.fetch(req, env, createMockCtx());

            expect(res.status).toBe(200);
            expect(res.headers.get('Access-Control-Allow-Origin')).toBe('https://app.integratewise.ai');
            expect(res.headers.get('Access-Control-Allow-Methods')).toContain('POST');
            expect(res.headers.get('Access-Control-Allow-Headers')).toContain('Authorization');
        });
    });

    // ─── Health ───────────────────────────────────────────────
    describe('Health check', () => {
        it('should return ok on /health', async () => {
            const env = createMockEnv();
            const req = new Request('https://gateway.integratewise.ai/health');

            const res = await gateway.fetch(req, env, createMockCtx());
            const body = await res.json() as any;

            expect(res.status).toBe(200);
            expect(body.status).toBe('ok');
            expect(body.service).toBe('gateway');
        });
    });

    // ─── Auth ─────────────────────────────────────────────────
    describe('Authentication', () => {
        it('should reject requests without Authorization header', async () => {
            const env = createMockEnv();
            const req = new Request('https://gateway.integratewise.ai/api/v1/connector/list');

            const res = await gateway.fetch(req, env, createMockCtx());

            expect(res.status).toBe(401);
        });

        it('should reject invalid JWT tokens', async () => {
            mockSupabaseAuth(null);
            const env = createMockEnv();
            const req = new Request('https://gateway.integratewise.ai/api/v1/connector/list', {
                headers: { Authorization: 'Bearer invalid-token' },
            });

            const res = await gateway.fetch(req, env, createMockCtx());

            expect(res.status).toBe(401);
        });

        it('should reject users without tenant context', async () => {
            mockSupabaseAuth({ id: 'user-1', user_metadata: {} });
            const env = createMockEnv();
            const req = new Request('https://gateway.integratewise.ai/api/v1/connector/list', {
                headers: { Authorization: 'Bearer valid-token' },
            });

            const res = await gateway.fetch(req, env, createMockCtx());

            expect(res.status).toBe(400);
            const body = await res.json() as any;
            expect(body.error).toContain('tenant');
        });

        it('should accept valid JWT with tenant_id', async () => {
            mockSupabaseAuth({ id: 'user-1', user_metadata: { tenant_id: 'tenant-1' } });
            const env = createMockEnv();
            const req = new Request('https://gateway.integratewise.ai/api/v1/connector/list', {
                headers: { Authorization: 'Bearer valid-token' },
            });

            const res = await gateway.fetch(req, env, createMockCtx());

            // Should route to connector successfully (not 401/403)
            expect(res.status).not.toBe(401);
            expect(res.status).not.toBe(403);
        });
    });

    // ─── Tenant isolation ─────────────────────────────────────
    describe('Tenant isolation', () => {
        it('should reject mismatched tenant headers', async () => {
            mockSupabaseAuth({ id: 'user-1', user_metadata: { tenant_id: 'tenant-A' } });
            const env = createMockEnv();
            const req = new Request('https://gateway.integratewise.ai/api/v1/connector/list', {
                headers: {
                    Authorization: 'Bearer valid-token',
                    'x-tenant-id': 'tenant-B',
                },
            });

            const res = await gateway.fetch(req, env, createMockCtx());

            expect(res.status).toBe(403);
            const body = await res.json() as any;
            expect(body.error).toContain('mismatch');
        });

        it('should reject header-only tenant without JWT claim', async () => {
            mockSupabaseAuth({ id: 'user-1', user_metadata: {} });
            const env = createMockEnv();
            const req = new Request('https://gateway.integratewise.ai/api/v1/connector/list', {
                headers: {
                    Authorization: 'Bearer valid-token',
                    'x-tenant-id': 'tenant-fake',
                },
            });

            const res = await gateway.fetch(req, env, createMockCtx());

            expect(res.status).toBe(403);
        });
    });

    // ─── Rate limiting ────────────────────────────────────────
    describe('Rate limiting', () => {
        it('should rate limit IPs exceeding 100 req/min', async () => {
            const env = createMockEnv();
            (env.RATE_LIMITS.get as any).mockResolvedValue('101');

            const req = new Request('https://gateway.integratewise.ai/api/v1/connector/list', {
                headers: {
                    Authorization: 'Bearer valid-token',
                    'cf-connecting-ip': '1.2.3.4',
                },
            });

            const res = await gateway.fetch(req, env, createMockCtx());

            expect(res.status).toBe(429);
        });
    });

    // ─── Routing ──────────────────────────────────────────────
    describe('Route dispatching', () => {
        const testRoute = async (path: string, expectedBinding: string) => {
            mockSupabaseAuth({ id: 'user-1', user_metadata: { tenant_id: 't1' } });
            const env = createMockEnv();
            const req = new Request(`https://gateway.integratewise.ai${path}`, {
                headers: { Authorization: 'Bearer valid-token' },
            });

            await gateway.fetch(req, env, createMockCtx());

            const binding = env[expectedBinding];
            if (binding?.fetch) {
                expect(binding.fetch).toHaveBeenCalled();
            }
        };

        it('routes /api/v1/connector/* to CONNECTOR', () => testRoute('/api/v1/connector/list', 'CONNECTOR'));
        it('routes /api/v1/pipeline/* to PIPELINE', () => testRoute('/api/v1/pipeline/status', 'PIPELINE'));
        it('routes /api/v1/intelligence/* to INTELLIGENCE', () => testRoute('/api/v1/intelligence/signals', 'INTELLIGENCE'));
        it('routes /api/v1/knowledge/* to KNOWLEDGE', () => testRoute('/api/v1/knowledge/search', 'KNOWLEDGE'));
        it('routes /api/v1/workspace/* to BFF', () => testRoute('/api/v1/workspace/state', 'BFF'));
        it('routes /stream/* to BFF', () => testRoute('/stream/events', 'BFF'));

        it('returns 404 for unknown routes', async () => {
            mockSupabaseAuth({ id: 'user-1', user_metadata: { tenant_id: 't1' } });
            const env = createMockEnv();
            const req = new Request('https://gateway.integratewise.ai/api/v1/nonexistent', {
                headers: { Authorization: 'Bearer valid-token' },
            });

            const res = await gateway.fetch(req, env, createMockCtx());

            expect(res.status).toBe(404);
        });
    });

    // ─── Webhooks ─────────────────────────────────────────────
    describe('Webhook handling', () => {
        it('should deny webhooks from unknown providers', async () => {
            const env = createMockEnv();
            const req = new Request('https://gateway.integratewise.ai/webhooks/unknown', {
                method: 'POST',
                body: '{}',
            });

            const res = await gateway.fetch(req, env, createMockCtx());

            expect(res.status).toBe(401);
        });

        it('should deny HubSpot webhooks with invalid signature', async () => {
            const env = createMockEnv({ HUBSPOT_WEBHOOK_SECRET: 'test-secret' });
            const req = new Request('https://gateway.integratewise.ai/webhooks/hubspot', {
                method: 'POST',
                headers: {
                    'x-hubspot-signature-v3': 'invalid-sig',
                    'x-hubspot-request-timestamp': String(Math.floor(Date.now() / 1000)),
                },
                body: '{"test":true}',
            });

            const res = await gateway.fetch(req, env, createMockCtx());

            expect(res.status).toBe(401);
        });

        it('should deny HubSpot webhooks with stale timestamps (>300s)', async () => {
            const env = createMockEnv({ HUBSPOT_WEBHOOK_SECRET: 'test-secret' });
            const staleTimestamp = String(Math.floor(Date.now() / 1000) - 600);
            const req = new Request('https://gateway.integratewise.ai/webhooks/hubspot', {
                method: 'POST',
                headers: {
                    'x-hubspot-signature-v3': 'some-sig',
                    'x-hubspot-request-timestamp': staleTimestamp,
                },
                body: '{}',
            });

            const res = await gateway.fetch(req, env, createMockCtx());

            expect(res.status).toBe(401);
        });

        it('should route billing webhooks to billing service (no external signature check)', async () => {
            const env = createMockEnv();
            const req = new Request('https://gateway.integratewise.ai/webhooks/billing/stripe', {
                method: 'POST',
                body: '{"type":"invoice.paid"}',
            });

            const res = await gateway.fetch(req, env, createMockCtx());

            // billing webhooks bypass gateway's signature check — delegated to billing service
            expect(res.status).not.toBe(401);
        });
    });
});
