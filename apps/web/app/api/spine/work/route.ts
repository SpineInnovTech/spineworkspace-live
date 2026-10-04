/**
 * POST /api/spine/work — create canonical Work (task) via Pipeline upsert.
 */

import { NextResponse } from "next/server";

import { buildCanonicalWorkFromSpineRow } from "@/lib/spine-work-canonical";
import { mapTaskStatusToSpineStatus, type TaskUiStatus } from "@/lib/spine-work-status";
import {
  defaultWorkOwnerId,
  fetchSpineTenantId,
  newWorkId,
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

export async function POST(request: Request) {
  let body: {
    title?: string;
    objective?: string;
    priority?: string;
    department?: string;
    status?: TaskUiStatus;
  };
  try {
    body = (await request.json()) as typeof body;
  } catch {
    return NextResponse.json({ error: "invalid_json" }, { status: 400 });
  }

  const title = body.title?.trim();
  if (!title) {
    return NextResponse.json({ error: "title_required" }, { status: 400 });
  }

  const uiStatus = body.status ?? "todo";
  const spineStatus = mapTaskStatusToSpineStatus(uiStatus);
  const authorization = bearerFromRequestHeaders(request.headers);
  const origin = gatewayOrigin();

  if (resolveWorkWriteMode() === "patch") {
    return NextResponse.json(
      { error: "work_create_requires_canonical_pipeline" },
      { status: 501 }
    );
  }

  try {
    const tenantProbe = await fetchSpineTenantId(origin, authorization);
    if (tenantProbe.status === 403) {
      return NextResponse.json({ error: "projection_not_authorized" }, { status: 403 });
    }

    const workId = newWorkId();
    const ownerId = defaultWorkOwnerId;
    const canonical = buildCanonicalWorkFromSpineRow(
      {
        work_id: workId,
        title,
        objective: body.objective?.trim() || title,
        work_type: "task",
        owner_id: ownerId,
        initiator: "workbench",
        current_holder: ownerId,
        priority: body.priority ?? "medium",
        department: body.department,
        status: spineStatus,
      },
      tenantProbe.tenantId,
      spineStatus
    );
    if (!canonical) {
      return NextResponse.json({ error: "work_payload_invalid" }, { status: 500 });
    }

    const res = await postCanonicalWorkToPipeline(
      origin,
      authorization,
      tenantProbe.tenantId,
      canonical
    );
    const payload = await res.json().catch(() => ({}));
    if (res.status === 403) {
      return NextResponse.json(payload, { status: 403 });
    }
    if (!res.ok) {
      return NextResponse.json(
        { error: "pipeline_work_create_failed", gateway_status: res.status, ...payload },
        { status: res.status === 503 ? 503 : 502 }
      );
    }

    return NextResponse.json(
      {
        ok: true,
        work_id: workId,
        title,
        status: spineStatus,
        ui_status: uiStatus,
        tenant_id: tenantProbe.tenantId,
        ...payload,
      },
      { status: 201, headers: { "Cache-Control": "private, no-store" } }
    );
  } catch {
    return NextResponse.json({ error: "gateway_unreachable" }, { status: 502 });
  }
}
