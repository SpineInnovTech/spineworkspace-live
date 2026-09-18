/**
 * Session Logs Service
 * Spine Fabric service for consolidated session log storage and querying
 * 
 * Endpoints:
 * - GET /api/sessions - List sessions
 * - GET /api/sessions/:id - Get session by ID
 * - GET /api/sessions/:id/messages - Get session messages
 * - GET /api/sessions/timeline - Get chronological timeline
 * - GET /api/sessions/stats - Get statistics
 * - GET /api/sessions/index - Get global index
 * - POST /api/sessions/ingest - Ingest new session
 * - GET /api/sessions/raw/:id - Get raw content from R2
 * - GET /health - Health check
 */

import type { Env } from './types';
import { ensureSchema, runMigrations } from './schema.sql';
import {
  handleListSessions,
  handleGetSession,
  handleGetSessionMessages,
  handleGetTimeline,
  handleGetStats,
  handleGetIndex,
  handleIngestSession,
  handleGetRawContent,
  handleHealthCheck,
  handleOptions,
} from './handlers/session-handlers';

// =============================================================================
// Main Request Handler
// =============================================================================

export default {
  async fetch(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
    const start = Date.now();
    const url = new URL(request.url);
    const pathname = url.pathname;

    // Initialize schema on first request
    try {
      await ensureSchema(env.SESSION_LOGS_DB);
      await runMigrations(env.SESSION_LOGS_DB);
    } catch (error) {
      console.error('Schema initialization failed:', error);
    }

    // Route requests
    try {
      // Health check
      if (pathname === '/health' || pathname === '/api/health') {
        return handleHealthCheck(request, env);
      }

      // CORS preflight
      if (request.method === 'OPTIONS') {
        return handleOptions();
      }

      // API routes
      if (pathname.startsWith('/api/sessions')) {
        const parts = pathname.split('/').filter(Boolean);
        
        // /api/sessions
        if (parts.length === 2 && parts[1] === 'sessions') {
          if (request.method === 'GET') {
            return handleListSessions(request, env);
          }
        }
        
        // /api/sessions/:id
        if (parts.length === 3 && parts[1] === 'sessions') {
          if (request.method === 'GET') {
            return handleGetSession(request, env);
          }
        }
        
        // /api/sessions/:id/messages
        if (parts.length === 4 && parts[1] === 'sessions' && parts[3] === 'messages') {
          if (request.method === 'GET') {
            return handleGetSessionMessages(request, env);
          }
        }
        
        // /api/sessions/timeline
        if (parts.length === 3 && parts[1] === 'sessions' && parts[2] === 'timeline') {
          if (request.method === 'GET') {
            return handleGetTimeline(request, env);
          }
        }
        
        // /api/sessions/stats
        if (parts.length === 3 && parts[1] === 'sessions' && parts[2] === 'stats') {
          if (request.method === 'GET') {
            return handleGetStats(request, env);
          }
        }
        
        // /api/sessions/index
        if (parts.length === 3 && parts[1] === 'sessions' && parts[2] === 'index') {
          if (request.method === 'GET') {
            return handleGetIndex(request, env);
          }
        }
        
        // /api/sessions/ingest
        if (parts.length === 3 && parts[1] === 'sessions' && parts[2] === 'ingest') {
          if (request.method === 'POST') {
            return handleIngestSession(request, env);
          }
        }
        
        // /api/sessions/raw/:id
        if (parts.length === 4 && parts[1] === 'sessions' && parts[2] === 'raw') {
          if (request.method === 'GET') {
            return handleGetRawContent(request, env);
          }
        }
      }

      // 404 for unknown routes
      return new Response(JSON.stringify({
        success: false,
        error: 'Not found',
        timestamp: new Date().toISOString(),
        duration_ms: Date.now() - start,
      }), {
        status: 404,
        headers: { 'Content-Type': 'application/json' },
      });

    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      console.error('Request error:', error);
      
      return new Response(JSON.stringify({
        success: false,
        error: message,
        timestamp: new Date().toISOString(),
        duration_ms: Date.now() - start,
      }), {
        status: 500,
        headers: { 'Content-Type': 'application/json' },
      });
    }
  },
};

// =============================================================================
// Export for testing
// =============================================================================

export {
  ensureSchema,
  runMigrations,
  handleListSessions,
  handleGetSession,
  handleGetSessionMessages,
  handleGetTimeline,
  handleGetStats,
  handleGetIndex,
  handleIngestSession,
  handleGetRawContent,
  handleHealthCheck,
  handleOptions,
};
