/**
 * IntegrateWise Mobile API Client
 * 
 * Real gateway integration, replaces mock data
 * - Fetches stats from metrics service
 * - Streams signals from signals service
 * - Syncs connectors from connector service
 */

import * as SecureStore from "expo-secure-store";

export interface ApiConfig {
  baseUrl: string;
  token?: string;
}

export interface Stat {
  label: string;
  value: number;
  color: string;
  icon: string;
}

export interface Signal {
  id: string;
  title: string;
  severity: "critical" | "high" | "medium" | "low";
  description?: string;
  source_service?: string;
  created_at?: number;
}

export interface Connector {
  name: string;
  status: "active" | "inactive" | "error";
  entities: number;
  lastSync: string;
  syncing?: boolean;
}

/**
 * Mobile API Client — Interface to IntegrateWise platform
 */
export class IntegrateWiseMobileClient {
  private baseUrl: string;
  private token: string | null = null;

  constructor(config: ApiConfig) {
    this.baseUrl = config.baseUrl;
    this.token = config.token || null;
  }

  /**
   * Load token from secure storage
   */
  async loadToken(): Promise<void> {
    try {
      this.token = await SecureStore.getItemAsync("iw_auth_token");
    } catch (err) {
      console.error("[api] Failed to load token:", err);
    }
  }

  /**
   * Save token to secure storage
   */
  async saveToken(token: string): Promise<void> {
    try {
      await SecureStore.setItemAsync("iw_auth_token", token);
      this.token = token;
    } catch (err) {
      console.error("[api] Failed to save token:", err);
    }
  }

  /**
   * Clear token from storage
   */
  async clearToken(): Promise<void> {
    try {
      await SecureStore.deleteItemAsync("iw_auth_token");
      this.token = null;
    } catch (err) {
      console.error("[api] Failed to clear token:", err);
    }
  }

