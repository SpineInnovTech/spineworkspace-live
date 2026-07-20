/**
 * Projection Endpoints — Gateway BFF
 *
 * This module routes projection requests to the Projection Engine.
 * The Gateway NEVER constructs SharedWorkbench directly.
 * It delegates all composition to ProjectionEngine.compose().
 *
 * Pattern: Gateway (auth + routing) → ProjectionEngine → SharedWorkbench → Frontend
 *
 * Communication hierarchy (frozen in CANONICAL_ARCHITECTURE_V4.md):
 *   1. In-process function call (ProjectionEngine methods)
 *   2. Repository D1/KV/R2/DO (direct Spine access via assemblers)
 *   3. Service binding (same-account Worker)
 *   4. Cloudflare Queue (async)
 *   5. External HTTP (browser boundary / SaaS only)
 *
 * NO direct HTTP between Gateway/Spine/Pipeline within the same account.
 */

import type { Env } from "./index";
import { ProjectionEngine } from "@integratewise/projection-engine";

// Lazy-initialized engine instance (per-request env, shared within worker)
let engineInstance: ProjectionEngine | null = null;

function getEngine(env: Env): ProjectionEngine {
  // Each request may have different env bindings, so create per-request
  // In production, env is stable per worker — but safety first
  return new ProjectionEngine(env);
}

/**
 * Route /api/v1/projections/* requests to the appropriate Projection Engine method.
 */
export async function routeProjectionRequest(request: Request, env: Env): Promise<Response> {
  const url = new URL(request.url);
  const path = url.pathname.replace("/api/v1/projections", "");
  const tenantId = request.headers.get("x-tenant-id");
  const userId = request.headers.get("x-user-id");

  if (!tenantId) {
    return json({ error: "Missing tenant ID" }, 401);
  }

  const engine = getEngine(env);
  const baseRequest = {
    tenant_id: tenantId,
    user_id: userId || undefined,
    department: url.searchParams.get("department") || "BIZOPS",
  };

  try {
    // Route to specific Projection Engine methods
    if (path === "/morning-context" || path === "/morning-context/") {
      const result = await engine.morningContext(baseRequest);
      return json(result);
    }

    if (path.startsWith("/entity360/")) {
      const entityId = path.replace("/entity360/", "").replace(/\/$/, "");
      if (!entityId) {
        return json({ error: "Missing entity ID" }, 400);
      }
      const result = await engine.entity360({ ...baseRequest, entityId });
      return json(result);
    }

    if (path === "/inbox" || path === "/inbox/") {
      const result = await engine.inbox(baseRequest);
      return json(result);
    }

    // Department composition — the canonical SharedWorkbench endpoint
    if (path.startsWith("/compose/") || path.startsWith("/department/")) {
      const department = path.replace(/^\/(compose|department)\//, "").replace(/\/$/, "");
      if (!department) {
        return json({ error: "Missing department" }, 400);
      }
      const result = await engine.compose({ ...baseRequest, department });
      return json(result);
    }

    // Governance board — use compose with governance focus
    if (path === "/governance/board" || path === "/governance/board/") {
      const result = await engine.compose({
        ...baseRequest,
        department: baseRequest.department,
        include: { governance: true, capabilities: true, readiness: true },
      });
      return json({
        governance: result.workbench.governance,
        capabilities: result.workbench.capabilities,
        readiness: result.workbench.readiness,
        generatedAt: new Date().toISOString(),
      });
    }

    return json({ error: "Unknown projection" }, 404);
  } catch (error) {
    console.error(`[projections] Engine error on ${path}:`, error);
    return json({ error: "Projection failed", detail: String(error) }, 500);
  }
}

// ============================================================================
// HELPERS
// ============================================================================

function json(data: any, status = 200): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "Content-Type": "application/json",
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type, x-tenant-id, x-user-id, x-correlation-id",
    },
  });
}
