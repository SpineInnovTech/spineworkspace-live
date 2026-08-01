"use client";

export const initApiClient = (_config: any) => {};

export class ApiError extends Error {
  constructor(
    message: string,
    public code = "API_ERROR",
    public status?: number,
    public details?: unknown
  ) {
    super(message);
    this.name = "ApiError";
  }
}

const DEFAULT_TIMEOUT_MS = 60_000;

// ─── Spine Seed Fallback (mock wiring) ───────────────────────────────────────
// When the gateway/projection API is unreachable, fall back to canonical seed
// data so every department view renders realistic, KPI-aligned mock data.
// See lib/spine/department-seed.ts (base schema + seed per role/department).
import { DEPARTMENT_SEED } from "@/lib/spine/department-seed";

/**
 * Intercept projection + entity reads and return seed data when no gateway is
 * configured or the request fails. Returns the seed payload or null.
 */
async function trySpineSeedFallback(input: RequestInfo | URL): Promise<unknown | null> {
  const url = typeof input === "string" ? input : input.toString();
  const isProjection = url.includes("/workspace/projection/");
  const isEntities = url.includes("/pipeline/entities");

  if (!isProjection && !isEntities) return null;

  // Only intercept when NO real gateway base is configured for relative URLs.
  const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL || "";
  if (API_BASE && url.startsWith("/")) return null;

  if (isProjection) {
    const m = url.match(/\/workspace\/projection\/([^/?]+)/);
    if (m) {
      const dept = m[1].toUpperCase();
      const seed = DEPARTMENT_SEED[dept];
      if (seed) return seed.projection;
    }
    return { summary: {}, entities: {} };
  }

  if (isEntities) {
    const typeMatch = url.match(/[?&]type=([^&]+)/);
    const type = typeMatch ? decodeURIComponent(typeMatch[1]) : null;
    const collected: any[] = [];
    for (const seed of Object.values(DEPARTMENT_SEED)) {
      if (type && seed.entities[type]) collected.push(...seed.entities[type]);
    }
    if (type) return { entities: collected, provenance: { source: "seed", confidence: 0.9 } };
    return { entities: [], provenance: {} };
  }

  return null;
}

async function timeout(ms: number): Promise<never> {
  return new Promise((_, reject) => {
    setTimeout(() => reject(new Error(`Request timed out after ${ms}ms`)), ms);
  });
}

export type ApiFetchInit = {
  method?: string;
  headers?: Record<string, string>;
  body?: unknown;
  timeout?: number;
  label?: string;
  signal?: AbortSignal;
  skipAuth?: boolean;
};

/** Inject auth headers (Authorization + x-tenant-id) from the active AuthManager session. */
async function injectAuthHeaders(
  headers: Record<string, string>,
  skipAuth?: boolean
): Promise<Record<string, string>> {
  if (skipAuth) return headers;
  try {
    // Dynamic import to avoid circular dependency with auth-context
    const { activeAuthManager } = await import("@/lib/active-auth-manager");
    const session = await activeAuthManager.getSession();
    if (session) {
      headers["Authorization"] = `Bearer ${session.accessToken}`;
      headers["x-tenant-id"] = session.user.tenant_id;
    }
  } catch {
    // No session or auth not initialized — proceed without auth headers
  }
  return headers;
}

import { getPublicApiBaseUrl } from "@/lib/shared-env";

const API_BASE = getPublicApiBaseUrl({
  NEXT_PUBLIC_IW_API_URL: process.env.NEXT_PUBLIC_IW_API_URL,
});

/** Resolve relative API paths against the configured gateway base URL. */
function resolveUrl(input: RequestInfo | URL): RequestInfo | URL {
  if (typeof input === "string" && input.startsWith("/") && API_BASE) {
    return `${API_BASE}${input}`;
  }
  return input;
}

export async function apiFetch<T>(
  input: RequestInfo | URL,
  init?: ApiFetchInit,
  _label?: string
): Promise<T> {
  const timeoutMs = init?.timeout ?? (_label ? DEFAULT_TIMEOUT_MS : 0);
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(init?.headers ?? {}),
  };

  // Inject auth headers from active session
  const authedHeaders = await injectAuthHeaders(headers, init?.skipAuth);

  const fetchInit: RequestInit = {
    method: init?.method ?? "GET",
    headers: authedHeaders,
    signal: init?.signal,
  };

  const requestUrl = resolveUrl(input);
  const body = init?.body;
  if (body !== undefined && body !== null) {
    fetchInit.body = JSON.stringify(body);
  }

  // Seed fallback for Spine projection + entity reads when no gateway is wired.
  if (!(init?.method && init.method !== "GET") && !init?.skipAuth) {
    const seed = await trySpineSeedFallback(requestUrl);
    if (seed !== null) return seed as T;
  }

  const fetchPromise = fetch(requestUrl, fetchInit);
  const response =
    timeoutMs > 0 ? await Promise.race([fetchPromise, timeout(timeoutMs)]) : await fetchPromise;

  if (!response.ok) {
    let errorBody: unknown = null;
    const contentType = response.headers.get("content-type");
    try {
      if (contentType?.includes("application/json")) {
        errorBody = await response.json();
      } else {
        errorBody = await response.text();
      }
    } catch {
      // If parsing fails, get the raw text
      errorBody = await response.text().catch(() => `HTTP ${response.status}`);
    }
    const apiError = new ApiError(
      `HTTP error! status: ${response.status}`,
      "HTTP_ERROR",
      response.status,
      errorBody
    );
    throw apiError;
  }

  const contentType = response.headers.get("content-type");
  if (!contentType?.includes("application/json")) {
    throw new ApiError(
      "Invalid response: expected JSON but received " + (contentType || "unknown type"),
      "INVALID_RESPONSE_TYPE",
      response.status,
      await response.text().catch(() => "Could not read response")
    );
  }

  return response.json() as Promise<T>;
}

