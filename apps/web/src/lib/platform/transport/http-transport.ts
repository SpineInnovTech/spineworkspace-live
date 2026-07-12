import type { RequestOptions, RequestResult } from '../request-types';
import { configManager } from '../config-manager';
import { platformRouter } from '../router';
import { authAdapter } from '../adapters/auth-adapter';
import { tenantAdapter } from '../tenant-adapter';

function buildQuery(query: Record<string, unknown> | undefined): string {
  if (!query) return '';
  const params = Object.entries(query).filter(([, v]) => v !== undefined && v !== null).map(([k, v]) => `${encodeURIComponent(k)}=${encodeURIComponent(String(v))}`);
  return params.length ? `?${params.join('&')}` : '';
}

export async function httpRequest<T = unknown>(options: RequestOptions): Promise<RequestResult<T>> {
  const route = platformRouter.resolve(options.capability);
  if (!route) throw new Error(`Unknown platform capability: ${options.capability}`);

  const baseUrl = configManager.resolveBaseUrl(route.service);
  const url = `${baseUrl}${route.path}${buildQuery(options.query)}`;

  const session = options.skipAuth ? null : await authAdapter.getSession();
  const tenant = options.skipAuth ? null : await tenantAdapter.resolveTenant();

  const headers: Record<string, string> = { 'Content-Type': 'application/json' };
  if (session?.accessToken) headers['Authorization'] = `Bearer ${session.accessToken}`;
  if (tenant) headers['x-tenant-id'] = tenant.rawValue;
  if (options.labels?.length) headers['x-request-labels'] = options.labels.join(',');

  const controller = new AbortController();
  if (options.signal) options.signal.addEventListener('abort', () => controller.abort(), { once: true });

  let lastError: unknown = null;
  const retry = ((configManager.config.transport as Record<string, unknown>)?.http as Record<string, unknown>)?.retry as Record<string, number> | undefined;
  const maxAttempts = typeof retry?.maxAttempts === 'number' ? retry.maxAttempts : 1;

  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      const response = await fetch(url, {
        method: options.method ?? 'GET',
        headers,
        body: typeof options.body === 'string' ? options.body : options.body ? JSON.stringify(options.body) : undefined,
        signal: controller.signal,
        cache: 'no-store',
      });

      const text = await response.text();
      const data = text ? (() => { try { return JSON.parse(text); } catch { return text; } })() : null;

      if (!response.ok) {
        const error = new Error(data?.error ?? `HTTP ${response.status}`) as Error & { status?: number };
        error.status = response.status;
        throw error;
      }

      return {
        data: data as T,
        provenance: { route: route.path, baseUrl, service: route.service, transport: 'http', requestedAt: new Date().toISOString() },
      };
    } catch (error) {
      lastError = error;
      if (attempt >= maxAttempts || controller.signal.aborted) break;
      await new Promise(resolve => setTimeout(resolve, 250));
    }
  }

  const message = lastError instanceof Error ? lastError.message : 'HTTP request failed';
  const error = new Error(message) as Error & { status?: number };
  if (lastError instanceof Error && typeof (lastError as Error & { status?: number }).status === 'number') {
    error.status = (lastError as Error & { status?: number }).status;
  }
  throw error;
}
