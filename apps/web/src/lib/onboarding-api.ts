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
  try {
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
  } catch {
    // Graceful fallback — let onboarding continue even if backend isn't ready
    console.warn("[Onboarding] Tenant creation failed — using local-only mode");
    return {
      tenantId: `local-${Date.now()}`,
      workspaceId: `ws-${Date.now()}`,
      slug: params.userName.toLowerCase().replace(/\s+/g, "-"),
    };
  }
}

// ─── Step 2: Configure Domain ───────────────────────────────────────────────

export async function configureDomain(
  tenantId: string,
  domain: string,
  modules?: string[]
): Promise<void> {
  try {
    await apiFetch(
      "/api/v1/workspace/configure-domain",
      {
        method: "POST",
        body: { tenantId, domain, modules },
      },
      "ConfigureDomain"
    );
  } catch {
    console.warn(
      "[Onboarding] Domain configuration skipped — backend may not support this endpoint yet"
    );
  }
}

// ─── Step 3: Configure RBAC ─────────────────────────────────────────────────

export async function configureRBAC(tenantId: string, params: ConfigureRBACParams): Promise<void> {
  try {
    await apiFetch(
      "/api/v1/workspace/configure-rbac",
      {
        method: "POST",
        body: { tenantId, ...params },
      },
      "ConfigureRBAC"
    );
  } catch {
    console.warn(
      "[Onboarding] RBAC configuration skipped — backend may not support this endpoint yet"
    );
  }
}

// ─── Step 4: Initiate Connector OAuth ───────────────────────────────────────

export async function initiateConnectorOAuth(
  provider: string
): Promise<{ authUrl: string; state: string } | null> {
  try {
    const result = await connector.authorize(provider);
    if (!result?.authUrl || !result?.state || result?.authReady === false) {
      return null;
    }
    sessionStorage.setItem("oauth_state", result.state);
    return { authUrl: result.authUrl, state: result.state };
  } catch {
    console.warn(`[Onboarding] OAuth for ${provider} failed — skipping`);
    return null;
  }
}

// ─── Step 5: Upload Files for Ingestion ─────────────────────────────────────

export async function uploadForIngestion(files: File[], tenantId: string): Promise<string[]> {
  const uploadedIds: string[] = [];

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
      console.warn(`[Onboarding] File upload failed for ${file.name} — skipping`);
    }
  }

  return uploadedIds;
}

// ─── Step 6: Activate Workspace ─────────────────────────────────────────────

export async function activateWorkspace(
  tenantId: string,
  params: ActivateWorkspaceParams
): Promise<ActivateWorkspaceResult> {
  try {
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
  } catch {
    console.warn("[Onboarding] Workspace activation failed — using default paths");
    return {
      workspaceUrl: "/app",
      initialPath: "/work/dashboard",
      hydrationStatus: "pending",
    };
  }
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
  // Step 1
  const tenant = await createTenant({
    userName: data.userName,
    email: data.email,
    organizationName: data.organizationName,
    workspaceName: data.workspaceName,
    teamSize: data.teamSize,
    department: data.department,
  });

  // Steps 2-3 (parallel)
  await Promise.all([
    configureDomain(tenant.tenantId, data.domain),
    configureRBAC(tenant.tenantId, {
      role: data.role,
      workspacePreference: data.workspacePreference,
      department: data.department,
    }),
  ]);

  // Step 5 (if files provided)
  let uploadedFileIds: string[] = [];
  if (data.uploadedFiles?.length) {
    uploadedFileIds = await uploadForIngestion(data.uploadedFiles, tenant.tenantId);
  }

  // Step 6
  const activation = await activateWorkspace(tenant.tenantId, {
    userName: data.userName,
    domain: data.domain,
    role: data.role,
    workspacePreference: data.workspacePreference,
    department: data.department,
    connectors: data.connectors,
    uploadedFileIds,
  });

  return { tenantId: tenant.tenantId, activation };
}
