/**
 * PATCH /api/spine/work/:workId — canonical Work status update (Customer Zero / mock gateway).
 * Forwards to gateway `/api/v1/spine/work/:workId`. Production spine service may not
 * implement PATCH yet; failures surface as 502/404 — no browser-only success.
 */

import { NextResponse } from "next/server";

import { mapTaskStatusToSpineStatus, type TaskUiStatus } from "@/lib/spine-work-status";
import { bearerFromRequestHeaders } from "@/lib/session";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function gatewayOrigin(): string {
  return (
    process.env.IW_GATEWAY_URL ||
    process.env.GATEWAY_URL ||
    process.env.NEXT_PUBLIC_IW_API_URL ||
    "http://localhost:8786"
  );
}

const TASK_UI_STATUSES = new Set<TaskUiStatus>([
  "todo",
  "in_progress",
  "review",
  "blocked",
  "done",
]);

export async function PATCH(
  request: Request,
  context: { params: Promise<{ workId: string }> }
) {
  const { workId } = await context.params;
  if (!workId?.trim()) {
    return NextResponse.json({ error: "work_id_required" }, { status: 400 });
  }

  let body: { status?: string };
  try {
    body = (await request.json()) as { status?: string };
  } catch {
    return NextResponse.json({ error: "invalid_json" }, { status: 400 });
  }

  const uiStatus = body.status;
  if (!uiStatus || !TASK_UI_STATUSES.has(uiStatus as TaskUiStatus)) {
    return NextResponse.json({ error: "invalid_task_status", status: uiStatus }, { status: 400 });
  }

  const authorization = bearerFromRequestHeaders(request.headers);
  const spineStatus = mapTaskStatusToSpineStatus(uiStatus as TaskUiStatus);
  const origin = gatewayOrigin();
  const url = `${origin}/api/v1/spine/work/${encodeURIComponent(workId)}`;

  try {
    const res = await fetch(url, {
      method: "PATCH",
      cache: "no-store",
      headers: {
        "Content-Type": "application/json",
        ...(authorization ? { Authorization: authorization } : {}),
      },
      body: JSON.stringify({ status: spineStatus }),
      signal: AbortSignal.timeout(10_000),
    });

    const payload = await res.json().catch(() => ({}));
    if (res.status === 403) {
      return NextResponse.json(payload, { status: 403 });
    }
    if (!res.ok) {
      return NextResponse.json(
        { error: "gateway_work_update_failed", gateway_status: res.status, ...payload },
        { status: res.status === 404 ? 404 : 502 }
      );
    }

    return NextResponse.json(
      { ok: true, work_id: workId, status: spineStatus, ui_status: uiStatus, ...payload },
      { headers: { "Cache-Control": "private, no-store" } }
    );
  } catch {
    return NextResponse.json({ error: "gateway_unreachable" }, { status: 502 });
  }
}
