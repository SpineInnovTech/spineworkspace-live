/**
 * Projection Context
 * ==================
 * 
 * Every frontend request carries context about:
 * - Who is asking (user_id)
 * - Which workspace (workspace_id)
 * - What role they have (permissions)
 * - What device they're on (optimization)
 * - What features they can access
 * - What projection they want
 * 
 * The backend uses this context to assemble only what's needed.
 */

export interface ProjectionContext {
  // Identity
  tenant_id: string
  workspace_id: string
  user_id: string
  
  // Access
  role: 'admin' | 'editor' | 'viewer' | 'guest'
  permissions: string[]
  
  // Device & Environment
  device: 'web' | 'mobile' | 'tablet' | 'api'
  user_agent?: string
  
  // Features & Capabilities
  features: string[]
  tier: 'free' | 'pro' | 'enterprise'
  
  // Request Info
  projection_type: 'workspace' | 'customer-success' | 'executive' | 'developer' | 'brainstorm' | 'twin'
  request_id: string
  timestamp: string
}

/**
 * Projection Request from Frontend
 * What every frontend sends to request a projection
 */
export interface ProjectionRequest {
  projection_type: 'workspace' | 'customer-success' | 'executive' | 'developer' | 'brainstorm' | 'twin'
  tenant_id: string
  workspace_id: string
  user_id: string
  role: string
  permissions?: string[]
  device?: 'web' | 'mobile' | 'tablet' | 'api'
  features?: string[]
}

/**
 * Projection Response to Frontend
 * What frontend receives after requesting a projection
 */
export interface ProjectionResponse<T> {
  request_id: string
  timestamp: string
  projection: T
  metadata: {
    cached: boolean
    cache_key?: string
    ttl_seconds?: number
    capabilities_available: string[]
    user_permissions: string[]
    rate_limit: RateLimitInfo
  }
}

export interface RateLimitInfo {
  limit: number
  remaining: number
  reset_at: string
}

/**
 * Facade Interface
 * Every projection facade must implement this
 */
export interface IProjectionFacade<T> {
  buildProjection(context: ProjectionContext): Promise<T>
}

/**
 * Capability Interface
 * Every backend capability implements this
 */
export interface ICapability {
  name: string
  available(): Promise<boolean>
  getEndpoint(): string
  getRateLimit(): number
}

/**
 * Projection Manifest
 * Tells frontend what projections are available
 */
export interface ProjectionManifest {
  projections: ProjectionInfo[]
  user_available: string[]
  user_permissions: string[]
  features_available: string[]
}

export interface ProjectionInfo {
  id: string
  name: string
  description: string
  capabilities_required: string[]
  permissions_required: string[]
  tier_required: 'free' | 'pro' | 'enterprise'
}
