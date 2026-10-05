/**
 * Workbench governed capability flow — BFF invoke → approve → closure readback.
 * Shared by Work region slots and Twin/agent surfaces that execute through Gateway.
 */

import { apiFetch } from "@/lib/api-client";
import { createTraceId, getCorrelationId } from "@/lib/trace";

export type WorkbenchCapabilityPlan = {
  id?: string;
};

export type WorkbenchInvokeResponse = {
  status?: string;
  plan?: WorkbenchCapabilityPlan;
};

export type WorkbenchVerification = {
  state?: string;
  verified_at?: string | null;
  verifiedAt?: string | null;
  expected?: number;
  matched?: number;
};

export type WorkbenchGovernedReference = {
  reconciliation_state?: string;
  complete?: boolean;
  reconciliation_id?: string;
};

export type WorkbenchApproveResponse = {
  status?: string;
  acknowledged?: boolean;
  reconciled?: boolean;
  planId?: string;
  verification?: WorkbenchVerification;
  governed?: WorkbenchGovernedReference | null;
  error?: string;
  message?: string;
};

export type WorkbenchClosurePhase =
  | "idle"
  | "proposing"
  | "proposed"
  | "approving"
  | "acknowledged"
  | "reconciled"
  | "error";

/** True when Govern → Hermes closure is presentable (not falsely "complete"). */
export function isGovernedWorkbenchClosureComplete(
  body: WorkbenchApproveResponse | null | undefined
): boolean {
  if (!body) return false;
  if (body.reconciled === true) return true;
  if (body.status === "reconciled" || body.status === "executed") return true;
  const gov = body.governed;
  if (gov?.complete === true) return true;
  if (gov?.reconciliation_state === "reconciled" || gov?.reconciliation_state === "promoted") {
    return true;
  }
  const vState = body.verification?.state;
  if (vState === "reconciled" || vState === "promoted") return true;
  if (body.acknowledged === true && Boolean(body.verification?.verified_at ?? body.verification?.verifiedAt)) {
    return true;
  }
  return false;
}

export function workbenchProofCorrelationId(scope: string): string {
  return `workbench-live-proof:${Date.now()}:${scope}:${createTraceId().slice(-8)}`;
}

function workbenchTraceHeaders(): Record<string, string> {
  return {
    "x-correlation-id": getCorrelationId(),
    "x-trace-id": createTraceId(),
  };
}

export async function proposeWorkbenchCapability(
  capabilityId: string,
  input: Record<string, unknown>
): Promise<WorkbenchInvokeResponse> {
  return apiFetch<WorkbenchInvokeResponse>(
    `/api/v1/workbench/capabilities/${encodeURIComponent(capabilityId)}/invoke`,
    {
      method: "POST",
      headers: workbenchTraceHeaders(),
      body: { input },
    }
  );
}

export async function approveWorkbenchCapabilityPlan(
  planId: string
): Promise<WorkbenchApproveResponse> {
  return apiFetch<WorkbenchApproveResponse>(
    `/api/v1/workbench/capability-plans/${encodeURIComponent(planId)}/approve`,
    {
      method: "POST",
      headers: workbenchTraceHeaders(),
      body: { confirmation: "approve" },
    }
  );
}

export async function fetchGovernedLiveProofDiagnostics(planId: string): Promise<Record<string, unknown>> {
  return apiFetch<Record<string, unknown>>(
    `/api/v1/workbench/diagnostics/governed-live-proof?planId=${encodeURIComponent(planId)}`,
    { method: "GET", headers: workbenchTraceHeaders() }
  );
}

/** Client-side projection refresh after reconciliation (RSC re-fetch). */
export function refreshWorkProjectionSurface(router: { refresh: () => void }): void {
  router.refresh();
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent("iw:work-projection-refresh"));
  }
}

export function invokeInputForCapability(
  capabilityId: string,
  base: Record<string, unknown>
): Record<string, unknown> {
  if (capabilityId === "salesforce.account.update") {
    return { ...base, industry: base.industry ?? "Renewal" };
  }
  if (capabilityId === "spine.proof.echo") {
    return {
      ...base,
      message: base.message ?? workbenchProofCorrelationId("work-ui"),
    };
  }
  return base;
}
