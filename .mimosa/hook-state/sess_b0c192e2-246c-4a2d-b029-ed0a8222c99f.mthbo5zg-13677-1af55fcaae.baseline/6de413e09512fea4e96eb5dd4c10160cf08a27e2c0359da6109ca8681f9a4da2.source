import { tenantsClient, adminClient } from "./index";
import { allocateTenantSchema, CORE_TENANTS, SchemaAllocationRequest } from "./tenant-schema";

export interface OnboardingStep {
  step: number;
  name: string;
  status: "pending" | "in-progress" | "completed" | "failed";
  error?: string;
}

export interface TenantOnboardingRequest {
  tenantName: string;
  adminEmail: string;
  profile: "dev" | "customer-zero" | "external-users";
  region: string;
  tier: "starter" | "growth" | "enterprise";
  organizationId?: string;
}

export interface OnboardingResult {
  tenantId: string;
  steps: OnboardingStep[];
  status: "completed" | "failed";
  duration: number;
}

/**
 * Complete tenant onboarding workflow
 * 1. Create tenant
 * 2. Allocate schema
 * 3. Initialize admin user
 * 4. Setup core services
 * 5. Configure profile-specific settings
 */
export async function onboardTenant(request: TenantOnboardingRequest): Promise<OnboardingResult> {
  const startTime = Date.now();
  const steps: OnboardingStep[] = [];

  try {
    // Step 1: Create Tenant
    steps.push({ step: 1, name: "Create Tenant", status: "in-progress" });
    const tenant = await tenantsClient.createTenant({
      name: request.tenantName,
      profile: request.profile,
      region: request.region,
    });
    steps[0] = { step: 1, name: "Create Tenant", status: "completed" };

    // Step 2: Allocate Schema
    steps.push({ step: 2, name: "Allocate Database Schema", status: "in-progress" });
    const schemaRequest: SchemaAllocationRequest = {
      tenantId: tenant.id,
      profile: request.profile,
      tenantName: request.tenantName,
      tier: request.tier,
      region: request.region,
    };
    const schema = await allocateTenantSchema(schemaRequest);
    steps[1] = { step: 2, name: "Allocate Database Schema", status: "completed" };

    // Step 3: Create Admin User
    steps.push({ step: 3, name: "Create Admin User", status: "in-progress" });
    const adminUser = await adminClient.createUser({
      tenantId: tenant.id,
      email: request.adminEmail,
      role: "admin",
      status: "active",
    });
    steps[2] = { step: 3, name: "Create Admin User", status: "completed" };

    // Step 4: Setup Core Services
    steps.push({ step: 4, name: "Setup Core Services", status: "in-progress" });
    for (const coreTenant of CORE_TENANTS) {
      await tenantsClient.createTenant({
        name: coreTenant.name,
        parentTenantId: tenant.id,
        profile: request.profile,
        region: request.region,
      });
    }
    steps[3] = { step: 4, name: "Setup Core Services", status: "completed" };

    // Step 5: Configure Profile Settings
    steps.push({ step: 5, name: "Configure Profile Settings", status: "in-progress" });
    await tenantsClient.updateTenant(tenant.id, {
      profile: request.profile,
      settings: {
        schemaName: schema.schemaName,
        databaseUrl: schema.databaseUrl,
        tier: request.tier,
        region: request.region,
      },
    });
    steps[4] = { step: 5, name: "Configure Profile Settings", status: "completed" };

    return {
      tenantId: tenant.id,
      steps,
      status: "completed",
      duration: Date.now() - startTime,
    };
  } catch (error) {
    const errorMsg = error instanceof Error ? error.message : "Unknown error";
    const lastStep = steps.length - 1;
    if (lastStep >= 0) {
      steps[lastStep] = {
        ...steps[lastStep],
        status: "failed",
        error: errorMsg,
      };
    }

    return {
      tenantId: "",
      steps,
      status: "failed",
      duration: Date.now() - startTime,
    };
  }
}

/**
 * Get onboarding progress
 */
export async function getOnboardingProgress(tenantId: string): Promise<OnboardingStep[]> {
  const response = await fetch(`/api/v1/tenants/${tenantId}/onboarding/progress`);
  if (!response.ok) return [];
  return response.json();
}
