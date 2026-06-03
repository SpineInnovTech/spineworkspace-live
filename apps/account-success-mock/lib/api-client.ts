/**
 * IntegrateWise API Client
 *
 * Base URL configured via NEXT_PUBLIC_IW_API_BASE_URL environment variable.
 * Defaults to https://gateway.integratewise.ai for production.
 */

const API_BASE = process.env.NEXT_PUBLIC_IW_API_BASE_URL || "https://gateway.integratewise.ai";

export type ApiError = {
  error: string;
  status: number;
};

export type ApiResponse<T> = { success: true; data: T } | { success: false; error: ApiError };

/**
 * Generic API fetch wrapper with auth and error handling
 */
export async function apiFetch<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<ApiResponse<T>> {
  const url = `${API_BASE}${endpoint.startsWith("/") ? endpoint : `/${endpoint}`}`;

  // Get auth token from localStorage (set by auth flow)
  const token = typeof window !== "undefined" ? localStorage.getItem("iw-auth-token") : null;

  const headers = new Headers(options.headers);
  headers.set("Content-Type", "application/json");

  if (token) {
    headers.set("Authorization", `Bearer ${token}`);
  }

  // Add tenant context if available
  const tenantId = typeof window !== "undefined" ? localStorage.getItem("iw-tenant-id") : null;
  if (tenantId) {
    headers.set("x-tenant-id", tenantId);
  }

  try {
    const response = await fetch(url, {
      ...options,
      headers,
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({ error: "Unknown error" }));
      return {
        success: false,
        error: {
          error: errorData.error || `HTTP ${response.status}`,
          status: response.status,
        },
      };
    }

    const data = await response.json();
    return { success: true, data };
  } catch (err) {
    return {
      success: false,
      error: {
        error: err instanceof Error ? err.message : "Network error",
        status: 0,
      },
    };
  }
}

/**
 * Account Success API endpoints
 */
export const accountSuccessApi = {
  /** Get portfolio dashboard data */
  getDashboard: () =>
    apiFetch<{
      accounts: any[];
      totalArr: number;
      atRiskCount: number;
      renewalSoonCount: number;
      expansionPipeline: number;
    }>("/api/v1/workspace/cs/dashboard/executive"),

  /** Get all accounts */
  getAccounts: () => apiFetch<{ accounts: any[] }>("/api/v1/workspace/cs/accounts"),

  /** Get single account detail */
  getAccount: (id: string) => apiFetch<any>(`/api/v1/workspace/cs/accounts/${id}`),

  /** Get risk register */
  getRisks: () => apiFetch<{ risks: any[] }>("/api/v1/workspace/cs/risks"),

  /** Get renewal pipeline */
  getRenewals: () => apiFetch<{ renewals: any[] }>("/api/v1/workspace/cs/renewals"),

  /** Get AI insights */
  getInsights: () => apiFetch<{ insights: any[] }>("/api/v1/workspace/cs/insights"),
};

/**
 * Auth API endpoints
 */
export const authApi = {
  /** Login with email/password */
  login: (email: string, password: string) =>
    apiFetch<{ access_token: string; user: any }>("/api/v1/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    }),

  /** Get current user */
  getUser: () => apiFetch<any>("/api/v1/auth/user"),
};

/**
 * Book of Projects API endpoints (via MCP tools)
 */
export const bookOfProjectsApi = {
  /** Get all episodes */
  getEpisodes: () => apiFetch<{ episodes: any[] }>("/tools/book/get_episodes"),

  /** Get single episode */
  getEpisode: (id: string) =>
    apiFetch<any>("/tools/book/get_episode", {
      method: "POST",
      body: JSON.stringify({ episode_id: id }),
    }),

  /** Search by entity */
  searchByEntity: (entity: string, entityType?: string) =>
    apiFetch<{ results: any[] }>("/tools/book/search_by_entity", {
      method: "POST",
      body: JSON.stringify({ entity, entity_type: entityType }),
    }),
};

export default {
  fetch: apiFetch,
  accountSuccess: accountSuccessApi,
  auth: authApi,
  bookOfProjects: bookOfProjectsApi,
};
