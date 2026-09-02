/**
 * Thin request wrapper used by Twin Runtime and future clients.
 * Builds on top of the unified api() layer in @/lib/api.
 */
import { api } from "@/lib/api";

export async function apiFetch<T>(
  path: string,
  options?: {
    method?: string;
    body?: unknown;
    headers?: Record<string, string>;
  },
  _tag?: string
): Promise<T> {
  const init: RequestInit = {
    method: options?.method || "GET",
    headers: { ...(options?.headers || {}) },
  };

  if (options?.body) {
    init.body = typeof options.body === "string" ? options.body : JSON.stringify(options.body);
  }

  return api<T>(path, init);
}
