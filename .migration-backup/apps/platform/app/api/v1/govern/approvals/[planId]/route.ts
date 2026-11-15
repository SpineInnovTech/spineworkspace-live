import { BOARD_SCOPE_HEADER, boardScopeKey } from "@/lib/board-scope";
import { resolveActor } from "@/lib/server/session";
import { readApprovalReview } from "@/lib/server/console/approval-review";

export const dynamic = "force-dynamic";

function reply(body: unknown, status: number): Response {
  return Response.json(body, {
    status,
    headers: { "Cache-Control": "private, no-store", Vary: "Cookie, Authorization" },
  });
}

export async function GET(request: Request, { params }: { params: Promise<{ planId: string }> }) {
  if (new URL(request.url).search) return reply({ error: "invalid_approval_review_request" }, 400);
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
    const result = await readApprovalReview(actor, (await params).planId, request);
    const status =
      result.state === "ready"
        ? 200
        : result.state === "denied"
          ? 403
          : result.state === "not_found"
            ? 404
            : 503;
    return reply(result, status);
  } catch {
    return reply({ error: "approval_review_unavailable" }, 503);
  }
}
