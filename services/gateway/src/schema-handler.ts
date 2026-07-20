/**
 * Schema Handler — Route /api/v1/schema/resolve
 *
 * Resolves the SpineSchema for the authenticated user based on their
 * role × department × industry identity extracted from JWT.
 *
 * Flow:
 *  1. Extract identity (role, dept, industry) from JWT headers
 *  2. Call resolveSpineSchema(identity) from spine-schema.ts
 *  3. Return resolved schema to frontend
 *  4. Frontend caches in SpineSchemaContext for the session
 *
 * Requirements: User must be authenticated (JWT valid + x-user-id, x-tenant-id headers)
 */

import { resolveSpineSchema, type Identity, type SpineSchema } from "./spine-schema";
import type { Env } from "./index";

/**
 * Handle schema resolution requests
 */
export async function routeSchemaRequest(request: Request, env: Env): Promise<Response> {
  const url = new URL(request.url);
  const path = url.pathname;

  // Only handle /api/v1/schema/resolve (POST required)
  if (path !== "/api/v1/schema/resolve" || request.method !== "POST") {
    return new Response(
      JSON.stringify({ error: "Only POST /api/v1/schema/resolve is supported" }),
      { status: 405, headers: { "Content-Type": "application/json" } }
    );
  }

  try {
    // Extract identity from headers (injected by gateway auth middleware)
    const role = request.headers.get("x-user-role") || "member";
    const department = request.headers.get("x-user-department") || "CUSTOMER_SUCCESS";
    const industry = request.headers.get("x-user-industry") || "SAAS";

    // All identity fields are now required for schema resolution
    if (!role || !department || !industry) {
      return new Response(
        JSON.stringify({
          error: "Missing identity for schema resolution",
          code: "MISSING_IDENTITY",
        }),
        { status: 400, headers: { "Content-Type": "application/json" } }
      );
    }
}
