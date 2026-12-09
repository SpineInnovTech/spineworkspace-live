import "server-only";

import { approvalQueueStateForStatus, parseApprovalQueue, type ApprovalQueueResult } from "@spineworkspace/contracts";

import { gatewayBase } from "@/lib/server/board/upstream";
import { correlationIdFor } from "@/lib/server/platform-api";
import { getGatewaySessionCredential } from "@/lib/server/session";

type ApprovalQueueReader = {
  tenantId: string;
  workspaceId: string;
  profile: string;
  via: "session" | "api-key";
};

export async function readApprovalQueue(
  viewer: ApprovalQueueReader,
  request?: Request
): Promise<ApprovalQueueResult> {
  if (viewer.via !== "session" || viewer.profile !== "admin") return { state: "denied" };
  const base = gatewayBase() || process.env.GATEWAY_URL?.trim().replace(/\/+$/, "");
  if (!base) return { state: "unbound" };
  try {
    const credential = await getGatewaySessionCredential(request);
    const authorization = credential
      ? `Bearer ${credential}`
      : null;
    if (!authorization?.startsWith("Bearer ")) return { state: "denied" };
    const response = await fetch(`${base}/api/v1/govern/approvals`, {
      headers: {
        authorization,
        "x-tenant-id": viewer.tenantId,
        "x-expected-workspace-id": viewer.workspaceId,
        accept: "application/json",
        ...(request ? { "x-correlation-id": correlationIdFor(request) } : {}),
      },
      cache: "no-store",
      redirect: "manual",
      signal: AbortSignal.timeout(8_000),
    });
    const refused = approvalQueueStateForStatus(response.status);
    if (refused) return { state: refused };
    // Parsing lives in @spineworkspace/contracts so every application reads the queue the same way.
    const queue = parseApprovalQueue(await response.json(), viewer);
    return queue ? { state: "ready", ...queue } : { state: "unavailable" };
  } catch {
    return { state: "unavailable" };
  }
}
