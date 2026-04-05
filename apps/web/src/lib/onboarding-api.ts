/**
 * Onboarding API Integration
 *
 * Connects the 6-step onboarding flow to backend services:
 * - Step 1 (Identity): Creates tenant + workspace via tenants worker
 * - Step 2 (Domain): Configures domain schema via gateway
 * - Step 3 (Role/RBAC): Assigns role + permissions via tenants worker
 * - Step 4 (Connectors): Initiates OAuth via connector worker
 * - Step 5 (AI Loader): Uploads files via knowledge worker
 * - Step 6 (Activate): Activates workspace via workflow BFF
 */

import { apiFetch, connector, knowledge } from "@/lib/api-client";

// ─── Types ──────────────────────────────────────────────────────────────────

export interface CreateTenantParams {
  userName: string;
  organizationName?: string;
  workspaceName?: string;
  teamSize?: string;
  department?: string;
  email?: string;
}

export interface CreateTenantResult {
  tenantId: string;
  workspaceId: string;
  slug: string;
}

export interface ConfigureDomainParams {
  domain: string;
  modules?: string[];
}

export interface ConfigureRBACParams {
  role: string;
  workspacePreference: "WORK" | "PERSONAL" | "BOTH";
  department?: string;
}

export interface ActivateWorkspaceParams {
  userName: string;
  domain: string;
  role: string;
  workspacePreference: "WORK" | "PERSONAL" | "BOTH";
  department?: string;
  connectors: { crm?: string; task?: string; workspace?: string };
  uploadedFileIds?: string[];
}

export interface ActivateWorkspaceResult {
  workspaceUrl: string;
  initialPath: string;
  hydrationStatus: "pending" | "hydrating" | "ready";
}

// ─── Step 1: Create Tenant ──────────────────────────────────────────────────

export async function createTenant(params: CreateTenantParams): Promise<CreateTenantResult> {
  return await apiFetch<CreateTenantResult>(
    "/api/v1/workspace/initialize",
    {
      method: "POST",
      body: {
        name: params.organizationName || `${params.userName}'s Workspace`,
        workspace_name: params.workspaceName || "Default Workspace",
        owner_name: params.userName,
        owner_email: params.email,
        team_size: params.teamSize,
        department: params.department,
      },
    },
    "CreateTenant"
  );
}

// ─── Step 2: Configure Domain ───────────────────────────────────────────────

export async function configureDomain(
  tenantId: string,
  domain: string,
  modules?: string[]
): Promise<void> {
  await apiFetch(
    "/api/v1/workspace/configure-domain",
    {
      method: "POST",
      body: { tenantId, domain, modules },
    },
    "ConfigureDomain"
  );
}

// ─── Step 3: Configure RBAC ─────────────────────────────────────────────────

export async function configureRBAC(tenantId: string, params: ConfigureRBACParams): Promise<void> {
  await apiFetch(
    "/api/v1/workspace/configure-rbac",
    {
      method: "POST",
      body: { tenantId, ...params },
    },
    "ConfigureRBAC"
  );
}

// ─── Step 4: Initiate Connector OAuth ───────────────────────────────────────

export async function initiateConnectorOAuth(
  provider: string
): Promise<{ authUrl: string; state: string } | null> {
  const result = await connector.authorize(provider);
  if (!result?.authUrl || !result?.state || result?.authReady === false) {
    return null;
  }
  sessionStorage.setItem("oauth_state", result.state);
  return { authUrl: result.authUrl, state: result.state };
}

// ─── Step 5: Upload Files for Ingestion ─────────────────────────────────────

export async function uploadForIngestion(files: File[], tenantId: string): Promise<string[]> {
  const uploadedIds: string[] = [];
  const errors: string[] = [];

  for (const file of files) {
    try {
      const result = await knowledge.upload(file, {
        source: "onboarding",
        tenant_id: tenantId,
      });
      if (result?.id) {
        uploadedIds.push(result.id);
      }
    } catch {
      errors.push(file.name);
    }
  }

  if (errors.length > 0 && uploadedIds.length === 0) {
    throw new Error(`Failed to upload files: ${errors.join(", ")}`);
  }

  return uploadedIds;
}

