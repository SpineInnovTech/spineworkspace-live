/**
 * Context Gating Integration Layer
 * 
 * Sits between the Facade and the Gateway response.
 * Applies all gating rules right before sending to frontend.
 * 
 * Per Platform Thesis §3: Frontend receives only what it's entitled to see
 */

import { ProjectionContext } from '../types'
import { ContextGatingEngine, PermissionChecker, Role, Tier, Device } from './context-gating'

/**
 * Apply all context gating to a projection
 */
export class GatingIntegration {
  /**
   * Gate a projection based on complete context
   * This is called by the Gateway right before returning to frontend
   */
  static async gateProjection(projection: any, context: ProjectionContext): Promise<any> {
    // Validate context has required fields
    if (!context.role || !context.tier || !context.device) {
      console.error('[v0] Incomplete context for gating:', { role: context.role, tier: context.tier, device: context.device })
      return this.getMinimalProjection()
    }

    // Convert string types to correct types
    const role = context.role as Role
    const tier = context.tier as Tier
    const device = context.device as Device

    try {
      // Check if user has access to projections at all
      if (!PermissionChecker.checkAccess(role, 'projection', 'read')) {
        console.warn('[v0] User role does not have permission to access projections:', role)
        return this.getMinimalProjection()
      }

      // Apply all gating rules
      let gatedProjection = ContextGatingEngine.applyAllGates(projection, role, tier, device)

      // Add gating metadata (useful for debugging and telemetry)
      gatedProjection._gating = {
        applied_at: new Date().toISOString(),
        role,
        tier,
        device,
        features_enabled: this.getEnabledFeaturesForContext(tier),
        permissions: Array.from(this.getRolePermissions(role)),
      }

      return gatedProjection
    } catch (error) {
      console.error('[v0] Error applying gating rules:', error)
      return this.getMinimalProjection()
    }
  }

  /**
   * Get enabled features for a tier
   */
  private static getEnabledFeaturesForContext(tier: Tier): string[] {
    const features: string[] = []

    const features_to_check = [
      'ai.signals',
      'ai.insights',
      'ai.recommendations',
      'workflows',
      'advanced_filters',
      'bulk_operations',
      'api_access',
      'webhooks',
      'custom_fields',
      'audit_log',
    ]

    for (const feature of features_to_check) {
      if (ContextGatingEngine.isFeatureEnabled(tier, feature)) {
        features.push(feature)
      }
    }

    return features
  }

  /**
   * Get role permissions as strings
   */
  private static getRolePermissions(role: Role): string[] {
    const accessibleResources = PermissionChecker.getAccessibleResources(role)
    return accessibleResources
  }

  /**
   * Return minimal projection when access is denied
   */
  private static getMinimalProjection(): any {
    return {
      workspace_id: null,
      tenant_id: null,
      user_id: null,
      timestamp: new Date().toISOString(),
      error: 'Access Denied',
      overview: {
        health_score: 0,
        health_status: 'restricted',
        metrics: {},
        kpis: [],
      },
      execution: {
        tasks: [],
        pending_count: 0,
        overdue_count: 0,
        workflows: [],
      },
      intelligence: {
        signals: [],
        insights: [],
        recommendations: [],
      },
      collaboration: {
        activity: [],
        recent_count: 0,
      },
      search: {
        enabled: false,
        placeholder: '',
        recent_queries: [],
        suggestions_available: false,
      },
    }
  }

  /**
   * Create context with defaults for testing
   */
  static createTestContext(overrides?: Partial<ProjectionContext>): ProjectionContext {
    return {
      workspace_id: 'ws-test',
      tenant_id: 'tenant-test',
      user_id: 'user-test',
      role: 'viewer',
      tier: 'free',
      device: 'web',
      features: [],
      permissions: ['read'],
      request_id: `test-${Date.now()}`,
      timestamp: new Date().toISOString(),
      ...overrides,
    }
  }
}

/**
 * Gating Middleware
 * Can be used in the Gateway to apply gating automatically
 */
export function createGatingMiddleware() {
  return async (projection: any, context: ProjectionContext) => {
    return GatingIntegration.gateProjection(projection, context)
  }
}
