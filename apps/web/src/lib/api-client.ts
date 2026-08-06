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

// The Spine seed fallback that used to live here has been removed.
//
// It intercepted `/workspace/projection/*` and `/pipeline/entities` reads
// *before* the network call and returned `DEPARTMENT_SEED` data whenever no
// gateway base was configured — tagged `provenance: { source: "seed",
// confidence: 0.9 }`. That made an unconfigured or disconnected deployment
// render as a working one with fabricated confidence attached to fabricated
// facts.
//
// OneAuth spec stop-ship #11 forbids a mock or simulated-success path being
// reachable in production, and §4.11 (Real-state law) makes mock success a
// stop-ship defect in Customer Zero. Architecture §2.1 is the positive form of
// the same rule: "unknown" is a legitimate answer the system must be able to
// give. A read with no gateway must fail loudly so the surface can say so.
//
// `lib/spine/department-seed.ts` is retained for tests and local fixtures only.
// Do not re-import it into a runtime read path.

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

  // A relative path that never got resolved means no gateway is configured.
  // Fail here rather than issuing a request to the page's own origin, which
  // would 404 into a confusing parse error instead of naming the real fault.
  if (typeof requestUrl === "string" && requestUrl.startsWith("/")) {
    throw new ApiError(
      "NEXT_PUBLIC_IW_API_URL is not set, so canonical data cannot be reached. " +
        "There is no seed or mock fallback.",
      "GATEWAY_NOT_CONFIGURED"
    );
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
