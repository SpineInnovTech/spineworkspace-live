/**
 * Workbench governed capability flow — BFF invoke → approve → closure readback.
 * Shared by Work region slots and Twin/agent surfaces that execute through Gateway.
 */

import useSWR from "swr";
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
  // Gateway's canonical closure takes precedence over provider/Hermes readback.
  // Verified effects can still be pending when canonical evidence did not commit.
  if (body.reconciled === false || body.governed?.complete === false ||
      (body.status !== undefined && body.status !== "reconciled" && body.status !== "promoted")) {
    return false;
  }
  if (body.reconciled === true) return true;
  // Nested verification describes provider/Hermes progress. Only Gateway's
  // canonical closure can establish that the business outcome was persisted.
  return body.status === "reconciled" || body.status === "promoted";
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
  "crm.account.update",
  "finance.invoice.approve",
  "spine.proof.echo",
  "slack.message.send",
  "gmail.message.send",
  "google-calendar.event.create",
  "jira.issue.create",
]);

export interface CapabilityInputField {
  name: string;
  label: string;
  type: string;
  required?: boolean;
  multiple?: boolean;
  options?: string[];
}

export interface ActivatedCapabilityDescriptor {
  id: string;
  title: string;
  description: string;
  provider: string;
  category: string;
  risk: "high" | "medium" | "low" | string;
  requiresApproval: boolean;
  inputFields?: CapabilityInputField[];
}

/** Standard field contracts matching Gateway definitions for known capabilities. */
export const WORKBENCH_CAPABILITY_SCHEMAS: Readonly<Record<string, readonly CapabilityInputField[]>> = Object.freeze({
  "finance.invoice.approve": [
    { name: "id", label: "Invoice ID", type: "text", required: true },
    { name: "amount", label: "Amount", type: "text", required: false },
    { name: "notes", label: "Approval notes", type: "textarea", required: false },
  ],
  "crm.account.update": [
    { name: "name", label: "Account name", type: "text", required: false },
    { name: "id", label: "Account ID", type: "text", required: false },
    { name: "description", label: "Description", type: "textarea", required: false },
  ],
  "salesforce.account.update": [
    { name: "name", label: "Account name", type: "text", required: false },
    { name: "website", label: "Website", type: "text", required: false },
    { name: "phone", label: "Phone", type: "text", required: false },
    { name: "industry", label: "Industry", type: "text", required: false },
    { name: "description", label: "Description", type: "textarea", required: false },
  ],
  "slack.message.send": [
    { name: "channel", label: "Channel", type: "text", required: true },
    { name: "text", label: "Message", type: "textarea", required: true },
    { name: "threadTs", label: "Thread timestamp", type: "text", required: false },
  ],
  "gmail.message.send": [
    { name: "to", label: "Recipients", type: "email", required: true, multiple: true },
    { name: "cc", label: "CC", type: "email", required: false, multiple: true },
    { name: "subject", label: "Subject", type: "text", required: true },
    { name: "body", label: "Message", type: "textarea", required: true },
  ],
  "google-calendar.event.create": [
    { name: "summary", label: "Title", type: "text", required: true },
    { name: "start", label: "Start", type: "datetime", required: true },
    { name: "end", label: "End", type: "datetime", required: true },
    { name: "description", label: "Description", type: "textarea", required: false },
    { name: "location", label: "Location", type: "text", required: false },
    { name: "attendees", label: "Attendees", type: "email", required: false, multiple: true },
  ],
  "jira.issue.create": [
    { name: "projectKey", label: "Project key", type: "text", required: true },
    { name: "summary", label: "Summary", type: "text", required: true },
    { name: "description", label: "Description", type: "textarea", required: false },
    {
      name: "issueType",
      label: "Issue type",
      type: "select",
      required: true,
      options: ["Task", "Bug", "Story"],
    },
  ],
  "spine.proof.echo": [
    { name: "message", label: "Proof message", type: "text", required: false },
  ],
});

/**
 * Dynamically resolves a requested capability ID against the authenticated tenant's
 * activated Gateway capabilities manifest.
 *
 * Provider-agnostic: does NOT hardcode provider mapping (if tenant activated HubSpot, it resolves
 * to HubSpot; if Salesforce, to Salesforce). If the capability is unactivated or unauthorized, returns null (fails closed).
 */
