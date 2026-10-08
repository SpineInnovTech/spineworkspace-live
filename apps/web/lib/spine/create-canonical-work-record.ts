/**
 * Create durable Spine Work via Pipeline upsert (shared by /api/spine/work and agent dispatch).
 */

import { buildCanonicalWorkFromSpineRow } from "@/lib/spine-work-canonical";
import { mapTaskStatusToSpineStatus, type TaskUiStatus } from "@/lib/spine-work-status";
import {
  fetchSpineTenantId,
  newWorkId,
  postCanonicalWorkToPipeline,
  resolveWorkWriteMode,
} from "@/lib/spine-work-write";

export type CreateCanonicalWorkInput = {
  title: string;
  objective?: string;
  priority?: string;
  department?: string;
  status?: TaskUiStatus;
  metadata?: Record<string, unknown>;
  context_contract?: Record<string, unknown>;
};

export type CreateCanonicalWorkResult =
  | { ok: true; work_id: string; tenant_id: string; status: string }
  | { ok: false; error: string; status: number };

function principalFromAuthorization(authorization: string | null): string {
  if (!authorization?.startsWith("Bearer ")) return "";
  const token = authorization.slice(7).trim();
  const parts = token.split(".");
  if (parts.length < 2) return "";
  try {
    const padded = parts[1].replace(/-/g, "+").replace(/_/g, "/");
    const json = atob(padded);
    const payload = JSON.parse(json) as { sub?: unknown };
    return typeof payload.sub === "string" ? payload.sub.trim() : "";
  } catch {
    return "";
  }
}

function gatewayOrigin(): string {
  return (
    process.env.IW_GATEWAY_URL ||
    process.env.GATEWAY_URL ||
    process.env.NEXT_PUBLIC_IW_API_URL ||
    "http://localhost:8786"
  );
}

export async function createCanonicalWorkRecord(
  authorization: string | null,
  input: CreateCanonicalWorkInput
): Promise<CreateCanonicalWorkResult> {
  const title = input.title.trim();
  if (!title) {
    return { ok: false, error: "title_required", status: 400 };
  }

  if (resolveWorkWriteMode() === "patch") {
    return { ok: false, error: "work_create_requires_canonical_pipeline", status: 501 };
  }

  const origin = gatewayOrigin();
  const uiStatus = input.status ?? "todo";
  const spineStatus = mapTaskStatusToSpineStatus(uiStatus);

  try {
    const ownerId = principalFromAuthorization(authorization);
    if (!ownerId) {
      return { ok: false, error: "unauthorized", status: 401 };
    }

    const tenantProbe = await fetchSpineTenantId(origin, authorization);
    if (tenantProbe.status === 401) {
      return { ok: false, error: "unauthorized", status: 401 };
    }
    if (tenantProbe.status === 403 || !tenantProbe.tenantId) {
      return { ok: false, error: "tenant_required", status: 403 };
    }

    const workId = newWorkId();
    const canonical = buildCanonicalWorkFromSpineRow(
      {
        work_id: workId,
        title,
        objective: input.objective?.trim() || title,
        work_type: "task",
        owner_id: ownerId,
        initiator: "workbench",
        current_holder: ownerId,
        priority: input.priority ?? "medium",
        department: input.department,
        status: spineStatus,
        metadata: input.metadata,
        context_contract: input.context_contract,
      },
      tenantProbe.tenantId,
      spineStatus
    );

    if (!canonical) {
      return { ok: false, error: "work_payload_invalid", status: 500 };
    }

    const res = await postCanonicalWorkToPipeline(
      origin,
      authorization,
      tenantProbe.tenantId,
      canonical
    );
    if (res.status === 403) {
      return { ok: false, error: "projection_not_authorized", status: 403 };
    }
    if (!res.ok) {
      return { ok: false, error: "pipeline_work_create_failed", status: res.status === 503 ? 503 : 502 };
    }

    return { ok: true, work_id: workId, tenant_id: tenantProbe.tenantId, status: spineStatus };
  } catch {
    return { ok: false, error: "gateway_unreachable", status: 502 };
  }
}
