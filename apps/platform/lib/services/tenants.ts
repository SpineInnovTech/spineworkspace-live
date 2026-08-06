'use client'

import { ServiceClient, type PaginatedResponse } from './types'

/**
 * Tenants Service Client
 *
 * Manages:
 * - Tenant lifecycle & provisioning
 * - Runtime allocation
 * - Deployment manifests
 * - Tenant-scoped permissions
 *
 * Service: services/tenants
 * Routes: /api/v1/tenants/*
 */

export interface Tenant {
  id: string
  name: string
  slug: string
  status: 'provisioning' | 'active' | 'paused' | 'archived'
  tier: 'free' | 'pro' | 'enterprise'
  createdAt: string
  updatedAt: string
  metadata?: Record<string, unknown>
}

export interface TenantRuntime {
  tenantId: string
  workerId: string
  durableObjectId?: string
  region: string
  status: 'provisioning' | 'running' | 'paused'
  createdAt: string
}

export interface DeploymentManifest {
  tenantId: string
  version: string
  services: Record<string, ServiceDeploymentSpec>
  config: Record<string, unknown>
  deployedAt: string
}

export interface ServiceDeploymentSpec {
  name: string
  image?: string
  env: Record<string, string>
  replicas: number
  resources: {
    cpu: string
    memory: string
  }
}

export interface TenantStats {
  tenantId: string
  connectorCount: number
  userCount: number
  pipelineCount: number
  eventCount: number
  storageBytes: number
  lastActivityAt: string
}

export class TenantsClient extends ServiceClient {
  /**
   * List all tenants (paginated)
   */
  async listTenants(page = 1, limit = 20): Promise<PaginatedResponse<Tenant>> {
    return this.get<PaginatedResponse<Tenant>>(
      `/tenants?page=${page}&limit=${limit}`,
    )
  }

  /**
   * Get a single tenant
   */
  async getTenant(tenantId: string): Promise<Tenant> {
    return this.get<Tenant>(`/tenants/${tenantId}`)
  }

  /**
   * Create a new tenant
   */
  async createTenant(input: {
    name: string
    slug: string
    tier?: string
    metadata?: Record<string, unknown>
  }): Promise<Tenant> {
    return this.post<Tenant>('/tenants', input)
  }

  /**
   * Update a tenant
   */
  async updateTenant(
    tenantId: string,
    input: Partial<Tenant>,
  ): Promise<Tenant> {
    return this.patch<Tenant>(`/tenants/${tenantId}`, input)
  }

  /**
   * Delete a tenant
   */
  async deleteTenant(tenantId: string): Promise<void> {
    await this.delete(`/tenants/${tenantId}`)
  }

  /**
   * Get tenant runtime info
   */
  async getTenantRuntime(tenantId: string): Promise<TenantRuntime> {
    return this.get<TenantRuntime>(`/tenants/${tenantId}/runtime`)
  }

  /**
   * Get deployment manifest for tenant
   */
  async getDeploymentManifest(tenantId: string): Promise<DeploymentManifest> {
    return this.get<DeploymentManifest>(`/tenants/${tenantId}/deployment`)
  }

  /**
   * Get tenant statistics
   */
  async getTenantStats(tenantId: string): Promise<TenantStats> {
    return this.get<TenantStats>(`/tenants/${tenantId}/stats`)
  }

  /**
   * Provision a new runtime for tenant
   */
  async provisionRuntime(tenantId: string, region = 'us-west-2'): Promise<TenantRuntime> {
    return this.post<TenantRuntime>(`/tenants/${tenantId}/runtime`, { region })
  }

  /**
   * Pause tenant runtime
   */
  async pauseRuntime(tenantId: string): Promise<TenantRuntime> {
    return this.put<TenantRuntime>(`/tenants/${tenantId}/runtime`, { status: 'paused' })
  }

  /**
   * Resume tenant runtime
   */
  async resumeRuntime(tenantId: string): Promise<TenantRuntime> {
    return this.put<TenantRuntime>(`/tenants/${tenantId}/runtime`, { status: 'running' })
  }
}

export const tenantsClient = new TenantsClient()
