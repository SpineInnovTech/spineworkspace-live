import { tenantsClient } from "./index";

export interface TenantSchema {
  id: string;
  tenantId: string;
  profile: "dev" | "customer-zero" | "external-users";
  schemaName: string;
  databaseUrl: string;
  neonProjectId: string;
  neonBranchId: string;
  createdAt: Date;
  allocatedAt: Date;
  status: "pending" | "allocated" | "active" | "archived";
}

export interface SchemaAllocationRequest {
  tenantId: string;
  profile: "dev" | "customer-zero" | "external-users";
  tenantName: string;
  tier: "starter" | "growth" | "enterprise";
  region: string;
}

/**
 * Core 10 tenants for Dev & Customer Zero profiles
 * These are shared baseline configurations
 */
export const CORE_TENANTS = [
  { id: "core-tenant-system", name: "System", tier: "enterprise" as const },
  { id: "core-tenant-admin", name: "Admin", tier: "enterprise" as const },
  { id: "core-tenant-support", name: "Support", tier: "growth" as const },
  { id: "core-tenant-analytics", name: "Analytics", tier: "growth" as const },
  { id: "core-tenant-compliance", name: "Compliance", tier: "enterprise" as const },
  { id: "core-tenant-monitoring", name: "Monitoring", tier: "growth" as const },
  { id: "core-tenant-audit", name: "Audit", tier: "enterprise" as const },
  { id: "core-tenant-billing", name: "Billing", tier: "growth" as const },
  { id: "core-tenant-onboarding", name: "Onboarding", tier: "growth" as const },
  { id: "core-tenant-testing", name: "Testing", tier: "starter" as const },
];

/**
 * Generate unique schema name for tenant
 */
export function generateSchemaName(tenantId: string, profile: string): string {
  const timestamp = Date.now().toString(36);
  return `${profile}_${tenantId.substring(0, 12)}_${timestamp}`.toLowerCase();
}

/**
 * Allocate database schema for new tenant
 * Called during tenant onboarding
 */
export async function allocateTenantSchema(
  request: SchemaAllocationRequest
): Promise<TenantSchema> {
  const schemaName = generateSchemaName(request.tenantId, request.profile);

  const allocation: TenantSchema = {
    id: `schema_${Date.now()}`,
    tenantId: request.tenantId,
    profile: request.profile,
    schemaName,
    databaseUrl: `postgresql://user:password@${request.region}.neon.tech/neondb?schema=${schemaName}`,
    neonProjectId: `neon_${request.profile}_${request.tenantId}`,
    neonBranchId: `branch_${schemaName}`,
    createdAt: new Date(),
    allocatedAt: new Date(),
    status: "allocated",
  };

  // Create tenant with schema in backend
  await tenantsClient.createTenantWithSchema({
    tenantId: request.tenantId,
    tenantName: request.tenantName,
    schema: allocation,
    profile: request.profile,
  });

  return allocation;
}

/**
 * Get schema for existing tenant
 */
export async function getTenantSchema(tenantId: string): Promise<TenantSchema | null> {
  try {
    const response = await fetch(`/api/v1/tenants/${tenantId}/schema`);
    if (!response.ok) return null;
    return response.json();
  } catch {
    return null;
  }
}

/**
 * List all schemas for profile
 */
export async function listProfileSchemas(
  profile: "dev" | "customer-zero" | "external-users"
): Promise<TenantSchema[]> {
  const response = await fetch(`/api/v1/profiles/${profile}/schemas`);
  if (!response.ok) return [];
  return response.json();
}

/**
 * Archive schema (for tenant offboarding)
 */
export async function archiveTenantSchema(schemaId: string): Promise<void> {
  await fetch(`/api/v1/schemas/${schemaId}/archive`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
  });
}
