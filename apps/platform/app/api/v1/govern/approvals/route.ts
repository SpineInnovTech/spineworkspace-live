import { BOARD_SCOPE_HEADER, boardScopeKey } from "@/lib/board-scope";
import { resolveActor } from "@/lib/server/session";
import { readApprovalQueue } from "@/lib/server/console/approvals";

export const dynamic = "force-dynamic";

function reply(body: unknown, status: number): Response {
  return Response.json(body, {
    status,
    headers: { "Cache-Control": "private, no-store", Vary: "Cookie, Authorization" },
  });
}

/** Workspace approval queue for Console clients (same authority as the approvals page). */
export async function GET(request: Request) {
  if (new URL(request.url).search) return reply({ error: "invalid_approval_queue_request" }, 400);
  try {
    const actor = await resolveActor(request);
    if (!actor) return reply({ error: "authentication_required" }, 401);
    if (actor.via !== "session" || actor.profile !== "admin" || !actor.workspaceId) {
      return reply({ error: "workspace_approval_read_forbidden" }, 403);
    }
    const expectedScope = request.headers.get(BOARD_SCOPE_HEADER);
    if (
      expectedScope &&
      expectedScope !== boardScopeKey({ ...actor, workspaceId: actor.workspaceId })
    ) {
      return reply({ error: "workspace_scope_changed" }, 409);
    }
    const queue = await readApprovalQueue(
      {
        tenantId: actor.tenantId,
        workspaceId: actor.workspaceId,
        profile: actor.profile,
        via: actor.via,
      },
      request
    );
    const status =
      queue.state === "ready"
        ? 200
        : queue.state === "denied"
          ? 403
          : queue.state === "unbound"
            ? 503
            : 503;
    return reply(queue, status);
  } catch {
    return reply({ error: "approval_queue_unavailable" }, 503);
  }
}