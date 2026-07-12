/**
 * Gateway SDK Wrapper
 *
 * Exposes business operations, not service topologies.
 * Frontend calls sdk.workspace.dashboard() - doesn't know about:
 *   - Adaptive Spine
 *   - Adaptive Memory
 *   - Intelligence
 *   - Connector services
 *   - KV, D1, etc.
 *
 * All orchestration happens on the backend.
 */

import type { WorkspaceDashboard } from "./workspace-dashboard";

interface GatewaySDKConfig {
  baseUrl?: string;
  token?: string;
}

export class GatewaySDK {
  private baseUrl: string;
  private token: string | null = null;

  constructor(config?: GatewaySDKConfig) {
    this.baseUrl = config?.baseUrl || "http://localhost:3333/api/v1";
    this.token = config?.token || null;
  }

  setToken(token: string) {
    this.token = token;
  }

  private async request<T>(method: string, path: string, body?: any): Promise<T> {
    const headers: HeadersInit = {
      "Content-Type": "application/json",
    };

    if (this.token) {
      headers["Authorization"] = `Bearer ${this.token}`;
    }

    const response = await fetch(`${this.baseUrl}${path}`, {
      method,
      headers,
      body: body ? JSON.stringify(body) : undefined,
    });

    if (!response.ok) {
      let errorMessage = `API Error: ${response.status} ${response.statusText}`;
      try {
        const contentType = response.headers.get("Content-Type") || "";
        if (contentType.includes("application/json")) {
          const error = (await response.json()) as any;
          errorMessage = error.error?.message || error.message || error.error || errorMessage;
        } else {
          const text = await response.text();
          if (text) {
            errorMessage = text.length > 200 ? `${text.slice(0, 200)}...` : text;
          }
        }
      } catch (e) {
        // Ignore fallback parsing errors
      }
      throw new Error(errorMessage);
    }

    return response.json();
  }

  /**
   * Workspace operations
   * Frontend-friendly business operations
   */
  workspace = {
    /**
     * Get complete dashboard projection
     * This is the ONLY call needed for the entire dashboard.
     *
     * Behind the scenes, this orchestrates:
     *   - Workspace Projection
     *   - Workspace Aggregator
     *   - Intelligence signals
     *   - Task system
     *   - Activity audit log
     *   - Search index
     *   - And more
     *
     * But the frontend doesn't need to know that.
     */
    dashboard: async (): Promise<WorkspaceDashboard> => {
      return this.request<WorkspaceDashboard>("GET", "/workspace/dashboard");
    },

    /**
     * Get workspace info
     */
    info: async () => {
      return this.request("GET", "/workspace");
    },
  };

  /**
   * Accounts operations
   */
  accounts = {
    list: async () => {
      return this.request("GET", "/workspace/entities?type=account");
    },

    get: async (id: string) => {
      return this.request("GET", `/workspace/entities/${id}`);
    },

    create: async (data: any) => {
      return this.request("POST", "/workspace/entities", data);
    },

    update: async (id: string, data: any) => {
      return this.request("PUT", `/workspace/entities/${id}`, data);
    },
  };

  /**
   * Tasks operations
   */
  tasks = {
    list: async () => {
      return this.request("GET", "/workspace/tasks");
    },

    get: async (id: string) => {
      return this.request("GET", `/workspace/tasks/${id}`);
    },

    create: async (data: any) => {
      return this.request("POST", "/workspace/tasks", data);
    },

    update: async (id: string, data: any) => {
      return this.request("PUT", `/workspace/tasks/${id}`, data);
    },
  };

  /**
   * Search operations
   */
  search = {
    query: async (q: string) => {
      return this.request("GET", `/search?q=${encodeURIComponent(q)}`);
    },

    recent: async () => {
      return this.request("GET", "/search/recent");
    },
  };

  /**
   * Intelligence operations
   * (Behind the scenes uses Intelligence service, but frontend doesn't know)
   */
  intelligence = {
    signals: async (options?: { limit?: number }) => {
      const query = new URLSearchParams();
      if (options?.limit) query.set("limit", options.limit.toString());
      return this.request("GET", `/intelligence/signals?${query}`);
    },

    insights: async (options?: { limit?: number }) => {
      const query = new URLSearchParams();
      if (options?.limit) query.set("limit", options.limit.toString());
      return this.request("GET", `/intelligence/insights?${query}`);
    },

    think: async (prompt: string, context?: any) => {
      return this.request("POST", "/intelligence/reason", { prompt, context });
    },
  };

  /**
   * Health check
   */
  health = {
    check: async () => {
      return this.request("GET", "/health");
    },
  };
}

let _instance: GatewaySDK | null = null;

export function initGateway(config?: GatewaySDKConfig) {
  _instance = new GatewaySDK(config);
  return _instance;
}

export function getGateway(): GatewaySDK {
  if (!_instance) {
    _instance = new GatewaySDK();
  }
  return _instance;
}
