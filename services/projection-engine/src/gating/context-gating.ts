/**
 * Projection Context Gating Engine
 * 
 * Implements role-based, tier-based, device-aware, and permission-based filtering
 * Per Platform Thesis §3: Frontends receive only data they're entitled to see
 * 
 * Role Matrix:
 *   viewer: read-only, no sensitive data, limited to assigned objects
 *   editor: read-write, sensitive data, full assigned object access
 *   admin: read-write-delete, all sensitive data, org-wide access
 *   owner: admin + billing/security settings
 * 
 * Tier Matrix:
 *   free: basic features only, limited signals, 5 items max per section
 *   pro: all features, all signals, 50 items max per section
 *   enterprise: all features, VIP signals, unlimited, custom rules
 * 
 * Device Rules:
 *   web: full payload, all sections
 *   mobile: optimized payload, 3 items per section, no heavy computation
 *   slack: minimal payload, text only, 1 item per section
 *   vscode: developer-focused, code/integration only
 * 
 * Permission-Based Masking:
 *   User permissions determine field visibility
 *   Sensitive fields redacted if permission denied
 *   Audit fields only visible to admins/owners
 */

export type Role = 'viewer' | 'editor' | 'admin' | 'owner'
export type Tier = 'free' | 'pro' | 'enterprise'
export type Device = 'web' | 'mobile' | 'slack' | 'vscode'
export type Permission = 'read' | 'write' | 'delete' | 'admin' | 'audit'

/**
 * Role-based visibility rules
 * Defines what each role can access
 */
export const ROLE_VISIBILITY: Record<Role, Set<Permission>> = {
  viewer: new Set(['read']),
  editor: new Set(['read', 'write']),
  admin: new Set(['read', 'write', 'delete', 'audit']),
  owner: new Set(['read', 'write', 'delete', 'admin', 'audit']),
}

/**
 * Tier-based feature gates
 */
export const TIER_GATES: Record<Tier, Record<string, boolean>> = {
  free: {
    'ai.signals': false,
    'ai.insights': false,
    'ai.recommendations': false,
    'workflows': false,
    'advanced_filters': false,
    'bulk_operations': false,
    'api_access': false,
    'webhooks': false,
    'custom_fields': false,
    'audit_log': false,
  },
  pro: {
    'ai.signals': true,
    'ai.insights': true,
    'ai.recommendations': false, // Pro doesn't get recommendations
    'workflows': true,
    'advanced_filters': true,
    'bulk_operations': true,
    'api_access': true,
    'webhooks': true,
    'custom_fields': true,
    'audit_log': false,
  },
  enterprise: {
    'ai.signals': true,
    'ai.insights': true,
    'ai.recommendations': true,
    'workflows': true,
    'advanced_filters': true,
    'bulk_operations': true,
    'api_access': true,
    'webhooks': true,
    'custom_fields': true,
    'audit_log': true,
    'sso': true,
    'custom_domain': true,
    'dedicated_support': true,
  },
}

/**
 * Item limits per section by tier
 */
export const TIER_LIMITS: Record<Tier, Record<string, number>> = {
  free: {
    'tasks': 5,
    'signals': 3,
    'insights': 2,
    'recommendations': 0,
    'activity': 3,
    'workflows': 0,
    'total_items': 15,
  },
  pro: {
    'tasks': 50,
    'signals': 20,
    'insights': 10,
    'recommendations': 0,
    'activity': 20,
    'workflows': 10,
    'total_items': 150,
  },
  enterprise: {
    'tasks': -1, // unlimited
    'signals': -1,
    'insights': -1,
    'recommendations': 10,
    'activity': -1,
    'workflows': -1,
    'total_items': -1,
  },
}

/**
 * Device-aware payload optimization
 */
export const DEVICE_OPTIMIZATION: Record<Device, Record<string, any>> = {
  web: {
    'max_items_per_section': 20,
    'include_metadata': true,
    'include_timestamps': true,
    'include_relationships': true,
    'compute_derived': true,
  },
  mobile: {
    'max_items_per_section': 3,
    'include_metadata': false,
    'include_timestamps': true,
    'include_relationships': false,
    'compute_derived': false,
  },
  slack: {
    'max_items_per_section': 1,
    'include_metadata': false,
    'include_timestamps': false,
    'include_relationships': false,
    'compute_derived': false,
    'text_only': true,
  },
  vscode: {
    'max_items_per_section': 10,
    'include_metadata': true,
    'include_timestamps': true,
    'include_relationships': true,
    'compute_derived': false,
    'code_focused': true,
  },
}

/**
 * Sensitive fields that require specific permissions
 */
export const SENSITIVE_FIELDS: Record<string, Permission> = {
  'metrics.total_revenue': 'read',
  'metrics.active_customers': 'read',
  'metrics.margin': 'admin',
  'metrics.cost': 'admin',
  'health_score': 'read',
  'signals.severity': 'read',
  'signals.confidence': 'read',
  'activity.entity_id': 'write',
  'activity.user_id': 'audit',
  'activity.ip_address': 'admin',
  'audit.timestamp': 'audit',
  'audit.actor': 'admin',
}

/**
 * Context Gating Engine
 * Applies all gating rules to projections
 */
export class ContextGatingEngine {
  /**
   * Check if a role has a specific permission
   */
  static hasPermission(role: Role, permission: Permission): boolean {
    return ROLE_VISIBILITY[role].has(permission)
  }

  /**
   * Check if a tier has a feature enabled
   */
  static isFeatureEnabled(tier: Tier, feature: string): boolean {
    return TIER_GATES[tier][feature] ?? false
  }

