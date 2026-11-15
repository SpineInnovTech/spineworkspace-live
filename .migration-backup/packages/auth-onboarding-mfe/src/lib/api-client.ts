"use client";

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

/** Get the public API base URL from environment */
function getApiBaseUrl(): string {
  // In production, this comes from the gateway URL
  // In development, fallback to empty (relative paths)
  return process.env.NEXT_PUBLIC_IW_API_URL || "";
}

/** Resolve relative API paths against the configured gateway base URL. */
function resolveUrl(input: RequestInfo | URL): RequestInfo | URL {
  const API_BASE = getApiBaseUrl();
  if (typeof input === "string" && input.startsWith("/") && API_BASE) {
    return `${API_BASE}${input}`;
  }
  return input;
}

/** Inject auth headers from session storage or context */
async function injectAuthHeaders(
  headers: Record<string, string>,
  skipAuth?: boolean
): Promise<Record<string, string>> {
  if (skipAuth) return headers;
  try {
    // Try to get session from localStorage (set by auth flow)
    const sessionStr = typeof window !== "undefined" ? localStorage.getItem("iw_session") : null;
    if (sessionStr) {
      const session = JSON.parse(sessionStr);
      if (session.accessToken) {
        headers["Authorization"] = `Bearer ${session.accessToken}`;
      }
      if (session.user?.tenant_id) {
        headers["x-tenant-id"] = session.user.tenant_id;
      }
    }
  } catch {
    // No session or auth not initialized — proceed without auth headers
  }
  return headers;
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
