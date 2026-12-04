"use client";

import useSWR from "swr";
import { BOARD_SCOPE_HEADER } from "./board-scope";

export type WorkspaceApproval = {
  kind: "workspace";
  capabilityId: string;
  planId: string;
  risk: string;
  issuedAt: string;
  expiresAt: string;
};

export type PersonalHubspotApproval = {
  kind: "personal_hubspot";
  issuedAt: string;
  expiresAt: string;
  work?: { grantId: string; planId: string; workId: string };
};

export type ApprovalQueueResult =
  | { state: "ready"; approvals: Array<WorkspaceApproval | PersonalHubspotApproval>; truncated: boolean }
  | { state: "denied" | "unbound" | "unavailable" };

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}

/** Maps the Console BFF response to a queue state; unknown shapes are unavailable, not silent success. */
export function parseApprovalQueueResponse(status: number, body: unknown): ApprovalQueueResult {
  if (!isRecord(body)) {
    if (status === 401 || status === 403 || status === 409) return { state: "denied" };
    return { state: "unavailable" };
  }

  const state = body.state;
  if (state === "denied" || state === "unbound" || state === "unavailable") {
    return { state };
  }

  if (state === "ready") {
    if (!Array.isArray(body.approvals) || typeof body.truncated !== "boolean") {
      return { state: "unavailable" };
    }
    return {
      state: "ready",
      approvals: body.approvals as Array<WorkspaceApproval | PersonalHubspotApproval>,
      truncated: body.truncated,
    };
  }

  if (status === 401 || status === 403 || status === 409) return { state: "denied" };
  if (status === 503 && body.error === "approval_queue_unbound") return { state: "unbound" };
  if (body.error === "authentication_required" || body.error === "workspace_approval_read_forbidden") {
    return { state: "denied" };
  }
  return { state: "unavailable" };
}

async function fetchApprovalQueue(scope: string): Promise<ApprovalQueueResult> {
  const response = await fetch("/api/v1/govern/approvals", {
    credentials: "include",
    cache: "no-store",
    headers: { [BOARD_SCOPE_HEADER]: scope },
  });
  let body: unknown = null;
  try {
    body = await response.json();
  } catch {
    body = null;
  }
  return parseApprovalQueueResponse(response.status, body);
}

export function useApprovalQueue(scope: string | null) {
  return useSWR(
    scope ? (["govern-approval-queue", scope] as const) : null,
    ([, key]: readonly ["govern-approval-queue", string]) => fetchApprovalQueue(key),
    { shouldRetryOnError: false, revalidateOnFocus: true }
  );
}