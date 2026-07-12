/**
 * IntegrateWise Unified API Client — apps/web selective boundary import
 *
 * Repointed from repo-local low-level client toward the merged boundary surface,
 * while preserving the existing consumers in this app:
 * - src/lib/api.ts fallback base URL
 * - src/lib/twin-runtime.ts silent-twin actions/staging
 * - route helpers used by workbench pages through the existing "@/lib/api" barrel
 *
 * This file continues to export the same `apiFetch`/`capabilities` surface so callers
 * do not need to change. The boundary for tenant/user/gateway resolution is now in
 * src/lib/boundary/*.ts.
 */

import { api } from "./api";
import { platformClient } from "./boundary";

type ApiLabel = string;
type ApiRequestOptions = {
  method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
  body?: unknown;
  headers?: Record<string, string>;
  _tag?: ApiLabel;
};

function reduceErrorMessage(err: unknown, fallback = "Unknown error"): string {
  if (err instanceof Error) return err.message;
  if (typeof err === "string") return err;
  return fallback;
}

export async function apiFetch<T = unknown>(
  path: string,
  options?: ApiRequestOptions
): Promise<T> {
  const init: RequestInit = { method: options?.method || "GET", headers: { ...(options?.headers || {}) } };
  if (options?.body) init.body = typeof options.body === "string" ? options.body : JSON.stringify(options.body);
  return api<T>(path, init);
}

export const capabilities = {
  workspace: {
    profile: () => apiFetch<{ id: string; email: string }>("/api/v1/workspace/profile", { method: "GET" }),
  },
  pipeline: {
    status: () => apiFetch<{ status: string }>("/api/v1/pipeline/status", { method: "GET" }),
  },
  knowledge: {
    search: (query: string) => apiFetch<{ results: { id: string; title: string }[] }>("/api/v1/knowledge/search", { method: "POST", body: { query } }),
  },
  cognitive: {
    twinChat: () => apiFetch<string>("/api/v1/cognitive/twin/chat", { method: "POST", body: { message: "Hello" } }),
  },
};
