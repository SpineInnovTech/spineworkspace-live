/** Types returned by the public, governed Workbench capability API. */

export type CapabilityCategory = "crm" | "communication" | "productivity" | "project";
export type CapabilityRisk = "medium" | "high";

export interface ActiveWorkbenchContext {
  contextId: string;
  route: string;
  viewId: string;
  entityType?: string;
  entityId?: string;
  entityName?: string;
}

export interface CapabilityInputField {
  name: string;
  label: string;
  type: "text" | "email" | "textarea" | "datetime" | "select";
  required: boolean;
  multiple?: boolean;
  options?: string[];
}

/** A server-owned capability safe to render in a Workbench. */
export interface WorkbenchCapability {
  id: string;
  title: string;
  description: string;
  provider: string;
  category: CapabilityCategory;
  requiresApproval: true;
  risk: CapabilityRisk;
  inputFields: readonly CapabilityInputField[];
}

export interface CapabilityManifest {
  activeContext: ActiveWorkbenchContext;
  capabilities: readonly WorkbenchCapability[];
}

export interface CapabilityPlan {
  id: string;
  status: "pending_approval";
  capabilityId: string;
  title: string;
  provider: string;
  risk: CapabilityRisk;
  review: Record<string, unknown>;
  context: Omit<ActiveWorkbenchContext, "entityName">;
  expiresAt: string;
}

export interface PreparedCapabilityPlan {
  status: "pending_approval";
  plan: CapabilityPlan;
}

export interface ApprovedCapabilityPlan {
  status: "executed";
  planId: string;
  result: Record<string, unknown>;
}

export interface ConnectedEcosystemResponse {
  version: "connected-ecosystem-evidence.v1";
  generatedAt: string;
  activation: {
    source: "bootstrap" | "tenant_spine_config";
    configVersion: string;
    routeCount: number;
  };
  routes: ReadonlyArray<{
    capabilityId: string;
    provider: string;
    contribution: string;
    capabilities: readonly string[];
    path: readonly string[];
    health: { state: "active" | "connected"; source: "tenant_integration_registry" };
  }>;
  integrations: ReadonlyArray<{
    provider: string;
    activatedCapabilityIds: readonly string[];
    health: "active" | "connected";
  }>;
  activeWorkContext:
    | {
        state: "active";
        contextId: string;
        route: string;
        viewId: string;
        entity?: { id: string; type: string };
      }
    | { state: "none" }
    | { state: "unavailable" };
}

export type AccessTokenProvider = () =>
  | string
  | null
  | undefined
  | Promise<string | null | undefined>;

export interface IntegrateWiseClientConfig {
  /** Absolute URL of the IntegrateWise Gateway; no service URLs are exposed. */
  baseUrl: string;
  /** Supplies a short-lived session token, for example from Clerk. */
  getAccessToken: AccessTokenProvider;
  /** Optional fetch implementation for server runtimes and tests. */
  fetch?: typeof globalThis.fetch;
  /** Defaults to `include` to support the Gateway's authenticated browser flow. */
  credentials?: RequestCredentials;
}
