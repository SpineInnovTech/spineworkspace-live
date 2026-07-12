export type TransportType = 'http' | 'stream' | 'service-binding';

export interface CapabilityRoute {
  readonly capability: string;
  readonly service: string;
  readonly path: string;
  readonly transport: TransportType;
  readonly method?: string;
  readonly featureFlag?: string;
}

export interface ResolvedRoute {
  readonly route: CapabilityRoute;
  readonly baseUrl: string;
  readonly headers: Record<string, string>;
}

export class PlatformRouter {
  private routes = new Map<string, CapabilityRoute>();

  register(route: CapabilityRoute): void {
    this.routes.set(route.capability, route);
  }

  resolve(capability: string): CapabilityRoute | undefined {
    return this.routes.get(capability) ?? this.resolveFallback(capability);
  }

  listCapabilities(): readonly string[] {
    return Array.from(this.routes.keys());
  }

  private resolveFallback(capability: string): CapabilityRoute | undefined {
    if (!capability.includes('.')) return undefined;
    const [domain, action] = capability.split('.');
    return { capability, service: 'gateway', path: `/api/v1/${domain}/${action}`, transport: 'http' };
  }
}

export const platformRouter = new PlatformRouter();

export const DEFAULT_ROUTES: CapabilityRoute[] = [
  { capability: 'workspace.profile', service: 'gateway', path: '/api/v1/workspace/profile', transport: 'http', method: 'GET' },
  { capability: 'workspace.initializeSpine', service: 'gateway', path: '/api/v1/workspace/initialize-spine', transport: 'http', method: 'POST' },
  { capability: 'workspace.onboardingState', service: 'gateway', path: '/api/v1/workspace/onboarding-state', transport: 'http', method: 'GET' },
  { capability: 'pipeline.status', service: 'gateway', path: '/api/v1/pipeline/status', transport: 'http' },
  { capability: 'pipeline.entities', service: 'gateway', path: '/api/v1/pipeline/entities', transport: 'http' },
  { capability: 'knowledge.search', service: 'gateway', path: '/api/v1/knowledge/search', transport: 'http', method: 'POST' },
  { capability: 'cognitive.twin.chat', service: 'gateway', path: '/api/v1/cognitive/twin/chat', transport: 'stream', method: 'POST' },
  { capability: 'cognitive.think.analyze', service: 'gateway', path: '/api/v1/cognitive/think/analyze', transport: 'stream', method: 'POST' },
  { capability: 'cognitive.brainstorm', service: 'gateway', path: '/api/v1/brainstorm', transport: 'stream', method: 'POST' },
  { capability: 'cognitive.twin.handoffs', service: 'gateway', path: '/api/v1/cognitive/twin/handoffs', transport: 'http' },
  { capability: 'cognitive.hitl.queue', service: 'gateway', path: '/api/v1/cognitive/hitl/queue', transport: 'http' },
];

for (const route of DEFAULT_ROUTES) {
  platformRouter.register(route);
}

export type Capability = keyof typeof DEFAULT_ROUTES extends string ? string : string;
