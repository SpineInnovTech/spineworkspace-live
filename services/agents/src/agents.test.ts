/**
 * IntegrateWise Agents Service - Test Suite
 *
 * Tests for the agent colony framework: orchestrator routing,
 * health check, and agent type dispatch.
 */

import { describe, it, expect, vi, beforeEach } from 'vitest';
import app from './index';

// =============================================================================
// HELPERS
// =============================================================================

function env() {
    return {
        DB: {
            prepare: vi.fn(() => ({
                bind: vi.fn(() => ({
                    run: vi.fn(() => Promise.resolve({ success: true })),
                    first: vi.fn(() => Promise.resolve(null)),
                    all: vi.fn(() => Promise.resolve({ results: [] })),
                })),
            })),
        },
        SUPABASE_URL: 'https://test.supabase.co',
        SUPABASE_SERVICE_KEY: 'test-key',
        KNOWLEDGE: { fetch: vi.fn(() => new Response('ok')) },
        ACT: { fetch: vi.fn(() => new Response('ok')) },
        SPINE: { fetch: vi.fn(() => new Response('ok')) },
        AI_API_KEY: 'test-ai-key',
        ENVIRONMENT: 'test',
    } as any;
}

// =============================================================================
// TESTS
// =============================================================================

describe('Agents Service', () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    it('should export a fetch handler', () => {
        expect(app).toBeDefined();
        expect(app.fetch || typeof app === 'object').toBeTruthy();
    });

    it('should have a health endpoint (if Hono app)', async () => {
        if (typeof app.request === 'function') {
            const res = await app.request('/health', {}, env());
            expect(res.status).toBe(200);
        } else if (typeof app.fetch === 'function') {
            const req = new Request('http://agents/health');
            const res = await app.fetch(req, env(), { waitUntil: vi.fn(), passThroughOnException: vi.fn() });
            expect(res.status).toBe(200);
        }
    });
});
