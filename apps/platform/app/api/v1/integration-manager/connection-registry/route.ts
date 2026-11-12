import { CONNECTION_REGISTRY_PATH } from "@spineworkspace/contracts";
import { BOARD_SCOPE_HEADER, boardScopeKey } from "@/lib/board-scope";
import { projectRegistry } from "@/lib/connection-registry";
import { gatewayBase } from "@/lib/server/board/upstream";
import { getGatewaySessionCredential, resolveActor } from "@/lib/server/session";

/**
 * Read-only view over the Gateway's unified connection registry: every
 * connection this person may see in the current workspace, in both ownership
 * modes, with how each status is known. Credential and delegation references
 * never leave the server.
 */
export const dynamic = "force-dynamic";

const reply = (body: unknown, status = 200) =>
  Response.json(body, { status, headers: { "cache-control": "private, no-store", vary: "Cookie, Authorization" } });

export async function GET(request: Request) {
  if (new URL(request.url).search) return reply({ error: "Invalid request." }, 400);
  const actor = await resolveActor(request);
  if (!actor) return reply({ error: "Sign in to review connections." }, 401);
  if (actor.via !== "session" || !actor.workspaceId || actor.profile === "guest") {
    return reply({ error: "A verified workspace session is required." }, 403);
  }
  if (request.headers.get(BOARD_SCOPE_HEADER) !== boardScopeKey({ ...actor, workspaceId: actor.workspaceId })) {
    return reply({ error: "Your workspace or session changed. Refresh before continuing." }, 409);
  }
  const base = gatewayBase();
  if (!base) return reply({ error: "The connection registry is unavailable." }, 503);
  const credential = await getGatewaySessionCredential(request);
  if (!credential) return reply({ error: "Sign in again to continue." }, 401);

  try {
    const response = await fetch(`${base}${CONNECTION_REGISTRY_PATH}`, {
      method: "GET", cache: "no-store", redirect: "error", signal: AbortSignal.timeout(20_000),
      headers: { authorization: `Bearer ${credential}`, "x-tenant-id": actor.tenantId, "x-expected-workspace-id": actor.workspaceId },
    });
    if (!response.ok) {
      const status = [401, 403, 409, 503].includes(response.status) ? response.status : 502;
      return reply({ error: response.status === 409
        ? "Your workspace changed. Refresh before continuing."
        : "Connections could not be read for your current role and workspace." }, status);
    }
    return reply(projectRegistry(await response.json(), actor.userId));
  } catch {
    return reply({ error: "The connection registry could not be reached." }, 502);
  }
}
