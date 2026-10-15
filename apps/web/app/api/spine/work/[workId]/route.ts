/**
 * PATCH /api/spine/work/:workId — canonical Work status update.
 *
 * Default (`IW_WORK_WRITE_MODE=canonical`): read spine.work → POST Pipeline
 * `/api/v1/pipeline/v1/spine/work` (upsert). Legacy `patch` mode forwards PATCH
 * to `/api/v1/spine/work/:id` for older mocks. Failures surface as 4xx/502 —
 * no browser-only success.
 */

import { NextResponse } from "next/server";

import { buildCanonicalWorkFromSpineRow } from "@/lib/spine-work-canonical";
import { mapTaskStatusToSpineStatus, type TaskUiStatus } from "@/lib/spine-work-status";
import {
  fetchSpineWorkRow,
  patchSpineWorkLegacy,
  postCanonicalWorkToPipeline,
  resolveWorkWriteMode,
} from "@/lib/spine-work-write";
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
  const writeMode = resolveWorkWriteMode();

  try {
    if (writeMode === "patch") {
      const res = await patchSpineWorkLegacy(origin, authorization, workId, spineStatus);
      const payload = (await res.json().catch(() => ({}))) as Record<string, unknown>;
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
        {
          ok: true,
          work_id: workId,
          status: spineStatus,
          ui_status: uiStatus,
          write_mode: "patch",
          ...payload,
        },
        { headers: { "Cache-Control": "private, no-store" } }
      );
    }

    const loaded = await fetchSpineWorkRow(origin, workId, authorization);
    if (loaded.status === 403) {
      return NextResponse.json({ error: "projection_not_authorized" }, { status: 403 });
    }
    if (!loaded.row) {
      return NextResponse.json(
        { error: "work_not_found", work_id: workId, gateway_status: loaded.status },
        { status: loaded.status === 404 ? 404 : 502 }
      );
    }

    const canonical = buildCanonicalWorkFromSpineRow(loaded.row, loaded.tenantId, spineStatus);
    if (!canonical) {
      return NextResponse.json({ error: "work_row_invalid", work_id: workId }, { status: 502 });
    }

    const res = await postCanonicalWorkToPipeline(
      origin,
      authorization,
      loaded.tenantId,
      canonical
    );
    const payload = (await res.json().catch(() => ({}))) as Record<string, unknown>;
    if (res.status === 403) {
      return NextResponse.json(payload, { status: 403 });
    }
    if (!res.ok) {
      return NextResponse.json(
        {
          error: "pipeline_work_write_failed",
          gateway_status: res.status,
          write_mode: "canonical",
          ...payload,
        },
        { status: res.status === 503 ? 503 : 502 }
      );
    }

    return NextResponse.json(
      {
        ok: true,
        work_id: workId,
        status: spineStatus,
        ui_status: uiStatus,
        write_mode: "canonical",
        tenant_id: loaded.tenantId,
        ...payload,
      },
      { headers: { "Cache-Control": "private, no-store" } }
    );
  } catch {
    return NextResponse.json({ error: "gateway_unreachable" }, { status: 502 });
  }
}