  /**
   * Get item limit for a section in a tier
   */
  static getItemLimit(tier: Tier, section: string): number {
    return TIER_LIMITS[tier][section] ?? (tier === 'enterprise' ? -1 : 10)
  }

  /**
   * Get device optimization rules
   */
  static getDeviceRules(device: Device): Record<string, any> {
    return DEVICE_OPTIMIZATION[device]
  }

  /**
   * Check if a field should be visible based on role and field permissions
   */
  static isFieldVisible(role: Role, field: string): boolean {
    const requiredPermission = SENSITIVE_FIELDS[field]
    if (!requiredPermission) return true // No special permission needed
    return this.hasPermission(role, requiredPermission)
  }

  /**
   * Mask sensitive fields in an object based on role
   */
  static maskSensitiveFields(obj: any, role: Role): any {
    if (!obj || typeof obj !== 'object') return obj

    const masked = Array.isArray(obj) ? [...obj] : { ...obj }

    Object.keys(SENSITIVE_FIELDS).forEach((fieldPath) => {
      const keys = fieldPath.split('.')
      let current = masked
      let parent = null
      let lastKey = null

      // Navigate to the field
      for (let i = 0; i < keys.length - 1; i++) {
        parent = current
        current = current[keys[i]]
        lastKey = keys[i]
        if (!current) return
      }

      const finalKey = keys[keys.length - 1]
      if (!this.isFieldVisible(role, fieldPath) && current && finalKey in current) {
        current[finalKey] = '[REDACTED]'
      }
    })

    return masked
  }

  /**
   * Apply tier-based limits to an array of items
   */
  static applyTierLimit(items: any[], tier: Tier, section: string): any[] {
    const limit = this.getItemLimit(tier, section)
    if (limit === -1) return items // unlimited
    return items.slice(0, Math.max(0, limit))
  }

  /**
   * Apply device-based optimization to payload
   */
  static optimizeForDevice(projection: any, device: Device): any {
    const rules = this.getDeviceRules(device)
    const optimized = { ...projection }

    if (rules.max_items_per_section) {
      // Limit items per section
      if (optimized.execution?.tasks) {
        optimized.execution.tasks = optimized.execution.tasks.slice(0, rules.max_items_per_section)
      }
      if (optimized.intelligence?.signals) {
        optimized.intelligence.signals = optimized.intelligence.signals.slice(0, rules.max_items_per_section)
      }
      if (optimized.collaboration?.activity) {
        optimized.collaboration.activity = optimized.collaboration.activity.slice(0, rules.max_items_per_section)
      }
    }

    if (!rules.include_metadata) {
      // Remove metadata for mobile/slack
      delete optimized.metadata
    }

    if (rules.text_only) {
      // Slack: convert to text only
      optimized.text_format = this.projectToText(optimized)
    }

    return optimized
  }

  /**
   * Convert projection to text for Slack
   */
  private static projectToText(projection: any): string {
    const lines = [
      `Workspace Status: ${projection.overview?.health_status ?? 'unknown'}`,
      `Health: ${projection.overview?.health_score}%`,
      `Tasks: ${projection.execution?.pending_count ?? 0} pending`,
      `Signals: ${projection.intelligence?.signals?.length ?? 0} alerts`,
    ]
    return lines.join('\n')
  }

  /**
   * Apply all gating rules in sequence
   */
  static applyAllGates(projection: any, role: Role, tier: Tier, device: Device): any {
    let result = projection

    // 1. Mask sensitive fields based on role
    result = this.maskSensitiveFields(result, role)

    // 2. Apply tier-based feature gates
    if (!this.isFeatureEnabled(tier, 'ai.recommendations')) {
      result.intelligence = { ...result.intelligence, recommendations: [] }
    }
    if (!this.isFeatureEnabled(tier, 'workflows')) {
      result.execution = { ...result.execution, workflows: [] }
    }

    // 3. Apply tier-based item limits
    if (result.execution?.tasks) {
      result.execution.tasks = this.applyTierLimit(result.execution.tasks, tier, 'tasks')
    }
    if (result.intelligence?.signals) {
      result.intelligence.signals = this.applyTierLimit(result.intelligence.signals, tier, 'signals')
    }
    if (result.intelligence?.insights) {
      result.intelligence.insights = this.applyTierLimit(result.intelligence.insights, tier, 'insights')
    }
    if (result.collaboration?.activity) {
      result.collaboration.activity = this.applyTierLimit(result.collaboration.activity, tier, 'activity')
    }

    // 4. Optimize for device
    result = this.optimizeForDevice(result, device)

    return result
  }
}

/**
 * Permission Checker
 * Validates user access to specific data
 */
export class PermissionChecker {
  static checkAccess(role: Role, resource: string, action: Permission): boolean {
    const rolePerms = ROLE_VISIBILITY[role]
    return rolePerms.has(action)
  }

  /**
   * Get list of resources accessible to a role
   */
  static getAccessibleResources(role: Role): string[] {
    const baseResources = ['tasks', 'activity', 'health', 'metrics']

    if (role === 'viewer') {
      return baseResources
    }

    if (role === 'editor') {
      return [...baseResources, 'workflows', 'settings']
    }

    if (role === 'admin') {
      return [...baseResources, 'workflows', 'settings', 'team', 'billing', 'audit_log']
    }

    if (role === 'owner') {
      return [...baseResources, 'workflows', 'settings', 'team', 'billing', 'audit_log', 'security', 'integrations']
    }

    return baseResources
  }
}
