export interface DiscoveryResponse {
  identity: { userId: string; tenantId: string; role: string };
  projections: string[];
  capabilities: string[];
}

export function generateDiscovery(tenantId: string, role: string): DiscoveryResponse {
  return {
    identity: { userId: 'usr-1', tenantId, role },
    projections: ['Sales', 'CS', 'Finance', 'Executive', 'Architecture', 'Operations', 'Personal', 'Developer'],
    capabilities: ['spine.entity.get', 'memory.search_org', 'twin.propose', 'signal.list']
  };
}
