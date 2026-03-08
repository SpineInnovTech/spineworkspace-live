/**
 * IntegrateWise Pipeline (Consolidated) - Test Suite
 *
 * Tests for health check and route dispatching to
 * normalizer and spine-v2 sub-services.
 */

import { describe, it, expect, vi } from 'vitest';

// =============================================================================
// MOCKS — stub out the sub-services this consolidator imports
// =============================================================================

vi.mock('../../normalizer/src/index', () => ({
    default: {
        fetch: vi.fn(() => new Response('normalizer ok')),
        queue: vi.fn(() => Promise.resolve()),
    },
}));

vi.mock('../../spine-v2/src/index', () => ({
    default: { fetch: vi.fn(() => new Response('spine ok')) },
}));

import pipeline from './index';

const ctx: ExecutionContext = { waitUntil: vi.fn(), passThroughOnException: vi.fn() } as any;
const env = {} as any;

// =============================================================================
// TESTS
// =============================================================================

describe('Pipeline (Consolidated Worker)', () => {
    it('should return health check', async () => {
        const req = new Request('http://pipeline/health');
        const res = await pipeline.fetch(req, env, ctx);
        const body = await res.json() as any;

        expect(res.status).toBe(200);
        expect(body.status).toBe('ok');
        expect(body.service).toBe('pipeline');
    });

    it('should route /normalizer/* to normalizer', async () => {
        const { default: normalizerWorker } = await import('../../normalizer/src/index');
        const req = new Request('http://pipeline/normalizer/process');
        await pipeline.fetch(req, env, ctx);
        expect(normalizerWorker.fetch).toHaveBeenCalled();
    });

    it('should route /spine/* to spine-v2', async () => {
        const { default: spineWorker } = await import('../../spine-v2/src/index');
        const req = new Request('http://pipeline/spine/entities');
        await pipeline.fetch(req, env, ctx);
        expect(spineWorker.fetch).toHaveBeenCalled();
    });
});
