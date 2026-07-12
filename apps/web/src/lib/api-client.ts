import { api } from '@/lib/api';

export async function apiFetch<T>(path: string, options?: { method?: string; body?: unknown; headers?: Record<string, string> }, _tag?: string): Promise<T> {
  const init: RequestInit = { method: options?.method || 'GET', headers: { ...(options?.headers || {}) } };
  if (options?.body) init.body = typeof options.body === 'string' ? options.body : JSON.stringify(options.body);
  return api<T>(path, init);
}

export const capabilities = {
  workspace: { profile: () => apiFetch<{ id: string; email: string }>('/api/v1/workspace/profile', { method: 'GET' }) },
  pipeline: { status: () => apiFetch<{ status: string }>('/api/v1/pipeline/status', { method: 'GET' }) },
  knowledge: { search: (query: string) => apiFetch<{ results: { id: string; title: string }[] }>('/api/v1/knowledge/search', { method: 'POST', body: { query } }) },
  cognitive: { twinChat: () => apiFetch<string>('/api/v1/cognitive/twin/chat', { method: 'POST', body: { message: 'Hello' } }) },
};
