import "server-only";
import { gatewayBase } from "@/lib/server/board/upstream";
import { correlationIdFor } from "@/lib/server/platform-api";
import { getGatewaySessionCredential } from "@/lib/server/session";
import {
  isApprovalPlanId,
  parseApprovalReview,
  type ApprovalPlanReview,
} from "@/lib/approval-review";

export type ApprovalReviewResult =
  | { state: "ready"; review: ApprovalPlanReview }
  | { state: "denied" | "unbound" | "unavailable" | "not_found" };

export async function readApprovalReview(
  viewer: { tenantId: string; workspaceId?: string; profile: string; via: "session" | "api-key" },
  planId: string,
  request?: Request
): Promise<ApprovalReviewResult> {
  if (viewer.via !== "session" || viewer.profile !== "admin" || !viewer.workspaceId)
    return { state: "denied" };
  if (!isApprovalPlanId(planId)) return { state: "not_found" };
  const base = gatewayBase() || process.env.GATEWAY_URL?.trim().replace(/\/+$/, "");
  if (!base) return { state: "unbound" };
  try {
    const credential = await getGatewaySessionCredential(request);
    if (!credential) return { state: "denied" };
    const response = await fetch(`${base}/api/v1/govern/approvals/${encodeURIComponent(planId)}`, {
      headers: {
        authorization: `Bearer ${credential}`,
        "x-tenant-id": viewer.tenantId,
        "x-expected-workspace-id": viewer.workspaceId,
        accept: "application/json",
        ...(request ? { "x-correlation-id": correlationIdFor(request) } : {}),
      },
      cache: "no-store",
      redirect: "manual",
      signal: AbortSignal.timeout(8_000),
    });
    if (response.status === 401 || response.status === 403) return { state: "denied" };
    if (response.status === 404) return { state: "not_found" };
    if (!response.ok) return { state: "unavailable" };
    const review = parseApprovalReview(await response.json(), {
      tenantId: viewer.tenantId,
      workspaceId: viewer.workspaceId,
      planId,
    });
    return review ? { state: "ready", review } : { state: "unavailable" };
  } catch {
    return { state: "unavailable" };
  }
}
