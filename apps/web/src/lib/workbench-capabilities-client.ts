/**
 * Product-facing client for the Workbench Capability Fabric.
 *
 * The browser can resolve a server-owned capability, provide only
 * schema-shaped business input, and explicitly confirm an immutable plan. It
 * never receives provider endpoints, OAuth connection ids, or runtime actions.
 */

import { apiFetch } from "@/lib/api-client";

export type WorkbenchCapabilityField = {
  name: string;
  label: string;
  type: "text" | "email" | "textarea" | "datetime" | "select";
  required: boolean;
  multiple?: boolean;
  options?: string[];
};

export type WorkbenchCapability = {
  id: string;
  title: string;
  description: string;
  provider: string;
  category: "crm" | "communication" | "productivity" | "project";
  requiresApproval: true;
  risk: "medium" | "high";
  inputFields: WorkbenchCapabilityField[];
};

export type WorkbenchCapabilityContext = {
  contextId: string;
  route: string;
  viewId: string;
  entityType?: string;
  entityId?: string;
  entityName?: string;
};

export type WorkbenchCapabilityPlan = {
  id: string;
  status: "pending_approval";
  capabilityId: string;
  title: string;
  provider: string;
  risk: "medium" | "high";
  review: Record<string, unknown>;
  context: WorkbenchCapabilityContext;
  expiresAt: string;
};

export type WorkbenchCapabilityResolution = {
  activeContext: WorkbenchCapabilityContext;
  capabilities: WorkbenchCapability[];
};

export type PreparedCapabilityResponse = {
  status: "pending_approval";
  plan: WorkbenchCapabilityPlan;
};

export type ApprovedCapabilityResponse = {
  status: "executed";
  planId: string;
  result: { provider: string; [key: string]: unknown };
};

export function isWorkbenchCapabilityFabricConfigured(): boolean {
  return Boolean(process.env.NEXT_PUBLIC_API_BASE_URL);
}

export function resolveWorkbenchCapabilities(): Promise<WorkbenchCapabilityResolution> {
  return apiFetch<WorkbenchCapabilityResolution>(
    "/api/v1/workbench/capabilities/resolve",
    { method: "POST", body: {}, timeout: 8_000 },
    "Workbench capabilities"
  );
}

export function prepareWorkbenchCapability(
  capabilityId: string,
  input: Record<string, unknown>
): Promise<PreparedCapabilityResponse> {
  return apiFetch<PreparedCapabilityResponse>(
    `/api/v1/workbench/capabilities/${encodeURIComponent(capabilityId)}/invoke`,
    { method: "POST", body: { input }, timeout: 12_000 },
    "Prepare Workbench capability"
  );
}

export function approveWorkbenchCapabilityPlan(
  planId: string
): Promise<ApprovedCapabilityResponse> {
  return apiFetch<ApprovedCapabilityResponse>(
    `/api/v1/workbench/capability-plans/${encodeURIComponent(planId)}/approve`,
    { method: "POST", body: { confirmation: "approve" }, timeout: 20_000 },
    "Approve Workbench capability"
  );
}
