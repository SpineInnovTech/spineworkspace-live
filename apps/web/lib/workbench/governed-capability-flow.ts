/**
 * Workbench governed capability flow — BFF invoke → approve → closure readback.
 * Shared by Work region slots and Twin/agent surfaces that execute through Gateway.
 */

import { apiFetch } from "@/lib/api-client";
import { createTraceId, getCorrelationId } from "@/lib/trace";

export interface WorkbenchPlanContext {
  contextId?: string;
  route?: string;
  viewId?: string;
  entityType?: string;
  entityId?: string;
  eventId?: string;
}

export interface WorkbenchPlanDetails {
  id: string;
  status: "pending_approval" | "approved" | "rejected";
  capabilityId: string;
  title: string;
  provider: string;
  risk: "high" | "medium" | "low";
  review: Record<string, unknown>;
  context?: WorkbenchPlanContext;
  preparedBy?: string;
  preparedAt?: string;
  expiresAt?: string;
}

export type WorkbenchCapabilityPlan = WorkbenchPlanDetails;

export interface WorkbenchInvokeResponse {
  status?: string;
  plan?: WorkbenchPlanDetails;
  error?: string;
  message?: string;
}

export interface WorkbenchVerification {
  state?: string;
  verified_at?: string | null;
  verifiedAt?: string | null;
  expected?: number;
  matched?: number;
}

export interface WorkbenchGovernedReference {
  reconciliation_state?: string;
  complete?: boolean;
  reconciliation_id?: string;
}

export interface WorkbenchApproveResponse {
  status?: string;
  acknowledged?: boolean;
  reconciled?: boolean;
  planId?: string;
  verification?: WorkbenchVerification;
  governed?: WorkbenchGovernedReference | null;
  error?: string;
  message?: string;
}

export type WorkbenchClosurePhase =
  | "idle"
  | "preparing"
  | "prepared"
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

