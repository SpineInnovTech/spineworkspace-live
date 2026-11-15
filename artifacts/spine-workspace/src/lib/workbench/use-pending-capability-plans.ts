"use client";

import { useCallback, useEffect, useState } from "react";
import { apiFetch } from "@/lib/api-client";
import type { WorkbenchPlanDetails } from "./governed-capability-flow";

export interface PendingPlanScope {
  tenantId: string;
  workspaceId: string;
  principalId: string;
  capabilityId: string;
  viewId: string;
  entityId?: string;
}
export type PendingCapabilityPlan = Omit<WorkbenchPlanDetails, "status"> & {
  status: "pending_approval" | "verification_pending";
  canApprove: boolean;
  canCancel?: boolean;
};
type PendingState = {
  key: string;
  state: "loading" | "ready" | "error";
  plans: PendingCapabilityPlan[];
  truncated: boolean;
};

/** Persisted authority is always re-read; approval tokens and action inputs are never cached locally. */
async function readPendingCapabilityPage(scope: PendingPlanScope, signal?: AbortSignal, cursor?: string) {
  const query = new URLSearchParams({ capabilityId: scope.capabilityId, viewId: scope.viewId });
  if (scope.entityId) query.set("entityId", scope.entityId);
  if (cursor) query.set("cursor", cursor);
  const response = await apiFetch<{
    scope?: Partial<PendingPlanScope>;
    activeContext?: { viewId?: string; entityId?: string };
    plans?: PendingCapabilityPlan[];
    truncated?: boolean;
    nextCursor?: string | null;
  }>(`/api/v1/workbench/capability-plans?${query}`, { method: "GET", cache: "no-store", signal });
  if (!response || !response.scope ||
      ["tenantId", "workspaceId", "principalId"].some((key) => response.scope?.[key as keyof PendingPlanScope] !== scope[key as keyof PendingPlanScope]) ||
      response.activeContext?.viewId !== scope.viewId ||
      (scope.entityId && response.activeContext?.entityId !== scope.entityId) ||
      !Array.isArray(response.plans) || typeof response.truncated !== "boolean") {
    throw new Error("Saved action authority is unavailable");
  }
  const ids = new Set<string>();
  for (const plan of response.plans) {
    if (!plan || typeof plan.id !== "string" || !plan.id || ids.has(plan.id) ||
        plan.capabilityId !== scope.capabilityId ||
        !["pending_approval", "verification_pending"].includes(plan.status) ||
        typeof plan.canApprove !== "boolean" ||
        (plan.canCancel !== undefined && typeof plan.canCancel !== "boolean") ||
        (plan.status === "verification_pending" && plan.canCancel === true) ||
        (plan.status === "verification_pending" && plan.canApprove) ||
        !plan.review || typeof plan.review !== "object" || Array.isArray(plan.review) ||
        plan.context?.viewId !== scope.viewId ||
        (scope.entityId && plan.context?.entityId !== scope.entityId) ||
        (plan.status === "pending_approval" && (!plan.expiresAt || !Number.isFinite(Date.parse(plan.expiresAt)) || Date.parse(plan.expiresAt) <= Date.now()))) {
      throw new Error("Saved action could not be verified");
    }
    ids.add(plan.id);
  }
  if (response.truncated && (typeof response.nextCursor !== "string" || !response.nextCursor || response.nextCursor.length > 1024)) {
    throw new Error("Saved action history could not be continued");
  }
  return { plans: response.plans, nextCursor: response.truncated ? response.nextCursor! : null };
}

export async function readPendingCapabilityPlans(scope: PendingPlanScope, signal?: AbortSignal) {
  const plans: PendingCapabilityPlan[] = [];
  const ids = new Set<string>(), cursors = new Set<string>();
  let cursor: string | undefined;
  // Bound a refresh while retaining an explicit error if unusually large history
  // cannot be fully checked. Never turn an incomplete scan into an empty list.
  for (let page = 0; page < 100; page++) {
    if (signal?.aborted) throw new Error("Saved action refresh aborted");
    const response = await readPendingCapabilityPage(scope, signal, cursor);
    for (const plan of response.plans) {
      if (ids.has(plan.id)) throw new Error("Saved action history changed during refresh");
      ids.add(plan.id); plans.push(plan);
    }
    if (!response.nextCursor) return { plans, truncated: false };
    if (plans.length > 50) return { plans, truncated: true };
    if (cursors.has(response.nextCursor)) throw new Error("Saved action history could not be continued");
    cursors.add(response.nextCursor); cursor = response.nextCursor;
  }
  throw new Error("Saved action history exceeds the refresh limit");
}

export function usePendingCapabilityPlans(scope: PendingPlanScope | null, pauseRefresh = false, hasLocalPlan = false) {
  const { tenantId, workspaceId, principalId, capabilityId, viewId, entityId } = scope ?? {};
  const key = JSON.stringify([tenantId, workspaceId, principalId, capabilityId, viewId, entityId]);
  const [generation, setGeneration] = useState(0);
  const [value, setValue] = useState<PendingState>({ key, state: "loading", plans: [], truncated: false });
  const refresh = useCallback(() => setGeneration((value) => value + 1), []);
  useEffect(() => {
    const controller = new AbortController();
    setValue({ key, state: "loading", plans: [], truncated: false });
    if (!tenantId || !workspaceId || !principalId || !viewId || capabilityId === undefined) {
      setValue({ key, state: "error", plans: [], truncated: false });
      return () => controller.abort();
    }
    const currentScope = { tenantId, workspaceId, principalId, capabilityId, viewId, entityId };
    readPendingCapabilityPlans(currentScope, controller.signal).then((result) => {
      if (!controller.signal.aborted) setValue({ key, state: "ready", ...result });
    }).catch(() => {
      if (!controller.signal.aborted) setValue({ key, state: "error", plans: [], truncated: false });
    });
    return () => controller.abort();
  }, [key, generation, tenantId, workspaceId, principalId, capabilityId, viewId, entityId]);
  useEffect(() => {
    if (pauseRefresh) return;
    const visible = () => { if (document.visibilityState === "visible") refresh(); };
    window.addEventListener("focus", refresh);
    document.addEventListener("visibilitychange", visible);
    // A newly prepared plan is persisted by the server before it appears in
    // this hook's next read. Keep its review current too, without interrupting
    // input entry or approval submission while refresh is paused.
    const timer = value.plans.length || hasLocalPlan ? window.setInterval(visible, 30_000) : undefined;
    return () => {
      window.removeEventListener("focus", refresh);
      document.removeEventListener("visibilitychange", visible);
      if (timer !== undefined) window.clearInterval(timer);
    };
  }, [refresh, pauseRefresh, value.plans.length, hasLocalPlan]);
  return { ...(value.key === key ? value : { state: "loading" as const, plans: [], truncated: false }), refresh };
}
