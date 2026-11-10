import "server-only";

import { isSameOriginMutation } from "./request-origin";
import { resolveActor } from "./session";

const headers = { "cache-control": "private, no-store", vary: "Cookie, Authorization" };
const reply = (body: unknown, status: number) => Response.json(body, { status, headers });

/** No durable key lifecycle owner is bound. Never fall back to local key records. */
export async function apiKeyManagementResponse(request: Request): Promise<Response> {
  if (request.method !== "GET" && !isSameOriginMutation(request)) {
    return reply({ error: "origin_rejected" }, 403);
  }
  try {
    const actor = await resolveActor(request);
    if (!actor) return reply({ error: "authentication_required" }, 401);
    if (
      actor.via !== "session" ||
      !actor.workspaceId ||
      (actor.profile !== "admin" && actor.profile !== "integrator")
    ) {
      return reply({ error: "key_management_forbidden" }, 403);
    }
    const selectedTenant = request.headers.get("x-tenant-id");
    if (selectedTenant !== null && selectedTenant !== actor.tenantId) {
      return reply({ error: "tenant_mismatch" }, 403);
    }
    return reply(
      {
        error: "api_key_management_unavailable",
        state: "unavailable",
        message:
          "API key management is unavailable. Use a signed-in user session to connect your application.",
      },
      503
    );
  } catch {
    return reply({ error: "session_unavailable" }, 503);
  }
}
