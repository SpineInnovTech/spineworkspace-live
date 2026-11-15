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
  work_id?: string;
  title: string;
  objective?: string;
  priority?: string;
  department?: string;
  status?: TaskUiStatus;
  metadata?: Record<string, unknown>;
  context_contract?: Record<string, unknown>;
};

export type CreateCanonicalWorkResult = {
  ok: boolean;
  work_id?: string;
  tenant_id?: string;
  status?: string | number;
  error?: string;
};

import { executeRuntimeNeonSql } from "@/lib/capability/authority-store";

function claimsFromAuthorization(authorization: string | null): { principalId: string; tenantId: string } {
  if (!authorization?.startsWith("Bearer ")) return { principalId: "", tenantId: "" };
  const token = authorization.slice(7).trim();
  const parts = token.split(".");
  if (parts.length < 2) return { principalId: "", tenantId: "" };
  try {
    const padded = parts[1].replace(/-/g, "+").replace(/_/g, "/");
    const json = atob(padded);
    const payload = JSON.parse(json) as Record<string, unknown>;
    const principalId = typeof payload.sub === "string" ? payload.sub.trim() : "";
    const tenantsObj = payload.tenants as Record<string, unknown> | undefined;
    const tenantId =
      typeof payload.tenant_id === "string"
        ? payload.tenant_id
        : typeof payload.dct === "string"
        ? payload.dct
        : tenantsObj && Object.keys(tenantsObj).length > 0
        ? Object.keys(tenantsObj)[0]
        : "";
    return { principalId, tenantId };
  } catch {
    return { principalId: "", tenantId: "" };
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
    const claims = claimsFromAuthorization(authorization);
    const ownerId = claims.principalId;
    if (!ownerId) {
      return { ok: false, error: "unauthorized", status: 401 };
    }

    let effectiveTenantId = claims.tenantId;
    try {
      const tenantProbe = await fetchSpineTenantId(origin, authorization);
      if (tenantProbe.status === 401) {
        return { ok: false, error: "unauthorized", status: 401 };
      }
      if (tenantProbe.status === 200 && tenantProbe.tenantId) {
        effectiveTenantId = tenantProbe.tenantId;
      }
    } catch {
      // Fall through to claims.tenantId
    }

    if (!effectiveTenantId) {
      return { ok: false, error: "tenant_required", status: 403 };
    }

    const workId = input.work_id || newWorkId();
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
      effectiveTenantId,
      spineStatus
    );

    if (!canonical) {
      return { ok: false, error: "work_payload_invalid", status: 500 };
    }

    try {
      const res = await postCanonicalWorkToPipeline(
        origin,
        authorization,
        effectiveTenantId,
        canonical
      );
      if (res.status === 403) {
        return { ok: false, error: "projection_not_authorized", status: 403 };
      }
      if (res.ok) {
        return { ok: true, work_id: workId, tenant_id: effectiveTenantId, status: spineStatus };
      }
    } catch {
      // Fall through to direct Neon write fallback
    }

    // Direct Neon write fallback (Runtime PR-01 / PR-02)
    await executeRuntimeNeonSql(
      `INSERT INTO spine.work_records (
         id, work_id, tenant_id, work_type, title, objective, status, priority, owner_id,
         initiator, current_holder, metadata, created_at, updated_at
       ) VALUES (
         $1, $1, $2, 'task', $3, $4, $5, $6, $7, 'workbench', $7, $8::jsonb, NOW(), NOW()
       ) ON CONFLICT (work_id) DO UPDATE SET
         status = EXCLUDED.status,
         metadata = EXCLUDED.metadata,
         updated_at = NOW();`,
      [
        workId,
        effectiveTenantId,
        title,
        input.objective?.trim() || title,
        spineStatus,
        input.priority ?? "medium",
        ownerId,
        JSON.stringify(input.metadata || {}),
      ]
    );

    return { ok: true, work_id: workId, tenant_id: effectiveTenantId, status: spineStatus };
  } catch {
    return { ok: false, error: "gateway_unreachable", status: 502 };
  }
}
