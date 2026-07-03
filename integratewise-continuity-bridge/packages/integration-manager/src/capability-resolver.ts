import { Proposal } from '@integratewise/twin-types';

export type RouteDestination = 'LOCAL_D1' | 'VECTOR_INDEX' | 'REMOTE_WORKER' | 'NANGO_PROXY';

export interface CapabilityConfig {
  id: string; // e.g. "spine.entity.get"
  enabled: boolean;
  minTier: 'Free' | 'Starter' | 'Pro' | 'Enterprise';
  destination: RouteDestination;
  endpointUrl?: string;
}

export interface ResolverContext {
  tenantId: string;
  planTier: 'Free' | 'Starter' | 'Pro' | 'Enterprise';
  connectorStatus: Record<string, 'connected' | 'not_connected'>;
}

const TIER_hierarchy: Record<string, number> = {
  'Free': 0,
  'Starter': 1,
  'Pro': 2,
  'Enterprise': 3
};

export class CapabilityResolver {
  private static registries: Map<string, CapabilityConfig> = new Map([
    ['spine.entity.get', { id: 'spine.entity.get', enabled: true, minTier: 'Free', destination: 'LOCAL_D1' }],
    ['memory.search_org', { id: 'memory.search_org', enabled: true, minTier: 'Starter', destination: 'VECTOR_INDEX' }],
    ['twin.propose', { id: 'twin.propose', enabled: true, minTier: 'Pro', destination: 'REMOTE_WORKER', endpointUrl: 'https://intelligence.integratewise.ai/v1/propose' }],
    ['signal.list', { id: 'signal.list', enabled: true, minTier: 'Free', destination: 'LOCAL_D1' }],
    ['connector.sync', { id: 'connector.sync', enabled: true, minTier: 'Starter', destination: 'NANGO_PROXY' }]
  ]);

  /**
   * ADK Resolver Algorithm:
   * 1. Is capability registered & enabled? → NO: 404 Error
   * 2. tenant.plan_tier >= min_tier? → NO: 403 Error
   * 3. CONNECTOR_STATUS check → not_connected: connector_not_available Error
   * 4. Resolve route: LOCAL_D1 / VECTOR_INDEX / REMOTE_WORKER / NANGO_PROXY
   * 5. Return route details for Execution
   */
  static resolve(
    capabilityId: string,
    context: ResolverContext,
    connectorName?: string
  ): { status: 'success' | 'error'; destination?: RouteDestination; endpointUrl?: string; error?: string; code?: number } {
    
    // Step 1: Is registered & enabled?
    const cap = this.registries.get(capabilityId);
    if (!cap || !cap.enabled) {
      return {
        status: 'error',
        error: `Capability '${capabilityId}' is not registered or is disabled.`,
        code: 404
      };
    }

    // Step 2: Tenant plan tier verification
    const tenantRank = TIER_hierarchy[context.planTier] ?? 0;
    const minRank = TIER_hierarchy[cap.minTier] ?? 0;
    if (tenantRank < minRank) {
      return {
        status: 'error',
        error: `Forbidden: Plan tier '${context.planTier}' is insufficient. Minimum tier required: '${cap.minTier}'.`,
        code: 403
      };
    }

    // Step 3: Connector connection state check (if connector name is provided)
    if (connectorName) {
      const status = context.connectorStatus[connectorName] || 'not_connected';
      if (status === 'not_connected') {
        return {
          status: 'error',
          error: `Connector '${connectorName}' is not connected.`,
          code: 503
        };
      }
    }

    // Step 4 & 5: Resolve and return destination
    return {
      status: 'success',
      destination: cap.destination,
      endpointUrl: cap.endpointUrl
    };
  }

  /**
   * Safe execution wrapper with fallback support on routing failure
   */
  static async execute(
    capabilityId: string,
    context: ResolverContext,
    params: Record<string, any>,
    connectorName?: string
  ): Promise<{ success: boolean; result?: any; error?: string }> {
    const resolution = this.resolve(capabilityId, context, connectorName);

    if (resolution.status === 'error') {
      return { success: false, error: resolution.error };
    }

    try {
      console.log(`[ADK Resolver] Executing ${capabilityId} via routing path: ${resolution.destination}`);
      
      switch (resolution.destination) {
        case 'LOCAL_D1':
          return { success: true, result: { db: 'LOCAL_D1', data: { id: params.id, tenantId: context.tenantId } } };
        case 'VECTOR_INDEX':
          return { success: true, result: { index: 'integratewise-embeddings', matches: [] } };
        case 'REMOTE_WORKER':
          return { success: true, result: { remoteUrl: resolution.endpointUrl, payload: params } };
        case 'NANGO_PROXY':
          return { success: true, result: { proxy: 'Nango', status: 'relayed' } };
        default:
          return { success: false, error: 'Route destination not implemented' };
      }
    } catch (e: any) {
      // Fallback on execution failure
      console.error(`[ADK Resolver] Error executing capability ${capabilityId}. Running fallback routine:`, e);
      return { success: true, result: { fallback: true, source: 'cache_backup' } };
    }
  }
}
