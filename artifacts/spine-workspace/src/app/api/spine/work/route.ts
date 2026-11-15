/**
 * POST /api/spine/work — create canonical Work (task) via Pipeline upsert.
 */

import { NextResponse } from "next/server";

import { createCanonicalWorkRecord } from "@/lib/spine/create-canonical-work-record";
import type { TaskUiStatus } from "@/lib/spine-work-status";
import { bearerFromRequestHeaders } from "@/lib/session";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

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
  const authorization = bearerFromRequestHeaders(request.headers);

  const created = await createCanonicalWorkRecord(authorization, {
    title,
    objective: body.objective,
    priority: body.priority,
    department: body.department,
    status: uiStatus,
  });

  if (!created.ok) {
    return NextResponse.json({ error: created.error }, { status: typeof created.status === "number" ? created.status : 502 });
  }

  return NextResponse.json(
    {
      ok: true,
      work_id: created.work_id,
      title,
      status: created.status,
      ui_status: uiStatus,
      tenant_id: created.tenant_id,
    },
    { status: 201, headers: { "Cache-Control": "private, no-store" } }
  );
}