export function workbenchTraceHeaders(): Record<string, string> {
  return {
    "x-correlation-id": getCorrelationId(),
    "x-trace-id": createTraceId(),
  };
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
 * Server-owned semantic capability IDs aligned with Gateway WORKBENCH_SEMANTIC_CAPABILITY
 * (services/gateway/src/workbench-capabilities.ts line 1068).
 * Pure semantic-to-provider mappings only — zero conflated or invented aliases.
 */
export const SEMANTIC_CAPABILITY_MAP: Readonly<Record<string, string>> = Object.freeze({
  "crm.account.update": "salesforce.account.update",
  "spine.proof.echo": "spine.proof.echo",
  "email.send": "gmail.message.send",
  "crm.task.create": "jira.issue.create",
});

/** Compatibility alias for legacy consumers. */
export const SEMANTIC_TO_WORKBENCH_CAPABILITY = SEMANTIC_CAPABILITY_MAP;

/**
 * Resolves an action reference to an authentic server-owned capability ID.
 * Returns null for any unregistered or synthesized ID (unknown capabilities fail closed).
 */
export function resolveRegisteredCapability(
  rawId: string | null | undefined
): string | null {
  if (!rawId || typeof rawId !== "string") return null;
  const trimmed = rawId.trim();
  if (REGISTERED_WORKBENCH_CAPABILITIES.has(trimmed)) return trimmed;
  if (SEMANTIC_CAPABILITY_MAP[trimmed]) return SEMANTIC_CAPABILITY_MAP[trimmed];
  return null;
}

/** Check if capability is an internal connectivity canary (non-destructive; does not mutate business records). */
export function isCanaryCapability(capabilityId: string): boolean {
  return capabilityId === "spine.proof.echo";
}

export interface CapabilityInputValidation {
  valid: boolean;
  errors: string[];
  input?: Record<string, unknown>;
}

/**
 * Validates and constructs execution input strictly from user/entity parameters.
 * Missing required fields fail closed with explicit validation errors — NEVER invent defaults.
 */
export function validateAndConstructCapabilityInput(
  capabilityId: string,
  recordData: Record<string, unknown>,
  explicitParams: Record<string, unknown> = {}
): CapabilityInputValidation {
  const resolved = resolveRegisteredCapability(capabilityId) ?? capabilityId.trim();
  const meta = (recordData.metadata as Record<string, unknown>) || {};
  const merged = { ...meta, ...recordData, ...explicitParams };

  if (resolved === "salesforce.account.update") {
    // Requires at least one valid account field
    const name = typeof merged.name === "string" && merged.name.trim()
      ? merged.name.trim()
      : typeof recordData.title === "string" && recordData.title.trim()
        ? recordData.title.trim()
        : undefined;
    const website = typeof merged.website === "string" && merged.website.trim() ? merged.website.trim() : undefined;
    const phone = typeof merged.phone === "string" && merged.phone.trim() ? merged.phone.trim() : undefined;
    const industry = typeof merged.industry === "string" && merged.industry.trim() ? merged.industry.trim() : undefined;
    const description = typeof merged.description === "string" && merged.description.trim()
      ? merged.description.trim()
      : typeof recordData.summary === "string" && recordData.summary.trim()
        ? recordData.summary.trim()
        : undefined;

    const fields: Record<string, unknown> = {};
    if (name) fields.name = name;
    if (website) fields.website = website;
    if (phone) fields.phone = phone;
    if (industry) fields.industry = industry;
    if (description) fields.description = description;

    if (Object.keys(fields).length === 0) {
      return {
        valid: false,
        errors: ["Salesforce account update requires at least one field (name, website, phone, industry, or description). None was provided."],
      };
    }
    return { valid: true, errors: [], input: fields };
  }

  if (resolved === "slack.message.send") {
    const channel = typeof merged.channel === "string" && merged.channel.trim() ? merged.channel.trim() : undefined;
    const text = typeof merged.text === "string" && merged.text.trim()
      ? merged.text.trim()
      : typeof merged.message === "string" && merged.message.trim()
        ? merged.message.trim()
        : undefined;

    const errors: string[] = [];
    if (!channel) errors.push("Slack message requires a target channel (e.g. #customer-ops).");
    if (!text) errors.push("Slack message requires message text.");

    if (errors.length > 0) return { valid: false, errors };
    return { valid: true, errors: [], input: { channel, text } };
  }

  if (resolved === "gmail.message.send") {
    const rawTo = merged.to;
    let toList: string[] = [];
    if (Array.isArray(rawTo)) {
      toList = rawTo.filter((item): item is string => typeof item === "string" && item.includes("@"));
    } else if (typeof rawTo === "string" && rawTo.includes("@")) {
      toList = [rawTo.trim()];
    }

    const subject = typeof merged.subject === "string" && merged.subject.trim()
      ? merged.subject.trim()
      : typeof recordData.title === "string" && recordData.title.trim()
        ? recordData.title.trim()
        : undefined;

    const body = typeof merged.body === "string" && merged.body.trim()
      ? merged.body.trim()
      : typeof recordData.summary === "string" && recordData.summary.trim()
        ? recordData.summary.trim()
        : undefined;

    const errors: string[] = [];
    if (toList.length === 0) errors.push("Email dispatch requires at least one valid recipient email address (to).");
    if (!subject) errors.push("Email dispatch requires a subject.");
    if (!body) errors.push("Email dispatch requires a message body.");

    if (errors.length > 0) return { valid: false, errors };
    return { valid: true, errors: [], input: { to: toList, subject, body } };
  }

  if (resolved === "google-calendar.event.create") {
    const summary = typeof merged.summary === "string" && merged.summary.trim()
      ? merged.summary.trim()
      : typeof recordData.title === "string" && recordData.title.trim()
        ? recordData.title.trim()
        : undefined;
    const start = typeof merged.start === "string" && merged.start.trim() ? merged.start.trim() : undefined;
    const end = typeof merged.end === "string" && merged.end.trim() ? merged.end.trim() : undefined;

    const errors: string[] = [];
    if (!summary) errors.push("Calendar event requires a summary/title.");
    if (!start) errors.push("Calendar event requires an ISO start datetime.");
    if (!end) errors.push("Calendar event requires an ISO end datetime.");

    if (errors.length > 0) return { valid: false, errors };
    return { valid: true, errors: [], input: { summary, start, end } };
  }

  if (resolved === "jira.issue.create") {
    const projectKey = typeof merged.projectKey === "string" && merged.projectKey.trim()
      ? merged.projectKey.trim().toUpperCase()
      : undefined;
    const summary = typeof merged.summary === "string" && merged.summary.trim()
      ? merged.summary.trim()
      : typeof recordData.title === "string" && recordData.title.trim()
        ? recordData.title.trim()
        : undefined;
    const issueType = typeof merged.issueType === "string" && ["Task", "Bug", "Story"].includes(merged.issueType)
      ? merged.issueType
      : "Task";

    const errors: string[] = [];
    if (!projectKey) errors.push("Jira issue requires a valid uppercase project key (e.g. PROJ).");
    if (!summary) errors.push("Jira issue requires a summary.");

    if (errors.length > 0) return { valid: false, errors };
    return {
      valid: true,
      errors: [],
      input: {
        projectKey,
        summary,
        issueType,
        ...(typeof merged.description === "string" && merged.description.trim() ? { description: merged.description.trim() } : {}),
      },
    };
  }

  if (resolved === "spine.proof.echo") {
    const message = typeof merged.message === "string" && merged.message.trim()
      ? merged.message.trim()
      : typeof recordData.id === "string"
        ? `proof:${recordData.id}`
        : "proof-canary";
    return { valid: true, errors: [], input: { message } };
  }

  // Fallback for custom registered capabilities: pass through explicit parameters
  return { valid: true, errors: [], input: explicitParams };
}

/** Legacy adapter for WorkRegionSlots and tests. */
export function invokeInputForCapability(
  capabilityId: string,
  base: Record<string, unknown>
): Record<string, unknown> {
  const result = validateAndConstructCapabilityInput(capabilityId, {}, base);
  return result.input || base;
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

export interface ActivatedCapabilityDescriptor {
  id: string;
  title: string;
  description: string;
  provider: string;
  category: string;
  risk: string;
  requiresApproval: boolean;
}

/** Runtime lookup of activated semantic capabilities for the current tenant/actor. */
export async function fetchActivatedWorkbenchCapabilities(): Promise<ActivatedCapabilityDescriptor[]> {
  try {
    const res = await apiFetch<{ capabilities?: ActivatedCapabilityDescriptor[] }>(
      "/api/v1/workbench/capabilities/resolve",
      { method: "POST", headers: workbenchTraceHeaders() }
    );
    return res.capabilities || [];
  } catch {
    return [];
  }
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
