/**
 * Gateway helpers for canonical Work writes (Pipeline POST) and legacy spine PATCH.
 */

import type { CanonicalWorkPayload } from "./spine-work-canonical";

export type WorkWriteMode = "canonical" | "patch";

export function resolveWorkWriteMode(): WorkWriteMode {
  const raw = (process.env.IW_WORK_WRITE_MODE ?? "canonical").toLowerCase();
  return raw === "patch" ? "patch" : "canonical";
}

const DEFAULT_TENANT = process.env.NEXT_PUBLIC_TENANT_ID || "iw-customer-zero";
const DEFAULT_OWNER =
  process.env.CUSTOMER_ZERO_WORK_OWNER_ID || process.env.NEXT_PUBLIC_DEMO_OWNER_ID || "principal-demo";

export async function fetchSpineTenantId(
  origin: string,
  authorization: string | null
): Promise<{ tenantId: string; status: number }> {
  const url = `${origin}/api/v1/spine/work?limit=1`;
  const res = await fetch(url, {
    method: "GET",
    cache: "no-store",
    headers: {
      "Content-Type": "application/json",
      ...(authorization ? { Authorization: authorization } : {}),
    },
    signal: AbortSignal.timeout(10_000),
  });
  if (!res.ok) {
    return { tenantId: DEFAULT_TENANT, status: res.status };
  }
  const body = (await res.json()) as { tenant_id?: string };
  return {
    tenantId: typeof body.tenant_id === "string" ? body.tenant_id : DEFAULT_TENANT,
    status: 200,
  };
}

export function newWorkId(): string {
  return `work-${crypto.randomUUID()}`;
}

export { DEFAULT_OWNER as defaultWorkOwnerId };

export async function fetchSpineWorkRow(
  origin: string,
  workId: string,
  authorization: string | null
): Promise<{ row: Record<string, unknown> | null; tenantId: string; status: number }> {
  const url = `${origin}/api/v1/spine/work?limit=100`;
  const res = await fetch(url, {
    method: "GET",
    cache: "no-store",
    headers: {
      "Content-Type": "application/json",
      ...(authorization ? { Authorization: authorization } : {}),
    },
    signal: AbortSignal.timeout(10_000),
  });
  if (!res.ok) {
    return { row: null, tenantId: DEFAULT_TENANT, status: res.status };
  }
  const body = (await res.json()) as { data?: unknown; tenant_id?: string };
  const tenantId = typeof body.tenant_id === "string" ? body.tenant_id : DEFAULT_TENANT;
  const rows = Array.isArray(body.data) ? (body.data as Record<string, unknown>[]) : [];
  const row =
    rows.find((r) => r.work_id === workId || r.id === workId) ?? null;
  return { row, tenantId, status: 200 };
}

export async function postCanonicalWorkToPipeline(
  origin: string,
  authorization: string | null,
  tenantId: string,
  work: CanonicalWorkPayload
): Promise<Response> {
  const url = `${origin}/api/v1/pipeline/v1/spine/work`;
  return fetch(url, {
    method: "POST",
    cache: "no-store",
    headers: {
      "Content-Type": "application/json",
      "x-tenant-id": tenantId,
      ...(authorization ? { Authorization: authorization } : {}),
    },
    body: JSON.stringify({ work }),
    signal: AbortSignal.timeout(15_000),
  });
}

export async function patchSpineWorkLegacy(
  origin: string,
  authorization: string | null,
  workId: string,
  spineStatus: string
): Promise<Response> {
  const url = `${origin}/api/v1/spine/work/${encodeURIComponent(workId)}`;
  return fetch(url, {
    method: "PATCH",
    cache: "no-store",
    headers: {
      "Content-Type": "application/json",
      ...(authorization ? { Authorization: authorization } : {}),
    },
    body: JSON.stringify({ status: spineStatus }),
    signal: AbortSignal.timeout(10_000),
  });
}
