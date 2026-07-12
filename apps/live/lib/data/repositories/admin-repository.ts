import type { AdminConnectorRegistryEntry, AdminTenantSummary } from "../types";
import { seedConnectorRegistry, seedTenants } from "../seed/admin";

export interface AdminRepository {
  listTenants(): Promise<AdminTenantSummary[]>;
  listConnectorRegistry(): Promise<AdminConnectorRegistryEntry[]>;
}

class SeededAdminRepository implements AdminRepository {
  async listTenants() {
    return seedTenants;
  }
  async listConnectorRegistry() {
    return seedConnectorRegistry;
  }
}

export const adminRepository: AdminRepository = new SeededAdminRepository();