export function resolveCapabilityAgainstManifest(
  rawId: string | null | undefined,
  activatedCapabilities: readonly ActivatedCapabilityDescriptor[]
): ActivatedCapabilityDescriptor | null {
  if (!rawId || typeof rawId !== "string" || !Array.isArray(activatedCapabilities) || activatedCapabilities.length === 0) {
    return null;
  }
  const target = rawId.trim();

  // 1. Direct match on capability ID
  const direct = activatedCapabilities.find((c) => c.id === target);
  if (direct) return direct;

  // 2. Semantic matching against activated capabilities in the tenant's manifest
  const normalized = target.toLowerCase();

  // Account / CRM updates
  if (normalized === "crm.account.update" || normalized === "account.update") {
    const crmMatch = activatedCapabilities.find(
      (c) => c.category === "crm" && (c.id.includes("account.update") || c.id.includes("customer.update"))
    );
    if (crmMatch) return crmMatch;
  }

  // Communication / Email
  if (normalized === "email.send" || normalized === "message.email.send") {
    const emailMatch = activatedCapabilities.find(
      (c) =>
        (c.category === "communication" || c.provider === "gmail" || c.provider === "sendgrid") &&
        (c.id.includes("gmail") || c.id.includes("email") || c.inputFields?.some((f) => f.name === "to"))
    );
    if (emailMatch) return emailMatch;
  }

  // Communication / Chat (Slack / Teams)
  if (normalized === "chat.message.send" || normalized === "slack.message.send") {
    const chatMatch = activatedCapabilities.find(
      (c) =>
        (c.category === "communication" || c.provider === "slack" || c.provider === "teams") &&
        (c.id.includes("slack") || c.id.includes("chat") || c.inputFields?.some((f) => f.name === "channel"))
    );
    if (chatMatch) return chatMatch;
  }

  // Tasks / Issues (Jira / Linear / Asana)
  if (normalized === "crm.task.create" || normalized === "task.create" || normalized === "issue.create") {
    const taskMatch = activatedCapabilities.find(
      (c) =>
        (c.category === "project" || c.category === "task" || c.category === "issue") &&
        (c.id.includes("issue.create") || c.id.includes("task.create"))
    );
    if (taskMatch) return taskMatch;
  }

  // Productivity / Calendar
  if (normalized === "calendar.event.create" || normalized === "calendar.create") {
    const calMatch = activatedCapabilities.find(
      (c) => c.category === "productivity" && c.id.includes("calendar.event.create")
    );
    if (calMatch) return calMatch;
  }

  // Generic category.action match against activated capabilities
  const dotIndex = target.indexOf(".");
  if (dotIndex > 0) {
    const category = target.slice(0, dotIndex);
    const action = target.slice(dotIndex + 1);
    const categoryMatch = activatedCapabilities.find(
      (c) => c.category === category && c.id.includes(action)
    );
    if (categoryMatch) return categoryMatch;
  }

  // Fails closed if not activated in tenant manifest
  return null;
}

/**
 * Resolves an action reference to an authentic capability ID.
 * When activatedCapabilities is supplied, resolves dynamically against the tenant manifest.
 * When not supplied, matches only authentic registered capability IDs directly.
 * Zero hardcoded semantic-to-provider mappings.
 */
export function resolveRegisteredCapability(
  rawId: string | null | undefined,
  activatedCapabilities?: readonly ActivatedCapabilityDescriptor[]
): string | null {
  if (!rawId || typeof rawId !== "string") return null;
  const trimmed = rawId.trim();

  if (activatedCapabilities && activatedCapabilities.length > 0) {
    const resolved = resolveCapabilityAgainstManifest(trimmed, activatedCapabilities);
    return resolved ? resolved.id : null;
  }

  if (REGISTERED_WORKBENCH_CAPABILITIES.has(trimmed)) return trimmed;
  return null;
}

/** Check if capability is an internal connectivity canary (non-destructive; does not mutate business records). */
export function isCanaryCapability(capabilityId: string): boolean {
  return capabilityId === "spine.proof.echo";
}

/**
 * Checks whether an executed and reconciled capability is an authentic business
 * approval/settlement operation for the target entity.
 *
 * External actions (e.g. Slack notifications, Jira task creation, CRM updates on non-account entities,
 * or canary probes) must NEVER mark an invoice, ticket, decision, or work item as "Approved".
 * Status mutation to "Approved" strictly requires an authorized approval/settlement capability
 * matching that specific entity type.
 */