export const connector = {
  nangoSession: async (connectorId: string) => {
    const response = await fetch(
      resolveUrl("/api/v1/workspace/connectors/nango-session") as string,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ connector_id: connectorId }),
      }
    );
    if (!response.ok) throw new Error(`Failed to create Nango session: ${response.statusText}`);
    return response.json();
  },
  nangoDisconnect: async (connectorId: string) => {
    const response = await fetch(
      resolveUrl(`/api/v1/workspace/connectors/${connectorId}/disconnect`) as string,
      {
        method: "POST",
      }
    );
    if (!response.ok) throw new Error(`Failed to disconnect: ${response.statusText}`);
    return response.json();
  },
  register: async (provider: string, flowType: "A" | "B" | "C" = "A") => {
    const response = await fetch(resolveUrl("/api/v1/workspace/register-connector") as string, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ provider, flowType }),
    });
    if (!response.ok) {
      const error = await response.json().catch(() => ({ error: "Failed to register connector" }));
      throw new Error(error.error || `Failed to register connector: ${response.statusText}`);
    }
    return response.json();
  },
  catalog: async () => {
    const res = await fetch(resolveUrl("/api/v1/workspace/connectors/catalog") as string);
    if (!res.ok) return [];
    return res.json();
  },
  list: async () => {
    const res = await fetch(resolveUrl("/api/v1/workspace/connectors") as string);
    if (!res.ok) return [];
    return res.json();
  },
  authorize: async (provider: string) => {
    const result = await apiFetch<{ authorization_url: string; connection_id: string }>(
      `/api/v1/integrations/${encodeURIComponent(provider)}/authorize`,
      { method: "POST", body: {} },
      "ConnectorAuthorize"
    );
    return {
      state: result.connection_id,
      authUrl: result.authorization_url,
      authReady: true,
      message: null as string | null,
    };
  },
  disconnect: async (provider: string) =>
    apiFetch(
      `/api/v1/integrations/${encodeURIComponent(provider)}`,
      { method: "DELETE" },
      "ConnectorDisconnect"
    ),
  callback: async (_provider: string, _code: string, _state: string) => ({ success: true }),
  listOAuth: async () => [],
  status: async (provider: string) =>
    apiFetch<{ provider: string; status: string }>(
      `/api/v1/integrations/${encodeURIComponent(provider)}`,
      {},
      "ConnectorStatus"
    ),
  health: async () => ({ ok: true }),
};

export const omni = {
  execute: async <T = any>(tool: string, args: Record<string, unknown>, caller: any) => {
    return apiFetch<T>(
      "/api/omni/execute",
      {
        method: "POST",
        body: { tool, args, caller },
      },
      `Omni:${tool}`
    );
  },
  listConnectors: async () => {
    const res = await fetch(resolveUrl("/api/omni/connectors") as string);
    if (!res.ok) return [];
    return res.json();
  },
};

export const model = {
  chat: async <T = any>(params: {
    model: string;
    messages: Array<{ role: string; content: string }>;
    temperature?: number;
    max_tokens?: number;
    stream?: boolean;
  }) => {
    return apiFetch<T>(
      "/api/model-gateway/chat",
      {
        method: "POST",
        body: params,
      },
      "ModelGateway:chat"
    );
  },
  listModels: async () => {
    const res = await fetch(resolveUrl("/api/model-gateway/models") as string);
    if (!res.ok) return [];
    return res.json();
  },
};

export const getStreamUrl = () => "/api/stream";

const unknownNamespace = (name: string) => ({ name });

export const cognitive = unknownNamespace("cognitive") as any;
export const knowledge = unknownNamespace("knowledge") as any;
export const intelligence = unknownNamespace("intelligence") as any;
export const workspace = unknownNamespace("workspace") as any;
export const pipeline = unknownNamespace("pipeline") as any;
export const accelerator = unknownNamespace("accelerator") as any;
export const agentColony = unknownNamespace("agentColony") as any;
export const brainstorm = unknownNamespace("brainstorm") as any;
export const billing = unknownNamespace("billing") as any;
export const admin = unknownNamespace("admin") as any;
export const flowB = unknownNamespace("flowB") as any;
export const support = unknownNamespace("support") as any;
export const apiStream = unknownNamespace("apiStream") as any;

export type paths = Record<string, unknown>;
