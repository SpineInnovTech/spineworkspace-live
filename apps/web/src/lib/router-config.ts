import { platformRouter } from './platform/router';
import { configManager } from './platform/config-manager';

export function registerDefaultRoutes(): void {
  for (const route of [
    { capability: 'workspace.profile', service: 'gateway', path: '/api/v1/workspace/profile', transport: 'http', method: 'GET' },
    { capability: 'pipeline.status', service: 'gateway', path: '/api/v1/pipeline/status', transport: 'http', method: 'GET' },
    { capability: 'knowledge.search', service: 'gateway', path: '/api/v1/knowledge/search', transport: 'http', method: 'POST' },
    { capability: 'cognitive.twin.chat', service: 'gateway', path: '/api/v1/cognitive/twin/chat', transport: 'stream', method: 'POST' },
  ]) {
    platformRouter.register(route);
  }
}

export function resolveMockApiBase(): string {
  return configManager.resolveBaseUrl('gateway');
}

export { platformRouter, configManager } from './platform';