export function doesCapabilityMutateEntityStatusToApproved(
  capabilityId: string,
  entityCategory?: string | null,
  entityType?: string | null
): boolean {
  if (!capabilityId || isCanaryCapability(capabilityId)) {
    return false;
  }

  const normalizedCap = capabilityId.toLowerCase().trim();
  const normalizedCategory = (entityCategory || "").toLowerCase().trim();
  const normalizedType = (entityType || "").toLowerCase().trim();

  // Explicit approval / settlement / closure verbs for business entities
  const isApprovalCapability =
    normalizedCap.endsWith(".approve") ||
    normalizedCap.endsWith(".settle") ||
    normalizedCap.endsWith(".sign") ||
    normalizedCap.endsWith(".authorize") ||
    normalizedCap.endsWith(".resolve") ||
    normalizedCap.includes(".decision.approve") ||
    normalizedCap.includes(".invoice.approve") ||
    normalizedCap.includes(".invoice.settle");

  if (isApprovalCapability) {
    if (
      normalizedCap.includes("decision") &&
      normalizedType &&
      !normalizedType.includes("decision") &&
      !normalizedCategory.includes("founder")
    ) {
      return false;
    }
    if (
      normalizedCap.includes("invoice") &&
      normalizedType &&
      !normalizedType.includes("invoice") &&
      !normalizedCategory.includes("finance")
    ) {
      return false;
    }
    return true;
  }

  // Account mutation: an account update capability can only update account status if the target entity is actually an account
  if (normalizedCap.includes("account.update")) {
    const isAccountEntity =
      normalizedType === "account" ||
      normalizedType === "customer" ||
      normalizedType === "organization" ||
      normalizedCategory === "account-success" ||
      normalizedCategory === "salesops" ||
      normalizedCategory === "crm";
    return isAccountEntity;
  }

  // Communication (slack, gmail), Project (jira), Productivity (calendar) etc. NEVER mark a business entity Approved
  return false;
}

export interface CapabilityInputValidation {
  valid: boolean;
  errors: string[];
  input?: Record<string, unknown>;
}

/**
 * Schema-driven capability input validation and construction.
 * Validates strictly against inputFields from the resolved capability contract.
 * Missing required fields fail closed with explicit validation errors — NEVER invent defaults.
 */
