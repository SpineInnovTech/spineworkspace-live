/**
 * PATCH /api/spine/signals/:signalId — acknowledge canonical signal (mark read).
 * Read spine.signal → POST Pipeline `/api/v1/pipeline/v1/spine/signal/canonical` upsert.
 */

import { NextResponse } from "next/server";

import { buildCanonicalSignalFromSpineRow } from "@/lib/spine-signal-canonical";
import {
  fetchSpineSignalRow,
  postCanonicalSignalToPipeline,
} from "@/lib/spine-signal-write";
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

export async function PATCH(
  request: Request,
  context: { params: Promise<{ signalId: string }> }
) {
  const { signalId } = await context.params;
  if (!signalId?.trim()) {
    return NextResponse.json({ error: "signal_id_required" }, { status: 400 });
  }

  let body: { action?: string };
  try {
    body = (await request.json()) as { action?: string };
  } catch {
    body = {};
  }
  if (body.action && body.action !== "acknowledge") {
    return NextResponse.json({ error: "unsupported_action", action: body.action }, { status: 400 });
  }

  const authorization = bearerFromRequestHeaders(request.headers);
  const origin = gatewayOrigin();

  try {
    const loaded = await fetchSpineSignalRow(origin, signalId, authorization);
    if (loaded.status === 403) {
      return NextResponse.json({ error: "projection_not_authorized" }, { status: 403 });
    }
    if (!loaded.row) {
      return NextResponse.json(
        { error: "signal_not_found", signal_id: signalId, gateway_status: loaded.status },
        { status: loaded.status === 404 ? 404 : 502 }
      );
    }

    const canonical = buildCanonicalSignalFromSpineRow(
      loaded.row,
      loaded.tenantId,
      "acknowledged"
    );
    if (!canonical) {
      return NextResponse.json({ error: "signal_row_invalid", signal_id: signalId }, { status: 502 });
    }

    const res = await postCanonicalSignalToPipeline(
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
          error: "pipeline_signal_write_failed",
          gateway_status: res.status,
          ...payload,
        },
        { status: res.status === 503 ? 503 : 502 }
      );
    }

    return NextResponse.json(
      {
        ok: true,
        signal_id: signalId,
        status: "acknowledged",
        tenant_id: loaded.tenantId,
        ...payload,
      },
      { headers: { "Cache-Control": "private, no-store" } }
    );
  } catch {
    return NextResponse.json({ error: "gateway_unreachable" }, { status: 502 });
  }
}
