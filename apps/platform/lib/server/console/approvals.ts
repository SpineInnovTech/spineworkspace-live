import "server-only";

import { asRecord, gatewayBase } from "@/lib/server/board/upstream";
import { getGatewaySessionCredential } from "@/lib/server/session";
import type { Viewer } from "@/lib/server/viewer";

export interface ApprovalWorkReference {
  grantId: string;
  planId: string;
  workId: string;
}

type Approval = { issuedAt: string; expiresAt: string } & (
  | { kind: "workspace"; capabilityId: string; planId: string; risk: string }
  | { kind: "personal_hubspot"; work?: ApprovalWorkReference }
);
type QueueResult =
  | { state: "ready"; approvals: Approval[]; truncated: boolean }
  | { state: "denied" | "unbound" | "unavailable" };

function parseApproval(value: unknown): Approval | null {
  const row = asRecord(value);
  if (typeof row?.issuedAt !== "string" || !Number.isFinite(Date.parse(row.issuedAt)) ||
      typeof row.expiresAt !== "string" || !Number.isFinite(Date.parse(row.expiresAt))) return null;
  const { issuedAt, expiresAt } = row;
  if (row.kind === "personal_hubspot") {
    const work = asRecord(row.work);
    if (typeof work?.grantId === "string" && /^[a-f0-9-]{36}$/.test(work.grantId) &&
        typeof work.planId === "string" && /^xpl_[\w-]{1,150}$/.test(work.planId) &&
        typeof work.workId === "string" && work.workId.trim() && work.workId.length <= 240) {
      return { kind: row.kind, issuedAt, expiresAt, work: { grantId: work.grantId, planId: work.planId, workId: work.workId } };
    }
    return { kind: row.kind, issuedAt, expiresAt };
  }
  if (row.kind !== "workspace" || typeof row.planId !== "string" || typeof row.capabilityId !== "string" || typeof row.risk !== "string") return null;
  return { kind: row.kind, issuedAt, expiresAt, capabilityId: row.capabilityId, planId: row.planId, risk: row.risk };
}

export async function readApprovalQueue(viewer: Viewer): Promise<QueueResult> {
  if (viewer.profile !== "admin") return { state: "denied" };
  const base = gatewayBase() || process.env.GATEWAY_URL?.trim().replace(/\/+$/, "");
  if (!base) return { state: "unbound" };
  try {
    const credential = await getGatewaySessionCredential();
    if (!credential) return { state: "denied" };
    const response = await fetch(`${base}/api/v1/govern/approvals`, {
      headers: { authorization: `Bearer ${credential}`, "x-tenant-id": viewer.tenantId, accept: "application/json" },
      cache: "no-store",
      redirect: "error",
      signal: AbortSignal.timeout(8_000),
    });
    if (response.status === 401 || response.status === 403) return { state: "denied" };
    if (!response.ok) return { state: "unavailable" };
    const result = asRecord(await response.json());
    const scope = asRecord(result?.scope);
    if (scope?.tenantId !== viewer.tenantId || scope.workspaceId !== viewer.workspaceId ||
        !Array.isArray(result?.approvals) || result.approvals.length > 50 || typeof result.truncated !== "boolean") {
      return { state: "unavailable" };
    }
    const approvals: Approval[] = [];
    for (const value of result.approvals) {
      const row = parseApproval(value);
      if (!row) return { state: "unavailable" };
      approvals.push(row);
    }
    return { state: "ready", approvals, truncated: result.truncated };
  } catch {
    return { state: "unavailable" };
  }
}