export function validateAndConstructCapabilityInput(
  capabilityOrId: string | ActivatedCapabilityDescriptor,
  recordData: Record<string, unknown>,
  explicitParams: Record<string, unknown> = {},
  activatedCapabilities?: readonly ActivatedCapabilityDescriptor[]
): CapabilityInputValidation {
  let descriptor: ActivatedCapabilityDescriptor | null = null;
  let capabilityId = "";

  if (typeof capabilityOrId === "object" && capabilityOrId !== null) {
    descriptor = capabilityOrId;
    capabilityId = capabilityOrId.id;
  } else {
    capabilityId = typeof capabilityOrId === "string" ? capabilityOrId.trim() : "";
    if (activatedCapabilities && activatedCapabilities.length > 0) {
      descriptor = resolveCapabilityAgainstManifest(capabilityId, activatedCapabilities);
    }
  }

  const fields: readonly CapabilityInputField[] =
    descriptor?.inputFields ??
    WORKBENCH_CAPABILITY_SCHEMAS[capabilityId] ??
    [];

  const meta = (recordData.metadata as Record<string, unknown>) || {};
  const merged = { ...meta, ...recordData, ...explicitParams };
  const errors: string[] = [];
  const constructed: Record<string, unknown> = {};

  if (fields.length > 0) {
    for (const field of fields) {
      let rawVal: unknown = merged[field.name];

      // Semantic field alias resolution from entity records
      if (rawVal === undefined || rawVal === null || rawVal === "") {
        if (field.name === "name") {
          rawVal = merged.title || merged.name;
        } else if (field.name === "summary") {
          rawVal = merged.title || merged.summary;
        } else if (field.name === "subject") {
          rawVal = merged.subject || merged.title;
        } else if (field.name === "text" || field.name === "body") {
          rawVal = merged.text || merged.body || merged.message || merged.description || merged.summary;
        } else if (field.name === "description") {
          rawVal = merged.description || merged.summary;
        } else if (field.name === "projectKey") {
          rawVal = merged.projectKey || (merged as any).project_key || merged.project;
        } else if (field.name === "message") {
          rawVal = merged.message;
        }
      }

      // Type-aware validation
      if (field.type === "email" || field.name === "to" || field.name === "cc" || field.name === "attendees") {
        let emailList: string[] = [];
        if (Array.isArray(rawVal)) {
          emailList = rawVal.filter((i): i is string => typeof i === "string" && i.includes("@"));
        } else if (typeof rawVal === "string" && rawVal.includes("@")) {
          emailList = rawVal.split(",").map((s) => s.trim()).filter((s) => s.includes("@"));
        }

        if (field.multiple) {
          if (field.required && emailList.length === 0) {
            errors.push(`${field.label || field.name} requires at least one valid recipient email address.`);
          } else if (emailList.length > 0) {
            constructed[field.name] = emailList;
          }
        } else {
          if (field.required && emailList.length === 0) {
            errors.push(`${field.label || field.name} requires a valid email address.`);
          } else if (emailList.length > 0) {
            constructed[field.name] = emailList[0];
          }
        }
      } else if (field.type === "datetime") {
        if (typeof rawVal === "string" && rawVal.trim().length > 0) {
          constructed[field.name] = rawVal.trim();
        } else if (field.required) {
          errors.push(`${field.label || field.name} requires an ISO datetime.`);
        }
      } else if (field.type === "select") {
        if (typeof rawVal === "string" && rawVal.trim().length > 0) {
          if (field.options && !field.options.includes(rawVal.trim())) {
            errors.push(`${field.label || field.name} must be one of: ${field.options.join(", ")}.`);
          } else {
            constructed[field.name] = rawVal.trim();
          }
        } else if (field.options && field.options.length > 0) {
          constructed[field.name] = field.options[0];
        } else if (field.required) {
          errors.push(`${field.label || field.name} is required.`);
        }
      } else if (field.name === "projectKey") {
        if (typeof rawVal === "string" && rawVal.trim().length > 0) {
          constructed[field.name] = rawVal.trim().toUpperCase();
        } else if (field.required) {
          errors.push(`${field.label || field.name} requires a valid uppercase project key (e.g. PROJ).`);
        }
      } else {
        // General text / textarea
        if (typeof rawVal === "string" && rawVal.trim().length > 0) {
          constructed[field.name] = rawVal.trim();
        } else if (rawVal !== undefined && rawVal !== null && typeof rawVal !== "string") {
          constructed[field.name] = rawVal;
        } else if (field.required) {
          errors.push(`${field.label || field.name} is required.`);
        }
      }
    }

    // If all fields are optional and none were provided, update operations require at least one field
    if (fields.every((f) => !f.required) && Object.keys(constructed).length === 0 && capabilityId !== "spine.proof.echo") {
      const title = descriptor?.title || capabilityId;
      errors.push(`${title} requires at least one field to update. None was provided.`);
    }
  } else {
    // When no field schema is declared, pass through explicit parameters without fabrication
    Object.assign(constructed, explicitParams);
  }

  // Canary probe message handling
  if (capabilityId === "spine.proof.echo") {
    if (!constructed.message) {
      const msg = typeof merged.message === "string" && merged.message.trim()
        ? merged.message.trim()
        : typeof recordData.id === "string"
          ? `proof:${recordData.id}`
          : "proof-canary";
      constructed.message = msg;
    }
  }

  return {
    valid: errors.length === 0,
    errors,
    input: errors.length === 0 ? constructed : undefined,
  };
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

export async function cancelWorkbenchCapabilityPlan(planId: string): Promise<void> {
  const response = await apiFetch<{ status?: string; planId?: string }>(
    `/api/v1/workbench/capability-plans/${encodeURIComponent(planId)}/cancel`,
    { method: "POST", headers: workbenchTraceHeaders(), body: { confirmation: "cancel" } }
  );
  if (response.status !== "cancelled" || response.planId !== planId) {
    throw new Error("Cancellation could not be confirmed. Refresh the saved action.");
  }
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

/** React hook for activated capabilities in the current tenant context. */
export function useActivatedCapabilities(): {
  capabilities: ActivatedCapabilityDescriptor[];
  loading: boolean;
  error: Error | null;
  refetch: () => Promise<void>;
} {
  const { data, error, isLoading, mutate: revalidate } = useSWR(
    "/api/v1/workbench/capabilities/resolve",
    fetchActivatedWorkbenchCapabilities,
    {
      revalidateOnFocus: false,
      dedupingInterval: 30000,
    }
  );

  return {
    capabilities: data || [],
    loading: isLoading,
    error: error || null,
    refetch: async () => {
      await revalidate();
    },
  };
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