// ─── Step 6: Activate Workspace ─────────────────────────────────────────────

export async function activateWorkspace(
  tenantId: string,
  params: ActivateWorkspaceParams
): Promise<ActivateWorkspaceResult> {
  return await apiFetch<ActivateWorkspaceResult>(
    "/api/v1/workspace/activate",
    {
      method: "POST",
      body: {
        tenantId,
        ...params,
      },
    },
    "ActivateWorkspace"
  );
}

// ─── Workspace Readiness Check ──────────────────────────────────────────────

export async function checkWorkspaceReady(tenantId: string): Promise<boolean> {
  try {
    const result = await apiFetch<{ ready: boolean; status?: string }>(
      `/api/v1/workspace/ready?tenantId=${encodeURIComponent(tenantId)}`,
      {},
      "CheckWorkspaceReady"
    );
    return result?.ready === true;
  } catch {
    return false;
  }
}

export function pollWorkspaceReady(
  tenantId: string,
  onReady: () => void,
  onError: (error: Error) => void,
  intervalMs = 2000,
  timeoutMs = 60000
): () => void {
  let active = true;
  const startTime = Date.now();

  const check = async () => {
    if (!active) return;

    if (Date.now() - startTime > timeoutMs) {
      onError(new Error("Workspace readiness check timed out. Please refresh and try again."));
      return;
    }

    try {
      const ready = await checkWorkspaceReady(tenantId);
      if (ready && active) {
        onReady();
        return;
      }
    } catch (err) {
      if (active) {
        onError(err instanceof Error ? err : new Error("Failed to check workspace readiness"));
        return;
      }
    }

    if (active) {
      setTimeout(check, intervalMs);
    }
  };

  check();

  return () => {
    active = false;
  };
}

// ─── KV Connector State Hydration ───────────────────────────────────────────

export async function triggerConnectorHydration(): Promise<void> {
  await apiFetch(
    "/api/v1/workspace/hydrate-connectors",
    { method: "POST" },
    "HydrateConnectors"
  );
}

// ─── Convenience: Full Onboarding Sequence ──────────────────────────────────

export async function runOnboardingSequence(data: {
  userName: string;
  email?: string;
  organizationName?: string;
  workspaceName?: string;
  teamSize?: string;
  department?: string;
  domain: string;
  role: string;
  workspacePreference: "WORK" | "PERSONAL" | "BOTH";
  connectors: { crm?: string; task?: string; workspace?: string };
  uploadedFiles?: File[];
}): Promise<{ tenantId: string; activation: ActivateWorkspaceResult }> {
  const tenant = await createTenant({
    userName: data.userName,
    email: data.email,
    organizationName: data.organizationName,
    workspaceName: data.workspaceName,
    teamSize: data.teamSize,
    department: data.department,
  });

  await Promise.all([
    configureDomain(tenant.tenantId, data.domain),
    configureRBAC(tenant.tenantId, {
      role: data.role,
      workspacePreference: data.workspacePreference,
      department: data.department,
    }),
  ]);

  let uploadedFileIds: string[] = [];
  if (data.uploadedFiles?.length) {
    uploadedFileIds = await uploadForIngestion(data.uploadedFiles, tenant.tenantId);
  }

  const activation = await activateWorkspace(tenant.tenantId, {
    userName: data.userName,
    domain: data.domain,
    role: data.role,
    workspacePreference: data.workspacePreference,
    department: data.department,
    connectors: data.connectors,
    uploadedFileIds,
  });

  try {
    await triggerConnectorHydration();
  } catch {
    // non-blocking: hydration will retry on next app load
  }

  return { tenantId: tenant.tenantId, activation };
}
