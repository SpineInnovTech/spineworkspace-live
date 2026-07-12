import type { StreamOptions } from '../request-types';
import { configManager } from '../config-manager';
import { platformRouter } from '../router';
import { authAdapter } from '../adapters/auth-adapter';
import { tenantAdapter } from '../tenant-adapter';

export async function streamRequest(options: StreamOptions): Promise<void> {
  const route = platformRouter.resolve(options.capability);
  if (!route) throw new Error(`Unknown platform capability: ${options.capability}`);

  const baseUrl = configManager.resolveBaseUrl(route.service);
  const url = `${baseUrl}${route.path}`;

  const session = await authAdapter.getSession();
  const tenant = await tenantAdapter.resolveTenant();

  const headers: Record<string, string> = { 'Content-Type': 'application/json' };
  if (session?.accessToken) headers['Authorization'] = `Bearer ${session.accessToken}`;
  if (tenant) headers['x-tenant-id'] = tenant.rawValue;

  const response = await fetch(url, {
    method: 'POST',
    headers,
    body: typeof options.body === 'string' ? options.body : JSON.stringify(options.body ?? {}),
  });

  if (!response.ok || !response.body) {
    const text = await response.text().catch(() => '');
    throw new Error(text || `Stream error: HTTP ${response.status}`);
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = '';

  while (true) {
    const { done, value } = await reader.read();
    if (done) {
      options.onComplete(buffer.trim());
      break;
    }
    buffer += decoder.decode(value, { stream: true });
    const lines = buffer.split('\n');
    buffer = lines.pop() ?? '';
    for (const line of lines) {
      const trimmed = line.trim();
      if (!trimmed) continue;
      options.onToken(trimmed);
    }
  }
}
