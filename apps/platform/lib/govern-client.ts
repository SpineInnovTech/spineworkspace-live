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

async function fetchApprovalQueue(scope: string): Promise<ApprovalQueueResult> {
  const response = await fetch("/api/v1/govern/approvals", {
    credentials: "include",
    cache: "no-store",
    headers: { [BOARD_SCOPE_HEADER]: scope },
  });
  return (await response.json()) as ApprovalQueueResult;
}

export function useApprovalQueue(scope: string | null) {
  return useSWR(
    scope ? (["govern-approval-queue", scope] as const) : null,
    ([, key]: readonly ["govern-approval-queue", string]) => fetchApprovalQueue(key),
    { shouldRetryOnError: false, revalidateOnFocus: true }
  );
}