  /**
   * Login with email and password
   */
  async login(email: string, password: string): Promise<{ token: string; user: any }> {
    const res = await fetch(`${this.baseUrl}/api/v1/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });

    if (!res.ok) {
      throw new Error(`Login failed: ${res.statusText}`);
    }

    const data = await res.json();
    await this.saveToken(data.token);
    return data;
  }

  /**
   * Get dashboard stats
   */
  async getStats(): Promise<Stat[]> {
    const res = await this.fetch("/api/v1/metrics/stats");
    if (!res.ok) {
      throw new Error(`Failed to get stats: ${res.statusText}`);
    }

    const data = await res.json();
    return this.formatStats(data);
  }

  /**
   * Get active signals
   */
  async getSignals(): Promise<Signal[]> {
    const res = await this.fetch("/api/v1/signals/list?limit=10&status=pending");
    if (!res.ok) {
      throw new Error(`Failed to get signals: ${res.statusText}`);
    }

    const data = await res.json();
    return (data.signals || []).map((s: any) => ({
      id: s.id,
      title: s.event_name,
      severity: this.mapSeverity(s.event_data?.severity || "medium"),
      description: s.event_data?.description,
      source_service: s.source_service,
      created_at: s.created_at,
    }));
  }

  /**
   * Stream signals real-time
   */
  async *streamSignals(): AsyncGenerator<Signal, void, unknown> {
    const res = await this.fetch("/api/v1/signals/stream", {
      headers: { Accept: "text/event-stream" },
    });

    if (!res.ok) {
      throw new Error(`Failed to stream signals: ${res.statusText}`);
    }

    if (!res.body) {
      throw new Error("Response body is null");
    }

    const reader = res.body.getReader();
    const decoder = new TextDecoder();
    let buffer = "";

    try {
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split("\n");
        buffer = lines.pop() || "";

        for (const line of lines) {
          if (line.startsWith("data: ")) {
            try {
              const signal = JSON.parse(line.substring(6));
              yield {
                id: signal.id,
                title: signal.event_name,
                severity: this.mapSeverity(signal.event_data?.severity || "medium"),
                description: signal.event_data?.description,
                source_service: signal.source_service,
                created_at: signal.created_at,
              };
            } catch (err) {
              console.error("[api] Failed to parse signal:", err);
            }
          }
        }
      }
    } finally {
      reader.releaseLock();
    }
  }

  /**
   * Get connected connectors
   */
  async getConnectors(): Promise<Connector[]> {
    const res = await this.fetch("/api/v1/connectors/list");
    if (!res.ok) {
      throw new Error(`Failed to get connectors: ${res.statusText}`);
    }

    const data = await res.json();
    return (data.connectors || []).map((c: any) => ({
      name: c.name,
      status: c.status as "active" | "inactive" | "error",
      entities: c.entity_count || 0,
      lastSync: this.formatLastSync(c.last_sync_at),
      syncing: c.syncing || false,
    }));
  }

  /**
   * Trigger connector sync
   */
  async syncConnector(connectorId: string): Promise<void> {
    const res = await this.fetch(`/api/v1/connectors/${connectorId}/sync`, {
      method: "POST",
    });

    if (!res.ok) {
      throw new Error(`Failed to sync connector: ${res.statusText}`);
    }
  }

  /**
   * Get workspace settings
   */
  async getSettings(): Promise<{
    workspace: any;
    connectedServices: string[];
    enabledFeatures: string[];
  }> {
    const res = await this.fetch("/api/v1/workspace/settings");
    if (!res.ok) {
      throw new Error(`Failed to get settings: ${res.statusText}`);
    }

    return res.json();
  }

  /**
   * Update workspace settings
   */
  async updateSettings(updates: Record<string, any>): Promise<void> {
    const res = await this.fetch("/api/v1/workspace/settings", {
      method: "PATCH",
      body: JSON.stringify(updates),
    });

    if (!res.ok) {
      throw new Error(`Failed to update settings: ${res.statusText}`);
    }
  }

  /**
   * Get playbooks
   */
  async getPlaybooks(): Promise<any[]> {
    const res = await this.fetch("/api/v1/playbooks");
    if (!res.ok) {
      throw new Error(`Failed to get playbooks: ${res.statusText}`);
    }

    const data = await res.json();
    return data.playbooks || [];
  }

  /**
   * Execute playbook
   */
  async executePlaybook(playbookId: string, input: any): Promise<any> {
    const res = await this.fetch(`/api/v1/playbooks/${playbookId}/execute`, {
      method: "POST",
      body: JSON.stringify(input),
    });

    if (!res.ok) {
      throw new Error(`Failed to execute playbook: ${res.statusText}`);
    }

    return res.json();
  }

  /**
   * Internal fetch with auth header
   */
  private async fetch(
    path: string,
    options: RequestInit = {}
  ): Promise<Response> {
    const headers = new Headers(options.headers || {});

    if (this.token) {
      headers.set("Authorization", `Bearer ${this.token}`);
    }

    headers.set("Content-Type", "application/json");

    return fetch(`${this.baseUrl}${path}`, {
      ...options,
      headers,
    });
  }

  /**
   * Format stats for display
   */
  private formatStats(data: any): Stat[] {
    return [
      {
        label: "Entities",
        value: data.entity_count || 0,
        color: "#3B82F6",
        icon: "people-outline",
      },
      {
        label: "Active Signals",
        value: data.active_signals || 0,
        color: "#D97706",
        icon: "pulse-outline",
      },
      {
        label: "Pending",
        value: data.pending_count || 0,
        color: "#DC2626",
        icon: "time-outline",
      },
      {
        label: "Tools",
        value: data.connector_count || 0,
        color: "#059669",
        icon: "link-outline",
      },
    ];
  }

  /**
   * Map severity from API to UI
   */
  private mapSeverity(
    severity: string
  ): "critical" | "high" | "medium" | "low" {
    switch (severity?.toLowerCase()) {
      case "critical":
      case "p0":
        return "critical";
      case "high":
      case "p1":
        return "high";
      case "medium":
      case "p2":
        return "medium";
      default:
        return "low";
    }
  }

  /**
   * Format last sync timestamp
   */
  private formatLastSync(timestamp?: number): string {
    if (!timestamp) return "Never";

    const now = Date.now();
    const diff = now - timestamp;
    const mins = Math.floor(diff / 1000 / 60);
    const hours = Math.floor(mins / 60);
    const days = Math.floor(hours / 24);

    if (mins < 1) return "Just now";
    if (mins < 60) return `${mins}m ago`;
    if (hours < 24) return `${hours}h ago`;
    return `${days}d ago`;
  }
}

/**
 * Create global client instance
 */
let client: IntegrateWiseMobileClient | null = null;

export function initializeClient(config: ApiConfig): IntegrateWiseMobileClient {
  client = new IntegrateWiseMobileClient(config);
  return client;
}

export function getClient(): IntegrateWiseMobileClient {
  if (!client) {
    throw new Error("API client not initialized. Call initializeClient first.");
  }
  return client;
}
