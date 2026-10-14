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

/**
 * True when Govern → Hermes closure reached a verified/reconciled effect.
 * Execution alone (e.g. status `executed`) is never sufficient — acknowledged ≠ reconciled.
 */
export function isGovernedWorkbenchClosureComplete(
  body: WorkbenchApproveResponse | null | undefined
): boolean {
  if (!body) return false;
  if (body.reconciled === true) return true;
  if (body.status === "reconciled") return true;

  const reconciliationState = body.governed?.reconciliation_state;
  if (reconciliationState === "reconciled" || reconciliationState === "promoted") {
    return true;
  }

  const vState = body.verification?.state;
  if (vState === "reconciled" || vState === "promoted") {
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
  const resolved = resolveRegisteredCapability(capabilityId) ?? capabilityId.trim();
  return apiFetch<WorkbenchInvokeResponse>(
    `/api/v1/workbench/capabilities/${encodeURIComponent(resolved)}/invoke`,
    {
      method: "POST",
      headers: workbenchTraceHeaders(),
      body: { input: invokeInputForCapability(resolved, input) },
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

/** Server-owned manifest capability IDs that the Gateway can resolve & execute. */
export const REGISTERED_WORKBENCH_CAPABILITIES: ReadonlySet<string> = new Set([
  "salesforce.account.update",
  "spine.proof.echo",
  "slack.message.send",
  "gmail.message.send",
  "google-calendar.event.create",
  "jira.issue.create",
]);

/**
 * Semantic and template-action aliases mapped to server-owned Workbench capability IDs.
 * Aligns with packages/workbench-config/src/template-action-capabilities.ts and
 * services/gateway/src/workbench-capabilities.ts WORKBENCH_SEMANTIC_CAPABILITY.
 */
export const SEMANTIC_TO_WORKBENCH_CAPABILITY: Readonly<Record<string, string>> = Object.freeze({
  "crm.account.update": "salesforce.account.update",
  "spine.proof.echo": "spine.proof.echo",
  "email.send": "gmail.message.send",
  "crm.task.create": "jira.issue.create",
  "close-deal": "salesforce.account.update",
  "escalate-risk": "salesforce.account.update",
  "launch-campaign": "slack.message.send",
  "update-status": "jira.issue.create",
  "mark-won": "salesforce.account.update",
});

/**
 * Resolves an action reference to a server-owned, activated capability ID.
 * Returns null for any unregistered or synthesized ID (unknown capabilities fail closed).
 */
export function resolveRegisteredCapability(
  rawId: string | null | undefined
): string | null {
  if (!rawId || typeof rawId !== "string") return null;
  const trimmed = rawId.trim();
  if (REGISTERED_WORKBENCH_CAPABILITIES.has(trimmed)) return trimmed;
  if (SEMANTIC_TO_WORKBENCH_CAPABILITY[trimmed]) {
    return SEMANTIC_TO_WORKBENCH_CAPABILITY[trimmed];
  }
  return null;
}

export function invokeInputForCapability(
  capabilityId: string,
  base: Record<string, unknown>
): Record<string, unknown> {
  const resolved = resolveRegisteredCapability(capabilityId) ?? capabilityId;

  if (resolved === "salesforce.account.update") {
    return {
      name: (base.name as string) || (base.title as string) || (base.recordId as string) || "Account Update",
      industry: (base.industry as string) ?? "Technology",
      description: (base.description as string) || (base.summary as string) || undefined,
    };
  }

  if (resolved === "spine.proof.echo") {
    return {
      message: (base.message as string) ?? workbenchProofCorrelationId("work-ui"),
    };
  }

  if (resolved === "slack.message.send") {
    return {
      channel: (base.channel as string) || "general",
      text: (base.text as string) || (base.message as string) || (base.title as string) || "Operational notification",
    };
  }

  if (resolved === "gmail.message.send") {
    const to = Array.isArray(base.to) && base.to.length > 0
      ? (base.to as string[])
      : typeof base.to === "string" && base.to.includes("@")
        ? [base.to]
        : ["ops@spineworkspace.com"];
    return {
      to,
      subject: (base.subject as string) || (base.title as string) || "Operational correspondence",
      body: (base.body as string) || (base.message as string) || (base.summary as string) || "Workbench update",
    };
  }

  if (resolved === "jira.issue.create") {
    return {
      projectKey: (base.projectKey as string) || "OPS",
      summary: (base.summary as string) || (base.title as string) || "Operational task",
      description: (base.description as string) || (base.body as string) || undefined,
      issueType: (base.issueType as "Task" | "Bug" | "Story") || "Task",
    };
  }

  if (resolved === "google-calendar.event.create") {
    const now = new Date();
    const oneHourLater = new Date(now.getTime() + 60 * 60 * 1000);
    return {
      summary: (base.summary as string) || (base.title as string) || "Scheduled follow-up",
      start: (base.start as string) || now.toISOString(),
      end: (base.end as string) || oneHourLater.toISOString(),
      description: (base.description as string) || undefined,
    };
  }

  return base;
}
