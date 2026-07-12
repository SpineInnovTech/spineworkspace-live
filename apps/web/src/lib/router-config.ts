import { platformRouter } from './platform/router';
import { configManager } from './platform/config-manager';

export function registerDefaultRoutes(): void {
  const routes = [
    { capability: 'workspace.profile', service: 'gateway', path: '/api/v1/workspace/profile', transport: 'http' as const, method: 'GET' },
    { capability: 'pipeline.status', service: 'gateway', path: '/api/v1/pipeline/status', transport: 'http' as const, method: 'GET' },
    { capability: 'knowledge.search', service: 'gateway', path: '/api/v1/knowledge/search', transport: 'http' as const, method: 'POST' },
    { capability: 'cognitive.twin.chat', service: 'gateway', path: '/api/v1/cognitive/twin/chat', transport: 'stream' as const, method: 'POST' },
  ];

  for (const route of routes) {
    platformRouter.register(route);
  }
}

export function resolveMockApiBase(): string {
  return configManager.resolveBaseUrl('gateway');
}

export { platformRouter } from './platform/router';
export { configManager } from './platform/config-manager';
